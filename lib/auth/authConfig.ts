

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

          const profile = payload.data.profile_data || payload.data || {};
          const userId = profile.id || crypto.randomUUID();
          const isNewUser = payload.data?.is_new === true;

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
