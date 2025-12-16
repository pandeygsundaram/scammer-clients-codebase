import type { Adapter } from "next-auth/adapters";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { OAuth2Client } from "google-auth-library";
import { JWT } from "next-auth/jwt";
import { AdapterSession } from "next-auth/adapters";

const requiredEnvVars = ["AUTH_SECRET", "AUTH_GOOGLE_ID", "AUTH_GOOGLE_SECRET"];
requiredEnvVars.forEach((varName) => {
  if (!process.env[varName]) {
    throw new Error(`Environment variable ${varName} is missing`);
  }
});

const DJANGO_BASE_URL = process.env.DJANGO_BASE_URL || "";
const DJANGO_REFRESH_PATH = process.env.DJANGO_REFRESH_PATH || "/api/token/refresh/";

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  // REMOVE the adapter - not needed for JWT sessions
  // adapter: DrizzleAdapter(db, {...}) as unknown as Adapter,
  secret: process.env.AUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, 
    updateAge: 24 * 60 * 60,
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
        if (!credentials || !credentials.mobile || !credentials.otp) return null;
        
        try {
          if (!DJANGO_BASE_URL) {
            console.error('DJANGO_BASE_URL is not configured; cannot verify OTP');
            return null;
          }
          
          const verifyUrl = `${DJANGO_BASE_URL.replace(/\/+$/, '')}/api/users/verify_login_otp/`;
          const resp = await fetch(verifyUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mobile: credentials.mobile, otp: credentials.otp }),
            signal: AbortSignal.timeout(10000),
          });

          if (!resp.ok) {
            const body = await resp.text().catch(() => "");
            console.error("OTP verify proxy returned non-OK", { status: resp.status, body });
            return null;
          }

          const payload = await resp.json();
          if (!payload?.success || !payload?.data) return null;

          const profile = payload.data.profile_data || {};
          const userId = profile.id || crypto.randomUUID();

          return {
            id: userId,
            name: profile.full_name || profile.username || credentials.mobile,
            email: profile.email || `otp_${userId}@otp.local`,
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
    async jwt({ token, user, account, trigger }) {
      // Initial sign in
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        
        // For OTP login
        if ((user as any).accessToken) {
          token.accessToken = (user as any).accessToken;
          token.refreshToken = (user as any).refreshToken;
          token.mobile = (user as any).mobile;
          token.user = (user as any).profile || null;
          
          // Extract token expiration
          try {
            const parts = (token.accessToken as string || "").split('.');
            if (parts.length === 3) {
              const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
              if (payload && payload.exp) {
                token.accessTokenExpires = payload.exp * 1000;
              }
            }
          } catch (e) {
            token.accessTokenExpires = Date.now() + 60 * 60 * 1000;
          }
          
          // Set role
          try {
            const prof = (user as any).profile || {};
            if (prof.is_superuser) {
              token.role = 'ADMIN';
            } else if (prof.user_type) {
              token.role = String(prof.user_type).toUpperCase();
            } else {
              token.role = 'USER';
            }
          } catch (e) {
            token.role = 'USER';
          }
          
          return token;
        }
      }

      // Google OAuth flow
      if (account && account.provider === "google") {
        console.log("JWT callback triggered for Google:", {
          userId: user?.id,
          email: user?.email,
          timestamp: new Date().toISOString(),
        });

        // Verify Google ID token
        const client = new OAuth2Client(process.env.AUTH_GOOGLE_ID, process.env.AUTH_GOOGLE_SECRET);
        try {
          const ticket = await client.verifyIdToken({
            idToken: account.id_token!,
            audience: process.env.AUTH_GOOGLE_ID,
          });
          const payload = ticket.getPayload();
          if (!payload || payload.email !== user?.email) {
            console.error("Google ID token verification failed");
            return token;
          }
        } catch (error) {
          console.error("Google ID token verification failed:", error);
          return token;
        }

        token.id = user?.id;
        token.email = user?.email;
        token.name = user?.name;
        token.role = "USER";
        token.provider = account.provider;
        token.providerAccountId = account.providerAccountId;
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        token.accessTokenExpires = account.expires_at ? account.expires_at * 1000 : undefined;
        
        return token;
      }

      // Token refresh for OTP users
      if ((token as any).refreshToken && (token as any).accessTokenExpires) {
        // Check if token is expired
        if (Date.now() < (token as any).accessTokenExpires) {
          return token; // Token still valid
        }

        // Refresh the token
        try {
          if (!DJANGO_BASE_URL) return token;
          
          const resp = await fetch(`${DJANGO_BASE_URL}${DJANGO_REFRESH_PATH}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh: (token as any).refreshToken }),
            signal: AbortSignal.timeout(10000),
          });
          
          if (!resp.ok) {
            console.warn('Django refresh returned non-ok', resp.status);
            return token;
          }
          
          const refreshed = await resp.json();
          if (refreshed.access) {
            (token as any).accessToken = refreshed.access;
            
            // Parse new expiration
            try {
              const parts = refreshed.access.split('.');
              if (parts.length === 3) {
                const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
                if (payload && payload.exp) {
                  (token as any).accessTokenExpires = payload.exp * 1000;
                }
              }
            } catch (e) {
              (token as any).accessTokenExpires = Date.now() + 60 * 60 * 1000;
            }
            
            (token as any).refreshToken = refreshed.refresh ?? (token as any).refreshToken;
          }
        } catch (e) {
          console.error('Refresh access token failed', e);
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        session.user.name = token.name as string;
        session.user.role = (token.role as string) || "USER";
        (session as any).accessToken = (token as any).accessToken;
        (session as any).refreshToken = (token as any).refreshToken;
        (session as any).userProfile = (token as any).user || null;
        (session as any).mobile = (token as any).mobile;
      }
      return session;
    },


    async signIn({ user, account, profile }) {
      // Allow all sign-ins for JWT strategy
      if (account?.provider === "google") {
        console.log("Google sign-in:", {
          email: user.email,
          timestamp: new Date().toISOString(),
        });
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
    async signOut(message: { token?: JWT | null; session?: void | AdapterSession | null | undefined }) {
      const userId = "token" in message && message.token ? message.token.id : "unknown";
      console.log("User signed out:", {
        userId,
        timestamp: new Date().toISOString(),
      });
    },
  },
});