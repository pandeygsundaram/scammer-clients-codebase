"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      setError("Please enter a valid 10-digit Indian phone number.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      console.log("📞 Sending OTP to:", phone);

      const response = await fetch(
        "https://api.dev.cineartery.com/api/users/login/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ mobile: phone }),
        }
      );

      const data = await response.json();
      console.log("📥 Response:", data);

      if (response.ok && data.success) {
        toast.success("OTP sent successfully!");
        setStep("otp");
      } else {
        throw new Error(data.message || "Failed to send OTP");
      }
    } catch (err: any) {
      console.error("❌ Error:", err);
      setError(err.message || "Failed to send OTP");
      toast.error(err.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!otp || otp.length < 4) {
      setError("Please enter a valid OTP");
      return;
    }

    setLoading(true);
    setError("");

    try {
      console.log("🔐 Verifying OTP:", otp);

      const response = await fetch(
        "https://api.dev.cineartery.com/api/users/verify_login_otp/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            mobile: phone,
            otp: otp,
          }),
        }
      );

      const data = await response.json();
      console.log("📥 Verify Response:", data);

      if (response.ok && data.success) {
        console.log("✅ Login successful!");

        // Extract token and user data
        const token = data.data?.token;
        const userData = data.data?.profile_data;

        if (!token) {
          throw new Error("No token received from server");
        }

        console.log("🎟️ Token:", token);
        console.log("👤 User:", userData);

        // Store token and user data using AuthContext
        login(token, {
          id: userData?.id || "user",
          mobile: userData?.mobile || phone,
          email: userData?.email,
          name: userData?.full_name || userData?.first_name || "User",
        });

        toast.success("Login successful!");

        // Redirect to homepage
        router.push("/");
      } else {
        throw new Error(data.message || "Invalid OTP");
      }
    } catch (err: any) {
      console.error("❌ Error:", err);
      setError(err.message || "Invalid OTP");
      toast.error(err.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setOtp("");
    setError("");

    try {
      console.log("🔄 Resending OTP...");

      const response = await fetch(
        "https://api.dev.cineartery.com/api/users/login/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ mobile: phone }),
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        toast.success("OTP resent successfully!");
      } else {
        throw new Error(data.message || "Failed to resend OTP");
      }
    } catch (err: any) {
      console.error("❌ Error:", err);
      toast.error(err.message || "Failed to resend OTP");
    }
  };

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
            <div className="flex items-center border rounded-lg px-3 py-2 bg-gray-50">
              <span className="text-gray-500 mr-2">+91</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter your number"
                className="w-full bg-transparent outline-none text-gray-700"
                disabled={loading}
              />
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <button
              type="submit"
              disabled={loading || phone.length !== 10}
              className="bg-[#5B8BF7] hover:bg-[#4A7CE5] text-white py-2 rounded-lg font-medium transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sending OTP...
                </>
              ) : (
                "Login with OTP"
              )}
            </button>

            {/* Commented out Google login - uncomment if needed
            <button
              type="button"
              onClick={() => signIn("google", { callbackUrl: "/" })}
              className="cursor-pointer mt-3 w-full flex items-center justify-center gap-3 bg-white border border-gray-200 hover:bg-gray-50 text-gray-800 py-2 rounded-lg font-medium transition"
            >
              <img src="/google.png" alt="Google" className="w-5 h-5" />
              Continue with Google
            </button>
            */}
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleOtpSubmit} className="flex flex-col gap-4">
            <label className="text-gray-700 text-sm font-medium">
              Phone Number :
            </label>
            <div className="flex items-center border rounded-lg px-3 py-2 bg-gray-100">
              <span className="text-gray-500 mr-2">+91</span>
              <input
                type="text"
                disabled
                value={phone}
                className="w-full bg-transparent outline-none text-gray-500 cursor-not-allowed"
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
              className="w-full border rounded-lg px-3 py-2 bg-gray-50 outline-none tracking-widest text-left text-gray-700 text-2xl"
              disabled={loading}
            />

            {error && (
              <p className="text-red-500 text-sm">
                {error}{" "}
                <button
                  type="button"
                  className="text-blue-600 hover:underline ml-1 cursor-pointer"
                  onClick={handleResendOtp}
                >
                  Request again
                </button>
              </p>
            )}

            <button
              type="submit"
              disabled={loading || otp.length < 4}
              className="bg-[#5B8BF7] hover:bg-[#4A7CE5] text-white py-2 rounded-lg font-medium transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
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