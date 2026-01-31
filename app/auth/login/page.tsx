// app/auth/login/page.tsx - UPDATED WITH FOCUS STYLES FIXED

"use client";

import { useState, useEffect } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isNewUser, setIsNewUser] = useState<boolean | null>(null);
  const router = useRouter();
  const { data: session, status } = useSession();
  const [hasRedirected, setHasRedirected] = useState(false);

  // Store token in localStorage when session is authenticated
  useEffect(() => {
    if (status === "authenticated" && session) {
      fetch("/api/auth/get-token")
        .then(async (res) => {
          if (res.ok) {
            const data = await res.json();
            if (data.token) {
              localStorage.setItem("cineartery_auth_token", data.token);
            }
          }
        })
        .catch((err) => {
          console.error("Error fetching token:", err);
        });

      if (session?.user) {
        localStorage.setItem(
          "cineartery_user_data",
          JSON.stringify({
            id: session.user.id,
            email: session.user.email,
            name: session.user.name,
          }),
        );
      }
    }
  }, [status, session]);

  // Redirect logic - only runs once
  useEffect(() => {
    if (status === "authenticated" && !hasRedirected) {
      setHasRedirected(true);

      const storedIsNewUser = sessionStorage.getItem("isNewUser");

      console.log("🔄 Authenticated, checking redirect:", { storedIsNewUser });

      // ✅ New user → /onboarding (to set up their account)
      // ✅ Existing user → / (homepage - shows their respective dashboard based on account type)
      if (storedIsNewUser === "true") {
        console.log("✅ New user detected - redirecting to onboarding");
        window.location.href = "/onboarding";
      } else {
        console.log(
          "✅ Existing user - redirecting to homepage (their respective dashboard)",
        );
        window.location.href = "/";
      }
    }
  }, [status, hasRedirected]);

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
            // ✅ Store the is_new_user flag from backend
            const newUserFlag = json.data.is_new_user;
            setIsNewUser(newUserFlag);
            sessionStorage.setItem("isNewUser", newUserFlag.toString());

            // ✅ CRITICAL FIX: Clear onboarding completion flag for new users
            if (newUserFlag === true) {
              sessionStorage.removeItem("onboardingCompleted");
              console.log("🆕 New user - cleared onboarding completion flag");
            }

            console.log("📱 OTP sent, is_new_user:", newUserFlag);
          }
          setStep("otp");
          setMessage("OTP sent");
          setResendCooldown(30);
        }
      })
      .catch(() => setError("Network error sending OTP"))
      .finally(() => setLoading(false));
  };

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

      if (verifyData.data?.token) {
        localStorage.setItem("cineartery_auth_token", verifyData.data.token);

        if (verifyData.data?.profile_data) {
          const profile = verifyData.data.profile_data;

          localStorage.setItem(
            "cineartery_user_data",
            JSON.stringify({
              id: profile.id,
              email: profile.email,
              name: profile.full_name || profile.username,
              mobile: phone,
            }),
          );

          localStorage.setItem(
            "cineartery_user_profile",
            JSON.stringify(profile),
          );

          console.log("✅ Profile data stored");
        }
      }

      console.log("🔐 Signing in with NextAuth...");

      const res: any = await signIn("credentials", {
        redirect: false,
        mobile: phone,
        otp,
      });

      if (res?.ok) {
        setMessage("Login successful");
        sessionStorage.setItem("userAuthenticated", "true");
        console.log("✅ Login successful, redirect will happen via useEffect");
        // Keep loading true - redirect will happen via useEffect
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

  // Show loading while checking or redirecting
  if (status === "loading" || (status === "authenticated" && hasRedirected)) {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-cover bg-center"
        style={{ backgroundImage: "url('/loginbg.png')" }}
      >
        <div className="bg-white/95 rounded-2xl shadow-lg p-8 w-full max-w-sm backdrop-blur-sm">
          <div className="flex flex-col items-center justify-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">Redirecting...</p>
          </div>
        </div>
      </div>
    );
  }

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
            <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 bg-gray-50 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-200 transition-all">
              <span className="text-gray-500 mr-2">+91</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter your number"
                className="w-full bg-transparent outline-none border-none focus:outline-none focus:ring-0 text-gray-700"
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
              className="cursor-pointer mt-3 w-full flex items-center justify-center gap-3 bg-white border border-gray-200 hover:bg-gray-50 text-gray-800 py-2 rounded-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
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
            <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 bg-gray-100">
              <span className="text-gray-500 mr-2">+91</span>
              <input
                type="text"
                disabled
                value={phone}
                className="w-full bg-transparent outline-none border-none focus:outline-none focus:ring-0 text-gray-500 cursor-not-allowed"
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
              className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-50 outline-none focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500 tracking-widest text-left text-gray-700 text-2xl transition-all"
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
              className="bg-[#5B8BF7] hover:bg-[#4A7CE5] text-white py-2 rounded-lg font-medium transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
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