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
              headers: { "Content-Type": "application/json" },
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

          // is_new_user from verify endpoint is unreliable —
          // use it as a hint but also check if profile has no account_type
          // because sometimes the verify endpoint returns false even for new users
          const isNewUserFromPayload = payload.data?.is_new_user === true;
          const hasNoAccountType = !profile?.account_type?.length;

          // A user is genuinely new if the backend says so OR
          // if they have no account_type set yet (most reliable signal)
          const isNewUser = isNewUserFromPayload || hasNoAccountType;

          // Determine role from profile
          let role = "USER";
          if (profile?.is_superuser) {
            role = "ADMIN";
          } else if (profile?.account_type?.length) {
            role = profile.account_type[0].name;
          } else if (profile?.user_type) {
            role = profile.user_type;
          }

          // isNewUser overrides everything — even superuser/admin
          // A new user must complete onboarding before accessing any dashboard
          if (isNewUser) {
            role = "NEW_USER";
          }

          console.log("✅ authorize:", {
            isNewUserFromPayload,
            hasNoAccountType,
            isNewUser,
            role,
            isSuperuser: profile?.is_superuser,
            accountType: profile?.account_type,
          });

          return {
            id: profile.id,
            name: profile.full_name || credentials.mobile,
            email: profile.email || null,
            mobile: profile.mobile || credentials.mobile,
            accessToken: payload.data.token,
            refreshToken: payload.data.refresh_token,
            profile,
            isNewUser,
            role,
          } as any;
        } catch (error) {
          console.error("OTP login error:", error);
          return null;
        }
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // Initial login — copy everything from authorize result
      if (user) {
        token.id = (user as any).id;
        token.accessToken = (user as any).accessToken;
        token.refreshToken = (user as any).refreshToken;
        token.profile = (user as any).profile;
        token.isNewUser = (user as any).isNewUser ?? false;
        token.role = (user as any).role ?? "USER";

        console.log("🔑 JWT initial login:", {
          role: token.role,
          isNewUser: token.isNewUser,
        });
      }

      if (trigger === "update") {
        // Onboarding complete — update role and clear isNewUser
        // Only fires when updateSession({ onboardingComplete: true, userProfile: ... })
        // is explicitly called from an onboarding page
        if (session?.onboardingComplete === true) {
          if (session?.userProfile) {
            token.profile = session.userProfile;
            const profile = session.userProfile || {};
            if (profile?.is_superuser) {
              token.role = "ADMIN";
            } else if (profile?.account_type?.length) {
              token.role = profile.account_type[0].name;
            } else if (profile?.user_type) {
              token.role = profile.user_type;
            }
          }
          // Only clear isNewUser after onboarding explicitly completes
          token.isNewUser = false;
          console.log("🔄 JWT onboarding complete:", {
            role: token.role,
            isNewUser: token.isNewUser,
          });
        }

        // Profile-only update (sidebar refresh, settings, etc.)
        // Never touches isNewUser or role — preserves new user state
        if (session?.userProfile && !session?.onboardingComplete) {
          token.profile = session.userProfile;
          console.log("🔄 JWT profile update only — isNewUser preserved:", token.isNewUser);
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        (session.user as any).isNewUser = token.isNewUser === true;
      }

      (session as any).accessToken = token.accessToken;
      (session as any).refreshToken = token.refreshToken;
      (session as any).profile = token.profile;

      console.log("📦 Session callback:", {
        role: session.user?.role,
        isNewUser: (session.user as any)?.isNewUser,
      });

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
      console.log("User signed out:", { userId: token?.id });
    },
  },
});