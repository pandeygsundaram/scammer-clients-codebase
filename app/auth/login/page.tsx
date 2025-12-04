"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      setError("Please enter a valid 10-digit Indian phone number.");
      return;
    }

    setError("");
    console.log("Mock OTP sent to:", phone);
    setStep("otp");
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (otp !== "123456") {
      setError("Wrong code");
      return;
    }

    setError("");
    alert("Login successful (mocked)");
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
              />
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <button
              type="submit"
              className="bg-[#5B8BF7] hover:bg-[#4A7CE5] text-white py-2 rounded-lg font-medium transition cursor-pointer"
            >
              Login with OTP
            </button>

            <button
              type="button"
              onClick={() => signIn("google", { callbackUrl: "/" })}
              className="cursor-pointer mt-3 w-full flex items-center justify-center gap-3 bg-white border border-gray-200 hover:bg-gray-50 text-gray-800 py-2 rounded-lg font-medium transition"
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
            />

            {error && (
              <p className="text-red-500 text-sm">
                {error}{" "}
                <button
                  type="button"
                  className="text-blue-600 hover:underline ml-1 cursor-pointer"
                  onClick={() => {
                    setOtp("");
                    setError("");
                    console.log("Mock OTP resent");
                  }}
                >
                  Request again
                </button>
              </p>
            )}

            <button
              type="submit"
              className="bg-[#5B8BF7] hover:bg-[#4A7CE5] text-white py-2 rounded-lg font-medium transition cursor-pointer"
            >
              Verify
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
