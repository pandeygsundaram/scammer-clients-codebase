"use client";

import { useState, useRef } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import { useDrop } from "react-dnd";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Search,
  X,
  Sliders,
  Send,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  AlertCircle,
  TrendingUp,
  CalendarDays,
  Clock,
  MapPin,
  FileText,
  CheckCircle2,
  IndianRupee,
  Plus,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { STATUS_OPTIONS, STAGE_COLORS, STAGE_ACCENTS } from "./constants";
import type { PipelineApplication } from "./types";
import {
  DraggableApplicationCard,
  CompactApplicationCard,
  APPLICATION_CARD_ITEM_TYPE,
} from "./ApplicationCard";
import { ListViewApplicationRow } from "./ListViewApplicationRow";
import { useAuditionStore } from "@/store/useAuditionStore";
import { AuditionDateSummary } from "./components/AuditionDateSummary";
import { BufferTimeline } from "./components/BufferTimeline";
import { useApplicationListing } from "./hooks/useApplicationListing";
import {
  extendAuditionTimeline,
  getApiError,
  sendCallbackSchedule,
  sendPaymentNegotiation,
  sendRejectionMessage,
  sendShootingSchedule,
} from "./api";
import { getRawValue } from "./application-utils";
import {
  EMPTY_CALLBACK_FORM,
  EMPTY_EXTEND_TIMELINE_FORM,
  EMPTY_REJECTION_MESSAGE_FORM,
  EMPTY_SHOOTING_SCHEDULE_FORM,
  createEmptyPaymentNegotiationForm,
  type CallbackScheduleForm,
  type ExtendTimelineForm,
  type PaymentNegotiationForm,
  type PaymentStructureItem,
  type RejectionMessageForm,
  type ShootingScheduleForm,
  type ShootingScheduleMode,
} from "./forms";

export interface PipelineColumnProps {
  stageValue: string;
  stageLabel: string;
  setStats: Dispatch<SetStateAction<Record<string, number>>>;
  onDrop: (id: string, newStatus: string) => void;
  onSelect: (app: PipelineApplication) => void;
  onMove: (id: string, newStatus: string) => void;
  isMaximized: boolean;
  selectedRole: string;
  onToggleMaximize: () => void;
  onInitiateAgreement?: (applicationId: string) => void;
  getAgreementBadge?: (status?: string) => ReactNode;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function PipelineColumn({
  stageValue,
  setStats,
  stageLabel,
  onDrop,
  onSelect,
  onMove,
  selectedRole,
  isMaximized,
  onToggleMaximize,
  onInitiateAgreement,
  getAgreementBadge,
  isCollapsed,
  onToggleCollapse,
}: PipelineColumnProps) {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"latest" | "name_asc" | "age_asc">(
    "latest",
  );
  const [viewMode, setViewMode] = useState<"compact" | "detailed">("compact");
  const [quickFilter, setQuickFilter] = useState<
    "all" | "young" | "experienced"
  >("all");
  const [selectedCards, setSelectedCards] = useState<string[]>([]);
  const [showColumnMenu, setShowColumnMenu] = useState(false);
  const [callbackDialogApp, setCallbackDialogApp] =
    useState<PipelineApplication | null>(null);
  const [callbackForm, setCallbackForm] =
    useState<CallbackScheduleForm>(EMPTY_CALLBACK_FORM);
  const [isSubmittingCallback, setIsSubmittingCallback] = useState(false);
  const [callbackError, setCallbackError] = useState<string | null>(null);
  const [rejectionDialogApp, setRejectionDialogApp] =
    useState<PipelineApplication | null>(null);
  const [rejectionForm, setRejectionForm] = useState<RejectionMessageForm>(
    EMPTY_REJECTION_MESSAGE_FORM,
  );
  const [isSubmittingRejection, setIsSubmittingRejection] = useState(false);
  const [rejectionError, setRejectionError] = useState<string | null>(null);
  const [paymentDialogApp, setPaymentDialogApp] =
    useState<PipelineApplication | null>(null);
  const [paymentForm, setPaymentForm] = useState<PaymentNegotiationForm>(() =>
    createEmptyPaymentNegotiationForm(),
  );
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [shootingDialogApp, setShootingDialogApp] =
    useState<PipelineApplication | null>(null);
  const [shootingDialogMode, setShootingDialogMode] =
    useState<ShootingScheduleMode>("shooting_details");
  const [shootingForm, setShootingForm] = useState<ShootingScheduleForm>(
    EMPTY_SHOOTING_SCHEDULE_FORM,
  );
  const [isSubmittingShooting, setIsSubmittingShooting] = useState(false);
  const [shootingError, setShootingError] = useState<string | null>(null);
  const [isExtendTimelineOpen, setIsExtendTimelineOpen] = useState(false);
  const [extendTimelineForm, setExtendTimelineForm] =
    useState<ExtendTimelineForm>(EMPTY_EXTEND_TIMELINE_FORM);
  const [isExtendingTimeline, setIsExtendingTimeline] = useState(false);
  const [extendTimelineError, setExtendTimelineError] = useState<string | null>(
    null,
  );

  const dropRef = useRef<HTMLDivElement | null>(null);
  const { selectedRoleType } = useAuditionStore();

  const {
    payload: listingPayload,
    applications: accumulated,
    isFetching,
    hasMore,
    loadMore,
  } = useApplicationListing({
    stageValue,
    selectedRole,
    selectedRoleType,
    sortBy,
    quickFilter,
    searchTerm,
    setStats,
  });

  // Search, sorting, and quick filters are backend-driven.
  const searchFiltered = accumulated;

  const toggleCardSelection = (appId: string) => {
    setSelectedCards((prev) =>
      prev.includes(appId)
        ? prev.filter((id) => id !== appId)
        : [...prev, appId],
    );
  };

  const selectAll = () => setSelectedCards(searchFiltered.map((a) => a.id));
  const deselectAll = () => setSelectedCards([]);
  const bulkMoveSelected = (newStatus: string) => {
    selectedCards.forEach((id) => onMove(id, newStatus));
    setSelectedCards([]);
  };

  const openCallbackScheduleDialog = (applicationId: string) => {
    const application =
      accumulated.find((app) => app.id === applicationId) ||
      searchFiltered.find((app) => app.id === applicationId) ||
      null;

    setCallbackDialogApp(application);
    setCallbackError(null);
    setCallbackForm({
      ...EMPTY_CALLBACK_FORM,
      location:
        application?.location && application.location !== "—"
          ? application.location
          : "",
      city: application?.city || "",
      state: getRawValue(application, ["state", "state_name"]),
      pincode: getRawValue(application, ["pincode", "pin_code", "postal_code"]),
      subject: application
        ? `Call Back Schedule - ${application.applicantName}`
        : "Call Back Schedule",
    });
  };

  const closeCallbackScheduleDialog = () => {
    if (isSubmittingCallback) return;
    setCallbackDialogApp(null);
    setCallbackError(null);
    setCallbackForm(EMPTY_CALLBACK_FORM);
  };

  const openPaymentNegotiationDialog = (applicationId: string) => {
    const application =
      accumulated.find((app) => app.id === applicationId) ||
      searchFiltered.find((app) => app.id === applicationId) ||
      null;

    setPaymentDialogApp(application);
    setPaymentError(null);
    setPaymentForm({
      ...createEmptyPaymentNegotiationForm(),
      subject: application
        ? `Payment Negotiation / Offer Terms - ${application.applicantName}`
        : "Payment Negotiation / Offer Terms",
    });
  };

  const closePaymentNegotiationDialog = () => {
    if (isSubmittingPayment) return;
    setPaymentDialogApp(null);
    setPaymentError(null);
    setPaymentForm(createEmptyPaymentNegotiationForm());
  };

  const openShootingScheduleDialog = (
    applicationId: string,
    mode: ShootingScheduleMode,
  ) => {
    const application =
      accumulated.find((app) => app.id === applicationId) ||
      searchFiltered.find((app) => app.id === applicationId) ||
      null;

    setShootingDialogApp(application);
    setShootingDialogMode(mode);
    setShootingError(null);

    const applicantName = application?.applicantName || "Candidate";
    const location =
      application?.location && application.location !== "—"
        ? application.location
        : "";

    setShootingForm({
      ...EMPTY_SHOOTING_SCHEDULE_FORM,
      location,
      city: application?.city || "",
      state: getRawValue(application, ["state", "state_name"]),
      pincode: getRawValue(application, ["pincode", "pin_code", "postal_code"]),
      subject:
        mode === "shooting_details"
          ? `Shooting Details - ${applicantName}`
          : "Selection Confirmed - Congratulations!",
      message:
        mode === "confirmation_message"
          ? `Hi ${applicantName},

Congratulations! You have been selected. We will share the next steps shortly.`
          : "",
    });
  };

  const closeShootingScheduleDialog = () => {
    if (isSubmittingShooting) return;
    setShootingDialogApp(null);
    setShootingError(null);
    setShootingForm(EMPTY_SHOOTING_SCHEDULE_FORM);
  };

  const updateShootingField = <K extends keyof ShootingScheduleForm>(
    key: K,
    value: ShootingScheduleForm[K],
  ) => {
    setShootingForm((prev) => ({ ...prev, [key]: value }));
  };

  const submitShootingSchedule = async () => {
    if (!shootingDialogApp?.id) return;

    if (shootingDialogMode === "shooting_details") {
      if (
        !shootingForm.shooting_start_date.trim() ||
        !shootingForm.shooting_end_date.trim()
      ) {
        setShootingError("Please select shooting start and end date.");
        return;
      }

      if (
        !shootingForm.call_time_from.trim() ||
        !shootingForm.call_time_to.trim()
      ) {
        setShootingError("Please enter call sheet start and end time.");
        return;
      }
    }

    if (!shootingForm.subject.trim()) {
      setShootingError("Please enter subject.");
      return;
    }

    if (!shootingForm.message.trim()) {
      setShootingError("Please enter message note.");
      return;
    }

    setIsSubmittingShooting(true);
    setShootingError(null);

    try {
      await sendShootingSchedule(
        shootingDialogApp.id,
        shootingDialogMode,
        shootingForm,
      );

      setShootingDialogApp(null);
      setShootingError(null);
      setShootingForm(EMPTY_SHOOTING_SCHEDULE_FORM);
    } catch (error: unknown) {
      setShootingError(
        getApiError(error, "Unable to send shooting schedule. Please try again."),
      );
    } finally {
      setIsSubmittingShooting(false);
    }
  };

  const updatePaymentField = <K extends keyof PaymentNegotiationForm>(
    key: K,
    value: PaymentNegotiationForm[K],
  ) => {
    setPaymentForm((prev) => ({ ...prev, [key]: value }));
  };

  const updatePaymentStructure = <K extends keyof PaymentStructureItem>(
    index: number,
    key: K,
    value: PaymentStructureItem[K],
  ) => {
    setPaymentForm((prev) => ({
      ...prev,
      payment_structures: prev.payment_structures.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: value } : item,
      ),
    }));
  };

  const addPaymentMilestone = () => {
    setPaymentForm((prev) => ({
      ...prev,
      payment_structures: [
        ...prev.payment_structures,
        { milestone: "", percentage: "", amount: "" },
      ],
    }));
  };

  const removePaymentMilestone = (index: number) => {
    setPaymentForm((prev) => ({
      ...prev,
      payment_structures: prev.payment_structures.filter(
        (_, itemIndex) => itemIndex !== index,
      ),
    }));
  };

  const paymentPercentageTotal = paymentForm.payment_structures.reduce(
    (total, item) => total + (Number(item.percentage) || 0),
    0,
  );

  const submitPaymentNegotiation = async () => {
    if (!paymentDialogApp?.id) return;

    if (!paymentForm.professional_fee.trim()) {
      setPaymentError("Please enter professional fee.");
      return;
    }

    if (!paymentForm.total_shoot_days.trim()) {
      setPaymentError("Please enter total shoot days.");
      return;
    }

    if (
      !paymentForm.shooting_start_date.trim() ||
      !paymentForm.shooting_end_date.trim()
    ) {
      setPaymentError("Please select shooting start and end date.");
      return;
    }

    if (
      paymentForm.payment_method === "full_payment" &&
      !paymentForm.payment_due_date.trim()
    ) {
      setPaymentError("Please select payment due date.");
      return;
    }

    if (paymentForm.payment_method === "installment") {
      const hasInvalidMilestone = paymentForm.payment_structures.some(
        (item) =>
          !item.milestone.trim() ||
          !item.percentage.trim() ||
          !item.amount.trim(),
      );

      if (hasInvalidMilestone) {
        setPaymentError("Please fill all installment milestone details.");
        return;
      }
    }

    setIsSubmittingPayment(true);
    setPaymentError(null);

    try {
      await sendPaymentNegotiation(paymentDialogApp.id, paymentForm);

      setPaymentDialogApp(null);
      setPaymentError(null);
      setPaymentForm(createEmptyPaymentNegotiationForm());
    } catch (error: unknown) {
      setPaymentError(
        getApiError(error, "Unable to send payment negotiation. Please try again."),
      );
    } finally {
      setIsSubmittingPayment(false);
    }
  };

  const openRejectionMessageDialog = (applicationId: string) => {
    const application =
      accumulated.find((app) => app.id === applicationId) ||
      searchFiltered.find((app) => app.id === applicationId) ||
      null;

    setRejectionDialogApp(application);
    setRejectionError(null);
    setRejectionForm({
      subject: "Application Update",
      reject_reason: application
        ? `Hi ${application.applicantName},\n\nThank you for your interest and for taking the time to audition. After careful consideration, we will not be moving forward with your application at this time.`
        : "",
    });
  };

  const closeRejectionMessageDialog = () => {
    if (isSubmittingRejection) return;
    setRejectionDialogApp(null);
    setRejectionError(null);
    setRejectionForm(EMPTY_REJECTION_MESSAGE_FORM);
  };

  const updateRejectionField = <K extends keyof RejectionMessageForm>(
    key: K,
    value: RejectionMessageForm[K],
  ) => {
    setRejectionForm((prev) => ({ ...prev, [key]: value }));
  };

  const submitRejectionMessage = async () => {
    if (!rejectionDialogApp?.id) return;

    if (!rejectionForm.subject.trim()) {
      setRejectionError("Please enter subject.");
      return;
    }

    if (!rejectionForm.reject_reason.trim()) {
      setRejectionError("Please enter rejection reason.");
      return;
    }

    setIsSubmittingRejection(true);
    setRejectionError(null);

    try {
      await sendRejectionMessage(rejectionDialogApp.id, rejectionForm);

      setRejectionDialogApp(null);
      setRejectionForm(EMPTY_REJECTION_MESSAGE_FORM);
    } catch (error: unknown) {
      setRejectionError(
        getApiError(error, "Unable to send rejection message. Please try again."),
      );
    } finally {
      setIsSubmittingRejection(false);
    }
  };

  const handleNotifyAction = (
    applicationId: string,
    action:
      | "rejection_notice"
      | "callback_schedule"
      | "offer_terms"
      | "shooting_details"
      | "confirmation_message",
  ) => {
    if (action === "rejection_notice") {
      openRejectionMessageDialog(applicationId);
      return;
    }

    if (action === "callback_schedule") {
      openCallbackScheduleDialog(applicationId);
      return;
    }

    if (action === "offer_terms") {
      openPaymentNegotiationDialog(applicationId);
      return;
    }

    if (action === "shooting_details" || action === "confirmation_message") {
      openShootingScheduleDialog(applicationId, action);
    }
  };

  const updateCallbackField = <K extends keyof CallbackScheduleForm>(
    key: K,
    value: CallbackScheduleForm[K],
  ) => {
    setCallbackForm((prev) => ({ ...prev, [key]: value }));
  };

  const submitCallbackSchedule = async () => {
    if (!callbackDialogApp?.id) return;

    if (!callbackForm.date.trim()) {
      setCallbackError("Please select callback date.");
      return;
    }

    if (
      !callbackForm.call_time_from.trim() ||
      !callbackForm.call_time_to.trim()
    ) {
      setCallbackError("Please enter callback start and end time.");
      return;
    }

    setIsSubmittingCallback(true);
    setCallbackError(null);

    try {
      await sendCallbackSchedule(callbackDialogApp.id, callbackForm);

      setCallbackDialogApp(null);
      setCallbackError(null);
      setCallbackForm(EMPTY_CALLBACK_FORM);
    } catch (error: unknown) {
      setCallbackError(
        getApiError(error, "Unable to send call back schedule. Please try again."),
      );
    } finally {
      setIsSubmittingCallback(false);
    }
  };
  const auditionDetails =
    listingPayload?.audition_details ??
    listingPayload?.results?.find(
      (item: { audition_details?: unknown }) => item?.audition_details,
    )?.audition_details ??
    accumulated.find((item) =>
      Boolean((item.raw as { audition_details?: unknown } | undefined)?.audition_details),
    )?.raw?.audition_details ??
    null;

  const closeExtendTimelineDialog = () => {
    if (isExtendingTimeline) return;
    setIsExtendTimelineOpen(false);
    setExtendTimelineError(null);
    setExtendTimelineForm(EMPTY_EXTEND_TIMELINE_FORM);
  };

  const openExtendTimelineDialog = () => {
    setExtendTimelineError(null);
    setExtendTimelineForm({
      new_date: "",
      subject: "Extending Timeline of Audition",
      message: "",
    });
    setIsExtendTimelineOpen(true);
  };

  const updateExtendTimelineField = <K extends keyof ExtendTimelineForm>(
    key: K,
    value: ExtendTimelineForm[K],
  ) => {
    setExtendTimelineForm((current) => ({ ...current, [key]: value }));
  };

  const submitTimelineExtension = async () => {
    if (!selectedRole || selectedRole === "all") {
      setExtendTimelineError("Please select an audition role.");
      return;
    }

    if (!extendTimelineForm.new_date) {
      setExtendTimelineError("Please select a new date.");
      return;
    }

    if (!extendTimelineForm.subject.trim()) {
      setExtendTimelineError("Please enter a subject.");
      return;
    }

    if (!extendTimelineForm.message.trim()) {
      setExtendTimelineError("Please enter a message note.");
      return;
    }

    setIsExtendingTimeline(true);
    setExtendTimelineError(null);

    try {
      await extendAuditionTimeline(selectedRole, extendTimelineForm);

      setIsExtendTimelineOpen(false);
      setExtendTimelineForm(EMPTY_EXTEND_TIMELINE_FORM);
      await queryClient.invalidateQueries({
        queryKey: ["application-listing"],
      });
    } catch (error: unknown) {
      setExtendTimelineError(
        getApiError(error, "Unable to extend the timeline. Please try again."),
      );
    } finally {
      setIsExtendingTimeline(false);
    }
  };

  const [{ isOver, canDrop }, drop] = useDrop<
    { id: string; status?: string },
    void,
    { isOver: boolean; canDrop: boolean }
  >(
    () => ({
      accept: APPLICATION_CARD_ITEM_TYPE,
      canDrop: (item) => Boolean(item?.id) && item.status !== stageValue,
      drop: (item, monitor) => {
        if (!item?.id) return;
        if (monitor.didDrop()) return;
        if (item.status === stageValue) return;

        onDrop(item.id, stageValue);
      },
      collect: (monitor) => ({
        isOver: monitor.isOver({ shallow: true }),
        canDrop: monitor.canDrop(),
      }),
    }),
    [stageValue, onDrop],
  );

  drop(dropRef);

  const dropZoneClasses = cn(
    STAGE_COLORS[stageLabel] ?? "bg-slate-50",
    "border-x-2 border-b-2 border-t-[4px]",
    STAGE_ACCENTS[stageLabel] ?? "border-slate-300",
    isOver && canDrop && "border-blue-500 bg-blue-100 scale-[1.02]",
    canDrop && !isOver && "border-dashed border-blue-300",
    "transition-all duration-200 h-full shadow-sm",
  );

  const accentBadgeClass =
    stageLabel === "Pending" || stageLabel === "New Application"
      ? "bg-slate-100 text-slate-700"
      : stageLabel === "1st Shortlist"
        ? "bg-fuchsia-100 text-fuchsia-700"
        : stageLabel === "2nd Shortlist"
          ? "bg-indigo-100 text-indigo-700"
          : stageLabel === "Callback Schedule"
            ? "bg-purple-100 text-purple-700"
            : stageLabel === "Negotiation & Offer"
              ? "bg-amber-100 text-amber-700"
              : stageLabel === "Selected"
                ? "bg-emerald-100 text-emerald-700"
                : "bg-rose-100 text-rose-700";

  if (isCollapsed) {
    return (
      <div
        className="shrink-0 w-12 cursor-pointer group transition-all duration-300 hover:w-14"
        onClick={onToggleCollapse}
        ref={dropRef}
      >
        <Card className={cn("h-full border-black shadow", dropZoneClasses)}>
          <div className="h-full flex flex-col items-center py-4 px-2">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 hover:bg-slate-200/50 mb-3"
              title="Expand column"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
            <div className="flex-1 flex items-center justify-center">
              <div className="writing-mode-vertical-lr transform rotate-90">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">
                  {stageLabel}
                </span>
              </div>
            </div>
            <Badge
              variant="secondary"
              className={cn(
                "text-xs px-1.5 py-0.5 font-mono font-bold mt-3",
                accentBadgeClass,
              )}
            >
              {searchFiltered.length}
            </Badge>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "shrink-0 transition-all duration-300 h-auto",
        isMaximized ? "flex-1 min-w-0" : "flex-1 min-w-[320px] max-w-[380px]",
      )}
      ref={dropRef}
    >
      {rejectionDialogApp && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4"
          onClick={closeRejectionMessageDialog}
        >
          <div
            className="w-full max-w-[515px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center gap-4 border-b border-slate-100 px-5 py-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm">
                <FileText className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold uppercase tracking-wide text-slate-900">
                  Send Rejection Message
                </h3>
                <p className="truncate text-xs text-slate-500">
                  Share the rejection reason with{" "}
                  {rejectionDialogApp.applicantName}
                </p>
              </div>
            </div>

            <div className="space-y-5 px-5 py-5">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700">
                  Subject
                </Label>
                <Input
                  value={rejectionForm.subject}
                  onChange={(event) =>
                    updateRejectionField("subject", event.target.value)
                  }
                  placeholder="You are rejected"
                  className="h-10 rounded-xl text-sm"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <Label className="text-sm font-semibold text-slate-700">
                    Rejection Reason
                  </Label>
                  <span className="text-[11px] text-slate-400">
                    Brief descriptive • Max 600 characters
                  </span>
                </div>
                <textarea
                  value={rejectionForm.reject_reason}
                  onChange={(event) =>
                    updateRejectionField(
                      "reject_reason",
                      event.target.value.slice(0, 600),
                    )
                  }
                  placeholder="Write the rejection reason..."
                  className="min-h-[140px] w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {rejectionError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {rejectionError}
                </div>
              )}
            </div>

            <div className="flex items-center gap-7 border-t border-slate-200 bg-slate-50 px-7 py-4">
              <Button
                type="button"
                variant="outline"
                onClick={closeRejectionMessageDialog}
                disabled={isSubmittingRejection}
                className="h-10 w-[116px] rounded-xl border-red-500 text-sm font-semibold text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <X className="mr-2 h-4 w-4" />
                Cancel
              </Button>

              <Button
                type="button"
                onClick={submitRejectionMessage}
                disabled={isSubmittingRejection}
                className="h-10 flex-1 rounded-xl text-sm font-semibold"
              >
                <Send className="mr-2 h-4 w-4" />
                {isSubmittingRejection
                  ? "Sending..."
                  : "Send Rejection Message"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {callbackDialogApp && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4"
          onClick={closeCallbackScheduleDialog}
        >
          <div
            className="max-h-[92vh] w-full max-w-[420px] overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wide text-slate-900">
                  Call Back Schedule
                </h3>
                <p className="text-[11px] text-slate-500">
                  Calling audition of {callbackDialogApp.applicantName}
                </p>
              </div>
            </div>

            <div className="space-y-4 px-4 py-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-800">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-sm">
                    <CalendarDays className="h-4 w-4 text-slate-600" />
                  </div>
                  Last Audition Date
                </div>

                <div className="grid grid-cols-[1fr_auto_1fr_1fr] items-center gap-2 rounded-md border border-slate-200 bg-white p-3 text-center">
                  <div>
                    <p className="text-[9px] font-bold uppercase text-slate-400">
                      Start Date
                    </p>
                    <p className="text-sm font-bold text-slate-900">
                      {getRawValue(callbackDialogApp, [
                        "audition_start_date",
                        "start_date",
                      ]) || "—"}
                    </p>
                  </div>
                  <div className="text-[10px] font-semibold text-slate-400">
                    —
                  </div>
                  <div>
                    <p className="text-[9px] font-bold uppercase text-slate-400">
                      End Date
                    </p>
                    <p className="text-sm font-bold text-slate-900">
                      {getRawValue(callbackDialogApp, [
                        "audition_end_date",
                        "end_date",
                      ]) || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold uppercase text-slate-400">
                      Callback
                    </p>
                    <p className="text-sm font-bold text-emerald-600">
                      {callbackForm.date || "—"}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-800">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100">
                    <Clock className="h-4 w-4 text-slate-600" />
                  </div>
                  Reschedule Call Back Audition
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">
                      Date
                    </Label>
                    <Input
                      type="date"
                      value={callbackForm.date}
                      onChange={(event) =>
                        updateCallbackField("date", event.target.value)
                      }
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">
                        From
                      </Label>
                      <Input
                        type="time"
                        value={callbackForm.call_time_from}
                        onChange={(event) =>
                          updateCallbackField(
                            "call_time_from",
                            event.target.value,
                          )
                        }
                        className="h-9 text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">
                        To
                      </Label>
                      <Input
                        type="time"
                        value={callbackForm.call_time_to}
                        onChange={(event) =>
                          updateCallbackField(
                            "call_time_to",
                            event.target.value,
                          )
                        }
                        className="h-9 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-3 space-y-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">
                      Location/Venue Name
                    </Label>
                    <Input
                      value={callbackForm.location}
                      onChange={(event) =>
                        updateCallbackField("location", event.target.value)
                      }
                      placeholder="Venue name"
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">
                      Address Line
                    </Label>
                    <Input
                      value={callbackForm.address}
                      onChange={(event) =>
                        updateCallbackField("address", event.target.value)
                      }
                      placeholder="Address"
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">
                        State
                      </Label>
                      <Input
                        value={callbackForm.state}
                        onChange={(event) =>
                          updateCallbackField("state", event.target.value)
                        }
                        placeholder="Kerala"
                        className="h-9 text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">
                        City
                      </Label>
                      <Input
                        value={callbackForm.city}
                        onChange={(event) =>
                          updateCallbackField("city", event.target.value)
                        }
                        placeholder="e.g. Mumbai"
                        className="h-9 text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">
                        Pin Code
                      </Label>
                      <Input
                        value={callbackForm.pincode}
                        onChange={(event) =>
                          updateCallbackField("pincode", event.target.value)
                        }
                        placeholder="e.g. 460061"
                        className="h-9 text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">
                      Google Map Link
                    </Label>
                    <Input
                      value={callbackForm.google_map_link}
                      onChange={(event) =>
                        updateCallbackField(
                          "google_map_link",
                          event.target.value,
                        )
                      }
                      placeholder="https://maps.google.com/..."
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="border-t border-slate-100 pt-3 space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">
                      Subject
                    </Label>
                    <Input
                      value={callbackForm.subject}
                      onChange={(event) =>
                        updateCallbackField("subject", event.target.value)
                      }
                      placeholder="Subject"
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Label className="text-xs font-semibold text-slate-700">
                        Message Note
                      </Label>
                      <span className="text-[10px] text-slate-400">
                        Brief descriptive • Max 600 characters
                      </span>
                    </div>
                    <textarea
                      value={callbackForm.message}
                      onChange={(event) =>
                        updateCallbackField(
                          "message",
                          event.target.value.slice(0, 600),
                        )
                      }
                      placeholder="Describe callback details, venue instruction, timing, and next steps..."
                      className="min-h-[96px] w-full resize-none rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-sm outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {callbackError && (
                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {callbackError}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 border-t border-slate-100 bg-slate-50 px-4 py-3">
              <Button
                type="button"
                variant="outline"
                onClick={closeCallbackScheduleDialog}
                disabled={isSubmittingCallback}
                className="h-9 w-[96px] border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <X className="mr-2 h-3.5 w-3.5" />
                Cancel
              </Button>

              <Button
                type="button"
                onClick={submitCallbackSchedule}
                disabled={isSubmittingCallback}
                className="h-9 flex-1 text-xs font-semibold"
              >
                <Send className="mr-2 h-3.5 w-3.5" />
                {isSubmittingCallback
                  ? "Sending..."
                  : "Send Call Back Schedule"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {shootingDialogApp && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4"
          onClick={closeShootingScheduleDialog}
        >
          <div
            className="max-h-[92vh] w-full max-w-[440px] overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wide text-slate-900">
                  {shootingDialogMode === "shooting_details"
                    ? "Send Shooting Day Details"
                    : "Selected Confirmation Message"}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {shootingDialogMode === "shooting_details"
                    ? "Share shooting schedule and location details"
                    : "Send final selection confirmation"}{" "}
                  for {shootingDialogApp.applicantName}
                </p>
              </div>
            </div>

            <div className="space-y-4 px-4 py-4">
              {shootingDialogMode === "shooting_details" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">
                        Total Shoot Days
                      </Label>
                      <Input
                        disabled
                        value={
                          shootingForm.shooting_start_date &&
                          shootingForm.shooting_end_date
                            ? "Auto calculated"
                            : ""
                        }
                        placeholder="e.g. 3 days"
                        className="h-9 text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-700">
                          From
                        </Label>
                        <Input
                          type="time"
                          value={shootingForm.call_time_from}
                          onChange={(event) =>
                            updateShootingField(
                              "call_time_from",
                              event.target.value,
                            )
                          }
                          className="h-9 text-xs"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-700">
                          To
                        </Label>
                        <Input
                          type="time"
                          value={shootingForm.call_time_to}
                          onChange={(event) =>
                            updateShootingField(
                              "call_time_to",
                              event.target.value,
                            )
                          }
                          className="h-9 text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">
                        Shooting Start Date
                      </Label>
                      <Input
                        type="date"
                        value={shootingForm.shooting_start_date}
                        onChange={(event) =>
                          updateShootingField(
                            "shooting_start_date",
                            event.target.value,
                          )
                        }
                        className="h-9 text-xs"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">
                        Shooting End Date
                      </Label>
                      <Input
                        type="date"
                        value={shootingForm.shooting_end_date}
                        onChange={(event) =>
                          updateShootingField(
                            "shooting_end_date",
                            event.target.value,
                          )
                        }
                        className="h-9 text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">
                      Location/Venue Name
                    </Label>
                    <Input
                      value={shootingForm.location}
                      onChange={(event) =>
                        updateShootingField("location", event.target.value)
                      }
                      placeholder="e.g. Hero intro set"
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">
                      Address Line
                    </Label>
                    <Input
                      value={shootingForm.address}
                      onChange={(event) =>
                        updateShootingField("address", event.target.value)
                      }
                      placeholder="e.g. 2nd Main, 4th Cross, old town Street"
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">
                        State
                      </Label>
                      <Input
                        value={shootingForm.state}
                        onChange={(event) =>
                          updateShootingField("state", event.target.value)
                        }
                        placeholder="Kerala"
                        className="h-9 text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">
                        City
                      </Label>
                      <Input
                        value={shootingForm.city}
                        onChange={(event) =>
                          updateShootingField("city", event.target.value)
                        }
                        placeholder="e.g. Mumbai"
                        className="h-9 text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">
                        Pin Code
                      </Label>
                      <Input
                        value={shootingForm.pincode}
                        onChange={(event) =>
                          updateShootingField("pincode", event.target.value)
                        }
                        placeholder="e.g. 460061"
                        className="h-9 text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">
                      Google Map Link
                    </Label>
                    <Input
                      value={shootingForm.google_map_link}
                      onChange={(event) =>
                        updateShootingField(
                          "google_map_link",
                          event.target.value,
                        )
                      }
                      placeholder="https://google.com/maps/..."
                      className="h-9 text-xs"
                    />
                  </div>
                </div>
              )}

              <div className="border-t border-slate-100 pt-3 space-y-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Subject
                  </Label>
                  <Input
                    value={shootingForm.subject}
                    onChange={(event) =>
                      updateShootingField("subject", event.target.value)
                    }
                    placeholder={
                      shootingDialogMode === "shooting_details"
                        ? "Shooting days from Nov 20-26, 2026"
                        : "Selection Confirmed - Congratulations!"
                    }
                    className="h-9 text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Label className="text-xs font-semibold text-slate-700">
                      Message Note
                    </Label>
                    <span className="text-[10px] text-slate-400">
                      Brief descriptive • Max 600 characters
                    </span>
                  </div>
                  <textarea
                    value={shootingForm.message}
                    onChange={(event) =>
                      updateShootingField(
                        "message",
                        event.target.value.slice(0, 600),
                      )
                    }
                    placeholder={
                      shootingDialogMode === "shooting_details"
                        ? "Share shooting day details, call sheet time, location, and instructions..."
                        : "Write selected confirmation message..."
                    }
                    className="min-h-[96px] w-full resize-none rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-sm outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              {shootingError && (
                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {shootingError}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 border-t border-slate-100 bg-slate-50 px-4 py-3">
              <Button
                type="button"
                variant="outline"
                onClick={closeShootingScheduleDialog}
                disabled={isSubmittingShooting}
                className="h-9 w-[96px] border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <X className="mr-2 h-3.5 w-3.5" />
                Cancel
              </Button>

              <Button
                type="button"
                onClick={submitShootingSchedule}
                disabled={isSubmittingShooting}
                className="h-9 flex-1 text-xs font-semibold"
              >
                <Send className="mr-2 h-3.5 w-3.5" />
                {isSubmittingShooting
                  ? "Sending..."
                  : shootingDialogMode === "shooting_details"
                    ? "Send Shooting Details"
                    : "Send Confirmation Message"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {paymentDialogApp && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4"
          onClick={closePaymentNegotiationDialog}
        >
          <div
            className="max-h-[92vh] w-full max-w-[440px] overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wide text-slate-900">
                  Payment Negotiation/Offer Terms
                </h3>
                <p className="text-[11px] text-slate-500">
                  Redefine offer and payment terms for{" "}
                  {paymentDialogApp.applicantName}
                </p>
              </div>
            </div>

            <div className="space-y-4 px-4 py-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Professional Fee
                  </Label>
                  <Input
                    type="number"
                    value={paymentForm.professional_fee}
                    onChange={(event) =>
                      updatePaymentField("professional_fee", event.target.value)
                    }
                    placeholder="e.g. 50,000"
                    className="h-9 text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Total Shoot Days
                  </Label>
                  <Input
                    type="number"
                    value={paymentForm.total_shoot_days}
                    onChange={(event) =>
                      updatePaymentField("total_shoot_days", event.target.value)
                    }
                    placeholder="e.g. 12"
                    className="h-9 text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Shooting Start Date
                  </Label>
                  <Input
                    type="date"
                    value={paymentForm.shooting_start_date}
                    onChange={(event) =>
                      updatePaymentField(
                        "shooting_start_date",
                        event.target.value,
                      )
                    }
                    className="h-9 text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Shooting End Date
                  </Label>
                  <Input
                    type="date"
                    value={paymentForm.shooting_end_date}
                    onChange={(event) =>
                      updatePaymentField(
                        "shooting_end_date",
                        event.target.value,
                      )
                    }
                    className="h-9 text-xs"
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 space-y-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Subject
                  </Label>
                  <Input
                    value={paymentForm.subject}
                    onChange={(event) =>
                      updatePaymentField("subject", event.target.value)
                    }
                    placeholder="Subject"
                    className="h-9 text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Label className="text-xs font-semibold text-slate-700">
                      Message Note
                    </Label>
                    <span className="text-[10px] text-slate-400">
                      Brief descriptive • Max 600 characters
                    </span>
                  </div>
                  <textarea
                    value={paymentForm.message}
                    onChange={(event) =>
                      updatePaymentField(
                        "message",
                        event.target.value.slice(0, 600),
                      )
                    }
                    placeholder="Describe offer terms, shooting schedule, payment expectations, and confirmation details..."
                    className="min-h-[92px] w-full resize-none rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-sm outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="rounded-lg border border-blue-200 bg-blue-50/40 p-3">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                    Payment Structure
                  </div>
                  <div className="flex rounded-md border border-blue-200 bg-white p-0.5">
                    <button
                      type="button"
                      onClick={() =>
                        updatePaymentField("payment_method", "full_payment")
                      }
                      className={cn(
                        "rounded px-3 py-1 text-[10px] font-bold transition-colors",
                        paymentForm.payment_method === "full_payment"
                          ? "bg-blue-600 text-white shadow-sm"
                          : "text-slate-500 hover:bg-slate-50",
                      )}
                    >
                      Full Payment
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPaymentForm((prev) => ({
                          ...prev,
                          payment_method: "installment",
                          payment_due_date: "",
                        }))
                      }
                      className={cn(
                        "rounded px-3 py-1 text-[10px] font-bold transition-colors",
                        paymentForm.payment_method === "installment"
                          ? "bg-blue-600 text-white shadow-sm"
                          : "text-slate-500 hover:bg-slate-50",
                      )}
                    >
                      Installment
                    </button>
                  </div>
                </div>

                {paymentForm.payment_method === "full_payment" ? (
                  <div className="space-y-3 rounded-md border border-blue-200 bg-white p-3">
                    <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      100% of the professional fee is payable in a single
                      transaction.
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-[10px] font-bold uppercase text-slate-500">
                          Full Amount (₹)
                        </Label>
                        <Input
                          type="number"
                          value={paymentForm.professional_fee}
                          onChange={(event) =>
                            updatePaymentField(
                              "professional_fee",
                              event.target.value,
                            )
                          }
                          placeholder="Full fee amount"
                          className="h-9 text-xs"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-[10px] font-bold uppercase text-slate-500">
                          Payment Due Date
                        </Label>
                        <Input
                          type="date"
                          value={paymentForm.payment_due_date}
                          onChange={(event) =>
                            updatePaymentField(
                              "payment_due_date",
                              event.target.value,
                            )
                          }
                          className="h-9 text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold uppercase text-slate-500">
                        Payment Note
                      </Label>
                      <Input
                        value={paymentForm.payment_note}
                        onChange={(event) =>
                          updatePaymentField("payment_note", event.target.value)
                        }
                        placeholder="NEFT / RTGS, payment terms, remarks..."
                        className="h-9 text-xs"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 rounded-md border border-blue-200 bg-white p-3">
                    <div className="grid grid-cols-[1fr_56px_82px_28px] gap-2 px-1 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      <div>Milestone</div>
                      <div>%</div>
                      <div>Amount (₹)</div>
                      <div />
                    </div>

                    {paymentForm.payment_structures.map((item, index) => (
                      <div
                        key={`payment-structure-${index}`}
                        className="grid grid-cols-[1fr_56px_82px_28px] gap-2"
                      >
                        <Input
                          value={item.milestone}
                          onChange={(event) =>
                            updatePaymentStructure(
                              index,
                              "milestone",
                              event.target.value,
                            )
                          }
                          placeholder="Milestone"
                          className="h-8 text-xs"
                        />
                        <Input
                          type="number"
                          value={item.percentage}
                          onChange={(event) =>
                            updatePaymentStructure(
                              index,
                              "percentage",
                              event.target.value,
                            )
                          }
                          placeholder="25"
                          className="h-8 text-xs"
                        />
                        <Input
                          type="number"
                          value={item.amount}
                          onChange={(event) =>
                            updatePaymentStructure(
                              index,
                              "amount",
                              event.target.value,
                            )
                          }
                          placeholder="₹ —"
                          className="h-8 text-xs"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removePaymentMilestone(index)}
                          disabled={paymentForm.payment_structures.length <= 1}
                          className="h-8 w-8 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}

                    <div className="flex items-center justify-between pt-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={addPaymentMilestone}
                        className="h-7 px-2 text-[11px] font-semibold text-blue-600 hover:bg-blue-50"
                      >
                        <Plus className="mr-1.5 h-3.5 w-3.5" />
                        Add Milestone
                      </Button>

                      <div
                        className={cn(
                          "flex items-center gap-1 text-[11px] font-bold",
                          paymentPercentageTotal === 100
                            ? "text-emerald-600"
                            : "text-amber-600",
                        )}
                      >
                        <IndianRupee className="h-3 w-3" />
                        Total: {paymentPercentageTotal}%
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {paymentError && (
                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {paymentError}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 border-t border-slate-100 bg-slate-50 px-4 py-3">
              <Button
                type="button"
                variant="outline"
                onClick={closePaymentNegotiationDialog}
                disabled={isSubmittingPayment}
                className="h-9 w-[96px] border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <X className="mr-2 h-3.5 w-3.5" />
                Cancel
              </Button>

              <Button
                type="button"
                onClick={submitPaymentNegotiation}
                disabled={isSubmittingPayment}
                className="h-9 flex-1 text-xs font-semibold"
              >
                <Send className="mr-2 h-3.5 w-3.5" />
                {isSubmittingPayment
                  ? "Sending..."
                  : "Send Offer/Payment Terms"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {isExtendTimelineOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/45 p-4"
          onClick={closeExtendTimelineDialog}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`extend-timeline-title-${stageValue}`}
            className="flex max-h-[92vh] w-full max-w-[380px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-600">
                <MapPin className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h3
                  id={`extend-timeline-title-${stageValue}`}
                  className="text-[13px] font-bold uppercase tracking-wide text-slate-900"
                >
                  Extend Audition Timeline
                </h3>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  Extend timeline of audition to take decision
                </p>
              </div>
            </div>

            <div className="overflow-y-auto">
              <div className="px-4 pb-3 pt-3">
                <div className="mb-3 flex items-center justify-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                    <CalendarDays className="h-3.5 w-3.5" />
                  </div>
                  <p className="text-[12px] font-bold uppercase tracking-wide text-slate-800">
                    Last Audition Timeline
                  </p>
                </div>

                <AuditionDateSummary auditionDetails={auditionDetails} />
              </div>

              <div className="border-t border-slate-100 px-4 py-3">
                <div className="mb-3 flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                    <Clock className="h-3.5 w-3.5" />
                  </div>
                  <p className="text-[12px] font-bold uppercase tracking-wide text-slate-800">
                    Extend Timeline Call Back Audition
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor={`extend-timeline-date-${stageValue}`}
                      className="text-[11px] font-semibold text-slate-700"
                    >
                      New Date
                    </Label>
                    <Input
                      id={`extend-timeline-date-${stageValue}`}
                      type="date"
                      value={extendTimelineForm.new_date}
                      onChange={(event) =>
                        updateExtendTimelineField(
                          "new_date",
                          event.target.value,
                        )
                      }
                      min={new Date().toISOString().slice(0, 10)}
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor={`extend-timeline-subject-${stageValue}`}
                      className="text-[11px] font-semibold text-slate-700"
                    >
                      Subject
                    </Label>
                    <Input
                      id={`extend-timeline-subject-${stageValue}`}
                      value={extendTimelineForm.subject}
                      onChange={(event) =>
                        updateExtendTimelineField("subject", event.target.value)
                      }
                      placeholder="Extending Timeline of Audition"
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label
                        htmlFor={`extend-timeline-message-${stageValue}`}
                        className="text-[11px] font-semibold text-slate-700"
                      >
                        Message Note
                      </Label>
                      <span className="text-[8px] text-slate-400">
                        Brief descriptive • Max 600 characters
                      </span>
                    </div>
                    <textarea
                      id={`extend-timeline-message-${stageValue}`}
                      value={extendTimelineForm.message}
                      onChange={(event) =>
                        updateExtendTimelineField("message", event.target.value)
                      }
                      maxLength={600}
                      rows={4}
                      placeholder="Describe your acting background, notable works, career highlights, and what makes you unique as a performer..."
                      className="min-h-[92px] w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-xs shadow-sm outline-none placeholder:text-slate-400 focus-visible:ring-1 focus-visible:ring-ring"
                    />
                  </div>
                </div>

                {extendTimelineError && (
                  <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                    {extendTimelineError}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3">
              <Button
                type="button"
                variant="outline"
                disabled={isExtendingTimeline}
                onClick={closeExtendTimelineDialog}
                className="h-9 w-[96px] border-red-300 text-xs font-semibold text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <X className="mr-2 h-3.5 w-3.5" />
                Cancel
              </Button>
              <Button
                type="button"
                disabled={
                  isExtendingTimeline ||
                  !extendTimelineForm.new_date ||
                  !extendTimelineForm.subject.trim() ||
                  !extendTimelineForm.message.trim()
                }
                onClick={submitTimelineExtension}
                className="h-9 flex-1 text-xs font-semibold"
              >
                <Send className="mr-2 h-3.5 w-3.5" />
                {isExtendingTimeline ? "Sending..." : "Send Extend Timeline"}
              </Button>
            </div>
          </div>
        </div>
      )}

      <Card className={cn("border-black shadow", dropZoneClasses)}>
        <CardHeader
          className={cn(
            "relative pb-4 pt-2 px-3 space-y-2 border-b border-black/5 bg-white/60 shadow-sm border-t-2",
            STAGE_ACCENTS[stageLabel] ?? "border-slate-300",
          )}
        >
          <div className="flex items-center w-full justify-between">
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm font-bold uppercase tracking-wide text-slate-700">
                {stageLabel}
              </CardTitle>
              <Badge
                variant="secondary"
                className={cn(
                  "text-xs px-2 py-0.5 font-mono font-bold",
                  accentBadgeClass,
                )}
              >
                {searchFiltered.length}
              </Badge>
            </div>
            <div className="flex items-center gap-1">
              {onToggleCollapse && stageValue !== "pending" && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 hover:bg-slate-200/50"
                  onClick={onToggleCollapse}
                  title="Collapse column"
                >
                  {/* <ChevronLeft className="w-3.5 h-3.5" /> */}
                  <ChevronLeft className="w-4 h-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 hover:bg-slate-200/50"
                onClick={onToggleMaximize}
                title={isMaximized ? "Minimize column" : "Maximize column"}
              >
                {isMaximized ? (
                  <X className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
              </Button>
              <Popover open={showColumnMenu} onOpenChange={setShowColumnMenu}>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <Sliders className="w-3.5 h-3.5" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-64 p-3 border-slate-300 shadow-lg"
                  align="end"
                >
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm text-slate-900">
                      Column Options
                    </h4>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] uppercase tracking-wider font-bold text-slate-600">
                        Sort By
                      </Label>
                      <Select
                        value={sortBy}
                        onValueChange={(v: "latest" | "name_asc" | "age_asc") =>
                          setSortBy(v)
                        }
                      >
                        <SelectTrigger className="h-7 text-xs bg-white border-slate-300 text-slate-700 font-medium">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="latest">Latest First</SelectItem>
                          <SelectItem value="name_asc">Name (A-Z)</SelectItem>
                          <SelectItem value="age_asc">
                            Age (Low to High)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] uppercase tracking-wider font-bold text-slate-600">
                        View Mode
                      </Label>
                      <div className="grid grid-cols-2 gap-1 bg-slate-200 p-1 rounded-sm">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setViewMode("compact")}
                          className={cn(
                            "h-6 text-[10px] font-semibold rounded-sm",
                            viewMode === "compact"
                              ? "bg-white text-slate-900 shadow-sm"
                              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100",
                          )}
                        >
                          Compact
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setViewMode("detailed")}
                          className={cn(
                            "h-6 text-[10px] font-semibold rounded-sm",
                            viewMode === "detailed"
                              ? "bg-white text-slate-900 shadow-sm"
                              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100",
                          )}
                        >
                          Detailed
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] uppercase tracking-wider font-bold text-slate-600">
                        Quick Filter
                      </Label>
                      <Select
                        value={quickFilter}
                        onValueChange={(v: "all" | "young" | "experienced") =>
                          setQuickFilter(v)
                        }
                      >
                        <SelectTrigger className="h-7 text-xs bg-white border-slate-300 text-slate-700 font-medium">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Applications</SelectItem>
                          <SelectItem value="young">Age ≤ 25</SelectItem>
                          <SelectItem value="experienced">
                            Experienced
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input
              placeholder="Search in this stage..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              disabled={!selectedRole || selectedRole === "all"}
              className="h-10 rounded-xl border-0 bg-slate-100 pl-10 pr-9 text-sm text-slate-700 shadow-none placeholder:text-slate-500 focus-visible:ring-1 focus-visible:ring-slate-300"
            />
            {/* {searchTerm && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            )} */}
          </div>

          <BufferTimeline
            bufferDays={Number(listingPayload?.buffer_days ?? 0)}
            expiryDate={listingPayload?.expiry_date}
            bufferExtended={Boolean(listingPayload?.buffer_extended)}
            onExtend={openExtendTimelineDialog}
          />

          {selectedCards.length > 0 && (
            <div className="absolute left-4 top-full z-30 mt-2 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-lg animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">
                  {selectedCards.length}
                </span>
                <span className="text-xs font-semibold text-slate-700">
                  Selected
                </span>
              </div>

              <div className="h-5 w-px bg-slate-200" />

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Send className="mr-2 h-3.5 w-3.5" />
                    Move
                  </Button>
                </PopoverTrigger>

                <PopoverContent className="w-52 p-1 bg-white" align="start">
                  <div className="space-y-0.5">
                    <div className="px-2 py-2 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                      Move to stage
                    </div>

                    {STATUS_OPTIONS.filter((o) => o.value !== stageValue).map(
                      (o) => (
                        <button
                          key={o.value}
                          onClick={() => bulkMoveSelected(o.value)}
                          className="flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-left text-xs text-slate-700 transition-colors hover:bg-slate-100"
                        >
                          <div
                            className={cn(
                              "h-2 w-2 rounded-sm",
                              (
                                STAGE_ACCENTS[o.label] ?? "border-t-slate-400"
                              ).replace("border-t-", "bg-"),
                            )}
                          />
                          {o.label}
                        </button>
                      ),
                    )}
                  </div>
                </PopoverContent>
              </Popover>

              <Button
                size="sm"
                variant="ghost"
                onClick={deselectAll}
                className="h-7 w-7 p-0 text-slate-400 hover:bg-red-50 hover:text-red-600"
                title="Clear Selection"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
          {/* {(searchTerm || quickFilter !== "all" || sortBy !== "latest") && (
            <div className="flex flex-wrap gap-1">
              {searchTerm && (
                <Badge
                  variant="outline"
                  className="text-[10px] px-1.5 py-0 h-5"
                >
                  Search: &quot;{searchTerm}&quot;
                </Badge>
              )}
              {quickFilter !== "all" && (
                <Badge
                  variant="outline"
                  className="text-[10px] px-1.5 py-0 h-5"
                >
                  {quickFilter === "young" ? "≤25 yrs" : "Experienced"}
                </Badge>
              )}
              {sortBy !== "latest" && (
                <Badge
                  variant="outline"
                  className="text-[10px] px-1.5 py-0 h-5"
                >
                  Sort: {sortBy}
                </Badge>
              )}
            </div>
          )} */}

          {isOver && canDrop && (
            <p className="text-[10px] text-blue-600 font-medium">
              Drop here to move
            </p>
          )}
        </CardHeader>

        <CardContent className="px-2 pb-2 space-y-2">
          {searchFiltered.length > 0 && (
            <div className="flex items-center gap-2 px-2 pb-2">
              <Checkbox
                id={`select-all-${stageValue}`}
                checked={
                  selectedCards.length === searchFiltered.length &&
                  searchFiltered.length > 0
                }
                onCheckedChange={(checked) =>
                  checked ? selectAll() : deselectAll()
                }
              />
              <label
                htmlFor={`select-all-${stageValue}`}
                className="text-[10px] text-muted-foreground cursor-pointer"
              >
                Select all ({searchFiltered.length})
              </label>
            </div>
          )}

          <div className={cn(isMaximized ? "h-[534px]" : "h-[534px]")}>
            {isMaximized ? (
              <div className="h-full overflow-y-auto">
                <div className="pb-4">
                  <div className="grid grid-cols-[32px_minmax(220px,1.4fr)_160px_minmax(200px,1fr)_120px_230px] items-center px-5 py-2 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider sticky top-0 z-10 bg-slate-50">
                    <div />
                    <div>Applicant</div>
                    <div>Experience</div>
                    <div>Location</div>
                    <div>Date</div>
                    <div className="text-center">Action</div>
                  </div>

                  <div className="bg-white border-b border-slate-100">
                    {searchFiltered.map((app) => (
                      <ListViewApplicationRow
                        key={app.id}
                        subapplication={app}
                        onSelect={onSelect}
                        onMove={onMove}
                        isSelected={selectedCards.includes(app.id)}
                        onToggleSelect={toggleCardSelection}
                      />
                    ))}
                  </div>
                  {searchFiltered.length === 0 && accumulated.length > 0 && (
                    <div className="text-center py-8 text-xs text-muted-foreground">
                      <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p>No matches found</p>
                      <Button
                        variant="link"
                        size="sm"
                        onClick={() => {
                          setSearchTerm("");
                          setQuickFilter("all");
                        }}
                        className="text-xs mt-2"
                      >
                        Clear filters
                      </Button>
                    </div>
                  )}
                  {accumulated.length === 0 && !isFetching && (
                    <div className="text-center py-8 text-xs text-muted-foreground">
                      {canDrop
                        ? "Drop cards here"
                        : "No applications in this stage"}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <ScrollArea className="h-full">
                <div className="space-y-2 pr-2">
                  {searchFiltered.map((app) =>
                    viewMode === "detailed" ? (
                      <DraggableApplicationCard
                        key={app.id}
                        application={app}
                        onSelect={onSelect}
                        onMove={onMove}
                        isSelected={selectedCards.includes(app.id)}
                        onToggleSelect={toggleCardSelection}
                        onInitiateAgreement={onInitiateAgreement}
                        getAgreementBadge={getAgreementBadge}
                        currentStageValue={stageValue}
                        onNotifyAction={handleNotifyAction}
                      />
                    ) : (
                      <CompactApplicationCard
                        key={app.id}
                        application={app}
                        onSelect={onSelect}
                        onMove={onMove}
                        isSelected={selectedCards.includes(app.id)}
                        onToggleSelect={toggleCardSelection}
                        onInitiateAgreement={onInitiateAgreement}
                        getAgreementBadge={getAgreementBadge}
                        currentStageValue={stageValue}
                        onNotifyAction={handleNotifyAction}
                      />
                    ),
                  )}
                  {searchFiltered.length === 0 && accumulated.length > 0 && (
                    <div className="text-center py-8 text-xs text-muted-foreground">
                      <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p>No matches found</p>
                      <Button
                        variant="link"
                        size="sm"
                        onClick={() => {
                          setSearchTerm("");
                          setQuickFilter("all");
                        }}
                        className="text-xs mt-2"
                      >
                        Clear filters
                      </Button>
                    </div>
                  )}
                  {accumulated.length === 0 && !isFetching && (
                    <div className="text-center py-8 text-xs text-muted-foreground">
                      {canDrop
                        ? "Drop cards here"
                        : "No applications in this stage"}
                    </div>
                  )}
                  {hasMore && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={loadMore}
                      disabled={isFetching}
                      className="w-full h-8 text-xs mt-2"
                    >
                      <TrendingUp className="w-3 h-3 mr-1.5" />
                      {isFetching ? "Loading..." : "Load More"}
                    </Button>
                  )}
                </div>
              </ScrollArea>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
