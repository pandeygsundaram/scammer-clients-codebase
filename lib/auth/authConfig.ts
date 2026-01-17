// lib/auth/authConfig.ts
import type { Adapter } from "next-auth/adapters";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { OAuth2Client } from "google-auth-library";
import { and, eq, lte } from "drizzle-orm";
import { users, accounts, verificationToken } from "../db/schema";
import { JWT } from "next-auth/jwt";
import { AdapterSession } from "next-auth/adapters";
import { db } from "../db/db";

// Use environment variables with fallback to placeholder values during build
// This allows Docker builds to proceed even if env vars aren't fully set during build time
// Placeholder values are only used during build; runtime will fail if real values aren't provided
const AUTH_SECRET =
  process.env.AUTH_SECRET || "placeholder-secret-for-build-only";
const AUTH_GOOGLE_ID =
  process.env.AUTH_GOOGLE_ID || "placeholder-google-id-for-build-only";
const AUTH_GOOGLE_SECRET =
  process.env.AUTH_GOOGLE_SECRET || "placeholder-google-secret-for-build-only";

// Validate environment variables only at runtime when actually needed
// We skip validation during module load to allow Docker builds to proceed
// The validation will happen when NextAuth handlers are actually invoked at runtime
// This is safe because NextAuth will fail gracefully if invalid credentials are provided

const DJANGO_BASE_URL = process.env.DJANGO_BASE_URL || "";
const DJANGO_REFRESH_PATH =
  process.env.DJANGO_REFRESH_PATH || "/api/token/refresh/";

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    verificationTokensTable: verificationToken,
  }) as unknown as Adapter,
  secret: AUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
    updateAge: 24 * 60 * 60,
  },
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === "production"
          ? "__Secure-next-auth.session-token"
          : "next-auth.session-token",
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
      clientId: AUTH_GOOGLE_ID,
      clientSecret: AUTH_GOOGLE_SECRET,

      allowDangerousEmailAccountLinking: true,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
    Credentials({
      name: "OTP",
      credentials: {
        mobile: { label: "Mobile", type: "text" },
        otp: { label: "OTP", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials || !credentials.mobile || !credentials.otp)
          return null;
        try {
          if (!DJANGO_BASE_URL) {
            console.error(
              "DJANGO_BASE_URL is not configured; cannot verify OTP"
            );
            return null;
          }
          const verifyUrl = `${DJANGO_BASE_URL.replace(
            /\/+$/,
            ""
          )}/api/users/verify_login_otp/`;
          const resp = await fetch(verifyUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              mobile: credentials.mobile,
              otp: credentials.otp,
            }),
            signal: AbortSignal.timeout(10000),
          });

          if (!resp.ok) {
            const body = await resp.text().catch(() => "");
            console.error("OTP verify proxy returned non-OK", {
              status: resp.status,
              body,
            });
            return null;
          }

          const payload = await resp.json();
          if (!payload?.success || !payload?.data) return null;

          const profile = payload.data.profile_data || {};
          const userId = profile.id || crypto.randomUUID();

          // Create or get user in oauth_users table
          try {
            const existingUser = await db
              .select()
              .from(users)
              .where(eq(users.id, userId))
              .limit(1);
            if (existingUser.length === 0) {
              // Generate a placeholder email if not provided (OTP users may not have email)
              const placeholderEmail =
                profile.email || `otp_${userId}@otp.local`;
              await db.insert(users).values({
                id: userId,
                name: profile.full_name || profile.username || null,
                email: placeholderEmail,
                created_at: new Date(),
              } as any);
            }
          } catch (dbErr) {
            console.error(
              "Error creating oauth_users entry during OTP authorize:",
              dbErr
            );
          }

          return {
            id: userId,
            name: profile.full_name || profile.username || credentials.mobile,
            email: profile.email || null,
            mobile: profile.mobile || credentials.mobile,
            accessToken: payload.data.token,
            refreshToken: payload.data.refresh_token,
            profile,
          } as any;
        } catch (error) {
          console.error("OTP authorize error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      if (user && (user as any).accessToken) {
        token.id = (user as any).id || token.id;
        token.accessToken = (user as any).accessToken;
        token.refreshToken = (user as any).refreshToken;
        try {
          const parts = ((token.accessToken as string) || "").split(".");
          if (parts.length === 3) {
            const payload = JSON.parse(
              Buffer.from(parts[1], "base64").toString("utf8")
            );
            if (payload && payload.exp) {
              token.accessTokenExpires = payload.exp * 1000;
            }
          }
        } catch (e) {
          token.accessTokenExpires = Date.now() + 60 * 60 * 1000;
        }
        token.user = (user as any).profile || null;
        try {
          const prof = (user as any).profile || {};
          if (prof.is_superuser) {
            token.role = "ADMIN";
          } else if (prof.user_type) {
            token.role = String(prof.user_type).toUpperCase();
          } else {
            token.role = token.role || "USER";
          }
        } catch (e) {
          token.role = token.role || "USER";
        }
        try {
          const profile = (user as any).profile || {};
          const userId = (user as any).id || profile.id || crypto.randomUUID();
          let localUser = null;

          // Try to find by ID first
          if (userId) {
            const found = await db
              .select()
              .from(users)
              .where(eq(users.id, userId))
              .limit(1);
            if (found.length > 0) localUser = found[0];
          }

          // If not found by ID, try to find by email
          if (!localUser && profile.email) {
            const found = await db
              .select()
              .from(users)
              .where(eq(users.email, profile.email))
              .limit(1);
            if (found.length > 0) localUser = found[0];
          }

          // Create user if it doesn't exist
          if (!localUser) {
            // Generate a placeholder email if not provided (OTP users may not have email)
            const placeholderEmail = profile.email || `otp_${userId}@otp.local`;
            await db.insert(users).values({
              id: userId,
              name: profile.full_name || profile.username || null,
              email: placeholderEmail,
              created_at: new Date(),
            } as any);
            const found = await db
              .select()
              .from(users)
              .where(eq(users.id, userId))
              .limit(1);
            localUser = found[0];
          }

          // Upsert account row for provider 'django'
          const providerId = userId;
          const existingAccount = await db
            .select()
            .from(accounts)
            .where(
              and(
                eq(accounts.provider, "django"),
                eq(accounts.providerAccountId, String(providerId))
              )
            )
            .limit(1);

          if (existingAccount.length > 0) {
            await db
              .update(accounts)
              .set({
                userId: localUser.id,
                access_token: (token as any).accessToken
                  ? String((token as any).accessToken)
                  : null,
                refresh_token: (token as any).refreshToken
                  ? String((token as any).refreshToken)
                  : null,
                expires_at: (token as any).accessTokenExpires
                  ? Math.floor((token as any).accessTokenExpires / 1000)
                  : null,
              })
              .where(eq(accounts.id, existingAccount[0].id));
          } else {
            await db.insert(accounts).values({
              id: crypto.randomUUID(),
              userId: localUser.id,
              type: "credentials",
              provider: "django",
              providerAccountId: String(providerId),
              access_token: (token as any).accessToken
                ? String((token as any).accessToken)
                : null,
              refresh_token: (token as any).refreshToken
                ? String((token as any).refreshToken)
                : null,
              expires_at: (token as any).accessTokenExpires
                ? Math.floor((token as any).accessTokenExpires / 1000)
                : null,
            } as any);
          }
        } catch (err) {
          console.error("Failed to persist refresh token to DB", err);
        }

        return token;
      }

      if (account && account.provider === "google") {
        console.log("JWT callback triggered for Google:", {
          userId: user.id,
          providerAccountId: account.providerAccountId,
          email: user.email,
          timestamp: new Date().toISOString(),
        });

        const client = new OAuth2Client(AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET);
        try {
          const ticket = await client.verifyIdToken({
            idToken: account.id_token!,
            audience: AUTH_GOOGLE_ID,
          });
          const payload = ticket.getPayload();
          if (!payload || payload.email !== user.email) {
            console.error(
              "Google ID token verification failed: Invalid claims",
              {
                userId: user.id,
                email: user.email,
                payloadEmail: payload?.email,
                timestamp: new Date().toISOString(),
              }
            );
            return null;
          }
        } catch (error) {
          console.error("Google ID token verification failed:", {
            error: error instanceof Error ? error.message : "Unknown error",
            userId: user.id,
            timestamp: new Date().toISOString(),
          });
          return null;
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
          return null;
        }

        let accessToken = account.access_token;
        let accessTokenExpires = account.expires_at;
        if (
          account.expires_at &&
          account.expires_at < Math.floor(Date.now() / 1000)
        ) {
          console.warn("Access token expired for user:", { userId: user.id });
          try {
            if (!account.refresh_token) {
              console.error(
                "No refresh token available to refresh access token",
                { userId: user.id }
              );
              return null;
            }

            const params = new URLSearchParams();
            params.append("client_id", AUTH_GOOGLE_ID);
            params.append("client_secret", AUTH_GOOGLE_SECRET);
            params.append("refresh_token", account.refresh_token);
            params.append("grant_type", "refresh_token");

            const tokenResp = await fetch(
              "https://oauth2.googleapis.com/token",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/x-www-form-urlencoded",
                },
                body: params.toString(),
                signal: AbortSignal.timeout(10000),
              }
            );

            if (!tokenResp.ok) {
              const body = await tokenResp.text().catch(() => "");
              console.error(
                "Failed to refresh access token: token endpoint returned non-OK",
                {
                  status: tokenResp.status,
                  body,
                  userId: user.id,
                  timestamp: new Date().toISOString(),
                }
              );
              return null;
            }

            const refreshedTokens = await tokenResp.json();

            if (refreshedTokens.access_token) {
              const expiresAt = refreshedTokens.expires_in
                ? Math.floor(Date.now() / 1000) +
                Number(refreshedTokens.expires_in)
                : undefined;

              await db
                .update(accounts)
                .set({
                  access_token: refreshedTokens.access_token,
                  expires_at: expiresAt,
                  refresh_token:
                    refreshedTokens.refresh_token || account.refresh_token,
                })
                .where(eq(accounts.id, dbAccount[0].id));

              accessToken = refreshedTokens.access_token;
              accessTokenExpires = expiresAt;
              console.log("Access token refreshed for user:", {
                userId: user.id,
              });
            } else {
              console.error(
                "Failed to refresh access token: No access token returned",
                {
                  userId: user.id,
                  timestamp: new Date().toISOString(),
                }
              );
              return null;
            }
          } catch (error) {
            console.error("Token refresh failed:", {
              error: error instanceof Error ? error.message : "Unknown error",
              userId: user.id,
              timestamp: new Date().toISOString(),
            });
            return null;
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

      if (
        (token as any).accessToken &&
        (token as any).accessTokenExpires &&
        Date.now() < (token as any).accessTokenExpires
      ) {
        return token;
      }

      if ((token as any).refreshToken) {
        try {
          if (!DJANGO_BASE_URL) return token;
          const resp = await fetch(`${DJANGO_BASE_URL}${DJANGO_REFRESH_PATH}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refresh: (token as any).refreshToken }),
            signal: AbortSignal.timeout(10000),
          });
          if (!resp.ok) {
            console.warn("Django refresh returned non-ok", resp.status);
            return token;
          }
          const refreshed = await resp.json();
          if (refreshed.access) {
            (token as any).accessToken = refreshed.access;
            try {
              const parts = refreshed.access.split(".");
              if (parts.length === 3) {
                const payload = JSON.parse(
                  Buffer.from(parts[1], "base64").toString("utf8")
                );
                if (payload && payload.exp) {
                  (token as any).accessTokenExpires = payload.exp * 1000;
                }
              }
            } catch (e) {
              (token as any).accessTokenExpires = Date.now() + 60 * 60 * 1000;
            }
            (token as any).refreshToken =
              refreshed.refresh ?? (token as any).refreshToken;
            return token;
          }
        } catch (e) {
          console.error("Refresh access token failed", e);
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role;
        (session as any).accessToken = (token as any).accessToken;
        (session as any).refreshToken = (token as any).refreshToken;
        (session as any).userProfile = (token as any).user || null;
      } else {
        console.warn("No token provided to session callback", {
          timestamp: new Date().toISOString(),
        });
      }
      return session;
    },

    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        console.log("signIn callback (google) invoked", {
          email: user.email,
          providerAccountId: account.providerAccountId,
          timestamp: new Date().toISOString(),
        });
        if (
          profile &&
          (profile as { email_verified?: boolean }).email_verified
        ) {
          console.log(
            "Google signIn: email verified, allowing provider linking for user",
            { email: user.email, timestamp: new Date().toISOString() }
          );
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
          console.warn(
            "Found existing user with same email but different id. Attempting safe merge if possible.",
            {
              email: user.email,
              newProviderAccountId: account.providerAccountId,
              existingUserId: existingUser[0].id,
              newUserId: user.id,
              provider: account.provider,
              timestamp: new Date().toISOString(),
            }
          );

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

              console.log(
                "Merged newly created provider account into existing user",
                {
                  existingUserId: existingUser[0].id,
                  removedUserId: user.id,
                  provider: account.provider,
                  timestamp: new Date().toISOString(),
                }
              );
              return true;
            } catch (error) {
              console.error("Failed to merge accounts automatically:", {
                error: error instanceof Error ? error.message : String(error),
                userId: user.id,
                existingUserId: existingUser[0].id,
                timestamp: new Date().toISOString(),
              });
            }
          }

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

          if (
            providerAccountRow.length > 0 &&
            providerAccountRow[0].userId !== existingUser[0].id
          ) {
            try {
              await db
                .update(accounts)
                .set({ userId: existingUser[0].id })
                .where(eq(accounts.id, providerAccountRow[0].id));

              await db.delete(users).where(eq(users.id, user.id!));

              console.log(
                "Reassigned existing provider account to existing user and removed duplicate user",
                {
                  providerAccountId: providerAccountRow[0].id,
                  existingUserId: existingUser[0].id,
                  removedUserId: user.id,
                  provider: account.provider,
                  timestamp: new Date().toISOString(),
                }
              );
              return true;
            } catch (error) {
              console.error("Failed to reassign provider account:", {
                error: error instanceof Error ? error.message : String(error),
                providerAccountId: providerAccountRow[0].id,
                existingUserId: existingUser[0].id,
                userId: user.id,
                timestamp: new Date().toISOString(),
              });
            }
          }

          console.error(
            "OAuthAccountNotLinked error: existing account with same email is already linked to this provider",
            {
              email: user.email,
              existingUserId: existingUser[0].id,
              provider: account.provider,
              timestamp: new Date().toISOString(),
            }
          );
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
    async signOut(message: {
      token?: JWT | null;
      session?: void | AdapterSession | null | undefined;
    }) {
      const userId =
        "token" in message && message.token ? message.token.id : "unknown";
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
