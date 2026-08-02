"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Briefcase, Loader2, UsersRound, ListFilter, ArrowDownWideNarrow } from "lucide-react";
import { api } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ApplicationCard } from "./ApplicationCard";
import { ApplicationDetailsDialogEnhanced } from "./ApplicationDetailsDialogEnhanced";
import ContractSigningDialog from "./ContractSigningDialog";
import { ChatPopup } from "@/features/audition/components/AuditionPipeline/sections/ChatPopup";


const TAB_CONFIG = [
  { id: "all", label: "All Applications", statuses: [] },
  { id: "pending", label: "Under Review", statuses: ["pending"] },
  { id: "shortlist", label: "Shortlist", statuses: ["shortlisted_1", "shortlisted_2"] },
  { id: "callback", label: "Callback Schedule", statuses: ["audition_scheduled"] },
  { id: "offers", label: "Negotiation & Offers", statuses: ["negotiation_callback"] },
  { id: "booked", label: "Booked", statuses: ["selected"] },
  { id: "archived", label: "Archived", statuses: ["rejected", "withdrawn", "expired"] },
] as const;

type TabId = (typeof TAB_CONFIG)[number]["id"];
type PaginationState = Record<string, { page: number; hasMore: boolean }>;

function responsePage(response: any) {
  const body = response?.data ?? response;
  const payload = body?.data ?? body;
  return {
    results: Array.isArray(payload?.results)
      ? payload.results
      : Array.isArray(payload)
        ? payload
        : [],
    hasMore: Boolean(payload?.links?.next || payload?.page?.next),
  };
}

function formatDate(value?: string, options?: Intl.DateTimeFormatOptions) {
  if (!value) return "TBA";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "TBA";
  return date.toLocaleDateString("en-IN", options ?? {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function normalizeStatus(value?: string) {
  const status = String(value || "pending").trim().toLowerCase();
  const aliases: Record<string, string> = {
    "under review": "pending",
    "1st shortlist": "shortlisted_1",
    "2nd shortlist": "shortlisted_2",
    shortlisted: "shortlisted_1",
    "audition scheduled": "audition_scheduled",
    "negotiation & callback": "negotiation_callback",
    selected: "selected",
    rejected: "rejected",
    withdrawn: "withdrawn",
    expired: "expired",
  };
  return aliases[status] || status;
}

function mapApiApplicationToUi(item: any) {
  const role = item?.audition_role ?? {};
  const project = role?.project_setup ?? {};
  const amount = Number(role?.payment?.total_amount || 0);

  return {
    ...item,
    id: item.id,
    status: normalizeStatus(item.application_status),
    backendStatus: item.application_status || "pending",
    productionTitle:
      project?.project_name || project?.movie?.title || project?.movie || "Untitled Project",
    productionCompany:
      project?.production_house?.name || project?.production_name || "Unknown Production",
    projectImage: project?.image || "",
    roleName: role?.title || "Unknown Role",
    roleType: role?.role_category?.name || "Unknown",
    type: project?.project_type?.name || project?.project_type || "Unknown",
    pay: `₹${amount.toLocaleString("en-IN")}`,
    payNumeric: amount,
    location: role?.shooting_city || role?.audition_city || role?.location_info || "TBA",
    state: role?.shooting_state || role?.audition_state || "",
    address: role?.shooting_address || role?.audition_address || "",
    mapLink: role?.shooting_location_map_link || role?.audition_location_map_link || "",
    auditionFormat: role?.audition_format || "Audition",
    auditionStartDate: role?.audition_start_date,
    auditionEndDate: role?.audition_end_date,
    auditionStartTime: role?.audition_start_time,
    auditionEndTime: role?.audition_end_time,
    callbackDate: role?.callback_date,
    appliedDate: formatDate(item.created_at),
    appliedDateISO: item.created_at,
    applicationFile: item?.application_file?.[0]?.file,
    rejectReason: item?.reject_reason,
    note: item?.note,
    timeline: (item?.application_history || []).map((history: any) => ({
      date: formatDate(history.created_at, { day: "numeric", month: "short" }),
      status: history.to_status || "Pending",
      description: history.note || "Status updated",
      icon: "clock",
    })),
  };
}

function detailsStatus(status: string) {
  if (["shortlisted_1", "shortlisted_2", "audition_scheduled"].includes(status)) return "shortlisted";
  if (status === "negotiation_callback") return "offer";
  if (status === "selected") return "booked";
  return status;
}

export default function MyApplications() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("all");
  const [applicationsByTab, setApplicationsByTab] = useState<Partial<Record<TabId, any[]>>>({});
  const [paginationByTab, setPaginationByTab] = useState<Partial<Record<TabId, PaginationState>>>({});
  const [loadingTab, setLoadingTab] = useState<TabId | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<any>(null);
  const [signingApplication, setSigningApplication] = useState<any>(null);
  const [chatApplication, setChatApplication] = useState<any>(null);
  const [roleTypeFilter, setRoleTypeFilter] = useState("all");
  const [createdAtSort, setCreatedAtSort] = useState("desc");

  const fetchTab = useCallback(async (tabId: TabId, loadMore = false) => {
    const config = TAB_CONFIG.find((tab) => tab.id === tabId)!;
    const requestStatuses = config.statuses.length ? [...config.statuses] : [""];
    const currentPagination = paginationByTab[tabId] || {};
    const statusesToFetch = loadMore
      ? requestStatuses.filter((status) => currentPagination[status]?.hasMore)
      : requestStatuses;

    if (!statusesToFetch.length) return;
    loadMore ? setLoadingMore(true) : setLoadingTab(tabId);

    try {
      const pages = await Promise.all(
        statusesToFetch.map(async (status) => {
          const page = loadMore ? (currentPagination[status]?.page || 1) + 1 : 1;
          const query = new URLSearchParams({ page: String(page) });
          if (status) query.set("status", status);
          if (roleTypeFilter !== "all") {
            query.set("role_type", roleTypeFilter);
          }
          if (createdAtSort) {
            query.set("created_at", createdAtSort);
          }
          const response = await api.get(`/audition-projects/submit-application/?${query}`);
          return { status, page, ...responsePage(response) };
        }),
      );

      setApplicationsByTab((previous) => {
        const existing = loadMore ? previous[tabId] || [] : [];
        const incoming = pages.flatMap((page) => page.results).map(mapApiApplicationToUi);
        const unique = new Map([...existing, ...incoming].map((application) => [application.id, application]));
        return { ...previous, [tabId]: Array.from(unique.values()) };
      });

      setPaginationByTab((previous) => {
        const next = { ...(previous[tabId] || {}) };
        pages.forEach(({ status, page, hasMore }) => {
          next[status] = { page, hasMore };
        });
        return { ...previous, [tabId]: next };
      });
    } catch (error) {
      console.error(`Failed to fetch ${tabId} applications`, error);
      if (!loadMore) setApplicationsByTab((previous) => ({ ...previous, [tabId]: [] }));
    } finally {
      setLoadingTab(null);
      setLoadingMore(false);
    }
  }, [paginationByTab, roleTypeFilter, createdAtSort]);

  useEffect(() => {
    if (applicationsByTab[activeTab] === undefined) {
      fetchTab(activeTab);
    }
  }, [activeTab, applicationsByTab, fetchTab]);

  const resetApplicationCache = useCallback(() => {
    setApplicationsByTab({});
    setPaginationByTab({});
  }, []);

  const handleRoleTypeFilterChange = (value: string) => {
    setRoleTypeFilter(value);
    resetApplicationCache();
  };

  const handleCreatedAtSortChange = (value: string) => {
    setCreatedAtSort(value);
    resetApplicationCache();
  };

  const handleStatusFilterChange = (value: string) => {
    setActiveTab(value as TabId);
  };

  const applications = useMemo(
    () => [...(applicationsByTab[activeTab] || [])].sort(
      (a, b) => new Date(b.appliedDateISO).getTime() - new Date(a.appliedDateISO).getTime(),
    ),
    [activeTab, applicationsByTab],
  );

  const canLoadMore = Object.values(paginationByTab[activeTab] || {}).some((page) => page.hasMore);
  const currentApplication = applicationsByTab[activeTab]?.find(
    (application) => application.id === selectedApplication?.id,
  );
  const detailsApplication = currentApplication || selectedApplication;

  const handleAcceptOffer = (applicationId: number) => {
    setApplicationsByTab((previous) => {
      const next = { ...previous };
      (Object.keys(next) as TabId[]).forEach((tabId) => {
        next[tabId] = next[tabId]?.map((application) =>
          application.id === applicationId
            ? { ...application, status: "selected", subStatus: "Contract Pending" }
            : application,
        );
      });
      return next;
    });
  };

  const handleViewRoleDetails = (application: any) => {
    const projectId = application?.audition_role?.project_setup?.id;
    const roleId = application?.audition_role?.id;

    if (!projectId || !roleId) {
      router.push("/cast-crew/audition-jobs?tab=all-jobs");
      return;
    }

    router.push(
      `/cast-crew/audition-jobs/${encodeURIComponent(projectId)}?role=${encodeURIComponent(roleId)}`,
    );
  };

  return (
    <div className="w-full space-y-5">
      <Card className="rounded-[14px] border border-[#E2E8F0] bg-white px-5 py-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-[18px] font-bold leading-[24px] text-[#18181B]">
              Applications Status
            </h1>
            <p className="mt-1 text-[12px] leading-[17px] text-[#71717A]">
              {applications.length} application{applications.length === 1 ? "" : "s"} • Track your progress and manage your casting journey
            </p>
          </div>

          <div className="flex flex-wrap items-end justify-end gap-3">
            <div className="w-[150px] shrink-0">
              <div className="mb-1.5 flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.55px] text-[#A1A1AA]">
                <ListFilter className="h-3 w-3" />
                Status
              </div>
              <Select value={activeTab} onValueChange={handleStatusFilterChange}>
                <SelectTrigger className="h-[36px] w-[150px] rounded-[12px] border-[#E2E8F0] bg-white px-4 text-[12px] font-medium text-[#27272A] shadow-sm focus:ring-0">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent position="popper" align="start" className="w-[180px]">
                  {TAB_CONFIG.map((tab) => (
                    <SelectItem key={tab.id} value={tab.id} className="text-xs">
                      {tab.id === "all" ? "All Status" : tab.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-[170px] shrink-0">
              <div className="mb-1.5 flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.55px] text-[#A1A1AA]">
                <UsersRound className="h-3 w-3" />
                Role Type
              </div>
              <Select
                value={roleTypeFilter}
                onValueChange={handleRoleTypeFilterChange}
              >
                <SelectTrigger className="h-[36px] w-[170px] rounded-[12px] border-[#E2E8F0] bg-white px-4 text-[12px] font-medium text-[#27272A] shadow-sm focus:ring-0">
                  <SelectValue placeholder="All Role Types" />
                </SelectTrigger>
                <SelectContent position="popper" align="start" className="w-[180px]">
                  <SelectItem value="all" className="text-xs">
                    All Role Types
                  </SelectItem>
                  <SelectItem value="cast_actor" className="text-xs">
                    Cast / Actor
                  </SelectItem>
                  <SelectItem value="crew_technician" className="text-xs">
                    Crew / Technician
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="w-[150px] shrink-0">
              <div className="mb-1.5 flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.55px] text-[#A1A1AA]">
                <ArrowDownWideNarrow className="h-3 w-3" />
                Sort By
              </div>
              <Select
                value={createdAtSort}
                onValueChange={handleCreatedAtSortChange}
              >
                <SelectTrigger className="h-[36px] w-[150px] rounded-[12px] border-[#E2E8F0] bg-white px-4 text-[12px] font-medium text-[#27272A] shadow-sm focus:ring-0">
                  <SelectValue placeholder="Most Recent" />
                </SelectTrigger>
                <SelectContent position="popper" align="start" className="w-[150px]">
                  <SelectItem value="desc" className="text-xs">
                    Most Recent
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </Card>

      {/* Application journey */}
      <Card className="rounded-[12px] border border-[#E2E8F0] bg-white px-4 py-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[9px] font-semibold uppercase tracking-[0.45px] text-[#64748B]">
          <span className="text-[#94A3B8]">Journey</span>

          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Under Review
          </span>
          <span className="text-[#CBD5E1]">→</span>

          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Shortlisted
          </span>
          <span className="text-[#CBD5E1]">→</span>

          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
            Callback
          </span>
          <span className="text-[#CBD5E1]">→</span>

          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
            Offer
          </span>
          <span className="text-[#CBD5E1]">→</span>

          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            Booked
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[#F1F5F9] pt-2 text-[8px] font-medium uppercase tracking-[0.4px] text-[#94A3B8]">
          <span>Can exit at any stage</span>
          <span className="text-[#CBD5E1]">→</span>

          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            Rejected
          </span>

          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
            Withdrawn
          </span>

          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
            Expired
          </span>
        </div>
      </Card>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as TabId)}>
        <TabsList className="flex h-auto w-full justify-start gap-1 overflow-x-auto rounded-none border-b border-zinc-200 bg-white p-0">
          {TAB_CONFIG.map((tab) => (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              className="whitespace-nowrap rounded-none border-b-[3px] border-transparent bg-transparent px-4 pb-3 pt-4 text-sm font-medium text-zinc-500 data-[state=active]:border-[#007FFF] data-[state=active]:text-[#007FFF]"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeTab} className="mt-5">
          {loadingTab === activeTab ? (
            <Card className="flex min-h-56 items-center justify-center rounded-3xl border-zinc-200">
              <Loader2 className="h-7 w-7 animate-spin text-[#007FFF]" />
            </Card>
          ) : applications.length === 0 ? (
            <Card className="rounded-3xl border border-dashed border-zinc-200 p-16 text-center">
              <Briefcase className="mx-auto mb-4 h-10 w-10 text-zinc-300" />
              <h3 className="text-lg font-semibold text-zinc-900">No applications found</h3>
              <p className="mt-1 text-sm text-zinc-500">There are no applications in this stage.</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {applications.map((application) => (
                <ApplicationCard
                  key={application.id}
                  application={application}
                  onViewDetails={() => setSelectedApplication(application)}
                  onViewRoleDetails={() => handleViewRoleDetails(application)}
                  onMessage={(app) => setChatApplication(app)}
                  onShowContractSigning={(app) => setSigningApplication(app)}
                />
              ))}
              {canLoadMore && (
                <div className="flex justify-center pt-2">
                  <Button
                    variant="outline"
                    disabled={loadingMore}
                    onClick={() => fetchTab(activeTab, true)}
                    className="rounded-xl px-6"
                  >
                    {loadingMore && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Load More
                  </Button>
                </div>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {selectedApplication && (
        <ApplicationDetailsDialogEnhanced
          application={{ ...detailsApplication, status: detailsStatus(detailsApplication.status) }}
          onClose={() => setSelectedApplication(null)}
          getStatusIcon={() => <Briefcase className="h-4 w-4" />}
          getStatusColor={() => "bg-zinc-50 text-zinc-700 border border-zinc-200"}
          onAcceptOffer={handleAcceptOffer}
          onShowContractSigning={(app) => setSigningApplication(app)}
        />
      )}

      {signingApplication && (
        <ContractSigningDialog
          application={signingApplication}
          onClose={() => setSigningApplication(null)}
          onContractSigned={() => setSigningApplication(null)}
        />
      )}

      {chatApplication && (
        <ChatPopup
          application={chatApplication}
          view="candidate"
          onClose={() => setChatApplication(null)}
        />
      )}
    </div>
  );
}