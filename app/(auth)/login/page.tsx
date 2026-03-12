"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ArrowRight, Phone, Users,
  Building2, ShieldCheck, Lock, Sparkles, Store, CheckCircle2, AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ImageWithFallback } from '@/components/figma/ImageWithFallback';
import logoImage from '@/public/logo.png';
import { useRouter } from 'next/navigation';
import { signIn, useSession, getSession } from "next-auth/react";

interface LoginPageProps {
  onLoginSuccess?: () => void;
}

// --- Mock Google Accounts ---
const MOCK_GOOGLE_ACCOUNTS = [
  {
    name: 'Arjun Mehta',
    email: 'arjun.mehta@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1649433658557-54cf58577c68?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbmRpYW4lMjBtYW4lMjBwcm9mZXNzaW9uYWwlMjBoZWFkc2hvdCUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MzA0NjE2M3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    initials: 'AM',
  },
  {
    name: 'Priya Sharma',
    email: 'priya.sharma@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1548597180-23cc88a9a6f6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbmRpYW4lMjB3b21hbiUyMHByb2Zlc3Npb25hbCUyMGhlYWRzaG90JTIwcG9ydHJhaXR8ZW58MXx8fHwxNzczMDY4NTM3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    initials: 'PS',
  },
];

// --- Slide Data ---
const SLIDES = [
  {
    src: 'https://images.unsplash.com/photo-1600352898709-6bfb20eb821e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3ZpZSUyMGRpcmVjdG9yJTIwZmlsbWluZyUyMGJlaGluZCUyMHNjZW5lc3xlbnwxfHx8fDE3NzEzNTY3NDN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    alt: 'Film production set',
  },
  {
    src: 'https://images.unsplash.com/flagged/photo-1597694823741-2d95a07c3167?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaWxtJTIwY3JldyUyMGNhbWVyYSUyMGVxdWlwbWVudCUyMGJlaGluZCUyMHNjZW5lc3xlbnwxfHx8fDE3NzEzNTk2NDd8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    alt: 'Film crew with camera equipment',
  },
  {
    src: 'https://images.unsplash.com/photo-1764581659081-af662e1db71c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3ZpZSUyMGRpcmVjdG9yJTIwY2hhaXIlMjBjbGFwcGVyYm9hcmQlMjBwcm9kdWN0aW9ufGVufDF8fHx8MTc3MTM1OTY0N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    alt: 'Director chair and clapperboard',
  },
  {
    src: 'https://images.unsplash.com/photo-1762028893558-ab5a3895c943?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaW5lbWElMjBzdHVkaW8lMjBsaWdodGluZyUyMHNldHVwJTIwZmlsbW1ha2luZ3xlbnwxfHx8fDE3NzEzNTk2NDd8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    alt: 'Cinema studio lighting setup',
  },
  {
    src: 'https://images.unsplash.com/photo-1603074257727-8bbc3e747eda?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx2aWRlbyUyMHByb2R1Y3Rpb24lMjBzZXQlMjBtb25pdG9ycyUyMHByb2Zlc3Npb25hbHxlbnwxfHx8fDE3NzEzNTk2NDh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    alt: 'Professional video production monitors',
  },
];

const SLIDE_INTERVAL = 5000; // 5 seconds per slide

// --- Animated Counter ---
const AnimatedCounter = ({ target, duration = 2 }: {
  target: number; duration?: number;
}) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration * 60);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [target, duration]);
  return <span>{count.toLocaleString()}</span>;
};

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const router = useRouter();
  
  const handleLoginSuccess = useCallback(() => {
    if (typeof onLoginSuccess === 'function') {
      onLoginSuccess();
    }
  }, [onLoginSuccess]);

  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp' | 'success'>('phone');
  const [loading, setLoading] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [manualOverride, setManualOverride] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [isNewUser, setIsNewUser] = useState<boolean | null>(null);
  const [accountType, setAccountType] = useState("");
  const [socialLoading, setSocialLoading] = useState<'google' | 'apple' | null>(null);
  const [shakeForm, setShakeForm] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [otpAttempts, setOtpAttempts] = useState(0);
  const [shakeOtp, setShakeOtp] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const pendingRedirectPathRef = useRef<string | null>(null);
  const { data: session, status } = useSession();
  const [hasRedirected, setHasRedirected] = useState(false);

  // Google login state
  const [showGooglePicker, setShowGooglePicker] = useState(false);
  const [googleSigningIn, setGoogleSigningIn] = useState<string | null>(null); // email of account being signed in
  const [googleSuccess, setGoogleSuccess] = useState(false);
  const [googlePickerView, setGooglePickerView] = useState<'accounts' | 'email'>('accounts');
  const [customEmail, setCustomEmail] = useState('');
  const [customEmailError, setCustomEmailError] = useState('');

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

  // Redirect logic — reads cookie to restore last visited route
  useEffect(() => {
    if (status === "authenticated" && !hasRedirected) {
      setHasRedirected(true);

      // If we just completed OTP login, use the path we stored (avoids redirect before session cookie is ready)
      const pendingPath = pendingRedirectPathRef.current;
      if (pendingPath) {
        pendingRedirectPathRef.current = null;
        console.log("🔄 Authenticated after OTP login, redirecting to:", pendingPath);
        window.location.href = pendingPath;
        return;
      }

      const storedIsNewUser = sessionStorage.getItem("isNewUser");

      console.log("🔄 Authenticated, checking redirect:", { storedIsNewUser });

      if (storedIsNewUser === "true") {
        console.log("✅ New user detected - redirecting to onboarding");
        window.location.href = "/onboarding";
        return;
      }

      // Check saved cookie — restores last visited route
      const cookieValue = document.cookie
        .split('; ')
        .find(row => row.startsWith('last_visited_route='))
        ?.split('=')[1];

      const lastRoute = cookieValue ? decodeURIComponent(cookieValue) : null;

      console.log("🍪 Last visited route from cookie:", lastRoute);

      // ✅ FIX: was only checking /workspace and /script — now includes /marketing
      const VALID_PREFIXES = ['/workspace', '/script', '/marketing'];

      if (lastRoute && VALID_PREFIXES.some(prefix => lastRoute.startsWith(prefix))) {
        console.log("↩️ Returning to last route:", lastRoute);
        window.location.href = lastRoute;
        return;
      }

      // No saved route — fallback by account type
      console.log("✅ Existing user - redirecting based on account type:", accountType);
      if (accountType === 'Producer') {
        window.location.href = '/';
      } else {
        window.location.href = '/workspace';
      }
    }
  }, [status, hasRedirected, accountType]);

  // Phone number formatting — auto-format as XXXXX XXXXX (without +91 prefix, it's shown statically)
  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length === 0) return '';
    if (digits.length <= 5) return digits;
    return `${digits.slice(0, 5)} ${digits.slice(5, 10)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const digits = raw.replace(/\D/g, '');
    if (digits.length <= 10) {
      setPhoneNumber(formatPhone(raw));
      if (phoneError) setPhoneError('');
    }
  };

  const isPhoneValid = phoneNumber.replace(/\D/g, '').length >= 10;

  // Validate Indian mobile number (must start with 6, 7, 8, or 9)
  const isPhoneValidIndian = (() => {
    const digits = phoneNumber.replace(/\D/g, '');
    if (digits.length < 10) return false;
    const firstDigit = digits[0];
    return ['6', '7', '8', '9'].includes(firstDigit);
  })();

  // Auto-rotate slides — pauses briefly after manual click
  useEffect(() => {
    if (manualOverride) {
      const resumeTimer = setTimeout(() => setManualOverride(false), SLIDE_INTERVAL);
      return () => clearTimeout(resumeTimer);
    }
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDES.length);
    }, SLIDE_INTERVAL);
    return () => clearInterval(timer);
  }, [manualOverride]);

  const handleSlideClick = useCallback((index: number) => {
    setActiveSlide(index);
    setManualOverride(true);
  }, []);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phoneNumber.replace(/\D/g, '');
    if (!isPhoneValid) {
      setPhoneError('Please enter a valid 10-digit phone number.');
      setPhoneTouched(true);
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 500);
      return;
    }
    if (!isPhoneValidIndian) {
      setPhoneError('Indian mobile numbers must start with 6, 7, 8, or 9.');
      setPhoneTouched(true);
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 500);
      return;
    }
    setLoading(true);
    fetch("/api/otp/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ mobile: digits }),
    })
      .then(async (res) => {
        setLoading(false);
        const text = await res.text();
        const json = text ? (() => { try { return JSON.parse(text); } catch { return {}; } })() : {};
        if (!res.ok || !json.success) {
          setPhoneError(json.message || "Failed to send OTP");
        } else {
          setOtpError('');
          setOtpAttempts(0);
          if (json.data) {
            const newUserFlag = json.data.is_new_user;
            setIsNewUser(newUserFlag);
            sessionStorage.setItem("isNewUser", newUserFlag.toString());

            if (newUserFlag === true) {
              sessionStorage.removeItem("onboardingCompleted");
              console.log("🆕 New user - cleared onboarding completion flag");
            }

            console.log("📱 OTP sent, is_new_user:", newUserFlag);
          }
          setStep("otp");
          setResendCountdown(30);
        }
      })
      .catch(() => setPhoneError("Network error sending OTP"))
      .finally(() => setLoading(false));

    // setTimeout(() => {
    //   setLoading(false);
    //   setStep('otp');
    //   setResendCountdown(60);
    // }, 1500);
  };

  const MAX_OTP_ATTEMPTS = 3;

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 6) return;
    if (otpAttempts >= MAX_OTP_ATTEMPTS) return;

    setLoading(true);
    setOtpError('');

    // Single verification: signIn calls Django /api/users/login/ once (no separate /api/otp/verify)
    const res = await signIn("credentials", {
      redirect: false,
      mobile: phoneNumber.replaceAll(' ', ''),
      otp,
    });

    if (res?.ok) {
      setStep('success');
      sessionStorage.setItem("userAuthenticated", "true");
      // Poll for session then redirect using session data (isNewUser, role)
      const maxAttempts = 25;
      for (let i = 0; i < maxAttempts; i++) {
        const session = await getSession();
        if (session?.user) {
          const isNewUser = (session.user as any).isNewUser === true;
          const role = session.user.role ?? "";
          sessionStorage.setItem("isNewUser", isNewUser ? "true" : "false");
          if ((session as any).accessToken) {
            localStorage.setItem("cineartery_auth_token", (session as any).accessToken);
          }
          const profile = (session as any).userProfile;
          if (profile) {
            localStorage.setItem(
              "cineartery_user_data",
              JSON.stringify({
                id: profile.id ?? session.user.id,
                email: profile.email ?? session.user.email,
                name: profile.full_name ?? profile.username ?? session.user.name,
                mobile: phoneNumber.replaceAll(' ', ''),
              }),
            );
            localStorage.setItem("cineartery_user_profile", JSON.stringify(profile));
          } else if (session.user) {
            localStorage.setItem(
              "cineartery_user_data",
              JSON.stringify({
                id: session.user.id,
                email: session.user.email,
                name: session.user.name,
                mobile: phoneNumber.replaceAll(' ', ''),
              }),
            );
          }
          const path = isNewUser ? "/onboarding" : role === "Producer" ? "/" : "/workspace";
          window.location.href = path;
          return;
        }
        await new Promise((r) => setTimeout(r, 200));
      }
      // Timeout fallback
      window.location.href = "/workspace";
    } else {
      setLoading(false);
      const newAttempts = otpAttempts + 1;
      setOtpAttempts(newAttempts);
      setShakeOtp(true);
      setTimeout(() => setShakeOtp(false), 500);
      if (newAttempts >= MAX_OTP_ATTEMPTS) {
        setOtpError('Too many failed attempts. Please request a new code.');
      } else {
        setOtpError(res?.error === 'CredentialsSignin' ? 'Invalid OTP or session expired. Please try again.' : `Incorrect code. ${MAX_OTP_ATTEMPTS - newAttempts} attempt${MAX_OTP_ATTEMPTS - newAttempts > 1 ? 's' : ''} remaining.`);
      }
      setOtp('');
      setTimeout(() => otpInputRefs.current[0]?.focus(), 100);
    }
  };

  const handleResendOtp = () => {
    if (resendCountdown > 0) return;
    setLoading(true);
    setOtpError('');
    setOtpAttempts(0);
    setTimeout(() => {
      setLoading(false);
      setOtp('');
      setResendCountdown(60);
      setTimeout(() => otpInputRefs.current[0]?.focus(), 100);
      setResendSuccess(true);
      setTimeout(() => setResendSuccess(false), 3000);
    }, 1500);
  };

  const handleGoogleAccountSelect = (account: typeof MOCK_GOOGLE_ACCOUNTS[0]) => {
    setGoogleSigningIn(account.email);
    // Simulate authentication delay
    setTimeout(() => {
      setGoogleSuccess(true);
      // After success animation, trigger login
      setTimeout(() => {
        // handleLoginSuccess();
        setShowGooglePicker(false);
        setGoogleSigningIn(null);
        setGoogleSuccess(false);
        setGooglePickerView('accounts');
        setCustomEmail('');
        setCustomEmailError('');
        setStep('success');
      }, 1500);
    }, 2000);
  };

  const handleCustomEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!customEmail.trim()) {
      setCustomEmailError('Please enter your email address.');
      return;
    }
    if (!emailRegex.test(customEmail.trim())) {
      setCustomEmailError('Please enter a valid email address.');
      return;
    }
    setCustomEmailError('');
    // Simulate sign-in with custom email
    setGoogleSigningIn(customEmail.trim());
    setTimeout(() => {
      setGoogleSuccess(true);
      setTimeout(() => {
        // handleLoginSuccess();
        setShowGooglePicker(false);
        setGoogleSigningIn(null);
        setGoogleSuccess(false);
        setGooglePickerView('accounts');
        setCustomEmail('');
        setCustomEmailError('');
        setStep('success');
      }, 1500);
    }, 2000);
  };

  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setInterval(() => {
        setResendCountdown((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [resendCountdown]);

  return (
    <div className="flex min-h-screen w-full bg-white overflow-hidden font-sans text-zinc-900 selection:bg-blue-100 selection:text-blue-900">

      {/* ==================== LEFT PANEL ==================== */}
      <div className="hidden lg:flex w-[58%] relative">
        <div className="absolute inset-3 rounded-[28px] overflow-hidden">

          {/* Background Image Slideshow */}
          {SLIDES.map((slide, i) => (
            <div
              key={i}
              className="absolute inset-0 transition-opacity duration-[1400ms] ease-out"
              style={{
                opacity: i === activeSlide ? 1 : 0,
                transform: i === activeSlide ? 'scale(1.02)' : 'scale(1.08)',
                transition: 'opacity 1.4s cubic-bezier(0.22, 1, 0.36, 1), transform 1.4s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <ImageWithFallback
                src={slide.src}
                alt={slide.alt}
                className="w-full h-full object-cover"
              />
            </div>
          ))}

          {/* Cinematic gradient overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-zinc-950/20" />
          <div className="absolute inset-0 bg-gradient-to-br from-blue-950/25 via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-[55%] bg-gradient-to-t from-zinc-950 to-transparent" />

          {/* Film grain texture */}
          <div
            className="absolute inset-0 pointer-events-none z-10 opacity-[0.04] mix-blend-soft-light"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='5' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
              backgroundSize: '256px 256px',
            }}
          />

          {/* Perforated edge with slide indicators */}
          <div className="absolute right-0 top-0 bottom-0 w-6 z-30 flex flex-col items-center justify-center gap-[10px] pointer-events-none">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={`top-${i}`} className="w-[7px] h-[7px] rounded-full bg-white/30 shrink-0" />
            ))}
            {SLIDES.map((_, i) => (
              <button
                key={`slide-${i}`}
                type="button"
                onClick={() => handleSlideClick(i)}
                className="shrink-0 rounded-full pointer-events-auto cursor-pointer border-0 outline-none p-0 transition-all duration-300 hover:scale-[1.4]"
                style={{
                  width: i === activeSlide ? 12 : 7,
                  height: i === activeSlide ? 12 : 7,
                  backgroundColor: i === activeSlide ? '#3b82f6' : 'rgba(255,255,255,0.35)',
                  boxShadow: i === activeSlide ? '0 0 12px rgba(59,130,246,0.6)' : '0 0 0px transparent',
                }}
              />
            ))}
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={`bot-${i}`} className="w-[7px] h-[7px] rounded-full bg-white/30 shrink-0" />
            ))}
          </div>

          {/* ---- Top: Logo + Film Strip ---- */}
          <div className="absolute top-0 left-0 right-6 z-20">
            {/* Top navigation bar */}
            <div className="p-5 pb-0">
              <div
                className="relative rounded-2xl overflow-hidden"
                style={{ animation: 'ca-fade-in-down 0.7s 0.2s cubic-bezier(0.22, 1, 0.36, 1) both' }}
              >
                {/* Animated gradient border */}
                <div
                  className="absolute inset-0 rounded-2xl opacity-40"
                  style={{
                    background: 'linear-gradient(135deg, rgba(59,130,246,0.5), rgba(139,92,246,0.3), rgba(59,130,246,0.5))',
                    padding: '1px',
                  }}
                />

              </div>
            </div>
          </div>

          {/* ---- Bottom Content ---- */}
          <div className="absolute bottom-0 left-0 right-6 p-8 pb-10 z-20" style={{ fontFamily: 'Inter, sans-serif' }}>

            {/* Tagline */}
            <div
              className="mb-8"
              style={{ animation: 'ca-fade-in-up-lg 0.8s 0.4s cubic-bezier(0.22, 1, 0.36, 1) both' }}
            >
              <div className="flex items-center gap-2.5 mb-5">
                <div className="h-[2px] w-10 bg-blue-500 rounded-full" />
                <span className="text-blue-400 text-[11px] uppercase tracking-[0.25em]" style={{ fontWeight: 600 }}>
                  Film Production Platform
                </span>
              </div>
              <h1 className="text-[44px] xl:text-[52px] text-white tracking-[-0.02em] mb-4" style={{ fontWeight: 800, lineHeight: 1.05 }}>
                From script to screen,<br />
                manage your entire<br />
                <span className="text-white">film production.</span>
              </h1>
              <p className="text-white/70 text-[13px] max-w-lg leading-relaxed" style={{ fontWeight: 600 }}>
                One unified ecosystem — connecting production houses, cast & crew,
                and rental vendors to streamline every stage of filmmaking.
              </p>
            </div>

            {/* 3 Floating White Stat Cards */}
            <div
              className="flex flex-wrap gap-2.5 mb-4"
              style={{ animation: 'ca-fade-in 0.5s 0.8s both' }}
            >
              {[
                { label: 'Production Houses Active', value: 580, suffix: '+', dotColor: 'bg-blue-500' },
                { label: 'Cast & Crew Users', value: 24000, suffix: '+', dotColor: 'bg-sky-500' },
                { label: 'Rental & Market Vendors', value: 1200, suffix: '+', dotColor: 'bg-indigo-500' },
              ].map((stat, i) => (
                <div
                  key={stat.label}
                  className="bg-white/10 backdrop-blur-xl rounded-2xl px-5 py-4 border border-white/20 shadow-lg shadow-black/10"
                  style={{ animation: `ca-scale-in 0.5s ${1.0 + i * 0.12}s cubic-bezier(0.22, 1, 0.36, 1) both` }}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <div className="w-1 h-7 rounded-full bg-blue-500" />
                    <span className="text-white text-[26px] tracking-[-0.03em]" style={{ fontWeight: 800 }}>
                      <AnimatedCounter target={stat.value} duration={2} /><span className="text-blue-300/50" style={{ fontWeight: 600 }}>{stat.suffix}</span>
                    </span>
                  </div>
                  <span className="text-[11px] text-white/60 uppercase tracking-wider" style={{ fontWeight: 700 }}>{stat.label}</span>
                </div>
              ))}
            </div>

            {/* Scrolling Production Houses Marquee */}
            <div
              className="mb-8 overflow-hidden rounded-2xl bg-white/90 backdrop-blur-xl border border-white/80 shadow-lg shadow-black/5 py-4"
              style={{ animation: 'ca-fade-in 0.5s 1.1s both' }}
            >
              <div className="relative overflow-hidden" style={{ WebkitMaskImage: 'linear-gradient(to right, transparent, black 15%, black 85%, transparent)', maskImage: 'linear-gradient(to right, transparent, black 15%, black 85%, transparent)' }}>
                <div
                  className="flex items-center gap-10 whitespace-nowrap"
                  style={{ animation: 'ca-marquee 30s linear infinite' }}
                >
                  {[...Array(2)].flatMap((_, setIdx) =>
                    [
                      { name: 'Yash Raj Films', color: '#d97706', style: 'italic' },
                      { name: 'DHARMA', color: '#2563eb', style: 'normal', tracking: '0.25em' },
                      { name: 'Red Chillies', color: '#dc2626', style: 'normal' },
                      { name: 'EXCEL', color: '#059669', style: 'normal', tracking: '0.2em' },
                      { name: 'Nadiadwala', color: '#7c3aed', style: 'normal' },
                      { name: 'T-SERIES', color: '#0284c7', style: 'normal', tracking: '0.18em' },
                      { name: 'Maddock', color: '#db2777', style: 'italic' },
                      { name: 'EROS', color: '#4f46e5', style: 'normal', tracking: '0.22em' },
                      { name: 'Viacom18', color: '#0891b2', style: 'normal' },
                      { name: 'PHANTOM', color: '#ea580c', style: 'normal', tracking: '0.2em' },
                    ].map((studio, i) => (
                      <span
                        key={`${setIdx}-${i}`}
                        className="shrink-0 text-[14px] opacity-70 hover:opacity-100 transition-opacity"
                        style={{
                          fontWeight: 700,
                          color: studio.color,
                          fontStyle: studio.style as any,
                          letterSpacing: (studio as any).tracking || '-0.01em',
                        }}
                      >
                        {studio.name}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Trust Row */}
            <div
              className="pt-5 border-t border-white/20"
              style={{ animation: 'ca-fade-in 0.6s 1.4s both' }}
            >
              {/* Platform Ratings */}
              <div className="flex items-center gap-0">
                {[
                  {
                    name: 'Google',
                    rating: '4.8',
                    logo: (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                      </svg>
                    ),
                  },
                  {
                    name: 'Play Store',
                    rating: '4.7',
                    logo: (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path d="M3.61 1.814L13.793 12 3.61 22.186a1.12 1.12 0 01-.61-.995V2.81c0-.414.228-.776.61-.995z" fill="#4285F4" />
                        <path d="M17.318 8.475L5.09.695c-.37-.211-.78-.28-1.16-.228L14.5 11.04l2.818-2.565z" fill="#EA4335" />
                        <path d="M17.318 15.525L14.5 12.96 3.93 23.533c.38.052.79-.017 1.16-.228l12.228-7.78z" fill="#34A853" />
                        <path d="M20.895 10.788l-3.577-2.313L14.5 11.04l2.818 2.565 3.577-2.313c.72-.46.72-1.543 0-2.004z" fill="#FBBC04" />
                      </svg>
                    ),
                  },
                  {
                    name: 'App Store',
                    rating: '4.9',
                    logo: (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path d="M17.05 20.28c-.98.95-2.05.8-3.08.36-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.36C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" fill="#ffffff" />
                      </svg>
                    ),
                  },
                ].map((platform, i, arr) => (
                  <div
                    key={platform.name}
                    className="flex items-center"
                    style={{ animation: `ca-fade-in-up 0.4s ${1.5 + i * 0.08}s cubic-bezier(0.22, 1, 0.36, 1) both` }}
                  >
                    <div className="flex items-center gap-2 px-3 py-1">
                      {platform.logo}
                      <span className="text-white/80 text-[11px]" style={{ fontWeight: 500 }}>{platform.name}</span>
                      <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                        <path d="M6 1l1.545 3.13L11 4.635 8.5 7.07l.59 3.43L6 8.885 2.91 10.5l.59-3.43L1 4.635l3.455-.505L6 1z" fill="#fbbf24" />
                      </svg>
                      <span className="text-white text-[11px]" style={{ fontWeight: 700 }}>{platform.rating}</span>
                    </div>
                    {i < arr.length - 1 && (
                      <div className="w-px h-3.5 bg-white/40" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== RIGHT PANEL: LOGIN FORM ==================== */}
      <div className="w-full lg:w-[42%] flex flex-col relative bg-zinc-50/50 overflow-hidden">

        {/* Soft ambient gradient blobs */}
        <div className="absolute top-[-20%] right-[-20%] w-[500px] h-[500px] bg-blue-100/30 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-15%] left-[-15%] w-[400px] h-[400px] bg-zinc-200/30 rounded-full blur-[90px] pointer-events-none" />

        {/* Centered form area */}
        <div className="flex-1 flex items-center justify-center px-6 md:px-12 relative z-10">
          <div className="w-full max-w-[400px]">

            {/* Form card */}
            <div
              className="relative bg-white rounded-3xl border border-zinc-200/60 shadow-[0_2px_20px_rgba(0,0,0,0.03),0_8px_40px_rgba(0,0,0,0.04)] p-8 overflow-hidden"
              style={{
                fontFamily: 'Inter, sans-serif',
                animation: 'ca-fade-in-up 0.5s 0.15s cubic-bezier(0.22, 1, 0.36, 1) both',
              }}
            >
              {/* Subtle top accent gradient */}
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-60" />

              {/* Logo */}
              <div className="mb-7 flex justify-center pt-1">
                <img src={typeof logoImage === 'string' ? logoImage : logoImage.src} alt="CineArtery" className="h-14 object-contain" />
              </div>

              {/* Header */}
              <div
                key={`header-${step}`}
                className="mb-7"
                style={{ animation: 'ca-fade-in-up 0.3s cubic-bezier(0.22, 1, 0.36, 1) both' }}
              >
                <h1 className="text-[26px] tracking-[-0.03em] text-zinc-900 mb-2 text-left" style={{ fontWeight: 700, lineHeight: 1.15 }}>
                  {step === 'phone' ? (
                    <>Welcome Back</>
                  ) : step === 'otp' ? (
                    <>Check your phone</>
                  ) : (
                    <>You&apos;re in!</>
                  )}
                </h1>
                <p className="leading-relaxed text-left text-[#a1a1a1] text-[14px]" style={{ fontWeight: 600 }}>
                  {step === 'phone'
                    ? <>Sign in to <span className="text-zinc-700">Integrated Production Ecosystem</span></>
                    : step === 'otp'
                      ? <>A 6-digit code was sent to <span className="text-zinc-700">+91 {phoneNumber}</span></>
                      : <>Redirecting to your dashboard...</>
                  }
                </p>
              </div>

              {/* Forms */}
              {step === 'phone' ? (
                <form
                  key="phone-form"
                  onSubmit={handleSendOtp}
                  className="space-y-4"
                  style={{
                    animation: shakeForm ? 'ca-shake 0.4s ease' : 'ca-fade-in 0.25s both',
                  }}
                >
                  <div className="space-y-1.5">
                    <Label htmlFor="phone" className="text-zinc-500 uppercase tracking-[0.12em] text-[12px]" style={{ fontWeight: 700 }}>
                      Mobile Number
                    </Label>
                    <div className="relative group">
                      <div className={`flex items-center h-14 bg-zinc-50/80 rounded-[10px] transition-all overflow-hidden ${phoneError && phoneTouched
                          ? 'border border-red-400 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-100'
                          : isPhoneValidIndian
                            ? 'border border-blue-400 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100'
                            : isPhoneValid && !isPhoneValidIndian
                              ? 'border border-red-400 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-100'
                              : 'border border-zinc-200/80 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100'
                        }`}>
                        {/* Static +91 prefix */}
                        <div className="flex items-center pl-4 pr-0 h-full shrink-0 select-none pointer-events-none">
                          <span className="text-zinc-700 text-[15px]" style={{ fontWeight: 600 }}>+91</span>
                          <div className="ml-3 w-[1px] h-6 bg-zinc-300/80" />
                        </div>
                        <Input
                          id="phone"
                          placeholder="00000 00000"
                          type="tel"
                          value={phoneNumber}
                          onChange={handlePhoneChange}
                          onBlur={() => setPhoneTouched(true)}
                          className="border-0 shadow-none focus-visible:ring-0 focus:ring-0 h-full bg-transparent text-zinc-900 placeholder:text-zinc-400 text-[14px] pl-3 pr-12"
                          style={{ fontWeight: 600 }}
                          required
                        />
                      </div>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-5 pointer-events-none transition-colors">
                        {isPhoneValidIndian ? (
                          <div style={{ animation: 'ca-pop-in 0.3s cubic-bezier(0.22, 1, 0.36, 1) both' }}>
                            <CheckCircle2 className="h-[18px] w-[18px] text-blue-500" />
                          </div>
                        ) : isPhoneValid && !isPhoneValidIndian ? (
                          <AlertCircle className="h-[18px] w-[18px] text-red-400" />
                        ) : phoneError && phoneTouched ? (
                          <AlertCircle className="h-[18px] w-[18px] text-red-400" />
                        ) : (
                          <Phone className="h-[18px] w-[18px] text-zinc-400 group-focus-within:text-blue-500" />
                        )}
                      </div>
                    </div>
                    {phoneError && phoneTouched && (
                      <p
                        className="text-red-500 text-[11px] mt-1"
                        style={{ fontWeight: 500, animation: 'ca-fade-in-up 0.2s both' }}
                      >
                        {phoneError}
                      </p>
                    )}
                    {!phoneError && isPhoneValid && !isPhoneValidIndian && (
                      <p
                        className="text-red-500 text-[11px] mt-1"
                        style={{ fontWeight: 500, animation: 'ca-fade-in-up 0.2s both' }}
                      >
                        Indian mobile numbers must start with 6, 7, 8, or 9.
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={loading || !isPhoneValid}
                    className="w-full h-12 bg-blue-600 text-white hover:bg-blue-700 text-sm shadow-lg shadow-blue-600/20 transition-all hover:shadow-blue-600/30 hover:translate-y-[-1px] rounded-xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <span className="animate-spin w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
                        Sending...
                      </div>
                    ) : (
                      <span className="flex items-center gap-2">
                        Send verification code
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    )}
                  </Button>

                  {/* Divider */}
                  <div className="relative flex items-center py-1">
                    <div className="flex-1 h-[1.5px] bg-zinc-200/80" />
                    <span className="px-3 text-zinc-300 text-[12px]" style={{ fontWeight: 600 }}>or</span>
                    <div className="flex-1 h-[1.5px] bg-zinc-200/80" />
                  </div>

                  {/* Social */}
                  <button
                    type="button"
                    className={`w-full flex items-center justify-center gap-2.5 h-12 rounded-xl border transition-all text-sm cursor-pointer ${socialLoading === 'google'
                        ? 'border-blue-200 bg-blue-50/50 text-blue-600'
                        : 'border-zinc-200 bg-white hover:bg-zinc-50 hover:border-zinc-300 text-zinc-700'
                      }`}
                    style={{ fontWeight: 500 }}
                    onClick={() => {
                      setSocialLoading('google');
                      setTimeout(() => {
                        setSocialLoading(null);
                        setGooglePickerView('accounts');
                        setCustomEmail('');
                        setCustomEmailError('');
                        setShowGooglePicker(true);
                      }, 1200);
                    }}
                    disabled={socialLoading !== null}
                  >
                    {socialLoading === 'google' ? (
                      <span className="animate-spin w-4 h-4 border-2 border-blue-200 border-t-blue-600 rounded-full" />
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                      </svg>
                    )}
                    {socialLoading === 'google' ? 'Connecting...' : 'Continue with Google'}
                  </button>


                </form>
              ) : step === 'otp' ? (
                <form
                  key="otp-form"
                  onSubmit={handleVerifyOtp}
                  className="space-y-5"
                  style={{ animation: shakeOtp ? 'ca-shake 0.4s ease' : 'ca-fade-in 0.25s both' }}
                >
                  {/* Resend Success Banner */}
                  {resendSuccess && (
                    <div
                      className="flex items-center gap-2 px-4 py-3 bg-blue-50 border border-blue-200 rounded-xl"
                      style={{ animation: 'ca-fade-in-down 0.3s cubic-bezier(0.22, 1, 0.36, 1) both' }}
                    >
                      <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
                      <p className="text-blue-700 text-[12px]" style={{ fontWeight: 600 }}>
                        New code sent to +91 {phoneNumber}
                      </p>
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="otp" className="text-zinc-600 text-[14px]" style={{ fontWeight: 500 }}>
                        Verification code
                      </Label>
                      {otpAttempts > 0 && otpAttempts < MAX_OTP_ATTEMPTS && (
                        <span className="text-red-400 text-[10px]" style={{ fontWeight: 600 }}>
                          {MAX_OTP_ATTEMPTS - otpAttempts} attempt{MAX_OTP_ATTEMPTS - otpAttempts > 1 ? 's' : ''} left
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {[0, 1, 2, 3, 4, 5].map((index) => (
                        <input
                          key={index}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          disabled={otpAttempts >= MAX_OTP_ATTEMPTS}
                          value={otp[index] || ''}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, '');
                            if (val.length <= 1) {
                              const newOtp = otp.split('');
                              newOtp[index] = val;
                              const joined = newOtp.join('');
                              setOtp(joined);
                              if (val && index < 5) {
                                otpInputRefs.current[index + 1]?.focus();
                              }
                              // Auto-submit when all 6 digits filled
                              if (joined.replace(/\s/g, '').length === 6) {
                                setTimeout(() => {
                                  const form = otpInputRefs.current[0]?.closest('form');
                                  if (form) form.requestSubmit();
                                }, 300);
                              }
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Backspace' && !otp[index] && index > 0) {
                              otpInputRefs.current[index - 1]?.focus();
                            }
                          }}
                          onPaste={(e) => {
                            e.preventDefault();
                            const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
                            if (pasted) {
                              setOtp(pasted);
                              const focusIdx = Math.min(pasted.length, 5);
                              otpInputRefs.current[focusIdx]?.focus();
                              if (pasted.length === 6) {
                                setTimeout(() => {
                                  const form = otpInputRefs.current[0]?.closest('form');
                                  if (form) form.requestSubmit();
                                }, 300);
                              }
                            }
                          }}
                          className={`w-full h-13 text-center text-xl bg-white border rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-zinc-900 ${otpError
                              ? 'border-red-300 bg-red-50/30'
                              : otp[index] ? 'border-blue-300' : 'border-zinc-200'
                            } ${otpAttempts >= MAX_OTP_ATTEMPTS ? 'opacity-50 cursor-not-allowed' : ''}`}
                          style={{ fontFamily: 'Inter, sans-serif' }}
                          autoFocus={index === 0}
                          ref={(el) => { otpInputRefs.current[index] = el; }}
                        />
                      ))}
                    </div>
                    {/* OTP Error Message */}
                    {otpError && (
                      <div
                        className="flex items-center gap-1.5 mt-2"
                        style={{ animation: 'ca-fade-in-up 0.2s both' }}
                      >
                        <AlertCircle className="h-3.5 w-3.5 text-red-500 shrink-0" />
                        <p className="text-red-500 text-[11px]" style={{ fontWeight: 500 }}>
                          {otpError}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Progress indicator */}
                  <div className="flex gap-1">
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                      <div
                        key={i}
                        className="h-1 flex-1 rounded-full transition-colors duration-200"
                        style={{
                          backgroundColor: otp[i] ? '#3b82f6' : '#e4e4e7',
                        }}
                      />
                    ))}
                  </div>

                  <Button
                    type="submit"
                    disabled={loading || otp.length < 6 || otpAttempts >= MAX_OTP_ATTEMPTS}
                    className="w-full h-12 bg-blue-600 text-white hover:bg-blue-700 text-sm shadow-lg shadow-blue-600/20 transition-all hover:shadow-blue-600/30 hover:translate-y-[-1px] rounded-xl group cursor-pointer"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <span className="animate-spin w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
                        Verifying...
                      </div>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        Verify & continue
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    )}
                  </Button>

                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => { setStep('phone'); setOtp(''); setResendSuccess(false); }}
                      className="text-[12px] text-zinc-500 hover:text-blue-600 underline underline-offset-2 decoration-zinc-300 hover:decoration-blue-400 transition-all cursor-pointer"
                      style={{ fontWeight: 600 }}
                    >
                      Change number
                    </button>
                    {resendCountdown > 0 ? (
                      <span className="text-[12px] text-zinc-400" style={{ fontWeight: 500 }}>
                        Resend in <span className="text-zinc-600 tabular-nums" style={{ fontWeight: 700 }}>{resendCountdown}s</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="flex items-center gap-1.5 text-[12px] text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                        style={{ fontWeight: 600, animation: 'ca-fade-in-scale 0.3s cubic-bezier(0.22, 1, 0.36, 1) both' }}
                        onClick={handleResendOtp}
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 2v6h-6" />
                          <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
                          <path d="M3 22v-6h6" />
                          <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
                        </svg>
                        Resend OTP
                      </button>
                    )}
                  </div>
                </form>
              ) : (
                /* Success state */
                <div
                  key="otp-success-state"
                  className="flex flex-col items-center py-6 gap-4"
                  style={{ animation: 'ca-fade-in-scale 0.5s cubic-bezier(0.22, 1, 0.36, 1) both' }}
                >
                  <div
                    className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center"
                    style={{ animation: 'ca-pop-in 0.5s 0.15s cubic-bezier(0.22, 1, 0.36, 1) both' }}
                  >
                    <CheckCircle2 className="w-8 h-8 text-blue-600" />
                  </div>
                  <p className="text-zinc-500 text-[13px]" style={{ fontWeight: 500 }}>
                    Verified successfully
                  </p>
                  <div className="flex items-center gap-2 text-zinc-400">
                    <span className="animate-spin w-4 h-4 border-2 border-zinc-200 border-t-blue-500 rounded-full" />
                    <span className="text-[12px]" style={{ fontWeight: 500 }}>Loading your workspace...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Security trust strip — below card */}
            <div
              className="mt-6 flex flex-col items-center gap-3"
              style={{
                fontFamily: 'Inter, sans-serif',
                animation: 'ca-fade-in-up 0.5s 0.4s cubic-bezier(0.22, 1, 0.36, 1) both',
              }}
            >
              <div className="w-full h-px bg-zinc-300" />
              <p className="text-[10.5px] leading-relaxed text-center text-zinc-400 text-[12px]">
                By continuing, you agree to our{' '}
                <span className="text-zinc-500 underline underline-offset-2 cursor-pointer hover:text-blue-600 transition-colors">privacy policy</span>{' '}and{' '}
                <span className="text-zinc-500 underline underline-offset-2 cursor-pointer hover:text-blue-600 transition-colors">terms of use</span>
              </p>
              <div className="flex items-center gap-1.5 bg-zinc-100/80 rounded-full px-3.5 py-1.5">
                <Lock size={10} className="text-zinc-400" />
                <span className="text-[9.5px] uppercase tracking-[0.14em] text-zinc-400" style={{ fontWeight: 600 }}>End-to-End Encrypted</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom footer */}
        {/* removed */}
      </div>

      {/* ==================== GOOGLE ACCOUNT PICKER MODAL ==================== */}
      {showGooglePicker && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ fontFamily: 'Inter, sans-serif', animation: 'ca-overlay-in 0.25s cubic-bezier(0.22, 1, 0.36, 1) both' }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => {
              if (!googleSigningIn) {
                setShowGooglePicker(false);
                setGoogleSuccess(false);
              }
            }}
          />

          {/* Modal */}
          <div
            className="relative w-full max-w-[380px] bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.15)] overflow-hidden"
            style={{ animation: 'ca-modal-in 0.35s cubic-bezier(0.22, 1, 0.36, 1) both' }}
          >
            {/* Google branding header */}
            <div className="px-7 pt-7 pb-5">
              <div className="flex items-center gap-3 mb-1">
                <svg width="24" height="24" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                <span className="text-zinc-800 text-[18px]" style={{ fontWeight: 600 }}>Sign in with Google</span>
              </div>
              <p className="text-zinc-400 text-[13px] mt-2" style={{ fontWeight: 500 }}>
                Choose an account to continue to <span className="text-zinc-600" style={{ fontWeight: 600 }}>CineArtery</span>
              </p>
            </div>

            <div className="h-px bg-zinc-100" />

            {googlePickerView === 'accounts' ? (
              <>
                {/* Account list */}
                <div className="py-2">
                  {MOCK_GOOGLE_ACCOUNTS.map((account, i) => {
                    const isSigningIn = googleSigningIn === account.email;
                    const isSuccess = isSigningIn && googleSuccess;
                    const isDisabled = googleSigningIn !== null && !isSigningIn;

                    return (
                      <button
                        key={account.email}
                        type="button"
                        className={`w-full flex items-center gap-3.5 px-7 py-3.5 transition-all text-left cursor-pointer ${isDisabled ? 'opacity-40 cursor-not-allowed' : isSigningIn ? 'bg-blue-50/60' : 'hover:bg-zinc-50'
                          }`}
                        style={{ animation: `ca-fade-in-up 0.3s ${0.1 + i * 0.08}s cubic-bezier(0.22, 1, 0.36, 1) both` }}
                        onClick={() => !googleSigningIn && handleGoogleAccountSelect(account)}
                        disabled={isDisabled}
                      >
                        {/* Avatar */}
                        <div className="relative shrink-0">
                          <ImageWithFallback
                            src={account.avatar}
                            alt={account.name}
                            className={`w-10 h-10 rounded-full object-cover border-2 transition-colors ${isSuccess ? 'border-blue-500' : isSigningIn ? 'border-blue-300' : 'border-zinc-100'
                              }`}
                          />
                          {isSuccess && (
                            <div
                              className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center"
                              style={{ animation: 'ca-pop-in 0.3s cubic-bezier(0.22, 1, 0.36, 1) both' }}
                            >
                              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20 6L9 17l-5-5" />
                              </svg>
                            </div>
                          )}
                        </div>

                        {/* Account info */}
                        <div className="flex-1 min-w-0">
                          <p className="text-zinc-800 text-[14px] truncate" style={{ fontWeight: 600 }}>{account.name}</p>
                          <p className="text-zinc-400 text-[12px] truncate" style={{ fontWeight: 500 }}>{account.email}</p>
                        </div>

                        {/* Status indicator */}
                        <div className="shrink-0 w-6 flex items-center justify-center">
                          {isSigningIn && !isSuccess && (
                            <span className="animate-spin w-4 h-4 border-2 border-blue-200 border-t-blue-600 rounded-full" />
                          )}
                          {isSuccess && (
                            <span className="text-blue-500 text-[11px]" style={{ fontWeight: 600, animation: 'ca-fade-in 0.3s both' }}>
                              Done
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="h-px bg-zinc-100" />

                {/* Use another account option */}
                <button
                  type="button"
                  className={`w-full flex items-center gap-3.5 px-7 py-4 transition-all text-left cursor-pointer ${googleSigningIn ? 'opacity-40 cursor-not-allowed' : 'hover:bg-zinc-50'
                    }`}
                  disabled={googleSigningIn !== null}
                  onClick={() => {
                    if (!googleSigningIn) {
                      setGooglePickerView('email');
                      setCustomEmail('');
                      setCustomEmailError('');
                    }
                  }}
                >
                  <div className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center shrink-0">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#71717a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v8" />
                      <path d="M8 12h8" />
                    </svg>
                  </div>
                  <span className="text-zinc-600 text-[14px]" style={{ fontWeight: 500 }}>Use another account</span>
                </button>
              </>
            ) : (
              /* ---- Custom Email Input View ---- */
              <div style={{ animation: 'ca-fade-in 0.25s cubic-bezier(0.22, 1, 0.36, 1) both' }}>
                {googleSigningIn ? (
                  <div className="px-7 py-8 flex flex-col items-center gap-4">
                    <div className="relative">
                      <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center border-2 border-blue-200">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="2" y="4" width="20" height="16" rx="2" />
                          <path d="M22 7l-8.97 5.7a1.94 1.94 0 01-2.06 0L2 7" />
                        </svg>
                      </div>
                      {googleSuccess ? (
                        <div
                          className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center"
                          style={{ animation: 'ca-pop-in 0.3s cubic-bezier(0.22, 1, 0.36, 1) both' }}
                        >
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M20 6L9 17l-5-5" />
                          </svg>
                        </div>
                      ) : (
                        <div className="absolute -bottom-1 -right-1">
                          <span className="animate-spin block w-4 h-4 border-2 border-blue-200 border-t-blue-600 rounded-full" />
                        </div>
                      )}
                    </div>
                    <div className="text-center">
                      <p className="text-zinc-700 text-[14px] mb-1" style={{ fontWeight: 600 }}>
                        {googleSuccess ? 'Signed in successfully' : 'Signing in...'}
                      </p>
                      <p className="text-zinc-400 text-[12px]" style={{ fontWeight: 500 }}>{googleSigningIn}</p>
                    </div>
                    {googleSuccess && (
                      <div className="flex items-center gap-2 text-zinc-400" style={{ animation: 'ca-fade-in 0.3s 0.2s both' }}>
                        <span className="animate-spin w-3.5 h-3.5 border-2 border-zinc-200 border-t-blue-500 rounded-full" />
                        <span className="text-[11px]" style={{ fontWeight: 500 }}>Redirecting...</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleCustomEmailSubmit} className="px-7 py-6">
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-zinc-500 uppercase tracking-[0.12em] text-[11px] block" style={{ fontWeight: 700 }}>
                          Email address
                        </label>
                        <div className="relative group">
                          <div className={`flex items-center h-12 bg-zinc-50/80 rounded-[10px] transition-all overflow-hidden ${customEmailError
                              ? 'border border-red-400 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-100'
                              : customEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customEmail)
                                ? 'border border-blue-400 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100'
                                : 'border border-zinc-200/80 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100'
                            }`}>
                            <input
                              type="email"
                              placeholder="you@example.com"
                              value={customEmail}
                              onChange={(e) => {
                                setCustomEmail(e.target.value);
                                if (customEmailError) setCustomEmailError('');
                              }}
                              className="w-full h-full bg-transparent text-zinc-900 placeholder:text-zinc-400 text-[14px] px-4 outline-none"
                              style={{ fontWeight: 600, fontFamily: 'Inter, sans-serif' }}
                              autoFocus
                            />
                          </div>
                          <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                            {customEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customEmail) ? (
                              <div style={{ animation: 'ca-pop-in 0.3s cubic-bezier(0.22, 1, 0.36, 1) both' }}>
                                <CheckCircle2 className="h-[16px] w-[16px] text-blue-500" />
                              </div>
                            ) : customEmailError ? (
                              <AlertCircle className="h-[16px] w-[16px] text-red-400" />
                            ) : (
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a1a1aa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-focus-within:stroke-blue-500 transition-colors">
                                <rect x="2" y="4" width="20" height="16" rx="2" />
                                <path d="M22 7l-8.97 5.7a1.94 1.94 0 01-2.06 0L2 7" />
                              </svg>
                            )}
                          </div>
                        </div>
                        {customEmailError && (
                          <div className="flex items-center gap-1.5 mt-1" style={{ animation: 'ca-fade-in-up 0.2s both' }}>
                            <AlertCircle className="h-3 w-3 text-red-500 shrink-0" />
                            <p className="text-red-500 text-[11px]" style={{ fontWeight: 500 }}>{customEmailError}</p>
                          </div>
                        )}
                      </div>

                      <button
                        type="submit"
                        className="w-full h-11 bg-blue-600 text-white hover:bg-blue-700 text-[13px] shadow-lg shadow-blue-600/20 transition-all hover:shadow-blue-600/30 hover:translate-y-[-1px] rounded-xl cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                        style={{ fontWeight: 600 }}
                        disabled={!customEmail.trim()}
                      >
                        Next
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setGooglePickerView('accounts');
                          setCustomEmail('');
                          setCustomEmailError('');
                        }}
                        className="w-full text-[12px] text-zinc-500 hover:text-blue-600 underline underline-offset-2 decoration-zinc-300 hover:decoration-blue-400 transition-all cursor-pointer py-1"
                        style={{ fontWeight: 600 }}
                      >
                        Back to saved accounts
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Footer */}
            <div className="px-7 py-4 bg-zinc-50/80 border-t border-zinc-100">
              <p className="text-zinc-400 text-[11px] leading-relaxed" style={{ fontWeight: 500 }}>
                To continue, Google will share your name and email address with CineArtery.{' '}
                <span className="text-blue-500 cursor-pointer hover:underline">Privacy Policy</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LoginPage;