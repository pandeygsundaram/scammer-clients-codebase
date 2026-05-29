"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, PlayCircle, ClipboardList, BarChart3, TrendingUp, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useBudgetStore } from "@/store/useBudgetStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import WelcomeScreen from "@/components/shared/WelcomeScreen";

export default function BudgetWelcome() {
  const [open, setOpen] = useState(false);
  const [listName, setListName] = useState("");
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

  async function handleCreate() {
    if (!listName.trim()) return;
    if (!movieId) {
      alert("Please select a project from the Movies page first.");
      return;
    }
    const id = await addList(listName.trim(), movieId);
    setActiveList(id);
    setView("line-items");
    setListName("");
    setOpen(false);
    router.push("/budget/dashboard");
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

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md p-8 rounded-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1 h-6 bg-blue-500 rounded-full" />
            <DialogTitle className="text-lg font-semibold text-gray-900">
              Name your budget list
            </DialogTitle>
          </div>
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">List name</label>
            <Input
              value={listName}
              onChange={(e) => setListName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="Give a nice name to your list"
            />
          </div>
          <Button onClick={handleCreate} className="w-full bg-blue-500 hover:bg-blue-600 h-11">
            Create Budget List
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
