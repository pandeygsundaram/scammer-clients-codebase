import { Card } from "../../../ui/card";
import { Button } from "../../../ui/button";
import { Badge } from "../../../ui/badge";
import { Input } from "../../../ui/input";
import { Label } from "../../../ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../ui/table";
import { CreditCard, Plus, Download, Check } from "lucide-react";

export function Billing() {
  const paymentMethods = [
    { type: "Visa", last4: "4242", expiry: "12/25", isDefault: true },
    { type: "UPI", id: "jane@upi", isDefault: false },
  ];

  const transactions = [
    {
      date: "Nov 1, 2025",
      description: "Pro Plan - Monthly",
      amount: "$29.99",
      status: "Paid",
    },
    {
      date: "Oct 1, 2025",
      description: "Pro Plan - Monthly",
      amount: "$29.99",
      status: "Paid",
    },
    {
      date: "Sep 1, 2025",
      description: "Pro Plan - Monthly",
      amount: "$29.99",
      status: "Paid",
    },
    {
      date: "Aug 1, 2025",
      description: "Pro Plan - Monthly",
      amount: "$29.99",
      status: "Paid",
    },
  ];

  return (
    <div className="max-w-4xl space-y-6">
      {/* Current Plan */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3
              className="text-[#111827] mb-2"
              style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
            >
              Current Plan
            </h3>
            <div className="flex items-center gap-3">
              <span
                className="text-2xl text-[#111827]"
                style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
              >
                Pro Plan
              </span>
              <Badge
                className="bg-[#10B981] text-white hover:bg-[#059669]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Active
              </Badge>
            </div>
            <p
              className="text-[#6B7280] mt-2"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              $29.99/month • Renews on December 1, 2025
            </p>
          </div>
          <Button
            className="bg-[#2563EB] hover:bg-[#1E40AF] text-white rounded-lg"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Upgrade Plan
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#E5E7EB]">
          <div>
            <p
              className="text-sm text-[#6B7280] mb-1"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Plan Features
            </p>
            <div className="space-y-2">
              <div
                className="flex items-center gap-2 text-sm text-[#111827]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                <Check className="w-4 h-4 text-[#10B981]" />
                Unlimited Projects
              </div>
              <div
                className="flex items-center gap-2 text-sm text-[#111827]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                <Check className="w-4 h-4 text-[#10B981]" />
                Priority Support
              </div>
              <div
                className="flex items-center gap-2 text-sm text-[#111827]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                <Check className="w-4 h-4 text-[#10B981]" />
                Advanced Analytics
              </div>
            </div>
          </div>
          <div>
            <p
              className="text-sm text-[#6B7280] mb-1"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Usage This Month
            </p>
            <p
              className="text-2xl text-[#111827]"
              style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
            >
              12
            </p>
            <p
              className="text-sm text-[#6B7280]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Active Projects
            </p>
          </div>
          <div>
            <p
              className="text-sm text-[#6B7280] mb-1"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Connections
            </p>
            <p
              className="text-2xl text-[#111827]"
              style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
            >
              248
            </p>
            <p
              className="text-sm text-[#6B7280]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              of unlimited
            </p>
          </div>
        </div>
      </Card>

      {/* Payment Methods */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3
            className="text-[#111827]"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
          >
            Payment Methods
          </h3>
          <Button
            variant="outline"
            size="sm"
            className="rounded-lg border-[#E5E7EB]"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add New
          </Button>
        </div>

        <div className="space-y-3">
          {paymentMethods.map((method, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4 border border-[#E5E7EB] rounded-lg"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-8 bg-[#1E40AF] rounded flex items-center justify-center">
                  <CreditCard className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p
                    className="text-[#111827]"
                    style={{
                      fontFamily: "Poppins, sans-serif",
                      fontWeight: 500,
                    }}
                  >
                    {method.type}{" "}
                    {method.last4 ? `•••• ${method.last4}` : method.id}
                  </p>
                  {method.expiry && (
                    <p
                      className="text-sm text-[#6B7280]"
                      style={{ fontFamily: "Poppins, sans-serif" }}
                    >
                      Expires {method.expiry}
                    </p>
                  )}
                </div>
                {method.isDefault && (
                  <Badge
                    variant="secondary"
                    className="bg-[#EFF6FF] text-[#1E40AF]"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    Default
                  </Badge>
                )}
              </div>
              <div className="flex gap-2">
                {!method.isDefault && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-[#6B7280]"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    Set as Default
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[#DC2626] hover:text-[#B91C1C] hover:bg-[#FEE2E2]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Billing Address */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <h3
          className="text-[#111827] mb-4"
          style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
        >
          Billing Address
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 space-y-2">
            <Label
              htmlFor="address"
              className="text-[#111827]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Street Address
            </Label>
            <Input
              id="address"
              placeholder="123 Main Street"
              className="rounded-md border-[#E5E7EB] focus:border-[#2563EB]"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="city"
              className="text-[#111827]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              City
            </Label>
            <Input
              id="city"
              placeholder="Mumbai"
              className="rounded-md border-[#E5E7EB] focus:border-[#2563EB]"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="postal"
              className="text-[#111827]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Postal Code
            </Label>
            <Input
              id="postal"
              placeholder="400001"
              className="rounded-md border-[#E5E7EB] focus:border-[#2563EB]"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="state"
              className="text-[#111827]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              State
            </Label>
            <Input
              id="state"
              placeholder="Maharashtra"
              className="rounded-md border-[#E5E7EB] focus:border-[#2563EB]"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="country"
              className="text-[#111827]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Country
            </Label>
            <Input
              id="country"
              placeholder="India"
              className="rounded-md border-[#E5E7EB] focus:border-[#2563EB]"
            />
          </div>
        </div>
        <Button
          className="bg-[#2563EB] hover:bg-[#1E40AF] text-white rounded-lg mt-4"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          Save Address
        </Button>
      </Card>

      {/* Transaction History */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3
            className="text-[#111827]"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
          >
            Transaction History
          </h3>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="border-[#E5E7EB]">
              <TableHead
                className="text-[#6B7280]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Date
              </TableHead>
              <TableHead
                className="text-[#6B7280]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Description
              </TableHead>
              <TableHead
                className="text-[#6B7280]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Amount
              </TableHead>
              <TableHead
                className="text-[#6B7280]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Status
              </TableHead>
              <TableHead
                className="text-[#6B7280]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Invoice
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((transaction, index) => (
              <TableRow key={index} className="border-[#E5E7EB]">
                <TableCell
                  className="text-[#111827]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  {transaction.date}
                </TableCell>
                <TableCell
                  className="text-[#111827]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  {transaction.description}
                </TableCell>
                <TableCell
                  className="text-[#111827]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  {transaction.amount}
                </TableCell>
                <TableCell>
                  <Badge
                    className="bg-[#D1FAE5] text-[#059669] hover:bg-[#A7F3D0]"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    {transaction.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-[#2563EB] hover:text-[#1E40AF]"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    <Download className="w-4 h-4 mr-1" />
                    Download
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
