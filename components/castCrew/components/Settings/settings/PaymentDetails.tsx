import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Textarea } from "../../ui/textarea";
import { Button } from "../../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { Card } from "../../ui/card";
import {
  CreditCard,
  Building2,
  IndianRupee,
  Shield,
  AlertCircle,
} from "lucide-react";

export function PaymentDetails() {
  return (
    <div className="grid grid-cols-3 gap-6">
      {/* Left & Middle Columns - Form Fields */}
      <div className="col-span-2 space-y-6">
        {/* Rate Card */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <IndianRupee className="w-5 h-5 text-[#4880FF]" />
            <h3 className="text-[#111827] font-semibold text-base">
              Rate Card & Compensation
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label
                htmlFor="dailyRate"
                className="text-[#374151] text-sm font-medium"
              >
                Daily Rate (₹)
              </Label>
              <Input
                id="dailyRate"
                type="number"
                placeholder="50,000"
                defaultValue="50000"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="hourlyRate"
                className="text-[#374151] text-sm font-medium"
              >
                Hourly Rate (₹)
              </Label>
              <Input
                id="hourlyRate"
                type="number"
                placeholder="5,000"
                defaultValue="5000"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="projectMinRate"
                className="text-[#374151] text-sm font-medium"
              >
                Project Minimum (₹)
              </Label>
              <Input
                id="projectMinRate"
                type="number"
                placeholder="2,00,000"
                defaultValue="200000"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="weeklyRate"
                className="text-[#374151] text-sm font-medium"
              >
                Weekly Rate (₹) - Optional
              </Label>
              <Input
                id="weeklyRate"
                type="number"
                placeholder="3,00,000"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="col-span-2 space-y-2">
              <Label
                htmlFor="rateNotes"
                className="text-[#374151] text-sm font-medium"
              >
                Rate Notes & Negotiation Terms
              </Label>
              <Textarea
                id="rateNotes"
                placeholder="Add any special conditions, negotiation preferences, or rate variations based on project type..."
                defaultValue="Rates negotiable based on project budget and duration. Discounts available for long-term projects. Equipment rental rates separate."
                className="rounded-lg border-[#E5E7EB] min-h-[80px]"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="currency"
                className="text-[#374151] text-sm font-medium"
              >
                Preferred Currency
              </Label>
              <Select defaultValue="inr">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="inr">INR (₹)</SelectItem>
                  <SelectItem value="usd">USD ($)</SelectItem>
                  <SelectItem value="eur">EUR (€)</SelectItem>
                  <SelectItem value="gbp">GBP (£)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="paymentTerms"
                className="text-[#374151] text-sm font-medium"
              >
                Payment Terms
              </Label>
              <Select defaultValue="50-50">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="advance-100">100% Advance</SelectItem>
                  <SelectItem value="50-50">
                    50% Advance, 50% on Completion
                  </SelectItem>
                  <SelectItem value="30-70">
                    30% Advance, 70% on Completion
                  </SelectItem>
                  <SelectItem value="milestone">Milestone-based</SelectItem>
                  <SelectItem value="net-30">Net 30 Days</SelectItem>
                  <SelectItem value="net-15">Net 15 Days</SelectItem>
                  <SelectItem value="negotiable">Negotiable</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {/* Bank Account Details */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="w-5 h-5 text-[#4880FF]" />
            <h3 className="text-[#111827] font-semibold text-base">
              Bank Account Details
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-2">
              <Label
                htmlFor="accountHolderName"
                className="text-[#374151] text-sm font-medium"
              >
                Account Holder Name *
              </Label>
              <Input
                id="accountHolderName"
                placeholder="Full name as per bank records"
                defaultValue="Rahul Verma"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="bankName"
                className="text-[#374151] text-sm font-medium"
              >
                Bank Name *
              </Label>
              <Input
                id="bankName"
                placeholder="e.g., HDFC Bank, ICICI Bank"
                defaultValue="HDFC Bank"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="accountType"
                className="text-[#374151] text-sm font-medium"
              >
                Account Type
              </Label>
              <Select defaultValue="savings">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="savings">Savings</SelectItem>
                  <SelectItem value="current">Current</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="accountNumber"
                className="text-[#374151] text-sm font-medium"
              >
                Account Number *
              </Label>
              <Input
                id="accountNumber"
                type="text"
                placeholder="Enter account number"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="confirmAccount"
                className="text-[#374151] text-sm font-medium"
              >
                Confirm Account Number *
              </Label>
              <Input
                id="confirmAccount"
                type="text"
                placeholder="Re-enter account number"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="ifscCode"
                className="text-[#374151] text-sm font-medium"
              >
                IFSC Code *
              </Label>
              <Input
                id="ifscCode"
                placeholder="e.g., HDFC0001234"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="branchName"
                className="text-[#374151] text-sm font-medium"
              >
                Branch Name
              </Label>
              <Input
                id="branchName"
                placeholder="e.g., Bandra West"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="col-span-2 space-y-2">
              <Label
                htmlFor="bankAddress"
                className="text-[#374151] text-sm font-medium"
              >
                Branch Address (Optional)
              </Label>
              <Textarea
                id="bankAddress"
                placeholder="Full branch address..."
                className="rounded-lg border-[#E5E7EB] min-h-[60px]"
              />
            </div>
          </div>

          <div className="mt-4 p-3 bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg flex items-start gap-2">
            <Shield className="w-4 h-4 text-[#2563EB] mt-0.5 flex-shrink-0" />
            <p className="text-xs text-[#1E40AF]">
              Your bank details are encrypted and stored securely. They will
              only be shared with verified production houses after contract
              signing.
            </p>
          </div>
        </Card>

        {/* UPI & Digital Payment */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <CreditCard className="w-5 h-5 text-[#4880FF]" />
            <h3 className="text-[#111827] font-semibold text-base">
              UPI & Digital Payment Options
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label
                htmlFor="upiId"
                className="text-[#374151] text-sm font-medium"
              >
                UPI ID
              </Label>
              <Input
                id="upiId"
                placeholder="yourname@paytm / yourname@oksbi"
                defaultValue="rahulv@paytm"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="phonePayNumber"
                className="text-[#374151] text-sm font-medium"
              >
                PhonePe / GPay Number
              </Label>
              <Input
                id="phonePayNumber"
                placeholder="+91 98765 43210"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="col-span-2">
              <p className="text-xs text-[#6B7280]">
                Digital payment options for quick advances or small payments
              </p>
            </div>
          </div>
        </Card>

        {/* Tax Information */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="w-5 h-5 text-[#4880FF]" />
            <h3 className="text-[#111827] font-semibold text-base">
              Tax Information
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label
                htmlFor="panNumber"
                className="text-[#374151] text-sm font-medium"
              >
                PAN Number *
              </Label>
              <Input
                id="panNumber"
                placeholder="ABCDE1234F"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="gstNumber"
                className="text-[#374151] text-sm font-medium"
              >
                GST Number (if registered)
              </Label>
              <Input
                id="gstNumber"
                placeholder="22AAAAA0000A1Z5"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="tdsApplicable"
                className="text-[#374151] text-sm font-medium"
              >
                TDS Deduction Applicable?
              </Label>
              <Select defaultValue="yes">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">Yes - Standard TDS</SelectItem>
                  <SelectItem value="no">No - Exempt</SelectItem>
                  <SelectItem value="lower">
                    Lower TDS (Certificate Available)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="businessType"
                className="text-[#374151] text-sm font-medium"
              >
                Business Type
              </Label>
              <Select defaultValue="individual">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="individual">
                    Individual / Freelancer
                  </SelectItem>
                  <SelectItem value="proprietorship">
                    Sole Proprietorship
                  </SelectItem>
                  <SelectItem value="partnership">Partnership</SelectItem>
                  <SelectItem value="llp">LLP</SelectItem>
                  <SelectItem value="pvt-ltd">Private Limited</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="col-span-2 space-y-2">
              <Label
                htmlFor="registeredAddress"
                className="text-[#374151] text-sm font-medium"
              >
                Registered Address (as per PAN/GST)
              </Label>
              <Textarea
                id="registeredAddress"
                placeholder="Full registered address for invoicing and tax purposes..."
                className="rounded-lg border-[#E5E7EB] min-h-[80px]"
              />
            </div>
          </div>

          <div className="mt-4 p-3 bg-[#FEF3C7] border border-[#FDE68A] rounded-lg flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-[#D97706] mt-0.5 flex-shrink-0" />
            <p className="text-xs text-[#92400E]">
              Accurate tax information is required for legal payments and
              invoicing. Incorrect details may delay payments.
            </p>
          </div>
        </Card>

        {/* Invoice Preferences */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-base mb-4">
            Invoice & Billing Preferences
          </h3>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label
                  htmlFor="invoicePrefix"
                  className="text-[#374151] text-sm font-medium"
                >
                  Invoice Prefix
                </Label>
                <Input
                  id="invoicePrefix"
                  placeholder="e.g., RV/2024/"
                  defaultValue="RV/2024/"
                  className="rounded-lg border-[#E5E7EB] h-11"
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="invoiceFormat"
                  className="text-[#374151] text-sm font-medium"
                >
                  Preferred Invoice Format
                </Label>
                <Select defaultValue="standard">
                  <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="standard">Standard Invoice</SelectItem>
                    <SelectItem value="gst">GST Invoice</SelectItem>
                    <SelectItem value="proforma">Proforma Invoice</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="billingEmail"
                className="text-[#374151] text-sm font-medium"
              >
                Billing Email (for invoices & receipts)
              </Label>
              <Input
                id="billingEmail"
                type="email"
                placeholder="billing@example.com"
                defaultValue="rahul@example.com"
                className="rounded-lg border-[#E5E7EB] h-11"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="additionalNotes"
                className="text-[#374151] text-sm font-medium"
              >
                Additional Billing Notes
              </Label>
              <Textarea
                id="additionalNotes"
                placeholder="Any special instructions for invoicing, payment processing, or accounting..."
                className="rounded-lg border-[#E5E7EB] min-h-[80px]"
              />
            </div>

            <div className="space-y-3">
              <Label className="text-[#374151] text-sm font-medium">
                Payment Method Preferences
              </Label>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="rounded border-[#E5E7EB]"
                    defaultChecked
                  />
                  <span className="text-[#374151]">
                    Bank Transfer / NEFT / RTGS
                  </span>
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="rounded border-[#E5E7EB]"
                    defaultChecked
                  />
                  <span className="text-[#374151]">UPI</span>
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" className="rounded border-[#E5E7EB]" />
                  <span className="text-[#374151]">Cheque</span>
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" className="rounded border-[#E5E7EB]" />
                  <span className="text-[#374151]">
                    Cash (for small advances only)
                  </span>
                </label>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Right Column - Summary & Tips */}
      <div className="col-span-1 space-y-6">
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm sticky top-6">
          <div className="flex items-center gap-2 mb-4">
            <IndianRupee className="w-5 h-5 text-[#4880FF]" />
            <h3 className="text-[#111827] font-semibold text-base">
              Payment Summary
            </h3>
          </div>
          <div className="space-y-3">
            <div className="p-3 bg-[#F9FAFB] rounded-lg">
              <p className="text-xs text-[#6B7280] mb-1">Daily Rate</p>
              <p className="text-xl font-semibold text-[#111827]">₹50,000</p>
            </div>
            <div className="p-3 bg-[#F9FAFB] rounded-lg">
              <p className="text-xs text-[#6B7280] mb-1">Project Minimum</p>
              <p className="text-xl font-semibold text-[#111827]">₹2,00,000</p>
            </div>
            <div className="p-3 bg-[#F9FAFB] rounded-lg">
              <p className="text-xs text-[#6B7280] mb-1">Payment Terms</p>
              <p className="text-sm font-medium text-[#111827]">50-50 Split</p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-[#E5E7EB]">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-[#6B7280]">Payment Details</span>
              <span className="text-[#10B981] font-medium">95% Complete</span>
            </div>
            <div className="w-full bg-[#E5E7EB] rounded-full h-2">
              <div
                className="bg-[#10B981] h-2 rounded-full"
                style={{ width: "95%" }}
              ></div>
            </div>
          </div>
        </Card>

        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-sm mb-3">
            💡 Payment Tips
          </h3>
          <ul className="space-y-2 text-xs text-[#6B7280]">
            <li className="flex gap-2">
              <span className="text-[#4880FF]">•</span>
              <span>
                Keep your bank details updated to avoid payment delays
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-[#4880FF]">•</span>
              <span>
                Register for GST if your annual income exceeds ₹20 lakhs
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-[#4880FF]">•</span>
              <span>Always issue proper invoices for tax compliance</span>
            </li>
            <li className="flex gap-2">
              <span className="text-[#4880FF]">•</span>
              <span>Maintain 50% advance payment for security</span>
            </li>
            <li className="flex gap-2">
              <span className="text-[#4880FF]">•</span>
              <span>Set clear payment milestones in contracts</span>
            </li>
          </ul>
        </Card>

        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-sm mb-3">
            🔒 Security Notice
          </h3>
          <p className="text-xs text-[#6B7280] leading-relaxed">
            Your financial information is encrypted using bank-grade security.
            Payment details are only shared with production houses you
            explicitly approve after contract verification.
          </p>
          <Button
            variant="outline"
            className="w-full mt-3 rounded-lg border-[#E5E7EB] h-9 text-xs"
          >
            View Privacy Policy
          </Button>
        </Card>
      </div>
    </div>
  );
}
