import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import axios from "axios";

const AUTH_SECRET = process.env.AUTH_SECRET!;
const DJANGO_BASE_URL = process.env.DJANGO_BASE_URL!;

/** Read the `exp` (ms) from an access JWT; fall back to ~55 min if unreadable. */
function decodeJwtExp(jwtToken: string): number {
  try {
    const part = jwtToken.split(".")[1];
    const json = Buffer.from(part.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString();
    const payload = JSON.parse(json);
    return payload?.exp ? payload.exp * 1000 : Date.now() + 55 * 60 * 1000;
  } catch {
    return Date.now() + 55 * 60 * 1000;
  }
}

/**
 * Exchange the refresh token for a fresh access + refresh pair (backend rotates
 * and blacklists the old refresh). On failure the token is flagged so the
 * client can send the user to login. Runs inside the NextAuth jwt callback, so
 * a re-read of the session transparently returns a valid access token.
 */
async function refreshAccessToken(token: any) {
  try {
    const res = await axios.post(
      `${DJANGO_BASE_URL.replace(/\/$/, "")}/api/auth/token/refresh/`,
      { refresh: token.refreshToken },
      { headers: { "Content-Type": "application/json" }, timeout: 15000 }
    );
    const data = res.data?.data ?? res.data;
    const newAccess = data?.token;
    if (!newAccess) throw new Error("No token in refresh response");
    return {
      ...token,
      accessToken: newAccess,
      refreshToken: data?.refresh_token ?? token.refreshToken,
      accessTokenExpires: decodeJwtExp(newAccess),
      error: undefined,
    };
  } catch (error) {
    console.error("Failed to refresh access token:", error);
    return { ...token, error: "RefreshAccessTokenError" };
  }
}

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
            accessTokenExpires:   decodeJwtExp(payload.data.token),
            sessionKey:           payload.data.session_key ?? null,
            reactivated:          payload.data.reactivated === true,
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
        token.accessTokenExpires   = (user as any).accessTokenExpires;
        token.sessionKey           = (user as any).sessionKey ?? null;
        token.reactivated          = (user as any).reactivated ?? false;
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

        // Reactivation welcome shown once, then cleared so it does not repeat.
        if (session?.clearReactivated === true) {
          token.reactivated = false;
        }
      }

      // ── Silent refresh ─────────────────────────────────────────────────
      // On any session read that is not the initial login or an explicit
      // update, refresh the access token if it is at/near expiry (or if we
      // have no expiry recorded - e.g. a session from before this tracking).
      // A re-read of get-token then returns a valid token, so requests never
      // bounce to login while the refresh token (7d) is still alive. Stop once
      // a refresh has already failed so we don't loop on a dead refresh token.
      if (!user && trigger !== "update" && token.refreshToken && !token.error) {
        const exp = token.accessTokenExpires as number | undefined;
        if (!exp || Date.now() >= exp - 60_000) {
          return await refreshAccessToken(token);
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
      (session as any).sessionKey    = token.sessionKey ?? null;
      (session as any).reactivated   = token.reactivated === true;
      (session as any).profile       = token.profile;
      (session as any).error         = token.error ?? null;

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
