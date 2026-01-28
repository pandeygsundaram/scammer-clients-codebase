import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Button } from "../../ui/button";
import { Card } from "../../ui/card";
import { Switch } from "../../ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";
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
} from "../../ui/alert-dialog";
import { Shield, Smartphone, Monitor } from "lucide-react";

export function AccountSecurity() {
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
    <div className="max-w-3xl space-y-6">
      {/* Email */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <h3
          className="text-[#111827] mb-4"
          style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
        >
          Email Address
        </h3>
        <div className="flex gap-3">
          <div className="flex-1 space-y-2">
            <Label
              htmlFor="email"
              className="text-[#111827]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Email
            </Label>
            <Input
              id="email"
              type="email"
              defaultValue="jane.doe@example.com"
              className="rounded-md border-[#E5E7EB] focus:border-[#2563EB]"
            />
          </div>
          <div className="flex items-end">
            <Button
              variant="outline"
              className="rounded-lg border-[#E5E7EB]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Verify
            </Button>
          </div>
        </div>
        <p
          className="text-sm text-[#6B7280] mt-2"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          We'll send a verification link to your new email address.
        </p>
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
        <div className="flex items-start justify-between">
          <div className="flex gap-3">
            <Shield className="w-5 h-5 text-[#2563EB] mt-1" />
            <div>
              <h3
                className="text-[#111827] mb-1"
                style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
              >
                Two-Factor Authentication
              </h3>
              <p
                className="text-sm text-[#6B7280]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Add an extra layer of security to your account
              </p>
            </div>
          </div>
          <Switch defaultChecked={false} />
        </div>
      </Card>

      {/* Active Sessions */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <h3
          className="text-[#111827] mb-4"
          style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
        >
          Active Sessions
        </h3>
        <Table>
          <TableHeader>
            <TableRow className="border-[#E5E7EB]">
              <TableHead
                className="text-[#6B7280]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Device
              </TableHead>
              <TableHead
                className="text-[#6B7280]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                IP Address
              </TableHead>
              <TableHead
                className="text-[#6B7280]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Last Login
              </TableHead>
              <TableHead
                className="text-[#6B7280]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {activeSessions.map((session, index) => (
              <TableRow key={index} className="border-[#E5E7EB]">
                <TableCell
                  className="text-[#111827]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  <div className="flex items-center gap-2">
                    {session.device.includes("iPhone") ? (
                      <Smartphone className="w-4 h-4 text-[#6B7280]" />
                    ) : (
                      <Monitor className="w-4 h-4 text-[#6B7280]" />
                    )}
                    {session.device}
                  </div>
                </TableCell>
                <TableCell
                  className="text-[#6B7280]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  {session.ip}
                </TableCell>
                <TableCell
                  className="text-[#6B7280]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  {session.lastLogin}
                </TableCell>
                <TableCell>
                  {session.current ? (
                    <span
                      className="text-xs text-[#059669] px-2 py-1 bg-[#D1FAE5] rounded-full"
                      style={{ fontFamily: "Poppins, sans-serif" }}
                    >
                      Current
                    </span>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-[#DC2626] hover:text-[#B91C1C] hover:bg-[#FEE2E2]"
                      style={{ fontFamily: "Poppins, sans-serif" }}
                    >
                      Revoke
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Danger Zone */}
      <Card className="p-6 rounded-xl border border-[#DC2626] shadow-sm bg-[#FEF2F2]">
        <h3
          className="text-[#DC2626] mb-2"
          style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
        >
          Danger Zone
        </h3>
        <p
          className="text-sm text-[#6B7280] mb-4"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          Once you delete your account, there is no going back. Please be
          certain.
        </p>
        <div className="flex gap-3">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="border-[#DC2626] text-[#DC2626] hover:bg-[#DC2626] hover:text-white rounded-lg"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Deactivate Account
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
                  This action will deactivate your account. You can reactivate
                  it by logging in again within 30 days.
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
                  Deactivate
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="border-[#DC2626] text-[#DC2626] hover:bg-[#DC2626] hover:text-white rounded-lg"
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
