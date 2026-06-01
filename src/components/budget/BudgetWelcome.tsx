"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, PlayCircle, ClipboardList, BarChart3, TrendingUp, FileText } from "lucide-react";
import { useBudgetStore } from "@/store/useBudgetStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import WelcomeScreen from "@/components/shared/WelcomeScreen";
import { BudgetListNameDialog } from "./BudgetListNameDialog";

export default function BudgetWelcome() {
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState(false);
  const router = useRouter();
  const { lists, loading, fetchLists, addList, setActiveList, setView } = useBudgetStore();
  const movieId = useSelectedMovieId();

  useEffect(() => {
    if (!movieId) { setChecked(true); return; }
    fetchLists(movieId).then(() => setChecked(true));
  }, [movieId]);

  useEffect(() => {
    if (checked && lists.length > 0) {
      // Reset to the cards overview so the dashboard doesn't open onto the
      // line-items detail of whichever list was active last session.
      // List clicks in BudgetSidebar set view to "line-items" right before
      // their own navigation, so this doesn't interfere with that flow.
      setView("home");
      router.replace("/budget/dashboard");
    }
  }, [checked, lists.length]);

  if (!checked || loading) return (
    <div className="flex flex-1 items-center justify-center bg-[#F5F6FA]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
        <p className="text-sm text-gray-400 font-medium">Loading your budgets...</p>
      </div>
    </div>
  );

  if (lists.length > 0) return null;

  // Wired into the shared BudgetListNameDialog. Returns true on success
  // so the dialog closes itself; on failure the input stays open with the
  // user's typed name intact.
  async function handleCreate(name: string): Promise<boolean> {
    if (!movieId) {
      alert("Please select a project from the Movies page first.");
      return false;
    }
    const id = await addList(name, movieId);
    if (!id) return false;
    setActiveList(id);
    setView("line-items");
    router.push("/budget/dashboard");
    return true;
  }

  return (
    <>
      <WelcomeScreen
        mainIcon={<img src="/icons/budget-circle.svg" alt="budget" className="w-8 h-8" />}
        badgeText="Budget"
        title="Plan Your Production Budget"
        description="Manage expenses, plan and allocate budget across all departments with better control."
        illustrationSrc="/budget-welcome-illustration.svg"
        heroClassName="flex flex-col lg:flex-row flex-wrap items-center justify-start gap-16"
        featuresAlign="left"
        primaryButton={{
          label: "Create Budget",
          onClick: () => setOpen(true),
          icon: <Plus className="w-4 h-4" />,
        }}
        secondaryButton={{
          label: "Tutorial",
          onClick: () => {},
          icon: <PlayCircle className="w-4 h-4" />,
        }}
        features={[
          {
            id: "b-create",
            title: "Create List",
            desc: "Build detailed multiple budgets day-wise for cast, crew, rental and other expenses.",
            icon: <ClipboardList className="w-6 h-6" />,
          },
          {
            id: "b-compare",
            title: "Compare Budget Plans",
            desc: "Compare multiple budget scenarios and build the most efficient budget for your film.",
            icon: <BarChart3 className="w-6 h-6" />,
          },
          {
            id: "b-track",
            title: "Track Expenses",
            desc: "Monitor spending and keep production costs under control, based on per-day expenses.",
            icon: <TrendingUp className="w-6 h-6" />,
          },
          {
            id: "b-reports",
            title: "Production Reports",
            desc: "Generate organized reports for planning budget and approvals.",
            icon: <FileText className="w-6 h-6" />,
          },
        ]}
      />

      <BudgetListNameDialog
        open={open}
        onOpenChange={setOpen}
        mode="create"
        onSubmit={handleCreate}
      />
    </>
  );
}
