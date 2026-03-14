// // lib/auth/authConfig.ts - FIXED WITH SESSION UPDATE SUPPORT
// import type { Adapter } from "next-auth/adapters";
// import NextAuth from "next-auth";
// import Google from "next-auth/providers/google";
// import Credentials from "next-auth/providers/credentials";
// import { DrizzleAdapter } from "@auth/drizzle-adapter";
// import { OAuth2Client } from "google-auth-library";
// import { and, eq, lte } from "drizzle-orm";
// import { users, accounts, verificationToken } from "../db/schema";
// import { JWT } from "next-auth/jwt";
// import { AdapterSession } from "next-auth/adapters";
// import { db } from "../db/db";

// const AUTH_SECRET = process.env.AUTH_SECRET || 'placeholder-secret-for-build-only';
// const AUTH_GOOGLE_ID = process.env.AUTH_GOOGLE_ID || 'placeholder-google-id-for-build-only';
// const AUTH_GOOGLE_SECRET = process.env.AUTH_GOOGLE_SECRET || 'placeholder-google-secret-for-build-only';
// const DJANGO_BASE_URL = process.env.DJANGO_BASE_URL || "";
// const DJANGO_REFRESH_PATH = process.env.DJANGO_REFRESH_PATH || "/api/token/refresh/";

// export const { handlers, signIn, signOut, auth } = NextAuth({
//   trustHost: true,
//   adapter: DrizzleAdapter(db, {
//     usersTable: users,
//     accountsTable: accounts,
//     verificationTokensTable: verificationToken,
//   }) as unknown as Adapter,
//   secret: AUTH_SECRET,
//   session: {
//     strategy: "jwt",
//     maxAge: 30 * 24 * 60 * 60,
//     updateAge: 24 * 60 * 60,
//   },
//   cookies: {
//     sessionToken: {
//       name: process.env.NODE_ENV === "production" ? "__Secure-next-auth.session-token" : "next-auth.session-token",
//       options: {
//         httpOnly: true,
//         secure: process.env.NODE_ENV === "production",
//         sameSite: "lax",
//         path: "/",
//       },
//     },
//   },
//   pages: {
//     signIn: "/auth/login",
//     verifyRequest: "/auth/success",
//     error: "/auth/error",
//   },
//   providers: [
//     Credentials({
//       name: "OTP",
//       credentials: {
//         mobile: { label: "Mobile", type: "text" },
//         otp: { label: "OTP", type: "text" },
//       },
//       async authorize(credentials) {
//         if (!credentials || !credentials.mobile || !credentials.otp) return null;
//         try {
//           if (!DJANGO_BASE_URL) {
//             console.error('DJANGO_BASE_URL is not configured; cannot verify OTP');
//             return null;
//           }

//           const loginUrl = `${DJANGO_BASE_URL.replace(/\/+$/, '')}/api/users/verify_login_otp/`;
//           const resp = await fetch(loginUrl, {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({ mobile: credentials.mobile, otp: credentials.otp }),
//             signal: AbortSignal.timeout(10000),
//           });

//           if (!resp.ok) {
//             const body = await resp.text().catch(() => "");
//             console.error("OTP login proxy returned non-OK", { status: resp.status, body });
//             return null;
//           }

//           const payload = await resp.json();
//           if (!payload?.success || !payload?.data) return null;

//           const profile = payload.data.profile_data || payload.data || {};
//           const userId = profile.id || crypto.randomUUID();
//           const isNewUser = payload.data?.is_new_user === true;

//           return {
//             id: userId,
//             name: profile.full_name || profile.username || credentials.mobile,
//             email: profile.email || null,
//             mobile: profile.mobile || credentials.mobile,
//             accessToken: payload.data.token,
//             refreshToken: payload.data.refresh_token,
//             profile,
//             isNewUser,
//           } as any;
//         } catch (error) {
//           console.error("OTP authorize error:", error);
//           return null;
//         }
//       },
//     }),
//   ],
//   callbacks: {
//     async jwt({ token, user, account, trigger, session }) {
//       // ✅ NEW: Handle session updates (triggered from frontend via update())
//       if (trigger === "update" && session?.userProfile) {
//         console.log('🔄 JWT callback triggered by session update:', session.userProfile);

//         // Update token with new profile data
//         token.user = session.userProfile;

//         // Update role based on new profile
//         const prof = session.userProfile;
//         if (prof.is_superuser) {
//           token.role = 'ADMIN';
//         } else if (prof.user_type && prof.user_type !== 'Admin') {
//           // ✅ FIX: Don't uppercase, use the actual user_type value
//           token.role = prof.user_type;
//         } else if (prof.account_type && prof.account_type.length > 0) {
//           // ✅ FIX: Use account_type name if available
//           token.role = prof.account_type[0].name;
//         } else {
//           token.role = 'USER';
//         }

//         console.log('✅ Token updated with new profile:', {
//           userId: token.id,
//           newRole: token.role,
//           accountTypes: prof.account_type?.map((at: any) => at.name),
//           department: prof.department?.name,
//           subDepartment: prof.sub_department?.name,
//         });

//         return token;
//       }

//       // Initial login with OTP
//       if (user && (user as any).accessToken) {
//         token.id = (user as any).id || token.id;
//         token.accessToken = (user as any).accessToken;
//         token.refreshToken = (user as any).refreshToken;
//         token.isNewUser = (user as any).isNewUser === true;
//         try {
//           const parts = (token.accessToken as string || "").split('.');
//           if (parts.length === 3) {
//             const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
//             if (payload && payload.exp) {
//               token.accessTokenExpires = payload.exp * 1000;
//             }
//           }
//         } catch (e) {
//           token.accessTokenExpires = Date.now() + 60 * 60 * 1000;
//         }
//         token.user = (user as any).profile || null;

//         // ✅ FIX: Better role handling for initial login
//         try {
//           const prof = (user as any).profile || {};
//           if (prof.is_superuser) {
//             token.role = 'ADMIN';
//           } else if (prof.account_type && prof.account_type.length > 0) {
//             // Use account_type if available
//             token.role = prof.account_type[0].name;
//           } else if (prof.user_type && prof.user_type !== 'Admin') {
//             // Only use user_type if it's not the default "Admin"
//             token.role = prof.user_type;
//           } else {
//             // Default to USER for new users (they'll update during onboarding)
//             token.role = 'USER';
//           }
//         } catch (e) {
//           token.role = 'USER';
//         }

//         return token;
//       }

//       // Google login flow (unchanged)
//       if (account && account.provider === "google") {
//         console.log("JWT callback triggered for Google:", {
//           userId: user.id,
//           providerAccountId: account.providerAccountId,
//           email: user.email,
//           timestamp: new Date().toISOString(),
//         });

//         const client = new OAuth2Client(AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET);
//         try {
//           const ticket = await client.verifyIdToken({
//             idToken: account.id_token!,
//             audience: AUTH_GOOGLE_ID,
//           });
//           const payload = ticket.getPayload();
//           if (!payload || payload.email !== user.email) {
//             console.error("Google ID token verification failed: Invalid claims");
//             return null;
//           }
//         } catch (error) {
//           console.error("Google ID token verification failed:", error);
//           return null;
//         }

//         const dbAccount = await db
//           .select()
//           .from(accounts)
//           .where(
//             and(
//               eq(accounts.provider, account.provider),
//               eq(accounts.providerAccountId, account.providerAccountId)
//             )
//           )
//           .limit(1);

//         if (!dbAccount.length || dbAccount[0].userId !== user.id) {
//           console.error("Account mismatch for user:", user.id);
//           return null;
//         }

//         let accessToken = account.access_token;
//         let accessTokenExpires = account.expires_at;
//         if (account.expires_at && account.expires_at < Math.floor(Date.now() / 1000)) {
//           console.warn("Access token expired for user:", { userId: user.id });
//           try {
//             if (!account.refresh_token) {
//               console.error("No refresh token available");
//               return null;
//             }

//             const params = new URLSearchParams();
//             params.append("client_id", AUTH_GOOGLE_ID);
//             params.append("client_secret", AUTH_GOOGLE_SECRET);
//             params.append("refresh_token", account.refresh_token);
//             params.append("grant_type", "refresh_token");

//             const tokenResp = await fetch("https://oauth2.googleapis.com/token", {
//               method: "POST",
//               headers: { "Content-Type": "application/x-www-form-urlencoded" },
//               body: params.toString(),
//               signal: AbortSignal.timeout(10000),
//             });

//             if (!tokenResp.ok) {
//               console.error("Failed to refresh access token");
//               return null;
//             }

//             const refreshedTokens = await tokenResp.json();

//             if (refreshedTokens.access_token) {
//               const expiresAt = refreshedTokens.expires_in
//                 ? Math.floor(Date.now() / 1000) + Number(refreshedTokens.expires_in)
//                 : undefined;

//               await db
//                 .update(accounts)
//                 .set({
//                   access_token: refreshedTokens.access_token,
//                   expires_at: expiresAt,
//                   refresh_token: refreshedTokens.refresh_token || account.refresh_token,
//                 })
//                 .where(eq(accounts.id, dbAccount[0].id));

//               accessToken = refreshedTokens.access_token;
//               accessTokenExpires = expiresAt;
//               console.log("Access token refreshed for user:", { userId: user.id });
//             } else {
//               console.error("Failed to refresh access token: No token returned");
//               return null;
//             }
//           } catch (error) {
//             console.error("Token refresh failed:", error);
//             return null;
//           }
//         }

//         const role = user.role || "USER";
//         clearStaleTokens().catch((error) =>
//           console.error("Background clearStaleTokens failed:", error)
//         );
//         token.id = user.id;
//         token.role = role;
//         token.provider = account.provider;
//         token.providerAccountId = account.providerAccountId;
//         token.accessToken = accessToken;
//         token.accessTokenExpires = accessTokenExpires;
//         return token;
//       }

//       // Token refresh for Django tokens
//       if ((token as any).accessToken && (token as any).accessTokenExpires && Date.now() < (token as any).accessTokenExpires) {
//         return token;
//       }

//       if ((token as any).refreshToken) {
//         try {
//           if (!DJANGO_BASE_URL) return token;
//           const resp = await fetch(`${DJANGO_BASE_URL}${DJANGO_REFRESH_PATH}`, {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify({ refresh: (token as any).refreshToken }),
//             signal: AbortSignal.timeout(10000),
//           });
//           if (!resp.ok) {
//             console.warn('Django refresh returned non-ok', resp.status);
//             return token;
//           }
//           const refreshed = await resp.json();
//           if (refreshed.access) {
//             (token as any).accessToken = refreshed.access;
//             try {
//               const parts = refreshed.access.split('.');
//               if (parts.length === 3) {
//                 const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
//                 if (payload && payload.exp) {
//                   (token as any).accessTokenExpires = payload.exp * 1000;
//                 }
//               }
//             } catch (e) {
//               (token as any).accessTokenExpires = Date.now() + 60 * 60 * 1000;
//             }
//             (token as any).refreshToken = refreshed.refresh ?? (token as any).refreshToken;
//             return token;
//           }
//         } catch (e) {
//           console.error('Refresh access token failed', e);
//         }
//       }

//       return token;
//     },

//     async session({ session, token }) {
//       if (token) {
//         session.user.id = token.id;
//         session.user.role = token.role;
//         (session.user as any).isNewUser = (token as any).isNewUser === true;
//         (session as any).accessToken = (token as any).accessToken;
//         (session as any).refreshToken = (token as any).refreshToken;
//         (session as any).userProfile = (token as any).user || null;
//       } else {
//         console.warn("No token provided to session callback");
//       }
//       return session;
//     },

//     async signIn({ user, account, profile }) {
//       if (account?.provider === "google") {
//         console.log("signIn callback (google) invoked", { email: user.email });
//         if (profile && (profile as { email_verified?: boolean }).email_verified) {
//           return true;
//         }

//         const existingUser = await db
//           .select()
//           .from(users)
//           .where(eq(users.email, user.email!))
//           .limit(1);

//         if (existingUser.length > 0 && existingUser[0].id !== user.id) {
//           console.warn("Found existing user with same email");

//           const existingProviderAccount = await db
//             .select()
//             .from(accounts)
//             .where(
//               and(
//                 eq(accounts.userId, existingUser[0].id),
//                 eq(accounts.provider, account.provider)
//               )
//             )
//             .limit(1);

//           if (existingProviderAccount.length === 0) {
//             try {
//               await db
//                 .update(accounts)
//                 .set({ userId: existingUser[0].id })
//                 .where(
//                   and(
//                     eq(accounts.provider, account.provider),
//                     eq(accounts.providerAccountId, account.providerAccountId)
//                   )
//                 );

//               await db.delete(users).where(eq(users.id, user.id!));
//               console.log("Merged accounts successfully");
//               return true;
//             } catch (error) {
//               console.error("Failed to merge accounts:", error);
//             }
//           }

//           const providerAccountRow = await db
//             .select()
//             .from(accounts)
//             .where(
//               and(
//                 eq(accounts.provider, account.provider),
//                 eq(accounts.providerAccountId, account.providerAccountId)
//               )
//             )
//             .limit(1);

//           if (providerAccountRow.length > 0 && providerAccountRow[0].userId !== existingUser[0].id) {
//             try {
//               await db
//                 .update(accounts)
//                 .set({ userId: existingUser[0].id })
//                 .where(eq(accounts.id, providerAccountRow[0].id));

//               await db.delete(users).where(eq(users.id, user.id!));
//               console.log("Reassigned provider account successfully");
//               return true;
//             } catch (error) {
//               console.error("Failed to reassign provider account:", error);
//             }
//           }

//           throw new Error(
//             "Another account already exists with the same email address. Please sign in with the original account or contact support."
//           );
//         }
//       }
//       return true;
//     },
//   },
  // events: {
  //   async signIn({ user, account }) {
  //     console.log("User signed in:", {
  //       userId: user.id,
  //       provider: account?.provider,
  //       timestamp: new Date().toISOString(),
  //     });
  //   },
  //   async signOut(message: { token?: JWT | null; session?: void | AdapterSession | null | undefined }) {
  //     const userId = "token" in message && message.token ? message.token.id : "unknown";
  //     console.log("User signed out:", {
  //       userId,
  //       timestamp: new Date().toISOString(),
  //     });
  //   },
  // },
// });

// export async function clearStaleTokens() {
//   try {
//     const currentTime = Math.floor(Date.now() / 1000);
//     const staleAccounts = await db
//       .select()
//       .from(accounts)
//       .where(lte(accounts.expires_at, currentTime));

//     for (const account of staleAccounts) {
//       try {
//         const response = await fetch(
//           `https://oauth2.googleapis.com/tokeninfo?access_token=${account.access_token}`,
//           { signal: AbortSignal.timeout(5000) }
//         );
//         if (!response.ok) {
//           await db.delete(accounts).where(eq(accounts.id, account.id));
//           console.log("Removed stale account:", { userId: account.userId });
//         }
//       } catch (error) {
//         console.error("Error checking token status:", error);
//         if (error instanceof Error && error.message.includes("Unauthorized")) {
//           await db.delete(accounts).where(eq(accounts.id, account.id));
//         }
//       }
//     }
//   } catch (error) {
//     console.error("Failed to clear stale tokens:", error);
//   }
// }

// lib/auth/authConfig.ts

import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

const AUTH_SECRET = process.env.AUTH_SECRET!;
const DJANGO_BASE_URL = process.env.DJANGO_BASE_URL!;

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,

  secret: AUTH_SECRET,

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },

  pages: {
    signIn: "/auth/login",
    error: "/auth/error",
  },

  providers: [
    Credentials({
      name: "OTP",
      credentials: {
        mobile: { label: "Mobile", type: "text" },
        otp: { label: "OTP", type: "text" },
      },

      async authorize(credentials) {
        if (!credentials?.mobile || !credentials?.otp) return null;

        try {
          const response = await fetch(
            `${DJANGO_BASE_URL}/api/users/verify_login_otp/`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                mobile: credentials.mobile,
                otp: credentials.otp,
              }),
            },
          );

          if (!response.ok) return null;

          const payload = await response.json();

          if (!payload?.success) return null;

          const profile = payload.data.profile_data || {};

          return {
            id: profile.id,
            name: profile.full_name || credentials.mobile,
            email: profile.email || null,
            mobile: profile.mobile || credentials.mobile,

            accessToken: payload.data.token,
            refreshToken: payload.data.refresh_token,

            profile,
            isNewUser: payload.data?.is_new_user === true,
          } as any;
        } catch (error) {
          console.error("OTP login error:", error);
          return null;
        }
      },
    }),
  ],

  callbacks: {
    /**
     * JWT callback
     */
    async jwt({ token, user, trigger, session }) {
      // Initial login
      if (user) {
        token.id = (user as any).id;
        token.accessToken = (user as any).accessToken;
        token.refreshToken = (user as any).refreshToken;
        token.profile = (user as any).profile;
        token.isNewUser = (user as any).isNewUser;

        const profile = (user as any).profile || {};

        if (profile?.is_superuser) {
          token.role = "ADMIN";
        } else if (profile?.account_type?.length) {
          token.role = profile.account_type[0].name;
        } else if (profile?.user_type) {
          token.role = profile.user_type;
        } else {
          token.role = "USER";
        }
      }

      // Session update
      if (trigger === "update" && session?.profile) {
        token.profile = session.profile;
      }

      return token;
    },

    /**
     * Session callback
     */
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;

        (session.user as any).isNewUser = token.isNewUser;
      }

      (session as any).accessToken = token.accessToken;
      (session as any).refreshToken = token.refreshToken;
      (session as any).profile = token.profile;

      return session;
    },
  },

  events: {
    async signIn({ user, account }) {
      console.log("User signed in:", {
        userId: user.id,
        provider: account?.provider,
      });
    },

    async signOut({ token }: any) {
      console.log("User signed out:", {
        userId: token?.id,
      });
    },
  },
});
