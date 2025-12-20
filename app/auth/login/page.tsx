"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { setAuthToken, setRefreshToken, setUserProfile } from "@/lib/api/config";

export default function LoginPage() {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const router = useRouter();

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
    
    fetch('/api/otp/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile: phone }),
    })
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.success) {
          setError(json.message || 'Failed to send OTP');
        } else {
          setStep('otp');
          setMessage('OTP sent successfully');
          setResendCooldown(30);
        }
      })
      .catch(() => setError('Network error sending OTP'))
      .finally(() => setLoading(false));
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!otp || otp.length !== 4) {
      setError("Please enter a valid 4-digit OTP");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    console.log('📤 Verifying OTP...');

    fetch('/api/otp/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile: phone, otp }),
    })
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        
        console.log('📥 Verify Response:', json);
        
        if (!res.ok || !json.success) {
          setError(json.message || 'Invalid OTP. Please try again.');
          return;
        }

        // ✅ CRITICAL: Store tokens and profile in localStorage
        const token = json.data?.token;
        const refreshToken = json.data?.refresh_token;
        const profileData = json.data?.profile_data;

        console.log('🔍 Token received:', token ? 'YES' : 'NO');
        console.log('🔍 Profile received:', profileData ? 'YES' : 'NO');

        if (!token) {
          setError('No authentication token received');
          console.error('❌ No token in response');
          return;
        }

        // Store auth data
        console.log('💾 Storing authentication data...');
        setAuthToken(token);
        
        if (refreshToken) {
          setRefreshToken(refreshToken);
        }
        
        if (profileData) {
          setUserProfile(profileData);
        }

        console.log('✅ Token stored successfully');
        
        // Verify it was stored
        const storedToken = localStorage.getItem('cineartery_auth_token');
        console.log('🔍 Verification - Token in localStorage:', storedToken ? 'YES' : 'NO');

        setMessage('Login successful! Redirecting...');
        
        // Redirect to home page
        setTimeout(() => {
          router.push('/');
          router.refresh();
        }, 500);
      })
      .catch((err) => {
        console.error('❌ Login error:', err);
        setError('Login failed. Please try again.');
      })
      .finally(() => setLoading(false));
  };

  const handleResend = () => {
    if (resendCooldown > 0) return;
    
    setError("");
    setMessage("");
    setLoading(true);
    
    fetch('/api/otp/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile: phone }),
    })
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.success) {
          setError(json.message || 'Failed to resend OTP');
        } else {
          setMessage('OTP resent successfully');
          setResendCooldown(30);
        }
      })
      .catch(() => setError('Network error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setInterval(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [resendCooldown]);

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
            {message && <p className="text-green-500 text-sm">{message}</p>}

            <button
              type="submit"
              disabled={loading}
              className="bg-[#5B8BF7] hover:bg-[#4A7CE5] text-white py-2 rounded-lg font-medium transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Sending OTP...' : 'Login with OTP'}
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
              <button
                type="button"
                onClick={() => {
                  setStep("phone");
                  setOtp("");
                  setError("");
                  setMessage("");
                }}
                className="text-blue-600 hover:underline text-sm ml-2"
              >
                Change
              </button>
            </div>

            <label className="text-gray-700 text-sm font-medium">Enter OTP</label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              placeholder="••••"
              className="w-full border rounded-lg px-3 py-2 bg-gray-50 outline-none tracking-widest text-center text-gray-700 text-2xl"
            />

            {error && (
              <p className="text-red-500 text-sm">
                {error}
              </p>
            )}
            
            {message && <p className="text-green-500 text-sm">{message}</p>}

            <button
              type="submit"
              disabled={loading}
              className="bg-[#5B8BF7] hover:bg-[#4A7CE5] text-white py-2 rounded-lg font-medium transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>

            <div className="text-center text-sm text-gray-600">
              {resendCooldown > 0 ? (
                <p>Resend OTP in {resendCooldown}s</p>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={loading}
                  className="text-blue-600 hover:underline disabled:opacity-50"
                >
                  Resend OTP
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
