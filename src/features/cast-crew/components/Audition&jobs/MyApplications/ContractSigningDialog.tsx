import { useState } from "react";
import {
  FileText,
  CheckCircle2,
  Download,
  Eye,
  AlertCircle,
  X,
  Check,
  Pen,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

interface ContractSigningDialogProps {
  application: any;
  onClose: () => void;
  onContractSigned: () => void;
}

export default function ContractSigningDialog({
  application,
  onClose,
  onContractSigned,
}: ContractSigningDialogProps) {
  const [currentStep, setCurrentStep] = useState<
    "review" | "terms" | "sign" | "success"
  >("review");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [signature, setSignature] = useState("");
  const [isSigning, setIsSigning] = useState(false);

  const handleSign = () => {
    setIsSigning(true);
    // Simulate signing process
    setTimeout(() => {
      setIsSigning(false);
      setCurrentStep("success");
      setTimeout(() => {
        onContractSigned();
        onClose();
      }, 3000);
    }, 2000);
  };

  if (!application.offerDetails) return null;

  return (
    <Sheet open={true} onOpenChange={onClose}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-4xl overflow-y-auto px-8 pb-8"
      >
        <SheetHeader className="border-b border-zinc-200 pb-4 mb-6">
          <SheetTitle className="text-2xl font-bold text-zinc-900">
            Contract Signing
          </SheetTitle>
          <SheetDescription className="text-sm text-zinc-600 mt-1">
            {application.productionTitle} • {application.roleName}
          </SheetDescription>
        </SheetHeader>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-8">
          {[
            { id: "review", label: "Review Contract" },
            { id: "terms", label: "Accept Terms" },
            { id: "sign", label: "Sign Document" },
            { id: "success", label: "Complete" },
          ].map((step, idx) => (
            <div key={step.id} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                    currentStep === step.id
                      ? "bg-[#007FFF] text-white"
                      : ["review", "terms", "sign", "success"].indexOf(
                            currentStep,
                          ) > idx
                        ? "bg-emerald-500 text-white"
                        : "bg-zinc-200 text-zinc-500"
                  }`}
                >
                  {["review", "terms", "sign", "success"].indexOf(currentStep) >
                  idx ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    idx + 1
                  )}
                </div>
                <span className="text-xs mt-2 text-zinc-600 font-medium">
                  {step.label}
                </span>
              </div>
              {idx < 3 && (
                <div
                  className={`h-0.5 w-24 mx-2 ${
                    ["review", "terms", "sign", "success"].indexOf(
                      currentStep,
                    ) > idx
                      ? "bg-emerald-500"
                      : "bg-zinc-200"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="space-y-6">
          {/* Step 1: Review Contract */}
          {currentStep === "review" && (
            <div className="space-y-4">
              <div className="bg-blue-50 border-2 border-blue-200 rounded-[16px] p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-blue-900 text-sm mb-1">
                    Review Your Contract
                  </h4>
                  <p className="text-sm text-blue-700">
                    Please carefully review all contract terms before
                    proceeding. This is a legally binding document.
                  </p>
                </div>
              </div>

              {/* Contract Preview */}
              <div className="border-2 border-zinc-200 rounded-[16px] overflow-hidden">
                <div className="bg-zinc-50 border-b border-zinc-200 p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-red-100 rounded-[12px] flex items-center justify-center">
                      <FileText className="w-6 h-6 text-red-600" />
                    </div>
                    <div>
                      <h4 className="font-bold text-zinc-900 text-sm">
                        Production Agreement
                      </h4>
                      <p className="text-xs text-zinc-600">
                        {application.productionCompany} • 8 pages
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-[12px]"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                </div>

                {/* Contract Details */}
                <div className="p-6 space-y-4">
                  <div>
                    <h5 className="font-bold text-zinc-900 text-sm mb-3">
                      Contract Summary
                    </h5>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-zinc-50 rounded-[12px] p-3">
                        <div className="text-xs text-zinc-500 mb-1">Role</div>
                        <div className="font-bold text-zinc-900">
                          {application.roleName}
                        </div>
                      </div>
                      <div className="bg-zinc-50 rounded-[12px] p-3">
                        <div className="text-xs text-zinc-500 mb-1">
                          Total Compensation
                        </div>
                        <div className="font-bold text-emerald-600 text-lg">
                          {application.offerDetails.offerAmount}
                        </div>
                      </div>
                      <div className="bg-zinc-50 rounded-[12px] p-3">
                        <div className="text-xs text-zinc-500 mb-1">
                          Production
                        </div>
                        <div className="font-semibold text-zinc-900 text-sm">
                          {application.productionTitle}
                        </div>
                      </div>
                      <div className="bg-zinc-50 rounded-[12px] p-3">
                        <div className="text-xs text-zinc-500 mb-1">
                          Location
                        </div>
                        <div className="font-semibold text-zinc-900 text-sm">
                          {application.location}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h5 className="font-bold text-zinc-900 text-sm mb-3">
                      Key Terms & Conditions
                    </h5>
                    <div className="space-y-2">
                      {[
                        "Exclusive services for the duration of production",
                        "Travel and accommodation provided by production",
                        "Screen credit as per industry standards",
                        "Promotional duties included (within reason)",
                        "Non-disclosure agreement applies to all materials",
                        "Payment schedule: 50% on signing, 30% mid-production, 20% on completion",
                        "Insurance coverage provided during shoot dates",
                        "Standard cancellation and force majeure clauses apply",
                      ].map((term, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span className="text-sm text-zinc-700">{term}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Mock Contract Document */}
                  <div className="bg-zinc-50 border border-zinc-200 rounded-[12px] p-4">
                    <div className="space-y-2 text-xs text-zinc-600 font-mono">
                      <p className="font-bold text-zinc-900">
                        PRODUCTION AGREEMENT
                      </p>
                      <p>
                        This Agreement is made on{" "}
                        {new Date().toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                      <p>
                        Between: {application.productionCompany} (&ldquo;Producer&rdquo;)
                      </p>
                      <p>And: [Your Name] (&ldquo;Artist&rdquo;)</p>
                      <p className="pt-2">
                        WHEREAS the Producer is engaged in the production of &ldquo;
                        {application.productionTitle}&rdquo;...
                      </p>
                      <p className="text-zinc-400">
                        [Additional contract text would appear here...]
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  className="flex-1 rounded-[12px] h-11"
                  onClick={onClose}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-[12px] h-11 font-semibold"
                  onClick={() => setCurrentStep("terms")}
                >
                  Continue to Terms
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Accept Terms */}
          {currentStep === "terms" && (
            <div className="space-y-4">
              <div className="bg-amber-50 border-2 border-amber-200 rounded-[16px] p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-amber-900 text-sm mb-1">
                    Legal Agreement
                  </h4>
                  <p className="text-sm text-amber-700">
                    By checking the boxes below, you acknowledge that you have
                    read and agree to all terms.
                  </p>
                </div>
              </div>

              <div className="border-2 border-zinc-200 rounded-[16px] p-6 space-y-4">
                <h5 className="font-bold text-zinc-900 mb-4">
                  Required Acknowledgments
                </h5>

                {[
                  {
                    id: "read",
                    label: "I have read and understood the entire contract",
                    description:
                      "All 8 pages including terms, conditions, and payment schedule",
                  },
                  {
                    id: "accurate",
                    label: "All information provided is accurate and complete",
                    description:
                      "Personal details, contact information, and bank details",
                  },
                  {
                    id: "availability",
                    label: "I confirm my availability for all shoot dates",
                    description:
                      "From shoot start to end date with no conflicts",
                  },
                  {
                    id: "nda",
                    label: "I agree to the non-disclosure agreement",
                    description:
                      "No sharing of scripts, behind-the-scenes, or production details",
                  },
                  {
                    id: "binding",
                    label: "I understand this is a legally binding contract",
                    description:
                      "Breach of contract may result in legal action and damages",
                  },
                ].map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 p-3 hover:bg-zinc-50 rounded-[12px] transition-colors"
                  >
                    <input
                      type="checkbox"
                      id={item.id}
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="mt-1 w-5 h-5 rounded border-2 border-zinc-300 text-[#007FFF] focus:ring-2 focus:ring-[#007FFF]"
                    />
                    <label htmlFor={item.id} className="flex-1 cursor-pointer">
                      <div className="font-semibold text-zinc-900 text-sm mb-0.5">
                        {item.label}
                      </div>
                      <div className="text-xs text-zinc-600">
                        {item.description}
                      </div>
                    </label>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  className="flex-1 rounded-[12px] h-11"
                  onClick={() => setCurrentStep("review")}
                >
                  Back
                </Button>
                <Button
                  className="flex-1 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-[12px] h-11 font-semibold disabled:opacity-50"
                  disabled={!termsAccepted}
                  onClick={() => setCurrentStep("sign")}
                >
                  Proceed to Signature
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Digital Signature */}
          {currentStep === "sign" && (
            <div className="space-y-4">
              <div className="bg-emerald-50 border-2 border-emerald-200 rounded-[16px] p-4 flex items-start gap-3">
                <Pen className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-emerald-900 text-sm mb-1">
                    Digital Signature Required
                  </h4>
                  <p className="text-sm text-emerald-700">
                    Type your full legal name to sign this contract digitally.
                  </p>
                </div>
              </div>

              <div className="border-2 border-zinc-200 rounded-[16px] p-6">
                <h5 className="font-bold text-zinc-900 mb-4">Sign Contract</h5>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-semibold text-zinc-700 mb-2 block">
                      Full Legal Name *
                    </label>
                    <input
                      type="text"
                      value={signature}
                      onChange={(e) => setSignature(e.target.value)}
                      placeholder="Enter your full legal name as it appears on government ID"
                      className="w-full border-2 border-zinc-200 rounded-[12px] px-4 py-3 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#007FFF] font-serif text-lg"
                    />
                  </div>

                  {signature && (
                    <div className="bg-zinc-50 border border-zinc-200 rounded-[12px] p-4">
                      <div className="text-xs text-zinc-500 mb-2">
                        Digital Signature Preview
                      </div>
                      <div className="font-serif text-3xl text-zinc-900 border-b-2 border-zinc-900 pb-2 inline-block">
                        {signature}
                      </div>
                      <div className="text-xs text-zinc-500 mt-3">
                        Signed on:{" "}
                        {new Date().toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  )}

                  <div className="bg-blue-50 border border-blue-200 rounded-[12px] p-3 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <p className="text-xs text-blue-800">
                      By signing this document, you are agreeing to all terms
                      and conditions outlined in the contract. Your signature is
                      legally binding.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  className="flex-1 rounded-[12px] h-11"
                  onClick={() => setCurrentStep("terms")}
                  disabled={isSigning}
                >
                  Back
                </Button>
                <Button
                  className="flex-1 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white rounded-[12px] h-11 font-semibold shadow-md disabled:opacity-50"
                  disabled={!signature || isSigning}
                  onClick={handleSign}
                >
                  {isSigning ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                      Signing...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Sign Contract
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Step 4: Success */}
          {currentStep === "success" && (
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-in zoom-in">
                <CheckCircle2 className="w-10 h-10 text-emerald-600" />
              </div>
              <h3 className="font-bold text-zinc-900 text-2xl mb-2">
                Contract Signed Successfully!
              </h3>
              <p className="text-zinc-600 mb-6 max-w-md mx-auto">
                Your contract has been signed and submitted. You&apos;ll receive a
                confirmation email with a copy of the signed contract within 24
                hours.
              </p>
              <div className="bg-emerald-50 border-2 border-emerald-200 rounded-[16px] p-4 max-w-md mx-auto">
                <h4 className="font-bold text-emerald-900 text-sm mb-2">
                  Next Steps:
                </h4>
                <ul className="text-sm text-emerald-700 space-y-1 text-left">
                  <li>✓ Complete onboarding checklist</li>
                  <li>✓ Upload required documents</li>
                  <li>✓ Attend pre-production meetings</li>
                  <li>✓ Prepare for shoot dates</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
