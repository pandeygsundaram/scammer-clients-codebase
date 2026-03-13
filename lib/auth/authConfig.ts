// lib/auth/authConfig.ts
// NextAuth v5 (auth.js) configuration.
// The `auth` export is used BOTH as the session helper in server components
// AND as the middleware wrapper in middleware.ts.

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
import { normaliseAccountType } from "./routeMapping";

const AUTH_SECRET = process.env.AUTH_SECRET || "placeholder-secret-for-build-only";
const AUTH_GOOGLE_ID = process.env.AUTH_GOOGLE_ID || "placeholder-google-id-for-build-only";
const AUTH_GOOGLE_SECRET = process.env.AUTH_GOOGLE_SECRET || "placeholder-google-secret-for-build-only";
const DJANGO_BASE_URL = process.env.DJANGO_BASE_URL || "";
const DJANGO_REFRESH_PATH = process.env.DJANGO_REFRESH_PATH || "/api/token/refresh/";

/** Derive a normalised role key from the profile object */
function roleFromProfile(prof: any): string {
  if (!prof) return "default";
  if (prof.is_superuser) return "admin";
  if (prof.account_type?.length > 0) {
    return normaliseAccountType(prof.account_type[0].name);
  }
  if (prof.user_type && prof.user_type !== "Admin") {
    return normaliseAccountType(prof.user_type);
  }
  return "default";
}

const config = {
  trustHost: true,
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    verificationTokensTable: verificationToken,
  }) as unknown as Adapter,
  secret: AUTH_SECRET,
  session: {
    strategy: "jwt" as const,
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
        sameSite: "lax" as const,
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
        if (!credentials?.mobile || !credentials?.otp) return null;
        try {
          if (!DJANGO_BASE_URL) {
            console.error("DJANGO_BASE_URL not configured");
            return null;
          }
          const verifyUrl = `${DJANGO_BASE_URL.replace(/\/+$/, "")}/api/users/verify_login_otp/`;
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
            console.error("OTP verify non-OK", resp.status);
            return null;
          }

          const payload = await resp.json();
          if (!payload?.success || !payload?.data) return null;

          const profile = payload.data.profile_data || {};
          const userId = profile.id || crypto.randomUUID();

          // Ensure user exists in local DB
          try {
            const existing = await db
              .select()
              .from(users)
              .where(eq(users.id, userId))
              .limit(1);
            if (existing.length === 0) {
              await db.insert(users).values({
                id: userId,
                name: profile.full_name || profile.username || null,
                email: profile.email || `otp_${userId}@otp.local`,
                created_at: new Date(),
              } as any);
            }
          } catch (dbErr) {
            console.error("DB error during authorize:", dbErr);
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
    async jwt({ token, user, account, trigger, session }: any) {
      // Handle session.update() calls from the frontend
      if (trigger === "update" && session?.userProfile) {
        token.user = session.userProfile;
        token.role = roleFromProfile(session.userProfile);
        console.log("🔄 JWT updated via session.update(), role →", token.role);
        return token;
      }

      // Initial OTP login
      if (user?.accessToken) {
        token.id = user.id || token.id;
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;

        try {
          const parts = (user.accessToken as string).split(".");
          if (parts.length === 3) {
            const p = JSON.parse(Buffer.from(parts[1], "base64").toString("utf8"));
            if (p?.exp) token.accessTokenExpires = p.exp * 1000;
          }
        } catch {
          token.accessTokenExpires = Date.now() + 60 * 60 * 1000;
        }

        const profile = user.profile || {};
        token.user = profile;
        // ✅ Always store normalised role key — middleware reads this
        token.role = roleFromProfile(profile);

        console.log(
          "✅ OTP login — role →",
          token.role,
          "| raw →",
          profile?.account_type?.[0]?.name
        );

        // Persist to DB (unchanged from original)
        try {
          const userId = user.id || profile.id || crypto.randomUUID();
          let localUser: any = null;

          const found = await db.select().from(users).where(eq(users.id, userId)).limit(1);
          if (found.length > 0) {
            localUser = found[0];
          } else if (profile.email) {
            const foundByEmail = await db
              .select()
              .from(users)
              .where(eq(users.email, profile.email))
              .limit(1);
            if (foundByEmail.length > 0) localUser = foundByEmail[0];
          }

          if (!localUser) {
            await db.insert(users).values({
              id: userId,
              name: profile.full_name || profile.username || null,
              email: profile.email || `otp_${userId}@otp.local`,
              created_at: new Date(),
            } as any);
            const reFound = await db.select().from(users).where(eq(users.id, userId)).limit(1);
            localUser = reFound[0];
          }

          const existingAccount = await db
            .select()
            .from(accounts)
            .where(and(eq(accounts.provider, "django"), eq(accounts.providerAccountId, String(userId))))
            .limit(1);

          const tokenData = {
            userId: localUser.id,
            access_token: token.accessToken ? String(token.accessToken) : null,
            refresh_token: token.refreshToken ? String(token.refreshToken) : null,
            expires_at: token.accessTokenExpires
              ? Math.floor((token.accessTokenExpires as number) / 1000)
              : null,
          };

          if (existingAccount.length > 0) {
            await db.update(accounts).set(tokenData).where(eq(accounts.id, existingAccount[0].id));
          } else {
            await db.insert(accounts).values({
              id: crypto.randomUUID(),
              type: "credentials",
              provider: "django",
              providerAccountId: String(userId),
              ...tokenData,
            } as any);
          }
        } catch (err) {
          console.error("Failed to persist token to DB:", err);
        }

        return token;
      }

      // Google login
      if (account?.provider === "google") {
        const client = new OAuth2Client(AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET);
        try {
          const ticket = await client.verifyIdToken({
            idToken: account.id_token!,
            audience: AUTH_GOOGLE_ID,
          });
          const payload = ticket.getPayload();
          if (!payload || payload.email !== user.email) return null as any;
        } catch {
          return null as any;
        }

        const dbAccount = await db
          .select()
          .from(accounts)
          .where(and(eq(accounts.provider, account.provider), eq(accounts.providerAccountId, account.providerAccountId)))
          .limit(1);

        if (!dbAccount.length || dbAccount[0].userId !== user.id) return null as any;

        let accessToken = account.access_token;
        let accessTokenExpires = account.expires_at;

        if (account.expires_at && account.expires_at < Math.floor(Date.now() / 1000)) {
          if (!account.refresh_token) return null as any;
          try {
            const params = new URLSearchParams({
              client_id: AUTH_GOOGLE_ID,
              client_secret: AUTH_GOOGLE_SECRET,
              refresh_token: account.refresh_token,
              grant_type: "refresh_token",
            });
            const tokenResp = await fetch("https://oauth2.googleapis.com/token", {
              method: "POST",
              headers: { "Content-Type": "application/x-www-form-urlencoded" },
              body: params.toString(),
              signal: AbortSignal.timeout(10000),
            });
            if (!tokenResp.ok) return null as any;
            const refreshed = await tokenResp.json();
            if (refreshed.access_token) {
              const expiresAt = refreshed.expires_in
                ? Math.floor(Date.now() / 1000) + Number(refreshed.expires_in)
                : undefined;
              await db
                .update(accounts)
                .set({ access_token: refreshed.access_token, expires_at: expiresAt, refresh_token: refreshed.refresh_token || account.refresh_token })
                .where(eq(accounts.id, dbAccount[0].id));
              accessToken = refreshed.access_token;
              accessTokenExpires = expiresAt;
            } else {
              return null as any;
            }
          } catch {
            return null as any;
          }
        }

        clearStaleTokens().catch(console.error);
        token.id = user.id;
        token.role = (user as any).role ? normaliseAccountType((user as any).role) : "default";
        token.provider = account.provider;
        token.providerAccountId = account.providerAccountId;
        token.accessToken = accessToken;
        token.accessTokenExpires = accessTokenExpires;
        return token;
      }

      // Django token refresh
      if ((token as any).accessToken && (token as any).accessTokenExpires && Date.now() < (token as any).accessTokenExpires) {
        return token;
      }
      if ((token as any).refreshToken && DJANGO_BASE_URL) {
        try {
          const resp = await fetch(`${DJANGO_BASE_URL}${DJANGO_REFRESH_PATH}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refresh: (token as any).refreshToken }),
            signal: AbortSignal.timeout(10000),
          });
          if (resp.ok) {
            const refreshed = await resp.json();
            if (refreshed.access) {
              (token as any).accessToken = refreshed.access;
              try {
                const parts = refreshed.access.split(".");
                if (parts.length === 3) {
                  const p = JSON.parse(Buffer.from(parts[1], "base64").toString("utf8"));
                  if (p?.exp) (token as any).accessTokenExpires = p.exp * 1000;
                }
              } catch {
                (token as any).accessTokenExpires = Date.now() + 60 * 60 * 1000;
              }
              (token as any).refreshToken = refreshed.refresh ?? (token as any).refreshToken;
            }
          }
        } catch (e) {
          console.error("Django token refresh failed:", e);
        }
      }

      return token;
    },

    async session({ session, token }: any) {
      if (token) {
        session.user.id = token.id;
        // ✅ role is the normalised key — middleware reads session.user.role
        session.user.role = token.role;
        (session as any).accessToken = token.accessToken;
        (session as any).refreshToken = token.refreshToken;
        // Full profile stored here — middleware reads session.userProfile
        (session as any).userProfile = token.user || null;
      }
      return session;
    },

    async signIn({ user, account, profile }: any) {
      if (account?.provider === "google") {
        if (profile?.email_verified) return true;

        const existingUser = await db
          .select()
          .from(users)
          .where(eq(users.email, user.email!))
          .limit(1);

        if (existingUser.length > 0 && existingUser[0].id !== user.id) {
          const existingProviderAccount = await db
            .select()
            .from(accounts)
            .where(and(eq(accounts.userId, existingUser[0].id), eq(accounts.provider, account.provider)))
            .limit(1);

          if (existingProviderAccount.length === 0) {
            try {
              await db
                .update(accounts)
                .set({ userId: existingUser[0].id })
                .where(and(eq(accounts.provider, account.provider), eq(accounts.providerAccountId, account.providerAccountId)));
              await db.delete(users).where(eq(users.id, user.id!));
              return true;
            } catch (error) {
              console.error("Failed to merge accounts:", error);
            }
          }

          throw new Error("Another account already exists with the same email address.");
        }
      }
      return true;
    },
  },
  events: {
    async signIn({ user, account }: any) {
      console.log("User signed in:", { userId: user.id, provider: account?.provider });
    },
    async signOut(message: any) {
      const userId = message?.token?.id ?? "unknown";
      console.log("User signed out:", { userId });
    },
  },
};

export const { handlers, signIn, signOut, auth } = NextAuth(config);

export async function clearStaleTokens() {
  try {
    const currentTime = Math.floor(Date.now() / 1000);
    const staleAccounts = await db.select().from(accounts).where(lte(accounts.expires_at, currentTime));
    for (const account of staleAccounts) {
      try {
        const response = await fetch(
          `https://oauth2.googleapis.com/tokeninfo?access_token=${account.access_token}`,
          { signal: AbortSignal.timeout(5000) }
        );
        if (!response.ok) {
          await db.delete(accounts).where(eq(accounts.id, account.id));
        }
      } catch (error) {
        if (error instanceof Error && error.message.includes("Unauthorized")) {
          await db.delete(accounts).where(eq(accounts.id, account.id));
        }
      }
    }
  } catch (error) {
    console.error("Failed to clear stale tokens:", error);
  }
}