"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  ArrowRight,
  Phone,
  Lock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { AuthButton } from "@/components/auth/AuthButton";
import { PhoneInput } from "@/components/auth/PhoneInput";
import { AuthCarousel } from "@/components/auth/AuthCarousel";
import { OTPInput, OTPInputHandle } from "@/components/auth/OTPInput";
import { ImageWithFallback } from "@/components/figma/ImageWithFallback";
import logoImage from "../../../../../public/logo.png";
import { signIn, useSession, getSession } from "next-auth/react";
import { apiClient } from "@/lib/api-client";
import axios from "axios";
import { Label } from "@/components/ui/label";

const SLIDES = [
  {
    src: "https://images.unsplash.com/photo-1600352898709-6bfb20eb821e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3ZpZSUyMGRpcmVjdG9yJTIwZmlsbWluZyUyMGJlaGluZCUyMHNjZW5lc3xlbnwxfHx8fDE3NzEzNTY3NDN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    alt: "Film production set",
  },
  {
    src: "https://images.unsplash.com/flagged/photo-1597694823741-2d95a07c3167?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaWxtJTIwY3JldyUyMGNhbWVyYSUyMGVxdWlwbWVudCUyMGJlaGluZCUyMHNjZW5lc3xlbnwxfHx8fDE3NzEzNTk2NDd8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    alt: "Film crew with camera equipment",
  },
  {
    src: "https://images.unsplash.com/photo-1764581659081-af662e1db71c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3ZpZSUyMGRpcmVjdG9yJTIwY2hhaXIlMjBjbGFwcGVyYm9hcmQlMjBwcm9kdWN0aW9ufGVufDF8fHx8MTc3MTM1OTY0N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    alt: "Director chair and clapperboard",
  },
  {
    src: "https://images.unsplash.com/photo-1762028893558-ab5a3895c943?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaW5lbWElMjBzdHVkaW8lMjBsaWdodGluZyUyMHNldHVwJTIwZmlsbW1ha2luZ3xlbnwxfHx8fDE3NzEzNTk2NDd8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    alt: "Cinema studio lighting setup",
  },
  {
    src: "https://images.unsplash.com/photo-1603074257727-8bbc3e747eda?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx2aWRlbyUyMHByb2R1Y3Rpb24lMGJzZXQlMjBtb25pdG9ycyUyMHByb2Zlc3Npb25hbHxlbnwxfHx8fDE3NzEzNTk2NDh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    alt: "Professional video production monitors",
  },
];

const STATS = [
  { label: "Production Houses Active", value: 580, suffix: "+" },
  { label: "Cast & Crew Users", value: 24000, suffix: "+" },
  { label: "Rental & Market Vendors", value: 1200, suffix: "+" },
];

const STUDIOS = [
  { name: "Yash Raj Films", color: "#d97706", style: "italic" as const },
  {
    name: "DHARMA",
    color: "#2563eb",
    style: "normal" as const,
    tracking: "0.25em",
  },
  { name: "Red Chillies", color: "#dc2626", style: "normal" as const },
  {
    name: "EXCEL",
    color: "#059669",
    style: "normal" as const,
    tracking: "0.2em",
  },
  { name: "Nadiadwala", color: "#7c3aed", style: "normal" as const },
  {
    name: "T-SERIES",
    color: "#0284c7",
    style: "normal" as const,
    tracking: "0.18em",
  },
  { name: "Maddock", color: "#db2777", style: "italic" as const },
  {
    name: "EROS",
    color: "#4f46e5",
    style: "normal" as const,
    tracking: "0.22em",
  },
  { name: "Viacom18", color: "#0891b2", style: "normal" as const },
  {
    name: "PHANTOM",
    color: "#ea580c",
    style: "normal" as const,
    tracking: "0.2em",
  },
];

const PLATFORMS = [
  {
    name: "Google",
    rating: "4.8",
    logo: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <path
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
          fill="#4285F4"
        />
        <path
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          fill="#34A853"
        />
        <path
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          fill="#FBBC05"
        />
        <path
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          fill="#EA4335"
        />
      </svg>
    ),
  },
  {
    name: "Play Store",
    rating: "4.7",
    logo: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <path
          d="M3.61 1.814L13.793 12 3.61 22.186a1.12 1.12 0 01-.61-.995V2.81c0-.414.228-.776.61-.995z"
          fill="#4285F4"
        />
        <path
          d="M17.318 8.475L5.09.695c-.37-.211-.78-.28-1.16-.228L14.5 11.04l2.818-2.565z"
          fill="#EA4335"
        />
        <path
          d="M17.318 15.525L14.5 12.96 3.93 23.533c.38.052.79-.017 1.16-.228l12.228-7.78z"
          fill="#34A853"
        />
        <path
          d="M20.895 10.788l-3.577-2.313L14.5 11.04l2.818 2.565 3.577-2.313c.72-.46.72-1.543 0-2.004z"
          fill="#FBBC04"
        />
      </svg>
    ),
  },
  {
    name: "App Store",
    rating: "4.9",
    logo: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <path
          d="M17.05 20.28c-.98.95-2.05.8-3.08.36-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.36C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"
          fill="#ffffff"
        />
      </svg>
    ),
  },
];

function getDashboardRouteForRole(role: string): string {
  const normalized = (role || "").toLowerCase().trim();

  if (normalized === "new_user") return "/onboarding";

  // if (
  //   normalized.includes("marketing") ||
  //   normalized.includes("rental") ||
  //   normalized.includes("content acquisition") ||
  //   normalized.includes("production") ||
  //   normalized.includes("movie network") ||
  //   normalized.includes("movie distribution")
  // ) {
  //   return "/marketing/settings?initial=true";
  // }
  if (normalized.includes("marketing")) {
  return "/marketing/settings?initial=true";
}

if (normalized.includes("rental")) {
  return "/rental";
}

if (normalized.includes("production")) {
  return "/production/settings?initial=true";
}
  if (normalized.includes("cast") || normalized.includes("crew")) {
    return "/cast-crew/settings?initial=true";
  }

  return "/";
}

function LoginPageContent() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp" | "success">("phone");
  const [loading, setLoading] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [shakeForm, setShakeForm] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [otpAttempts, setOtpAttempts] = useState(0);
  const [shakeOtp, setShakeOtp] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const otpRef = useRef<OTPInputHandle>(null);

  const [isNewUserFromOtp, setIsNewUserFromOtp] = useState<boolean>(false);

  const { data: session, status } = useSession();

  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, "");
    if (digits.length === 0) return "";
    if (digits.length <= 5) return digits;
    return `${digits.slice(0, 5)} ${digits.slice(5, 10)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const digits = raw.replace(/\D/g, "");
    if (digits.length <= 10) {
      setPhoneNumber(formatPhone(raw));
      if (phoneError) setPhoneError("");
    }
  };

  const isPhoneValid = phoneNumber.replace(/\D/g, "").length >= 10;

  const isPhoneValidIndian = (() => {
    const digits = phoneNumber.replace(/\D/g, "");
    if (digits.length < 10) return false;
    return ["6", "7", "8", "9"].includes(digits[0]);
  })();

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!isPhoneValid) {
      setPhoneError("Please enter a valid 10-digit phone number.");
      setPhoneTouched(true);
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 500);
      return;
    }
    if (!isPhoneValidIndian) {
      setPhoneError("Indian mobile numbers must start with 6, 7, 8, or 9.");
      setPhoneTouched(true);
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 500);
      return;
    }
    setLoading(true);
    const digits = phoneNumber.replace(/\D/g, "");
    try {
      const resp = await axios.post("/api/otp/send", { mobile: digits });
      const response = resp.data as any;
      if (!response.success) {
        setPhoneError(response.message || "Failed to send OTP");
      } else {
        setOtpError("");
        setOtpAttempts(0);
        if (response.data) {
          const newUserFlag = response.data.is_new_user === true;
          setIsNewUserFromOtp(newUserFlag);
          console.log("📱 OTP sent, is_new_user:", newUserFlag);
        }
        setStep("otp");
        setResendCountdown(30);
      }
    } catch (err: any) {
      console.error("OTP send error:", err);
      setPhoneError(err.response?.data?.message || "Network error sending OTP");
    } finally {
      setLoading(false);
    }
  };

  const MAX_OTP_ATTEMPTS = 3;

  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (otp.length < 6) return;
    if (otpAttempts >= MAX_OTP_ATTEMPTS) return;

    setLoading(true);
    setOtpError("");

    const res = await signIn("credentials", {
      redirect: false,
      mobile: phoneNumber.replaceAll(" ", ""),
      otp,
    });

    if (res?.ok) {
      setStep("success");
      const maxAttempts = 25;
      for (let i = 0; i < maxAttempts; i++) {
        const freshSession = await getSession();
        if (freshSession?.user) {
          const user = freshSession.user as any;

          console.log("🔍 Session after login:", {
            role: user.role,
            isNewUser: user.isNewUser,
            hasActiveSubscription: user.hasActiveSubscription,
            isNewUserFromOtp,
          });

          if (
            isNewUserFromOtp ||
            user.isNewUser === true ||
            user.role === "NEW_USER"
          ) {
            console.log("🆕 New user detected → /onboarding");
            // Hard navigation: clears the client-side Router Cache so the
            // freshly logged-in user never sees the previous user's cached
            // server-rendered content (e.g. another account's projects).
            window.location.assign("/onboarding");
            return;
          }

          window.location.assign(getDashboardRouteForRole(user.role));
          return;
        }
        await new Promise((r) => setTimeout(r, 200));
      }
      window.location.assign("/");
    } else {
      setLoading(false);
      const newAttempts = otpAttempts + 1;
      setOtpAttempts(newAttempts);
      setShakeOtp(true);
      setTimeout(() => setShakeOtp(false), 500);
      if (newAttempts >= MAX_OTP_ATTEMPTS) {
        setOtpError("Too many failed attempts. Please request a new code.");
      } else {
        setOtpError(
          res?.error === "CredentialsSignin"
            ? "Invalid OTP or session expired. Please try again."
            : `Incorrect code. ${MAX_OTP_ATTEMPTS - newAttempts
            } attempt${MAX_OTP_ATTEMPTS - newAttempts > 1 ? "s" : ""} remaining.`,
        );
      }
      setOtp("");
    }
  };

  const handleResendOtp = () => {
    if (resendCountdown > 0) return;
    setLoading(true);
    setOtpError("");
    setOtpAttempts(0);
    setTimeout(() => {
      setLoading(false);
      setOtp("");
      setResendCountdown(60);
      setTimeout(() => otpRef.current?.focus(), 100);
      setResendSuccess(true);
      setTimeout(() => setResendSuccess(false), 3000);
    }, 1500);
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
      <AuthCarousel
        slides={SLIDES}
        stats={STATS}
        studios={STUDIOS}
        platforms={PLATFORMS}
      />

      <div className="w-full lg:w-[42%] flex flex-col relative bg-zinc-50/50 overflow-hidden">
        <div className="absolute top-[-20%] right-[-20%] w-[500px] h-[500px] bg-blue-100/30 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-15%] left-[-15%] w-[400px] h-[400px] bg-zinc-200/30 rounded-full blur-[90px] pointer-events-none" />

        <div className="flex-1 flex items-center justify-center px-6 md:px-12 relative z-10">
          <div className="w-full max-w-[400px]">
            <div
              className="relative bg-white rounded-3xl border border-zinc-200/60 shadow-[0_2px_20px_rgba(0,0,0,0.03),0_8px_40px_rgba(0,0,0,0.04)] p-8 overflow-hidden"
              style={{
                animation:
                  "ca-fade-in-up 0.5s 0.15s cubic-bezier(0.22, 1, 0.36, 1) both",
              }}
            >
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-linear-to-r from-transparent via-blue-500 to-transparent opacity-60" />

              <div className="mb-7 flex justify-center pt-1">
                <img
                  src={
                    typeof logoImage === "string" ? logoImage : logoImage.src
                  }
                  alt="CineArtery"
                  className="h-14 object-contain"
                />
              </div>

              <div
                key={`header-${step}`}
                className="mb-7"
                style={{
                  animation:
                    "ca-fade-in-up 0.3s cubic-bezier(0.22, 1, 0.36, 1) both",
                }}
              >
                <h1
                  className="text-[26px] tracking-[-0.03em] text-zinc-900 mb-2 text-left"
                  style={{ fontWeight: 700, lineHeight: 1.15 }}
                >
                  {step === "phone" ? (
                    <>Welcome Back</>
                  ) : step === "otp" ? (
                    <>Check your phone</>
                  ) : (
                    <>You&apos;re in!</>
                  )}
                </h1>
                <p
                  className="leading-relaxed text-left text-[#a1a1a1] text-[14px]"
                  style={{ fontWeight: 600 }}
                >
                  {step === "phone" ? (
                    <>
                      Sign in to{" "}
                      <span className="text-zinc-700">
                        Integrated Production Ecosystem
                      </span>
                    </>
                  ) : step === "otp" ? (
                    <>
                      A 6-digit code was sent to{" "}
                      <span className="text-zinc-700">+91 {phoneNumber}</span>
                    </>
                  ) : (
                    <>Redirecting to your dashboard...</>
                  )}
                </p>
              </div>

              {step === "phone" ? (
                <form
                  key="phone-form"
                  onSubmit={handleSendOtp}
                  className="space-y-4"
                  style={{
                    animation: shakeForm
                      ? "ca-shake 0.4s ease"
                      : "ca-fade-in 0.25s both",
                  }}
                >
                  <PhoneInput
                    phoneNumber={phoneNumber}
                    onChange={setPhoneNumber}
                    onBlur={() => setPhoneTouched(true)}
                    isPhoneValid={isPhoneValid}
                    isPhoneValidIndian={isPhoneValidIndian}
                    phoneError={phoneError}
                    phoneTouched={phoneTouched}
                  />

                  <AuthButton
                    type="submit"
                    disabled={loading || !isPhoneValid}
                    loading={loading}
                    loadingText="Sending..."
                  >
                    Send verification code
                  </AuthButton>
                </form>
              ) : step === "otp" ? (
                <form
                  key="otp-form"
                  onSubmit={handleVerifyOtp}
                  className="space-y-5"
                  style={{
                    animation: shakeOtp
                      ? "ca-shake 0.4s ease"
                      : "ca-fade-in 0.25s both",
                  }}
                >
                  {resendSuccess && (
                    <div
                      className="flex items-center gap-2 px-4 py-3 bg-blue-50 border border-blue-200 rounded-xl"
                      style={{
                        animation:
                          "ca-fade-in-down 0.3s cubic-bezier(0.22, 1, 0.36, 1) both",
                      }}
                    >
                      <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
                      <p
                        className="text-blue-700 text-[12px]"
                        style={{ fontWeight: 600 }}
                      >
                        New code sent to +91 {phoneNumber}
                      </p>
                    </div>
                  )}

                  <OTPInput
                    ref={otpRef}
                    otp={otp}
                    onChange={setOtp}
                    onSubmit={handleVerifyOtp}
                    otpError={otpError}
                    otpAttempts={otpAttempts}
                    maxAttempts={MAX_OTP_ATTEMPTS}
                    loading={loading}
                  />

                  <AuthButton
                    type="submit"
                    disabled={
                      loading || otp.length < 6 || otpAttempts >= MAX_OTP_ATTEMPTS
                    }
                    loading={loading}
                    loadingText="Verifying..."
                  >
                    Verify & continue
                  </AuthButton>

                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setStep("phone");
                        setOtp("");
                        setResendSuccess(false);
                      }}
                      className="text-[12px] text-zinc-500 hover:text-blue-600 underline underline-offset-2 decoration-zinc-300 hover:decoration-blue-400 transition-all cursor-pointer"
                      style={{ fontWeight: 600 }}
                    >
                      Change number
                    </button>
                    {resendCountdown > 0 ? (
                      <span
                        className="text-[12px] text-zinc-400"
                        style={{ fontWeight: 500 }}
                      >
                        Resend in{" "}
                        <span
                          className="text-zinc-600 tabular-nums"
                          style={{ fontWeight: 700 }}
                        >
                          {resendCountdown}s
                        </span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="flex items-center gap-1.5 text-[12px] text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                        style={{
                          fontWeight: 600,
                          animation:
                            "ca-fade-in-scale 0.3s cubic-bezier(0.22, 1, 0.36, 1) both",
                        }}
                        onClick={handleResendOtp}
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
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
                <div
                  key="otp-success-state"
                  className="flex flex-col items-center py-6 gap-4"
                  style={{
                    animation:
                      "ca-fade-in-scale 0.5s cubic-bezier(0.22, 1, 0.36, 1) both",
                  }}
                >
                  <div
                    className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center"
                    style={{
                      animation:
                        "ca-pop-in 0.5s 0.15s cubic-bezier(0.22, 1, 0.36, 1) both",
                    }}
                  >
                    <CheckCircle2 className="w-8 h-8 text-blue-600" />
                  </div>
                  <p
                    className="text-zinc-500 text-[13px]"
                    style={{ fontWeight: 500 }}
                  >
                    Verified successfully
                  </p>
                  <div className="flex items-center gap-2 text-zinc-400">
                    <span className="animate-spin w-4 h-4 border-2 border-zinc-200 border-t-blue-500 rounded-full" />
                    <span className="text-[12px]" style={{ fontWeight: 500 }}>
                      Loading your workspace...
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div
              className="mt-6 flex flex-col items-center gap-3"
              style={{
                animation:
                  "ca-fade-in-up 0.5s 0.4s cubic-bezier(0.22, 1, 0.36, 1) both",
              }}
            >
              <div className="w-full h-px bg-zinc-300" />
              <p className="text-[10.5px] leading-relaxed text-center text-zinc-400 text-[12px]">
                By continuing, you agree to our{" "}
                <span className="text-zinc-500 underline underline-offset-2 cursor-pointer hover:text-blue-600 transition-colors">
                  privacy policy
                </span>{" "}
                and{" "}
                <span className="text-zinc-500 underline underline-offset-2 cursor-pointer hover:text-blue-600 transition-colors">
                  terms of use
                </span>
              </p>
              <div className="flex items-center gap-1.5 bg-zinc-100/80 rounded-full px-3.5 py-1.5">
                <Lock size={10} className="text-zinc-400" />
                <span
                  className="text-[9.5px] uppercase tracking-[0.14em] text-zinc-400"
                  style={{ fontWeight: 600 }}
                >
                  End-to-End Encrypted
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <LoginPageContent />;
}
