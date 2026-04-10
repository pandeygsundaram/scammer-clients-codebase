import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Clock,
  CheckCircle2,
  XCircle,
  Calendar,
  FileText,
  Users,
  AlertCircle,
  Lightbulb,
  ChevronRight,
} from "lucide-react";
import { api } from "@/lib/api/client";

// Application Details Dialog Component with Complete Workflows
export function ApplicationDetailsDialogEnhanced({
  application,
  onClose,
  getStatusIcon,
  getStatusColor,
  onAcceptOffer,
  onShowContractSigning,
}: {
  application: any;
  onClose: () => void;
  getStatusIcon: (status: string) => any;
  getStatusColor: (status: string) => string;
  onAcceptOffer?: (appId: number) => void;
  onShowContractSigning?: (app: any) => void;
}) {
  const [showWithdrawConfirm, setShowWithdrawConfirm] = useState(false);
  const [showDeclineConfirm, setShowDeclineConfirm] = useState(false);
  const [showAcceptConfirm, setShowAcceptConfirm] = useState(false);
  const [showCalendarOptions, setShowCalendarOptions] = useState(false);
  const [withdrawalReason, setWithdrawalReason] = useState("");
  const [declineReason, setDeclineReason] = useState("");
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const handleWithdrawApplication = async () => {
    // In a real app, this would call an API
    const res = await api.patch("/audition-projects/submit-application/", {
      instance: application.id,
    });
    console.log("Withdraw response:", res);
    setActionSuccess(
      "Application withdrawn successfully. You can reapply to this role in the future.",
    );
    setShowWithdrawConfirm(false);
    setTimeout(() => {
      onClose();
    }, 2000);
  };

  const handleDeclineOffer = () => {
    // In a real app, this would call an API
    setActionSuccess("Offer declined. The casting team has been notified.");
    setShowDeclineConfirm(false);
    setTimeout(() => {
      onClose();
    }, 2000);
  };

  const handleAcceptOffer = () => {
    // Call parent handler to update status
    if (onAcceptOffer) {
      onAcceptOffer(application.id);
    }

    setActionSuccess(
      "Congratulations! Offer accepted. Redirecting to contract signing...",
    );
    setShowAcceptConfirm(false);

    setTimeout(() => {
      onClose();
      // Show contract signing dialog after brief delay
      if (onShowContractSigning) {
        setTimeout(() => {
          onShowContractSigning(application);
        }, 500);
      }
    }, 2000);
  };
  // const handleAddToCalendar = (calendarType: string) => {
  //   // In a real app, this would generate calendar event
  //   if (application.callback) {
  //     const eventDetails = {
  //       title: `Callback: ${application.productionTitle} - ${application.roleName}`,
  //       date: application.callback.date,
  //       time: application.callback.time,
  //       location: application.callback.address,
  //       notes: application.callback.notes,
  //     };

  //     // Simulate calendar addition
  //     setActionSuccess(
  //       `Callback added to ${calendarType} successfully! Event: "${eventDetails.title}"`,
  //     );
  //     setShowCalendarOptions(false);
  //   }
  // };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto font-['Inter']">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {application.productionTitle}
          </DialogTitle>
          <DialogDescription>
            {application.roleName} • {application.productionCompany}
          </DialogDescription>
        </DialogHeader>

        {/* Success Message */}
        {actionSuccess && (
          <div className="bg-emerald-50 border-2 border-emerald-200 rounded-[16px] p-4 flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
            <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-emerald-900 text-sm mb-1">
                Success!
              </h4>
              <p className="text-sm text-emerald-700">{actionSuccess}</p>
            </div>
          </div>
        )}

        <div className="space-y-6 py-4">
          {/* Status & Match Score */}
          <div className="flex items-center gap-3">
            <Badge
              className={`${getStatusColor(application.status)} text-sm font-semibold px-4 py-2 rounded-full flex items-center gap-2`}
            >
              {getStatusIcon(application.status)}
              <span className="uppercase">
                {application.status}: {application.subStatus}
              </span>
            </Badge>
          </div>

          {/* Timeline */}
          <div>
            <h3 className="font-bold text-[#111827] mb-3 flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Application Timeline
            </h3>
            <div className="relative pl-8 space-y-3">
              <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-gradient-to-b from-[#007FFF] via-[#007FFF]/50 to-zinc-200"></div>
              {application.timeline && application.timeline.length > 0 ? (
                application.timeline.map((event: any, idx: any) => {
                  const isLatest = idx === application.timeline.length - 1;
                  return (
                    <div key={idx} className="relative group">
                      <div
                        className={`absolute -left-8 w-5 h-5 rounded-full flex items-center justify-center shadow-sm transition-transform group-hover:scale-110 ${
                          isLatest
                            ? "bg-gradient-to-br from-[#007FFF] to-[#0066CC] ring-3 ring-[#007FFF]/20"
                            : "bg-gradient-to-br from-emerald-500 to-emerald-600"
                        }`}
                      >
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      </div>
                      <div
                        className={`rounded-[10px] p-3 transition-all group-hover:shadow-md ${
                          isLatest
                            ? "bg-gradient-to-br from-[#007FFF]/5 to-[#007FFF]/10 border-2 border-[#007FFF]/30"
                            : "bg-white border border-zinc-200"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`font-bold text-sm ${isLatest ? "text-[#007FFF]" : "text-zinc-900"}`}
                            >
                              {event.status}
                            </span>
                            {isLatest && (
                              <Badge className="bg-[#007FFF] text-white text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-md">
                                Latest
                              </Badge>
                            )}
                          </div>
                          <span className="text-[12px] text-zinc-500 font-semibold flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {event.date}
                          </span>
                        </div>
                        <p className="text-sm text-zinc-600 leading-snug">
                          {event.description}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-sm text-zinc-500 italic">
                  No timeline events yet
                </div>
              )}
            </div>
          </div>

          {/* Callback Details */}
          {application.callback && (
            <div>
              <h3 className="font-bold text-[#111827] mb-3 flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Callback Details
              </h3>
              <Card className="border-2 border-[#6366F1] bg-gradient-to-r from-[#EEF2FF] to-white">
                <div className="p-5 space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-[#6B7280] mb-1">
                        Date & Time
                      </div>
                      <div className="font-bold text-[#111827]">
                        {application.callback.date}
                      </div>
                      <div className="text-sm text-[#374151]">
                        {application.callback.time}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#6B7280] mb-1">
                        Location
                      </div>
                      <div className="font-semibold text-[#111827]">
                        {application.location}
                      </div>
                      <div className="text-xs text-[#6B7280]">
                        {application.callback.address}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-[#6B7280] mb-2">
                      Meeting With
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {application.callback.meetingWith &&
                      application.callback.meetingWith.length > 0 ? (
                        application.callback.meetingWith.map(
                          (person: any, idx: number) => (
                            <Badge
                              key={idx}
                              className="bg-[#DBEAFE] text-[#1E40AF] text-xs px-2 py-1 rounded"
                            >
                              <Users className="w-3 h-3 mr-1" />
                              {person}
                            </Badge>
                          ),
                        )
                      ) : (
                        <span className="text-xs text-zinc-500">
                          Not specified
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-[#6B7280] mb-2">
                      Preparation Checklist
                    </div>
                    <div className="space-y-2">
                      {application.callback.preparationItems &&
                      application.callback.preparationItems.length > 0 ? (
                        application.callback.preparationItems.map(
                          (item: any, idx: number) => (
                            <div key={idx} className="flex items-center gap-2">
                              {item.completed ? (
                                <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                              ) : (
                                <div className="w-4 h-4 border-2 border-[#E5E7EB] rounded"></div>
                              )}
                              <span
                                className={`text-sm ${item.completed ? "text-[#6B7280] line-through" : "text-[#111827]"}`}
                              >
                                {item.item}
                              </span>
                            </div>
                          ),
                        )
                      ) : (
                        <span className="text-xs text-zinc-500">
                          No preparation items
                        </span>
                      )}
                    </div>
                  </div>

                  {application.callback.notes && (
                    <div className="bg-[#FEF3C7] border border-[#F59E0B] rounded-lg p-3">
                      <div className="text-xs font-semibold text-[#92400E] mb-1">
                        📝 Important Notes
                      </div>
                      <p className="text-sm text-[#78350F]">
                        {application.callback.notes}
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}

          {/* Contract Details */}
          {application.contract && (
            <div>
              <h3 className="font-bold text-[#111827] mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Contract & Payment Details
              </h3>
              <Card className="border-2 border-[#10B981]">
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <div className="text-xs text-[#6B7280] mb-1">
                        Total Amount
                      </div>
                      <div className="font-bold text-[#10B981] text-xl">
                        {application.contract.totalAmount}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#6B7280] mb-1">
                        Contract Period
                      </div>
                      <div className="font-semibold text-[#111827] text-sm">
                        {application.shootStartDate}
                      </div>
                      <div className="text-xs text-[#6B7280]">
                        to {application.shootEndDate}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#6B7280] mb-1">
                        Signed On
                      </div>
                      <div className="font-semibold text-[#111827]">
                        {application.contract.signedDate}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="text-sm font-semibold text-[#111827] mb-2">
                      Payment Schedule
                    </div>
                    <div className="space-y-2">
                      {application.contract.paymentSchedule &&
                      application.contract.paymentSchedule.length > 0 ? (
                        application.contract.paymentSchedule.map(
                          (payment: any, idx: number) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between bg-[#F9FAFB] rounded-lg p-3"
                            >
                              <div>
                                <div className="font-semibold text-[#111827] text-sm">
                                  {payment.milestone}
                                </div>
                                <div className="text-xs text-[#6B7280]">
                                  Due: {payment.dueDate}
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="font-bold text-[#111827]">
                                  {payment.amount}
                                </div>
                                <Badge
                                  className={`${
                                    payment.status === "paid"
                                      ? "bg-[#10B981] text-white"
                                      : payment.status === "pending"
                                        ? "bg-[#F59E0B] text-white"
                                        : "bg-[#E5E7EB] text-[#6B7280]"
                                  } text-xs px-3 py-1 rounded-full uppercase`}
                                >
                                  {payment.status}
                                </Badge>
                              </div>
                            </div>
                          ),
                        )
                      ) : (
                        <p className="text-sm text-zinc-500 italic">
                          Payment schedule will be available after contract
                          signing
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 pt-4 border-t border-[#E5E7EB]">
            <Button
              variant="outline"
              className="flex-1 border-[#E5E7EB] rounded-lg px-5 h-11 font-semibold"
              onClick={onClose}
            >
              Close
            </Button>
            {application.status === "pending" && (
              <Button
                variant="outline"
                className="flex-1 border-[#EF4444] text-[#EF4444] hover:bg-[#FEF2F2] rounded-lg px-5 h-11 font-semibold"
                onClick={() => setShowWithdrawConfirm(true)}
              >
                Withdraw Application
              </Button>
            )}
            {application.status === "shortlisted" && application.callback && (
              <Button
                className="flex-1 bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:from-[#4F46E5] hover:to-[#7C3AED] text-white rounded-lg px-5 h-11 font-semibold"
                onClick={() => setShowCalendarOptions(true)}
              >
                <Calendar className="w-4 h-4 mr-2" />
                Add to Calendar
              </Button>
            )}
            {application.status === "offer" && (
              <>
                <Button
                  variant="outline"
                  className="flex-1 border-[#E5E7EB] rounded-lg px-5 h-11 font-semibold"
                  onClick={() => setShowDeclineConfirm(true)}
                >
                  Decline Offer
                </Button>
                <Button
                  className="flex-1 bg-gradient-to-r from-[#10B981] to-[#059669] hover:from-[#059669] hover:to-[#047857] text-white rounded-lg px-5 h-11 font-semibold"
                  onClick={() => setShowAcceptConfirm(true)}
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Accept Offer
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Withdraw Application Confirmation Dialog */}
        {showWithdrawConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-in fade-in">
            <div className="bg-white rounded-[24px] p-6 max-w-md w-full mx-4 shadow-2xl animate-in zoom-in-95">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center shrink-0">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="font-bold text-zinc-900 text-lg mb-1">
                    Withdraw Application?
                  </h3>
                  <p className="text-sm text-zinc-600">
                    Are you sure you want to withdraw your application for{" "}
                    <strong>{application.roleName}</strong> in{" "}
                    <strong>{application.productionTitle}</strong>?
                  </p>
                </div>
              </div>

              <div className="mb-4">
                <label className="text-xs font-semibold text-zinc-700 mb-2 block">
                  Reason (Optional)
                </label>
                <textarea
                  value={withdrawalReason}
                  onChange={(e) => setWithdrawalReason(e.target.value)}
                  placeholder="e.g., Scheduling conflict, accepted another role..."
                  rows={3}
                  className="w-full border-2 border-zinc-200 rounded-[12px] px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#007FFF]"
                />
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  className="flex-1 border-zinc-200 rounded-[12px] h-10 font-semibold"
                  onClick={() => setShowWithdrawConfirm(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white rounded-[12px] h-10 font-semibold"
                  onClick={handleWithdrawApplication}
                >
                  Confirm
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Calendar Options Dialog */}
        {showCalendarOptions && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-in fade-in">
            <div className="bg-white rounded-[24px] p-6 max-w-md w-full mx-4 shadow-2xl animate-in zoom-in-95">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center shrink-0">
                  <Calendar className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-bold text-zinc-900 text-lg mb-1">
                    Add to Calendar
                  </h3>
                  <p className="text-sm text-zinc-600">
                    Choose your calendar to add the callback event
                  </p>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <button
                  // onClick={() => handleAddToCalendar("Google Calendar")}
                  className="w-full flex items-center gap-3 p-4 border-2 border-zinc-200 rounded-[12px] hover:border-[#007FFF] hover:bg-zinc-50 transition-all group"
                >
                  <div className="w-10 h-10 bg-white border border-zinc-200 rounded-lg flex items-center justify-center group-hover:border-[#007FFF]">
                    <Calendar className="w-5 h-5 text-[#007FFF]" />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-semibold text-zinc-900 text-sm">
                      Google Calendar
                    </div>
                    <div className="text-xs text-zinc-500">
                      Add to your Google account
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-zinc-400 group-hover:text-[#007FFF]" />
                </button>

                <button
                  // onClick={() => handleAddToCalendar("Apple Calendar")}
                  className="w-full flex items-center gap-3 p-4 border-2 border-zinc-200 rounded-[12px] hover:border-[#007FFF] hover:bg-zinc-50 transition-all group"
                >
                  <div className="w-10 h-10 bg-white border border-zinc-200 rounded-lg flex items-center justify-center group-hover:border-[#007FFF]">
                    <Calendar className="w-5 h-5 text-zinc-600" />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-semibold text-zinc-900 text-sm">
                      Apple Calendar
                    </div>
                    <div className="text-xs text-zinc-500">
                      Add to iCal or Apple Calendar
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-zinc-400 group-hover:text-[#007FFF]" />
                </button>

                <button
                  // onClick={() => handleAddToCalendar("Outlook Calendar")}
                  className="w-full flex items-center gap-3 p-4 border-2 border-zinc-200 rounded-[12px] hover:border-[#007FFF] hover:bg-zinc-50 transition-all group"
                >
                  <div className="w-10 h-10 bg-white border border-zinc-200 rounded-lg flex items-center justify-center group-hover:border-[#007FFF]">
                    <Calendar className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-semibold text-zinc-900 text-sm">
                      Outlook Calendar
                    </div>
                    <div className="text-xs text-zinc-500">
                      Add to Microsoft Outlook
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-zinc-400 group-hover:text-[#007FFF]" />
                </button>
              </div>

              <Button
                variant="outline"
                className="w-full border-zinc-200 rounded-[12px] h-10 font-semibold"
                onClick={() => setShowCalendarOptions(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Decline Offer Confirmation Dialog */}
        {showDeclineConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-in fade-in">
            <div className="bg-white rounded-[24px] p-6 max-w-md w-full mx-4 shadow-2xl animate-in zoom-in-95">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center shrink-0">
                  <XCircle className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-bold text-zinc-900 text-lg mb-1">
                    Decline Offer?
                  </h3>
                  <p className="text-sm text-zinc-600">
                    Are you sure you want to decline the offer for{" "}
                    <strong>{application.roleName}</strong>? This action cannot
                    be undone.
                  </p>
                </div>
              </div>

              <div className="mb-4">
                <label className="text-xs font-semibold text-zinc-700 mb-2 block">
                  Reason (Optional)
                </label>
                <textarea
                  value={declineReason}
                  onChange={(e) => setDeclineReason(e.target.value)}
                  placeholder="e.g., Compensation concerns, scheduling conflict..."
                  rows={3}
                  className="w-full border-2 border-zinc-200 rounded-[12px] px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#007FFF]"
                />
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  className="flex-1 border-zinc-200 rounded-[12px] h-10 font-semibold"
                  onClick={() => setShowDeclineConfirm(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-white rounded-[12px] h-10 font-semibold"
                  onClick={handleDeclineOffer}
                >
                  Decline Offer
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Accept Offer Confirmation Dialog */}
        {showAcceptConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-in fade-in">
            <div className="bg-white rounded-[24px] p-6 max-w-md w-full mx-4 shadow-2xl animate-in zoom-in-95">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <h3 className="font-bold text-zinc-900 text-lg mb-1">
                    Accept Offer?
                  </h3>
                  <p className="text-sm text-zinc-600 mb-3">
                    Congratulations! You&apos;re about to accept the offer for{" "}
                    <strong>{application.roleName}</strong> in{" "}
                    <strong>{application.productionTitle}</strong>.
                  </p>

                  {application.offerDetails && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-[12px] p-3 space-y-1">
                      <div className="text-xs text-emerald-700 font-semibold">
                        Offer Details:
                      </div>
                      <div className="font-bold text-emerald-900">
                        {application.offerDetails.offerAmount}
                      </div>
                      <div className="text-xs text-emerald-700">
                        Contract documents will be sent within 24 hours
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-[12px] p-3 mb-4">
                <div className="flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-800">
                    <strong>Next Steps:</strong> Review and sign the contract,
                    complete onboarding paperwork, and prepare for your shoot
                    dates.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  className="flex-1 border-zinc-200 rounded-[12px] h-10 font-semibold"
                  onClick={() => setShowAcceptConfirm(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white rounded-[12px] h-10 font-semibold shadow-md"
                  onClick={() => {
                    // handleAcceptOffer()
                    return;
                  }}
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Accept Offer
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

