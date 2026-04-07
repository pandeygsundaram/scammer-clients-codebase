import React from "react";
import { Phone, CheckCircle2, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface PhoneInputProps extends Omit<React.ComponentProps<typeof Input>, 'onChange'> {
  label?: string;
  phoneNumber: string;
  onChange: (value: string) => void;
  isPhoneValidIndian?: boolean;
  isPhoneValid?: boolean;
  phoneError?: string;
  phoneTouched?: boolean;
}

export const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(
  ({ 
    label = "Mobile Number", 
    phoneNumber, 
    onChange, 
    isPhoneValidIndian, 
    isPhoneValid, 
    phoneError, 
    phoneTouched, 
    className, 
    ...props 
  }, ref) => {
    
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
        onChange(formatPhone(raw));
      }
    };

    return (
      <div className={cn("space-y-1.5", className)}>
        <Label htmlFor="phone" className="text-zinc-500 uppercase tracking-[0.12em] text-[12px]" style={{ fontWeight: 700 }}>
          {label}
        </Label>
        <div className="relative group">
          <div
            className={cn(
              "flex items-center h-14 bg-zinc-50/80 rounded-[10px] transition-all overflow-hidden",
              phoneError && phoneTouched
                ? "border border-red-400 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-100"
                : isPhoneValidIndian
                  ? "border border-blue-400 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100"
                  : isPhoneValid && !isPhoneValidIndian
                    ? "border border-red-400 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-100"
                    : "border border-zinc-200/80 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100"
            )}
          >
            <div className="flex items-center pl-4 pr-0 h-full shrink-0 select-none pointer-events-none">
              <span className="text-zinc-700 text-[15px]" style={{ fontWeight: 600 }}>+91</span>
              <div className="ml-3 w-[1px] h-6 bg-zinc-300/80" />
            </div>
            <Input
              ref={ref}
              id="phone"
              placeholder="00000 00000"
              type="tel"
              value={phoneNumber}
              onChange={handlePhoneChange}
              className="border-0 shadow-none focus-visible:ring-0 focus:ring-0 h-full bg-transparent text-zinc-900 placeholder:text-zinc-400 text-[14px] pl-3 pr-12"
              style={{ fontWeight: 600 }}
              required
              {...props}
            />
          </div>
          <div className="absolute inset-y-0 right-0 flex items-center pr-5 pointer-events-none transition-colors">
            {isPhoneValidIndian ? (
              <div style={{ animation: "ca-pop-in 0.3s cubic-bezier(0.22, 1, 0.36, 1) both" }}>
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
          <p className="text-red-500 text-[11px] mt-1" style={{ fontWeight: 500, animation: "ca-fade-in-up 0.2s both" }}>
            {phoneError}
          </p>
        )}
        {!phoneError && isPhoneValid && !isPhoneValidIndian && (
          <p className="text-red-500 text-[11px] mt-1" style={{ fontWeight: 500, animation: "ca-fade-in-up 0.2s both" }}>
            Indian mobile numbers must start with 6, 7, 8, or 9.
          </p>
        )}
      </div>
    );
  }
);

PhoneInput.displayName = "PhoneInput";
