import React, { useRef, useImperativeHandle, forwardRef } from "react";
import { AlertCircle } from "lucide-react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface OTPInputHandle {
  focus: () => void;
}

interface OTPInputProps {
  otp: string;
  onChange: (otp: string) => void;
  onSubmit: () => void;
  otpError?: string;
  otpAttempts?: number;
  maxAttempts?: number;
  loading?: boolean;
}

export const OTPInput = forwardRef<OTPInputHandle, OTPInputProps>(
  (
    {
      otp,
      onChange,
      onSubmit,
      otpError,
      otpAttempts = 0,
      maxAttempts = 3,
      loading,
    },
    ref
  ) => {
    const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

    useImperativeHandle(ref, () => ({
      focus: () => {
        otpInputRefs.current[0]?.focus();
      },
    }));

    const handleOtpChange = (index: number, val: string) => {
      const cleanVal = val.replace(/\D/g, "");
      if (cleanVal.length <= 1) {
        const newOtp = otp.split("");
        newOtp[index] = cleanVal;
        const joined = newOtp.join("");
        onChange(joined);
        if (cleanVal && index < 5) otpInputRefs.current[index + 1]?.focus();
        if (joined.replace(/\s/g, "").length === 6) {
          setTimeout(() => onSubmit(), 300);
        }
      }
    };

    const handleKeyDown = (
      index: number,
      e: React.KeyboardEvent<HTMLInputElement>
    ) => {
      if (e.key === "Backspace" && !otp[index] && index > 0) {
        otpInputRefs.current[index - 1]?.focus();
      }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
      e.preventDefault();
      const pasted = e.clipboardData
        .getData("text")
        .replace(/\D/g, "")
        .slice(0, 6);
      if (pasted) {
        onChange(pasted);
        const focusIdx = Math.min(pasted.length, 5);
        otpInputRefs.current[focusIdx]?.focus();
        if (pasted.length === 6) {
          setTimeout(() => onSubmit(), 300);
        }
      }
    };

    return (
      <div className="space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="otp"
              className="text-zinc-600 text-[14px]"
              style={{ fontWeight: 500 }}
            >
              Verification code
            </Label>
            {otpAttempts > 0 && otpAttempts < maxAttempts && (
              <span
                className="text-red-400 text-[10px]"
                style={{ fontWeight: 600 }}
              >
                {maxAttempts - otpAttempts} attempt
                {maxAttempts - otpAttempts > 1 ? "s" : ""} left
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
                disabled={otpAttempts >= maxAttempts || loading}
                value={otp[index] || ""}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                className={cn(
                  "w-full h-13 text-center text-xl bg-white border rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-zinc-900",
                  otpError
                    ? "border-red-300 bg-red-50/30"
                    : otp[index]
                    ? "border-blue-300"
                    : "border-zinc-200",
                  otpAttempts >= maxAttempts ? "opacity-50 cursor-not-allowed" : ""
                )}
                style={{ fontFamily: "Inter, sans-serif" }}
                autoFocus={index === 0}
                ref={(el) => {
                  otpInputRefs.current[index] = el;
                }}
              />
            ))}
          </div>
          {otpError && (
            <div
              className="flex items-center gap-1.5 mt-2"
              style={{ animation: "ca-fade-in-up 0.2s both" }}
            >
              <AlertCircle className="h-3.5 w-3.5 text-red-500 shrink-0" />
              <p className="text-red-500 text-[11px]" style={{ fontWeight: 500 }}>
                {otpError}
              </p>
            </div>
          )}
        </div>

        <div className="flex gap-1">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-1 flex-1 rounded-full transition-colors duration-200"
              style={{ backgroundColor: otp[i] ? "#3b82f6" : "#e4e4e7" }}
            />
          ))}
        </div>
      </div>
    );
  }
);

OTPInput.displayName = "OTPInput";
