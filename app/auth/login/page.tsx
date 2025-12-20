"use client";

import { useState, useEffect } from "react";
import { signIn, useSession, getSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import type { Session } from "next-auth";

export default function LoginPage() {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading,setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isNewUser, setIsNewUser] = useState<boolean | null>(null);
  const router = useRouter();
  const { data: session, status } = useSession();

  // Store token in localStorage when session is authenticated
  useEffect(() => {
    console.log('Status:', status);
    console.log('Session:', session);
    if (status === "authenticated") {
      // Fetch token from API route
      fetch('/api/auth/get-token')
        .then(async (res) => {
          if (res.ok) {
            const data = await res.json();
            if (data.token) {
              localStorage.setItem('cineartery_auth_token', data.token);
              console.log('✅ Token stored in localStorage after login');
            }
          }
        })
        .catch((err) => {
          console.error('Error fetching token:', err);
        });
      
      // Store user data if available
      if (session?.user) {
        localStorage.setItem('cineartery_user_data', JSON.stringify({
          id: session.user.id,
          email: session.user.email,
          name: session.user.name,
        }));
      }
    }
  }, [status, session]);

  // Redirect if already logged in
  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/");
    }
  }, [status, router]);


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
          // Store user type information
          if (json.data) {
            setIsNewUser(json.data.is_new_user);
            sessionStorage.setItem('isNewUser', json.data.is_new_user.toString());
          }
          setStep('otp');
          setMessage('OTP sent');
          setResendCooldown(30); 
        }
      })
      .catch(() => setError('Network error sending OTP'))
      .finally(() => setLoading(false));
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    
    try {
      // First verify OTP to get the token
      const verifyRes = await fetch('/api/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: phone, otp }),
      });
      
      const verifyData = await verifyRes.json();
      
      if (!verifyRes.ok || !verifyData.success) {
        setError(verifyData.message || 'Invalid OTP');
        return;
      }
      
      // Store token immediately if available from OTP verification
      if (verifyData.data?.token) {
        localStorage.setItem('cineartery_auth_token', verifyData.data.token);
        console.log('✅ Token stored in localStorage from OTP verification');
        
        // Store user data if available
        if (verifyData.data?.profile_data) {
          const profile = verifyData.data.profile_data;
          localStorage.setItem('cineartery_user_data', JSON.stringify({
            id: profile.id,
            email: profile.email,
            name: profile.full_name || profile.username,
            mobile: phone,
          }));
        }
      }
      
      // Now sign in with NextAuth to establish session
      const res: any = await signIn('credentials', { redirect: false, mobile: phone, otp });
      
      if (res?.ok) {
        setMessage('Login successful');
        
        // Mark user as authenticated
        sessionStorage.setItem('userAuthenticated', 'true');
        
        // Redirect based on user type
        if (isNewUser) {
          // New user - go to onboarding
          router.replace('/onboarding');
        } else {
          // Existing user - go to dashboard
          router.replace('/');
        }
      } else {
        setError(res?.error || 'Session creation failed');
      }
    } catch (err) {
      setError('Sign in failed');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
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
          setMessage('OTP resent');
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

  // Show loading while checking authentication
  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Don't render login form if already authenticated
  if (status === "authenticated") {
    return null;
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
              disabled={loading}
              className="bg-[#5B8BF7] hover:bg-[#4A7CE5] text-white py-2 rounded-lg font-medium transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Sending..." : "Login with OTP"}
            </button>

            <button
              type="button"
              onClick={() => signIn("google", { callbackUrl: "/onboarding" })}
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
                  onClick={handleResend}
                  disabled={resendCooldown > 0}
                >
                  {resendCooldown > 0 ? `Wait ${resendCooldown}s` : "Request again"}
                </button>
              </p>
            )}

            {message && <p className="text-green-600 text-sm">{message}</p>}

            <button
              type="submit"
              disabled={loading}
              className="bg-[#5B8BF7] hover:bg-[#4A7CE5] text-white py-2 rounded-lg font-medium transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Verifying..." : "Verify"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}