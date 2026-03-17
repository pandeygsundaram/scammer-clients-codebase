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

    const isNewFromVerify = payload.data?.is_new === true;
    const hasNoAccountType = !profile?.account_type?.length;
    const isNewUser = isNewFromVerify || hasNoAccountType;

    // FIX: Read has_subscription from profile_data
    // The backend returns this directly — no separate API call needed
    // has_subscription: false means they haven't paid yet (or only on trial)
    // subscription at data level: { is_active: true } means active (includes trial)
    const topLevelSubscription = payload.data?.subscription;
    const hasActiveSubscription =
      !!(profile?.has_subscription) ||
      (topLevelSubscription?.is_active === true);

    let role = "USER";
    if (profile?.is_superuser) {
      role = "ADMIN";
    } else if (profile?.account_type?.length) {
      role = profile.account_type[0].name;
    }

    if (isNewUser) {
      role = "NEW_USER";
    }

    console.log("✅ authorize:", {
      isNewFromVerify,
      hasNoAccountType,
      isNewUser,
      role,
      has_subscription: profile?.has_subscription,
      subscription_active: topLevelSubscription?.is_active,
      hasActiveSubscription,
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
      hasActiveSubscription,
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
  if (user) {
    token.id = (user as any).id;
    token.accessToken = (user as any).accessToken;
    token.refreshToken = (user as any).refreshToken;
    token.profile = (user as any).profile;
    token.isNewUser = (user as any).isNewUser ?? false;
    token.role = (user as any).role ?? "USER";
    // FIX: store subscription status in JWT so settings pages
    // can read it without an extra API call
    token.hasActiveSubscription = (user as any).hasActiveSubscription ?? false;

    console.log("🔑 JWT initial login:", {
      role: token.role,
      isNewUser: token.isNewUser,
      hasActiveSubscription: token.hasActiveSubscription,
    });
  }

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
      console.log("🔄 JWT onboarding complete:", {
        role: token.role,
        isNewUser: token.isNewUser,
      });
    }

    if (session?.userProfile && !session?.onboardingComplete) {
      token.profile = session.userProfile;
      console.log("🔄 JWT profile-only update — isNewUser preserved:", token.isNewUser);
    }

    // Allow settings pages to update subscription status after payment
    if (session?.subscriptionActivated === true) {
      token.hasActiveSubscription = true;
      console.log("🔄 JWT subscription activated");
    }
  }

  return token;
},

   async session({ session, token }) {
  if (session.user) {
    session.user.id = token.id as string;
    session.user.role = token.role as string;
    (session.user as any).isNewUser = token.isNewUser === true;
    // FIX: expose subscription status in session
    (session.user as any).hasActiveSubscription =
      token.hasActiveSubscription === true;
  }

  (session as any).accessToken = token.accessToken;
  (session as any).refreshToken = token.refreshToken;
  (session as any).profile = token.profile;

  console.log("📦 Session callback:", {
    role: session.user?.role,
    isNewUser: (session.user as any)?.isNewUser,
    hasActiveSubscription: (session.user as any)?.hasActiveSubscription,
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