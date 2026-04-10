import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Shield,
  Smartphone,
  Monitor,
  CheckCircle2,
  Mail,
  Phone,
} from "lucide-react";
import { useState, useEffect } from "react";

export function AccountSecurity() {
  // Email verification states
  const [email, setEmail] = useState("jane.doe@example.com");
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtp, setEmailOtp] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailCountdown, setEmailCountdown] = useState(0);

  // Phone verification states
  const [phone, setPhone] = useState("+91 98765 43210");
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [phoneOtp, setPhoneOtp] = useState("");
  const [phoneVerified, setPhoneVerified] = useState(true); // Start as verified
  const [phoneCountdown, setPhoneCountdown] = useState(0);

  // WhatsApp verification states
  const [whatsapp, setWhatsapp] = useState("+91 98765 43210");
  const [whatsappOtpSent, setWhatsappOtpSent] = useState(false);
  const [whatsappOtp, setWhatsappOtp] = useState("");
  const [whatsappVerified, setWhatsappVerified] = useState(false);
  const [whatsappCountdown, setWhatsappCountdown] = useState(0);

  // Countdown timer for email
  useEffect(() => {
    if (emailCountdown > 0) {
      const timer = setTimeout(
        () => setEmailCountdown(emailCountdown - 1),
        1000,
      );
      return () => clearTimeout(timer);
    }
  }, [emailCountdown]);

  // Countdown timer for phone
  useEffect(() => {
    if (phoneCountdown > 0) {
      const timer = setTimeout(
        () => setPhoneCountdown(phoneCountdown - 1),
        1000,
      );
      return () => clearTimeout(timer);
    }
  }, [phoneCountdown]);

  // Countdown timer for whatsapp
  useEffect(() => {
    if (whatsappCountdown > 0) {
      const timer = setTimeout(
        () => setWhatsappCountdown(whatsappCountdown - 1),
        1000,
      );
      return () => clearTimeout(timer);
    }
  }, [whatsappCountdown]);

  const handleSendEmailOtp = () => {
    setEmailOtpSent(true);
    setEmailCountdown(60);
    // In real app, call API to send OTP
    console.log("Sending OTP to:", email);
  };

  const handleVerifyEmail = () => {
    // In real app, verify OTP with backend
    if (emailOtp === "123456" || emailOtp.length === 6) {
      setEmailVerified(true);
      setEmailOtpSent(false);
      setEmailOtp("");
    } else {
      alert("Invalid OTP. Please try again.");
    }
  };

  const handleSendPhoneOtp = () => {
    setPhoneOtpSent(true);
    setPhoneCountdown(60);
    // In real app, call API to send OTP
    console.log("Sending OTP to:", phone);
  };

  const handleVerifyPhone = () => {
    // In real app, verify OTP with backend
    if (phoneOtp === "123456" || phoneOtp.length === 6) {
      setPhoneVerified(true);
      setPhoneOtpSent(false);
      setPhoneOtp("");
    } else {
      alert("Invalid OTP. Please try again.");
    }
  };

  const handleSendWhatsappOtp = () => {
    setWhatsappOtpSent(true);
    setWhatsappCountdown(60);
    // In real app, call API to send OTP
    console.log("Sending OTP to:", whatsapp);
  };

  const handleVerifyWhatsapp = () => {
    // In real app, verify OTP with backend
    if (whatsappOtp === "123456" || whatsappOtp.length === 6) {
      setWhatsappVerified(true);
      setWhatsappOtpSent(false);
      setWhatsappOtp("");
    } else {
      alert("Invalid OTP. Please try again.");
    }
  };

  const activeSessions = [
    {
      device: "Chrome on Windows",
      ip: "192.168.1.100",
      lastLogin: "Nov 5, 2025 - 10:30 AM",
      current: true,
    },
    {
      device: "Safari on iPhone",
      ip: "192.168.1.101",
      lastLogin: "Nov 4, 2025 - 3:45 PM",
      current: false,
    },
    {
      device: "Chrome on MacBook",
      ip: "192.168.1.102",
      lastLogin: "Nov 3, 2025 - 9:15 AM",
      current: false,
    },
  ];

  return (
    <div className="w-full space-y-6">
      {/* Email & Phone Verification */}
      <Card className="p-6 space-y-6">
        <div>
          <h3
            className="text-lg font-medium text-[#111827] mb-1"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Contact Verification
          </h3>
          <p
            className="text-sm text-[#6B7280]"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Manage your verified email and phone number for account security.
          </p>
        </div>

        <div className="space-y-6">
          {/* Email Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label
                className="text-sm font-medium text-[#374151]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Email Address
              </Label>
              {emailVerified && (
                <span className="flex items-center text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full ring-1 ring-green-600/20">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Verified
                </span>
              )}
            </div>

            <div className="flex gap-3">
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={emailVerified}
                className="flex-1"
                type="email"
              />
              {!emailVerified && !emailOtpSent && (
                <Button
                  onClick={handleSendEmailOtp}
                  className="bg-[#4880FF] hover:bg-[#3D6FE6] text-white"
                >
                  Send OTP
                </Button>
              )}
              {emailVerified && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setEmailVerified(false);
                    setEmail("");
                  }}
                >
                  Change
                </Button>
              )}
            </div>

            {emailOtpSent && !emailVerified && (
              <div className="bg-gray-50 p-4 rounded-lg space-y-4 border border-gray-100">
                <div className="text-sm text-gray-600">
                  Enter the 6-digit code sent to{" "}
                  <span className="font-medium text-gray-900">{email}</span>
                </div>
                <div className="flex gap-3">
                  <Input
                    value={emailOtp}
                    onChange={(e) => setEmailOtp(e.target.value)}
                    placeholder="000000"
                    maxLength={6}
                    className="font-mono text-center tracking-widest"
                  />
                  <Button
                    onClick={handleVerifyEmail}
                    disabled={emailOtp.length !== 6}
                    className="bg-[#4880FF] hover:bg-[#3D6FE6] text-white whitespace-nowrap"
                  >
                    Verify Code
                  </Button>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">
                    Didn&apos;t receive the code?
                  </span>
                  <Button
                    variant="link"
                    size="sm"
                    disabled={emailCountdown > 0}
                    onClick={handleSendEmailOtp}
                    className="h-auto p-0 text-[#4880FF]"
                  >
                    {emailCountdown > 0
                      ? `Resend in ${emailCountdown}s`
                      : "Resend Code"}
                  </Button>
                </div>
              </div>
            )}
          </div>

          <div className="h-px bg-gray-100" />

          {/* Phone Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label
                className="text-sm font-medium text-[#374151]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Phone Number
              </Label>
              {phoneVerified && (
                <span className="flex items-center text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full ring-1 ring-green-600/20">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Verified
                </span>
              )}
            </div>

            <div className="flex gap-3">
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={phoneVerified}
                className="flex-1"
                type="tel"
                placeholder="+1"
              />
              {!phoneVerified && !phoneOtpSent && (
                <Button
                  onClick={handleSendPhoneOtp}
                  className="bg-[#4880FF] hover:bg-[#3D6FE6] text-white"
                >
                  Send OTP
                </Button>
              )}
              {phoneVerified && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setPhoneVerified(false);
                    setPhone("");
                  }}
                >
                  Change
                </Button>
              )}
            </div>

            {phoneOtpSent && !phoneVerified && (
              <div className="bg-gray-50 p-4 rounded-lg space-y-4 border border-gray-100">
                <div className="text-sm text-gray-600">
                  Enter the 6-digit code sent to{" "}
                  <span className="font-medium text-gray-900">{phone}</span>
                </div>
                <div className="flex gap-3">
                  <Input
                    value={phoneOtp}
                    onChange={(e) => setPhoneOtp(e.target.value)}
                    placeholder="000000"
                    maxLength={6}
                    className="font-mono text-center tracking-widest"
                  />
                  <Button
                    onClick={handleVerifyPhone}
                    disabled={phoneOtp.length !== 6}
                    className="bg-[#4880FF] hover:bg-[#3D6FE6] text-white whitespace-nowrap"
                  >
                    Verify Code
                  </Button>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">
                    Didn&apos;t receive the code?
                  </span>
                  <Button
                    variant="link"
                    size="sm"
                    disabled={phoneCountdown > 0}
                    onClick={handleSendPhoneOtp}
                    className="h-auto p-0 text-[#4880FF]"
                  >
                    {phoneCountdown > 0
                      ? `Resend in ${phoneCountdown}s`
                      : "Resend Code"}
                  </Button>
                </div>
              </div>
            )}
          </div>

          <div className="h-px bg-gray-100" />

          {/* WhatsApp Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label
                className="text-sm font-medium text-[#374151]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                WhatsApp Number
              </Label>
              {whatsappVerified && (
                <span className="flex items-center text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full ring-1 ring-green-600/20">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Verified
                </span>
              )}
            </div>

            <div className="flex gap-3">
              <Input
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                disabled={whatsappVerified}
                className="flex-1"
                type="tel"
                placeholder="+1"
              />
              {!whatsappVerified && !whatsappOtpSent && (
                <Button
                  onClick={handleSendWhatsappOtp}
                  className="bg-[#4880FF] hover:bg-[#3D6FE6] text-white"
                >
                  Send OTP
                </Button>
              )}
              {whatsappVerified && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setWhatsappVerified(false);
                    setWhatsapp("");
                  }}
                >
                  Change
                </Button>
              )}
            </div>

            {whatsappOtpSent && !whatsappVerified && (
              <div className="bg-gray-50 p-4 rounded-lg space-y-4 border border-gray-100">
                <div className="text-sm text-gray-600">
                  Enter the 6-digit code sent to{" "}
                  <span className="font-medium text-gray-900">{whatsapp}</span>
                </div>
                <div className="flex gap-3">
                  <Input
                    value={whatsappOtp}
                    onChange={(e) => setWhatsappOtp(e.target.value)}
                    placeholder="000000"
                    maxLength={6}
                    className="font-mono text-center tracking-widest"
                  />
                  <Button
                    onClick={handleVerifyWhatsapp}
                    disabled={whatsappOtp.length !== 6}
                    className="bg-[#4880FF] hover:bg-[#3D6FE6] text-white whitespace-nowrap"
                  >
                    Verify Code
                  </Button>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">
                    Didn&apos;t receive the code?
                  </span>
                  <Button
                    variant="link"
                    size="sm"
                    disabled={whatsappCountdown > 0}
                    onClick={handleSendWhatsappOtp}
                    className="h-auto p-0 text-[#4880FF]"
                  >
                    {whatsappCountdown > 0
                      ? `Resend in ${whatsappCountdown}s`
                      : "Resend Code"}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Change Password */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <h3
          className="text-[#111827] mb-4"
          style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
        >
          Change Password
        </h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label
              htmlFor="currentPassword"
              className="text-[#111827]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Current Password
            </Label>
            <Input
              id="currentPassword"
              type="password"
              placeholder="Enter current password"
              className="rounded-md border-[#E5E7EB] focus:border-[#2563EB]"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="newPassword"
              className="text-[#111827]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              New Password
            </Label>
            <Input
              id="newPassword"
              type="password"
              placeholder="Enter new password"
              className="rounded-md border-[#E5E7EB] focus:border-[#2563EB]"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="confirmPassword"
              className="text-[#111827]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Confirm New Password
            </Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="Confirm new password"
              className="rounded-md border-[#E5E7EB] focus:border-[#2563EB]"
            />
          </div>

          <Button
            className="bg-[#2563EB] hover:bg-[#1E40AF] text-white rounded-lg"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Update Password
          </Button>
        </div>
      </Card>

      {/* Two-Factor Authentication */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h3
                className="text-[#111827] text-lg"
                style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
              >
                2-Step Verification
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-green-50 text-green-700 text-xs font-medium border border-green-200">
                Enabled
              </span>
            </div>
            <p
              className="text-sm text-[#6B7280]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Add an extra layer of security.
            </p>
          </div>
          <Switch
            defaultChecked={true}
            className="data-[state=checked]:bg-[#2563EB]"
          />
        </div>

        <div className="space-y-4">
          {/* Authenticator App */}
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-200 transition-colors bg-white">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5 text-[#2563EB]" />
              </div>
              <div>
                <h4
                  className="text-sm font-semibold text-gray-900"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Authenticator App
                </h4>
                <p className="text-xs text-gray-500">
                  Google Authenticator linked
                </p>
              </div>
            </div>
            <button className="text-sm font-semibold text-gray-900 hover:text-[#2563EB] transition-colors">
              Config
            </button>
          </div>

          {/* Email Backup */}
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg bg-white">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5 text-gray-500" />
              </div>
              <div>
                <h4
                  className="text-sm font-semibold text-gray-900"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Email Backup
                </h4>
                <p className="text-xs text-gray-500">
                  Code sent to ad***@regionalfilm.com
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Active Sessions */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3
              className="text-[#111827] text-lg mb-1"
              style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
            >
              Active Sessions
            </h3>
            <p
              className="text-sm text-[#6B7280]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Manage devices logged into your account.
            </p>
          </div>
          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-[#2563EB]">
            <Monitor className="w-5 h-5" />
          </div>
        </div>

        {/* Sessions List */}
        <div className="space-y-4 mb-6">
          {activeSessions.map((session, index) => (
            <div
              key={index}
              className={`flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl border transition-all ${
                session.current
                  ? "bg-[#EFF6FF] border-[#BFDBFE]"
                  : "bg-white border-[#E5E7EB]"
              }`}
            >
              <div className="flex items-center gap-4 mb-3 md:mb-0">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    session.current
                      ? "bg-white text-[#2563EB]"
                      : "bg-gray-50 text-gray-500 border border-gray-100"
                  }`}
                >
                  {session.device.includes("iPhone") ||
                  session.device.includes("Phone") ? (
                    <Smartphone className="w-5 h-5" />
                  ) : (
                    <Monitor className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h4
                    className="text-sm font-semibold text-[#111827]"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    {session.device}
                  </h4>
                  <p
                    className="text-xs text-[#6B7280] mt-0.5"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    {session.current
                      ? `Chrome • Hyderabad, IN • ${session.ip}`
                      : `Safari • Bangalore, IN • Last active: ${session.lastLogin}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end">
                {session.current ? (
                  <span
                    className="px-3 py-1 rounded-full bg-[#DBEAFE] text-[#2563EB] text-xs font-semibold"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    This Device
                  </span>
                ) : (
                  <button
                    className="text-sm font-semibold text-[#EF4444] hover:text-[#DC2626] transition-colors"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    Revoke
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Action */}
        <Button
          variant="outline"
          className="w-full py-6 border-[#E5E7EB] text-[#4B5563] hover:text-[#111827] hover:bg-gray-50 flex items-center justify-center gap-2"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Sign out of all other devices
        </Button>
      </Card>

      {/* Login Audit Log */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm bg-white">
        <div className="flex items-center justify-between mb-4">
          <h3
            className="text-[#111827] text-lg font-semibold"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Login Audit Log
          </h3>
          <svg
            className="w-5 h-5 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>

        <div className="flex flex-col">
          {/* Item 1 */}
          <div className="flex items-start justify-between pb-4 border-b border-[#F3F4F6]">
            <div className="flex gap-3">
              <div className="mt-2 w-2 h-2 rounded-full bg-[#10B981] shrink-0" />
              <div>
                <h4
                  className="text-[#111827] text-sm font-medium"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Chrome on Mac
                </h4>
                <p
                  className="text-xs text-[#6B7280] mt-0.5"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Hyderabad, IN
                </p>
              </div>
            </div>
            <span
              className="text-xs text-[#6B7280]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Just now
            </span>
          </div>

          {/* Item 2 */}
          <div className="flex items-start justify-between py-4 border-b border-[#F3F4F6]">
            <div className="flex gap-3">
              <div className="mt-2 w-2 h-2 rounded-full bg-[#10B981] shrink-0" />
              <div>
                <h4
                  className="text-[#111827] text-sm font-medium"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Safari on iPhone
                </h4>
                <p
                  className="text-xs text-[#6B7280] mt-0.5"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Bangalore, IN
                </p>
              </div>
            </div>
            <span
              className="text-xs text-[#6B7280]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              2 hours ago
            </span>
          </div>

          {/* Item 3 */}
          <div className="flex items-start justify-between pt-4">
            <div className="flex gap-3">
              <div className="mt-2 w-2 h-2 rounded-full bg-[#EF4444] shrink-0" />
              <div>
                <h4
                  className="text-[#111827] text-sm font-medium"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Firefox on Windows
                </h4>
                <p
                  className="text-xs text-[#6B7280] mt-0.5"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Mumbai, IN
                </p>
              </div>
            </div>
            <div className="text-right">
              <span
                className="text-xs text-[#6B7280] block"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Yesterday
              </span>
              <span
                className="text-xs text-[#EF4444] flex items-center justify-end gap-1 mt-0.5 font-medium"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                <svg
                  className="w-3 h-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
                Failed Attempt
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 text-center">
          <button
            className="text-sm font-medium text-[#2563EB] hover:underline"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            View full audit logs
          </button>
        </div>
      </Card>

      {/* Danger Zone */}
      <Card className="rounded-xl border border-[#E5E7EB] shadow-sm overflow-hidden bg-white">
        {/* Deactivate Section */}
        <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-gray-50 transition-colors duration-200">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center shrink-0 mt-0.5">
              <svg
                className="w-5 h-5 text-gray-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div>
              <h3
                className="text-[#111827] text-base font-semibold leading-tight"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Deactivate Account
              </h3>
              <p
                className="text-sm text-[#6B7280] leading-snug mt-0.5 max-w-xl"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Hide your profile and stop all activity. You can reactivate your
                account anytime by logging back in.
              </p>
            </div>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="border-[#E5E7EB] text-[#374151] hover:bg-white hover:text-[#111827] hover:border-gray-300 shrink-0 shadow-sm"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Deactivate
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle style={{ fontFamily: "Poppins, sans-serif" }}>
                  Deactivate your account?
                </AlertDialogTitle>
                <AlertDialogDescription
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Your account will be temporarily disabled. You can reactivate
                  it by simply logging in again within 30 days.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  className="bg-[#111827] hover:bg-black"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Deactivate
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* Delete Section */}
        <div className="p-5 bg-white border-t border-[#E5E7EB] flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-gray-50 transition-colors duration-200">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center shrink-0 mt-0.5">
              <svg
                className="w-5 h-5 text-[#DC2626]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </div>
            <div>
              <h3
                className="text-[#991B1B] text-base font-semibold leading-tight"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Delete Account
              </h3>
              <p
                className="text-sm text-[#6B7280] leading-snug mt-0.5 max-w-xl"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Permanently remove your account and all data. This action is
                irreversible and cannot be undone.
              </p>
            </div>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                className="bg-[#DC2626] hover:bg-[#B91C1C] text-white border-none shrink-0 shadow-sm"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Delete Account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle style={{ fontFamily: "Poppins, sans-serif" }}>
                  Are you absolutely sure?
                </AlertDialogTitle>
                <AlertDialogDescription
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  This action cannot be undone. This will permanently delete
                  your account and remove all your data from our servers.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  className="bg-[#DC2626] hover:bg-[#B91C1C]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Delete Permanently
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </Card>
    </div>
  );
}
