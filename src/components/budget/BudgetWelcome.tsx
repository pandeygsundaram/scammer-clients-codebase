"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useBudgetStore } from "@/store/useBudgetStore";
import { useAuditionStore } from "@/store/useAuditionStore";
import WelcomeScreen from "@/components/shared/WelcomeScreen";

export default function BudgetWelcome() {
  const [open, setOpen] = useState(false);
  const [listName, setListName] = useState("");
  const [checked, setChecked] = useState(false);
  const router = useRouter();
  const { lists, loading, fetchLists, addList, setActiveList, setView } = useBudgetStore();
  const { selectedMovie } = useAuditionStore();

  useEffect(() => {
    if (!selectedMovie?.id) { setChecked(true); return; }
    fetchLists(selectedMovie.id).then(() => setChecked(true));
  }, [selectedMovie?.id]);

  useEffect(() => {
    if (checked && lists.length > 0) {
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
    if (!selectedMovie?.id) {
      alert("Please select a project from the Movies page first.");
      return;
    }
    const id = await addList(listName.trim(), selectedMovie.id);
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
        title="Budgeting your crew members"
        description="Plan and allocate your film expenses efficiently across every department."
        illustrationSrc="/budget-welcome-illustration.svg"
        heroClassName="flex flex-col lg:flex-row flex-wrap items-center justify-start gap-16"
        featuresAlign="left"
        primaryButton={{ label: "Create Budget", onClick: () => setOpen(true) }}
        features={[
          {
            id: "b-create",
            title: "Create List",
            desc: "Select and customise your cast and crew list.",
            icon: <img src="/icons/create-list.svg" alt="create list" className="w-6 h-6" />,
          },
          {
            id: "b-collab",
            title: "Collaborate List",
            desc: "Collaborate effortlessly. Share list via links or secured PDFs.",
            icon: <img src="/icons/collaborate.svg" alt="collaborate" className="w-6 h-6" />,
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
