import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import axios from "axios";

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
        otp:    { label: "OTP",    type: "text" },
      },

      async authorize(credentials) {
        if (!credentials?.mobile || !credentials?.otp) return null;

        try {
          const response = await axios.post(
            `${DJANGO_BASE_URL.replace(/\/$/, '')}/api/users/verify_login_otp/`,
            {
              mobile: credentials.mobile,
              otp:    credentials.otp,
            },
            {
              headers: { "Content-Type": "application/json" },
              timeout: 15000,
            }
          );

          if (response.status !== 200) return null;

          const payload = response.data;
          if (!payload?.success) return null;

          const profile = payload.data.profile_data || {};

          const isNewFromVerify   = payload.data?.is_new === true;
          const hasNoAccountType  = !profile?.account_type?.length;
          const isNewUser         = isNewFromVerify || hasNoAccountType;

          const topLevelSubscription = payload.data?.subscription;
          const hasActiveSubscription =
            !!(profile?.has_subscription) ||
            (topLevelSubscription?.is_active === true);
          const trialExpired = topLevelSubscription?.trial_expired === true;

          let role = "USER";
          // The stakeholder group (Production House / Cast and Crew / Rental /
          // Marketing) is what the backend filters plans by. Carrying it on the
          // session lets routing agree with the server instead of guessing from
          // the account type name.
          let stakeholder = "";
          if (profile?.is_superuser) {
            role = "ADMIN";
          } else if (profile?.account_type?.length) {
            role = profile.account_type[0].name;
            // `code` ("production"/"cast_crew"/"rental"/"marketing") is the
            // stable classifier and is already in the API response;
            // `group_name` is the same signal by another name. Either resolves
            // the stakeholder without pattern-matching the display name.
            stakeholder =
              profile.account_type[0].code ||
              profile.account_type[0].group_name ||
              "";
          }
          if (isNewUser) role = "NEW_USER";

          console.log("✅ authorize:", {
            isNewFromVerify,
            hasNoAccountType,
            isNewUser,
            role,
            has_subscription: profile?.has_subscription,
            subscription_active: topLevelSubscription?.is_active,
            hasActiveSubscription,
            trialExpired,
          });

          return {
            id:                   profile.id,
            name:                 profile.full_name || credentials.mobile,
            email:                profile.email || null,
            mobile:               profile.mobile || credentials.mobile,
            accessToken:          payload.data.token,
            refreshToken:         payload.data.refresh_token,
            profile,
            isNewUser,
            role,
            stakeholder,
            hasActiveSubscription,
            trialExpired,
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
      // ── Initial login ──────────────────────────────────────────────────
      if (user) {
        token.id                   = (user as any).id;
        token.accessToken          = (user as any).accessToken;
        token.refreshToken         = (user as any).refreshToken;
        token.profile              = (user as any).profile;
        token.isNewUser            = (user as any).isNewUser ?? false;
        token.role                 = (user as any).role ?? "USER";
        token.stakeholder          = (user as any).stakeholder ?? "";
        token.hasActiveSubscription = (user as any).hasActiveSubscription ?? false;
        token.trialExpired         = (user as any).trialExpired ?? false;

        console.log("🔑 JWT initial login:", {
          role:                 token.role,
          isNewUser:            token.isNewUser,
          hasActiveSubscription: token.hasActiveSubscription,
          trialExpired:         token.trialExpired,
        });
      }

      // ── Session update ─────────────────────────────────────────────────
      if (trigger === "update") {
        if (session?.onboardingComplete === true) {
          if (session?.userProfile) {
            token.profile = session.userProfile;
            const profile = session.userProfile || {};
            if (profile?.is_superuser) {
              token.role = "ADMIN";
            } else if (profile?.account_type?.length) {
              token.role = profile.account_type[0].name;
            }
          }
          token.isNewUser = false;
          console.log("🔄 JWT onboarding complete:", { role: token.role });
        }

        if (session?.userProfile && !session?.onboardingComplete) {
          token.profile = session.userProfile;
          console.log("🔄 JWT profile-only update — isNewUser preserved:", token.isNewUser);
        }

        if (session?.subscriptionActivated === true) {
          token.hasActiveSubscription = true;
          token.trialExpired          = false;
          console.log("🔄 JWT subscription activated");
        }

        if (session?.subscriptionExpired === true) {
          token.hasActiveSubscription = false;
          token.trialExpired          = true;
          console.log("🔄 JWT subscription/trial expired");
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id                              = token.id as string;
        session.user.role                            = token.role as string;
        (session.user as any).stakeholder            = (token.stakeholder as string) ?? "";
        (session.user as any).isNewUser              = token.isNewUser === true;
        (session.user as any).hasActiveSubscription  = token.hasActiveSubscription === true;
        (session.user as any).trialExpired           = token.trialExpired === true;
      }

      (session as any).accessToken   = token.accessToken;
      (session as any).refreshToken  = token.refreshToken;
      (session as any).profile       = token.profile;

      return session;
    },
  },

  events: {
    async signIn({ user, account }) {
      console.log("User signed in:", { userId: user.id, provider: account?.provider });
    },
    async signOut({ token }: any) {
      console.log("User signed out:", { userId: token?.id });
    },
  },
});
