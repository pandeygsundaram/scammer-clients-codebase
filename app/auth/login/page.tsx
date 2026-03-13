"use client";
// app/auth/login/page.tsx — COMPLETE FIX
//

import { useState, useEffect } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { derivePostLoginRoute } from "@/lib/auth/routeMapping";

// Cookie name must match middleware.ts
const NEW_USER_COOKIE = "cineartery_is_new_user";

function setNewUserCookie(isNew: boolean) {
  if (isNew) {
    // Short-lived cookie — expires after 1 hour (enough for onboarding)
    document.cookie = `${NEW_USER_COOKIE}=1; path=/; max-age=3600; samesite=lax`;
  } else {
    // Clear it so middleware doesn't keep bouncing an existing user to onboarding
    document.cookie = `${NEW_USER_COOKIE}=; path=/; max-age=0; samesite=lax`;
  }
}

function normaliseAccountTypeInline(raw: string): string {
  if (!raw) return "default";
  const lower = raw.toLowerCase().trim();
  if (lower.includes("marketing") || lower.includes("publicity"))
    return "agency";
  if (lower.includes("cast") && lower.includes("crew")) return "cast-crew";
  if (lower.includes("producer")) return "producer";
  if (lower.includes("content") && lower.includes("acquisition"))
    return "content-acquisition";
  if (lower.includes("production")) return "production";
  if (lower.includes("movie") && lower.includes("network"))
    return "movie-network";
  if (lower.includes("rental")) return "rentals";
  return "default";
}

export default function LoginPage() {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [verifiedProfile, setVerifiedProfile] = useState<any>(null);
  const [isNewUserFlag, setIsNewUserFlag] = useState<boolean>(false);

  const { status } = useSession();
  const [hasRedirected, setHasRedirected] = useState(false);

  /**
   * Once NextAuth confirms session, do the final client-side redirect.
   *
   * For NEW users: the `cineartery_is_new_user=1` cookie is already set,
   * so middleware will intercept the next navigation and send them to
   * /onboarding. We just navigate to "/" and let middleware do its job.
   *
   * For EXISTING users: derive the best route from the profile data
   * we captured during OTP verify and navigate there directly.
   */
  useEffect(() => {
    if (status !== "authenticated" || hasRedirected) return;
    setHasRedirected(true);

    // New users: middleware cookie is already set — navigate to "/" and
    // middleware will intercept and redirect to /onboarding
    if (isNewUserFlag) {
      console.log("🆕 New user — cookie set — navigating to /onboarding via middleware");
      window.location.href = "/onboarding";
      return;
    }

    // Existing users: route based on account type + saved cookie
    const profile = verifiedProfile;
    let savedRoute: string | null = null;

    if (profile) {
      const rawAccountType = profile?.account_type?.[0]?.name ?? "";
      const accountTypeKey = normaliseAccountTypeInline(rawAccountType);
      const ck = `last_visited_route__${accountTypeKey || "default"}`;
      const cookieEntry = document.cookie
        .split("; ")
        .find((row) => row.startsWith(`${ck}=`));
      savedRoute = cookieEntry
        ? decodeURIComponent(cookieEntry.split("=")[1] ?? "")
        : null;
      console.log(`🍪 Saved route for "${accountTypeKey}":`, savedRoute);
    } else {
      // Fallback: any last_visited_route__ cookie
      const cookieEntry = document.cookie
        .split("; ")
        .find((row) => row.startsWith("last_visited_route__"));
      if (cookieEntry) {
        savedRoute = decodeURIComponent(cookieEntry.split("=")[1] ?? "");
      }
    }

    const target = derivePostLoginRoute(profile ?? {}, savedRoute);
    console.log("➡️ Post-login redirect →", target);
    window.location.href = target;
  }, [status, hasRedirected, isNewUserFlag, verifiedProfile]);

  // ── OTP send ───────────────────────────────────────────────────────────────

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      setError("Please enter a valid 10-digit Indian phone number.");
      return;
    }

    setError("");
    setLoading(true);
    setMessage("");

    fetch("/api/otp/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobile: phone }),
    })
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.success) {
          setError(json.message || "Failed to send OTP");
        } else {
          if (json.data) {
            // is_new_user may live at different levels depending on API version
            const newUserFlag =
              json.data.is_new_user ??
              json.data.is_new ??
              false;

            setIsNewUserFlag(newUserFlag);
            sessionStorage.setItem("isNewUser", newUserFlag.toString());

            // ✅ KEY FIX: set/clear the cookie that middleware reads
            setNewUserCookie(newUserFlag);

            if (newUserFlag) {
              sessionStorage.removeItem("onboardingCompleted");
              console.log("🆕 New user flag set in cookie + sessionStorage");
            }
          }
          setStep("otp");
          setMessage("OTP sent");
          setResendCooldown(30);
        }
      })
      .catch(() => setError("Network error sending OTP"))
      .finally(() => setLoading(false));
  };

  // ── OTP verify ─────────────────────────────────────────────────────────────

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const verifyRes = await fetch("/api/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile: phone, otp }),
      });

      const verifyData = await verifyRes.json();

      if (!verifyRes.ok || !verifyData.success) {
        setError(verifyData.message || "Invalid OTP");
        setLoading(false);
        return;
      }

      const profileData = verifyData.data?.profile_data ?? {};
      setVerifiedProfile(profileData);

      // is_new from the verify response takes precedence
      const isNewFlag =
        verifyData.data?.is_new ??
        verifyData.data?.is_new_user ??
        isNewUserFlag; // fall back to what we got from send-OTP

      setIsNewUserFlag(isNewFlag);
      sessionStorage.setItem("isNewUser", isNewFlag.toString());
      // ✅ Update cookie in case it wasn't set at send-OTP step
      setNewUserCookie(isNewFlag);

      if (isNewFlag) {
        sessionStorage.removeItem("onboardingCompleted");
      }

      console.log("📋 Verify response profile:", {
        account_type: profileData?.account_type,
        account_service: profileData?.account_service,
        is_new: isNewFlag,
      });

      // Persist tokens
      if (verifyData.data?.token) {
        localStorage.setItem("cineartery_auth_token", verifyData.data.token);
        if (profileData) {
          localStorage.setItem(
            "cineartery_user_data",
            JSON.stringify({
              id: profileData.id,
              email: profileData.email,
              name: profileData.full_name || profileData.username,
              mobile: phone,
            })
          );
          localStorage.setItem(
            "cineartery_user_profile",
            JSON.stringify(profileData)
          );
        }
      }

      console.log("🔐 Signing in with NextAuth...");

      const res: any = await signIn("credentials", {
        redirect: false,
        mobile: phone,
        otp,
        callbackUrl: "/",
      });

      if (res?.ok) {
        setMessage("Login successful");
        sessionStorage.setItem("userAuthenticated", "true");
        // useEffect above will fire once status === "authenticated"
      } else {
        setError(res?.error || "Session creation failed");
        setLoading(false);
      }
    } catch (err) {
      setError("Sign in failed");
      console.error("❌ Login error:", err);
      setLoading(false);
    }
  };

  // ── Resend ────────────────────────────────────────────────────────────────

  const handleResend = () => {
    if (resendCooldown > 0) return;
    setError("");
    setMessage("");
    setLoading(true);

    fetch("/api/otp/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobile: phone }),
    })
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.success) {
          setError(json.message || "Failed to resend OTP");
        } else {
          setMessage("OTP resent");
          setResendCooldown(30);
        }
      })
      .catch(() => setError("Network error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setInterval(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [resendCooldown]);

  // ── Loading / redirecting state ───────────────────────────────────────────

  if (status === "loading" || (status === "authenticated" && hasRedirected)) {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-cover bg-center"
        style={{ backgroundImage: "url('/loginbg.png')" }}
      >
        <div className="bg-white/95 rounded-2xl shadow-lg p-8 w-full max-w-sm backdrop-blur-sm">
          <div className="flex flex-col items-center justify-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4" />
            <p className="text-gray-600">Redirecting...</p>
          </div>
        </div>
      </div>
    );
  }

  // ── Form ──────────────────────────────────────────────────────────────────

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center"
      style={{ backgroundImage: "url('/loginbg.png')" }}
    >
      <div className="bg-white/95 rounded-2xl shadow-lg p-8 w-full max-w-sm backdrop-blur-sm">
        <h1 className="text-center text-2xl font-semibold mb-6 text-gray-800">
          Login to Account
        </h1>

        {step === "phone" && (
          <form onSubmit={handlePhoneSubmit} className="flex flex-col gap-4">
            <label className="text-gray-700 text-sm font-medium">
              Phone Number :
            </label>
            <div
              className="flex items-center rounded-lg px-3 py-2 bg-gray-50 transition-all"
              style={{ border: "1px solid #d1d5db" }}
              onFocus={(e) => {
                e.currentTarget.style.border = "1px solid #3b82f6";
                e.currentTarget.style.boxShadow =
                  "0 0 0 3px rgba(59,130,246,0.1)";
              }}
              onBlur={(e) => {
                e.currentTarget.style.border = "1px solid #d1d5db";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <span className="text-gray-500 mr-2">+91</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter your number"
                className="w-full bg-transparent text-gray-700"
                style={{ border: "none", outline: "none", boxShadow: "none" }}
                onFocus={(e) => {
                  if (e.target.parentElement) {
                    e.target.parentElement.style.border = "1px solid #3b82f6";
                    e.target.parentElement.style.boxShadow =
                      "0 0 0 3px rgba(59,130,246,0.1)";
                  }
                }}
                onBlur={(e) => {
                  if (e.target.parentElement) {
                    e.target.parentElement.style.border = "1px solid #d1d5db";
                    e.target.parentElement.style.boxShadow = "none";
                  }
                }}
                disabled={loading}
              />
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="bg-[#5B8BF7] hover:bg-[#4A7CE5] text-white py-2 rounded-lg font-medium transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Sending..." : "Login with OTP"}
            </button>

            <button
              type="button"
              onClick={() => signIn("google", { callbackUrl: "/onboarding" })}
              disabled={loading}
              className="cursor-pointer mt-3 w-full flex items-center justify-center gap-3 bg-white border border-gray-200 hover:bg-gray-50 text-gray-800 py-2 rounded-lg font-medium transition disabled:opacity-50"
            >
              <img src="/google.png" alt="Google" className="w-5 h-5" />
              Continue with Google
            </button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleOtpSubmit} className="flex flex-col gap-4">
            <label className="text-gray-700 text-sm font-medium">
              Phone Number :
            </label>
            <div
              className="flex items-center rounded-lg px-3 py-2 bg-gray-100"
              style={{ border: "1px solid #d1d5db" }}
            >
              <span className="text-gray-500 mr-2">+91</span>
              <input
                type="text"
                disabled
                value={phone}
                className="w-full bg-transparent text-gray-500 cursor-not-allowed"
                style={{ border: "none", outline: "none", boxShadow: "none" }}
              />
            </div>

            <label className="text-gray-700 text-sm font-medium">OTP</label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              placeholder="••••••"
              className="w-full rounded-lg px-3 py-2 bg-gray-50 tracking-widest text-gray-700 text-2xl transition-all"
              style={{ border: "1px solid #d1d5db", outline: "none" }}
              onFocus={(e) => {
                e.target.style.border = "1px solid #3b82f6";
                e.target.style.boxShadow = "0 0 0 3px rgba(59,130,246,0.1)";
              }}
              onBlur={(e) => {
                e.target.style.border = "1px solid #d1d5db";
                e.target.style.boxShadow = "none";
              }}
              disabled={loading}
            />

            {error && (
              <p className="text-red-500 text-sm">
                {error}{" "}
                <button
                  type="button"
                  className="text-blue-600 hover:underline ml-1 cursor-pointer disabled:opacity-50"
                  onClick={handleResend}
                  disabled={resendCooldown > 0 || loading}
                >
                  {resendCooldown > 0
                    ? `Wait ${resendCooldown}s`
                    : "Request again"}
                </button>
              </p>
            )}

            {message && <p className="text-green-600 text-sm">{message}</p>}

            <button
              type="submit"
              disabled={loading}
              className="bg-[#5B8BF7] hover:bg-[#4A7CE5] text-white py-2 rounded-lg font-medium transition cursor-pointer disabled:opacity-50 flex items-center justify-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
                  Verifying...
                </>
              ) : (
                "Verify"
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}