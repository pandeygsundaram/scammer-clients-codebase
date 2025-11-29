import type { Adapter } from "@auth/core/adapters";
// auth.ts
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { OAuth2Client } from "google-auth-library";
import { and, eq, lte } from "drizzle-orm";
import { users, accounts, verificationToken } from "../db/schema";
import { setName } from "./setNameServerAction";
import { JWT } from "next-auth/jwt";
import { AdapterSession } from "next-auth/adapters";
import { db } from "../db/db";

// Validate environment variables
const requiredEnvVars = ["AUTH_SECRET", "AUTH_GOOGLE_ID", "AUTH_GOOGLE_SECRET"];
requiredEnvVars.forEach((varName) => {
  if (!process.env[varName]) {
    throw new Error(`Environment variable ${varName} is missing`);
  }
});

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    verificationTokensTable: verificationToken,
  }) as unknown as Adapter,
  secret: process.env.AUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
    updateAge: 24 * 60 * 60, // Refresh token daily
  },
  cookies: {
    sessionToken: {
      name: process.env.NODE_ENV === "production" ? "__Secure-next-auth.session-token" : "next-auth.session-token",
      options: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
      },
    },
  },
  pages: {
    signIn: "/auth/login",
    verifyRequest: "/auth/success",
    error: "/auth/error",
  },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
      // Allow linking provider accounts to existing users when the provider verifies the email.
      // This must be used cautiously; we also check `profile.email_verified` in the signIn callback.
      allowDangerousEmailAccountLinking: true,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, account, trigger, session }) {
      if (account && account.provider === "google") {
        console.log("JWT callback triggered for Google:", {
          userId: user.id,
          providerAccountId: account.providerAccountId,
          email: user.email,
          timestamp: new Date().toISOString(),
        });

        const client = new OAuth2Client(process.env.AUTH_GOOGLE_ID, process.env.AUTH_GOOGLE_SECRET);
        try {
          const ticket = await client.verifyIdToken({
            idToken: account.id_token!,
            audience: process.env.AUTH_GOOGLE_ID,
          });
          const payload = ticket.getPayload();
          if (!payload || payload.email !== user.email) {
            console.error("Google ID token verification failed: Invalid claims", {
              userId: user.id,
              email: user.email,
              payloadEmail: payload?.email,
              timestamp: new Date().toISOString(),
            });
            return { ...token, error: "GoogleIdTokenVerificationFailed" };
          }
        } catch (error) {
          console.error("Google ID token verification failed:", {
            error: error instanceof Error ? error.message : "Unknown error",
            userId: user.id,
            timestamp: new Date().toISOString(),
          });
          return { ...token, error: "GoogleIdTokenVerificationError" };
        }

        const dbAccount = await db
          .select()
          .from(accounts)
          .where(
            and(
              eq(accounts.provider, account.provider),
              eq(accounts.providerAccountId, account.providerAccountId)
            )
          )
          .limit(1);

        if (!dbAccount.length || dbAccount[0].userId !== user.id) {
          console.error("Account mismatch for user:", {
            userId: user.id,
            provider: account.provider,
            providerAccountId: account.providerAccountId,
            dbUserId: dbAccount[0]?.userId,
            timestamp: new Date().toISOString(),
          });
          return { ...token, error: "AccountMismatch" };
        }

        let accessToken = account.access_token;
        let accessTokenExpires = account.expires_at;
        if (account.expires_at && account.expires_at < Math.floor(Date.now() / 1000)) {
          console.warn("Access token expired for user:", { userId: user.id });
          try {
            if (!account.refresh_token) {
              console.error("No refresh token available to refresh access token", { userId: user.id });
              return { ...token, error: "NoRefreshToken" };
            }

            const params = new URLSearchParams();
            params.append("client_id", process.env.AUTH_GOOGLE_ID!);
            params.append("client_secret", process.env.AUTH_GOOGLE_SECRET!);
            params.append("refresh_token", account.refresh_token);
            params.append("grant_type", "refresh_token");

            const tokenResp = await fetch("https://oauth2.googleapis.com/token", {
              method: "POST",
              headers: { "Content-Type": "application/x-www-form-urlencoded" },
              body: params.toString(),
              signal: AbortSignal.timeout(10000),
            });

            if (!tokenResp.ok) {
              const body = await tokenResp.text().catch(() => "");
              console.error("Failed to refresh access token: token endpoint returned non-OK", {
                status: tokenResp.status,
                body,
                userId: user.id,
                timestamp: new Date().toISOString(),
              });
              return { ...token, error: "RefreshAccessTokenError" };
            }

            const refreshedTokens = await tokenResp.json();

            if (refreshedTokens.access_token) {
              const expiresAt = refreshedTokens.expires_in
                ? Math.floor(Date.now() / 1000) + Number(refreshedTokens.expires_in)
                : undefined;

              await db
                .update(accounts)
                .set({
                  access_token: refreshedTokens.access_token,
                  expires_at: expiresAt,
                  refresh_token: refreshedTokens.refresh_token || account.refresh_token,
                })
                .where(eq(accounts.id, dbAccount[0].id));

              accessToken = refreshedTokens.access_token;
              accessTokenExpires = expiresAt;
              console.log("Access token refreshed for user:", { userId: user.id });
            } else {
              console.error("Failed to refresh access token: No access token returned", {
                userId: user.id,
                timestamp: new Date().toISOString(),
              });
              return { ...token, error: "RefreshAccessTokenError" };
            }
          } catch (error) {
            console.error("Token refresh failed:", {
              error: error instanceof Error ? error.message : "Unknown error",
              userId: user.id,
              timestamp: new Date().toISOString(),
            });
            return { ...token, error: "RefreshAccessTokenError" };
          }
        }

        const role = user.role || "USER";
        clearStaleTokens().catch((error) =>
          console.error("Background clearStaleTokens failed:", error)
        );
        token.id = user.id;
        token.role = role;
        token.provider = account.provider;
        token.providerAccountId = account.providerAccountId;
        token.accessToken = accessToken;
        token.accessTokenExpires = accessTokenExpires;
        console.log("JWT token created:", {
          userId: user.id,
          role,
          provider: account.provider,
          timestamp: new Date().toISOString(),
        });
        return token;
      }

      if (trigger === "update" && session?.name && typeof session.name === "string" && session.name.length <= 255) {
        token.name = session.name;
        try {
          await setName(token.name!);
        } catch (error) {
          console.error("Failed to set user name:", {
            error: error instanceof Error ? error.message : "Unknown error",
            userId: token.id,
            timestamp: new Date().toISOString(),
          });
        }
      }

      if (token.exp && token.exp < Math.floor(Date.now() / 1000)) {
        console.error("JWT token expired for user:", {
          userId: token.id,
          timestamp: new Date().toISOString(),
        });
        return { ...token, error: "TokenExpired" };
      }

      return token;
    },

    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role;
        // console.log("Session created:", {
        //   userId: token.id,
        //   email: session.user.email,
        //   role: token.role,
        //   timestamp: new Date().toISOString(),
        // });
      } else {
        console.warn("No token provided to session callback", {
          timestamp: new Date().toISOString(),
        });
      }
      return session;
    },

    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        console.log("signIn callback (google) invoked", { email: user.email, providerAccountId: account.providerAccountId, timestamp: new Date().toISOString() });
        // If Google reports the email as verified, allow NextAuth to link the provider to an existing user.
        // This avoids the OAuthAccountNotLinked error for verified emails.
        if (profile && (profile as {email_verified?: boolean}).email_verified) {
          console.log("Google signIn: email verified, allowing provider linking for user", { email: user.email, timestamp: new Date().toISOString() });
          return true;
        }
        console.log("SignIn callback triggered for Google:", {
          userId: user.id,
          email: user.email,
          providerAccountId: account.providerAccountId,
          timestamp: new Date().toISOString(),
        });
        const existingUser = await db
          .select()
          .from(users)
          .where(eq(users.email, user.email!))
          .limit(1);

        if (existingUser.length > 0 && existingUser[0].id !== user.id) {
          console.warn("Found existing user with same email but different id. Attempting safe merge if possible.", {
            email: user.email,
            newProviderAccountId: account.providerAccountId,
            existingUserId: existingUser[0].id,
            newUserId: user.id,
            provider: account.provider,
            timestamp: new Date().toISOString(),
          });

          // Debug: log the provider profile and any provider account rows to help diagnose linking failures.
          try {
            console.log("signIn debug - provider profile:", { profile: typeof profile === 'object' ? profile : String(profile) });
          } catch (e) {
            console.log("signIn debug - failed to stringify profile");
          }

          // Check whether the existing user already has an account for this provider
          const existingProviderAccount = await db
            .select()
            .from(accounts)
            .where(
              and(
                eq(accounts.userId, existingUser[0].id),
                eq(accounts.provider, account.provider)
              )
            )
            .limit(1);

          if (existingProviderAccount.length === 0) {
            // Reassign the new provider account to the existing user and remove the duplicate user record.
            try {
              await db
                .update(accounts)
                .set({ userId: existingUser[0].id })
                .where(
                  and(
                    eq(accounts.provider, account.provider),
                    eq(accounts.providerAccountId, account.providerAccountId)
                  )
                );

              await db.delete(users).where(eq(users.id, user.id!));

              console.log("Merged newly created provider account into existing user", {
                existingUserId: existingUser[0].id,
                removedUserId: user.id,
                provider: account.provider,
                timestamp: new Date().toISOString(),
              });
              return true;
            } catch (error) {
              console.error("Failed to merge accounts automatically:", {
                error: error instanceof Error ? error.message : String(error),
                userId: user.id,
                existingUserId: existingUser[0].id,
                timestamp: new Date().toISOString(),
              });
              // Fall through to throw the original error to surface to the user
            }
          }

          // It's possible the provider account row exists but is linked to a different user (the one we just created).
          // Try to find the provider account row by provider and providerAccountId and reassign it to the existing user.
          const providerAccountRow = await db
            .select()
            .from(accounts)
            .where(
              and(
                eq(accounts.provider, account.provider),
                eq(accounts.providerAccountId, account.providerAccountId)
              )
            )
            .limit(1);

          if (providerAccountRow.length > 0 && providerAccountRow[0].userId !== existingUser[0].id) {
            try {
              await db
                .update(accounts)
                .set({ userId: existingUser[0].id })
                .where(eq(accounts.id, providerAccountRow[0].id));

              // Remove the duplicate user record that was created for the auth attempt.
              await db.delete(users).where(eq(users.id, user.id!));

              console.log("Reassigned existing provider account to existing user and removed duplicate user", {
                providerAccountId: providerAccountRow[0].id,
                existingUserId: existingUser[0].id,
                removedUserId: user.id,
                provider: account.provider,
                timestamp: new Date().toISOString(),
              });
              return true;
            } catch (error) {
              console.error("Failed to reassign provider account:", {
                error: error instanceof Error ? error.message : String(error),
                providerAccountId: providerAccountRow[0].id,
                existingUserId: existingUser[0].id,
                userId: user.id,
                timestamp: new Date().toISOString(),
              });
              // fall through to throw below
            }
          }

          console.error("OAuthAccountNotLinked error: existing account with same email is already linked to this provider", {
            email: user.email,
            existingUserId: existingUser[0].id,
            provider: account.provider,
            timestamp: new Date().toISOString(),
          });
          throw new Error(
            "Another account already exists with the same email address. Please sign in with the original account or contact support to merge accounts."
          );
        }
      }
      return true;
    },
  },
  events: {
    async signIn({ user, account }) {
      console.log("User signed in:", {
        userId: user.id,
        provider: account?.provider,
        timestamp: new Date().toISOString(),
      });
    },
    async signOut(message) {
      const userId = ("token" in message && message.token) ? message.token.id : "unknown";
      console.log("User signed out:", {
        userId,
        timestamp: new Date().toISOString(),
      });
    },
  },
});

export async function clearStaleTokens() {
  try {
    const currentTime = Math.floor(Date.now() / 1000);
    const staleAccounts = await db
      .select()
      .from(accounts)
      .where(lte(accounts.expires_at, currentTime));

    for (const account of staleAccounts) {
      try {
        const response = await fetch(
          `https://oauth2.googleapis.com/tokeninfo?access_token=${account.access_token}`,
          { signal: AbortSignal.timeout(5000) }
        );
        if (!response.ok) {
          await db.delete(accounts).where(eq(accounts.id, account.id));
          console.log("Removed stale account:", {
            userId: account.userId,
            timestamp: new Date().toISOString(),
          });
        }
      } catch (error) {
        console.error("Error checking token status:", {
          error: error instanceof Error ? error.message : "Unknown error",
          userId: account.userId,
          timestamp: new Date().toISOString(),
        });
        if (error instanceof Error && error.message.includes("Unauthorized")) {
          await db.delete(accounts).where(eq(accounts.id, account.id));
        }
      }
    }
  } catch (error) {
    console.error("Failed to clear stale tokens:", {
      error: error instanceof Error ? error.message : "Unknown error",
      timestamp: new Date().toISOString(),
    });
  }
}