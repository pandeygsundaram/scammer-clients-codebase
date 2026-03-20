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
        otp:    { label: "OTP",    type: "text" },
      },

      async authorize(credentials) {
        if (!credentials?.mobile || !credentials?.otp) return null;

        try {
          const response = await fetch(
            `${DJANGO_BASE_URL}/api/users/verify_login_otp/`,
            {
              method:  "POST",
              headers: { "Content-Type": "application/json" },
              body:    JSON.stringify({
                mobile: credentials.mobile,
                otp:    credentials.otp,
              }),
            },
          );

          if (!response.ok) return null;

          const payload = await response.json();
          if (!payload?.success) return null;

          const profile = payload.data.profile_data || {};

          const isNewFromVerify   = payload.data?.is_new === true;
          const hasNoAccountType  = !profile?.account_type?.length;
          const isNewUser         = isNewFromVerify || hasNoAccountType;

          // ── Subscription state ──────────────────────────────────────────
          // The backend returns the subscription object at the top level of
          // payload.data and also exposes has_subscription on the profile.
          //
          // is_active: true  → trial is running OR paid plan is active
          // is_active: false → trial expired or never started
          //
          // We store both flags:
          //   hasActiveSubscription — the primary gate (is the user allowed in?)
          //   trialExpired          — so the pricing page can show the right copy
          const topLevelSubscription = payload.data?.subscription;
          const hasActiveSubscription =
            !!(profile?.has_subscription) ||
            (topLevelSubscription?.is_active === true);
          const trialExpired = topLevelSubscription?.trial_expired === true;

          let role = "USER";
          if (profile?.is_superuser) {
            role = "ADMIN";
          } else if (profile?.account_type?.length) {
            role = profile.account_type[0].name;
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

        // Onboarding complete — update role from new profile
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

        // Profile-only update (not onboarding)
        if (session?.userProfile && !session?.onboardingComplete) {
          token.profile = session.userProfile;
          console.log("🔄 JWT profile-only update — isNewUser preserved:", token.isNewUser);
        }

        // ── Subscription activated (after payment) ─────────────────────
        // Called by SuccessScreen after a successful payment
        if (session?.subscriptionActivated === true) {
          token.hasActiveSubscription = true;
          token.trialExpired          = false;   // paid — no longer expired
          console.log("🔄 JWT subscription activated");
        }

        // Note: trialStarted signal removed — trial is auto-activated by the
        // backend when the user is created. The SettingsPage detects the live
        // subscription status via API and syncs the JWT if needed.

        // ── Subscription revoked (trial expired detected on a page load) ─
        // Called by any workspace page when it detects is_active=false
        // This keeps the JWT in sync even after the 30-day max age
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
        (session.user as any).isNewUser              = token.isNewUser === true;
        (session.user as any).hasActiveSubscription  = token.hasActiveSubscription === true;
        (session.user as any).trialExpired           = token.trialExpired === true;
      }

      (session as any).accessToken   = token.accessToken;
      (session as any).refreshToken  = token.refreshToken;
      (session as any).profile       = token.profile;

      console.log("📦 Session callback:", {
        role:                 session.user?.role,
        isNewUser:            (session.user as any)?.isNewUser,
        hasActiveSubscription: (session.user as any)?.hasActiveSubscription,
        trialExpired:         (session.user as any)?.trialExpired,
      });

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