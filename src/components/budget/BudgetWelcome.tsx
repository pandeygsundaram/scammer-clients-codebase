"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useBudgetStore } from "@/store/useBudgetStore";
import WelcomeScreen from "@/components/shared/WelcomeScreen";

export default function BudgetWelcome() {
  const [open, setOpen] = useState(false);
  const [listName, setListName] = useState("");
  const router = useRouter();
  const { lists, addList, setActiveList, setView } = useBudgetStore();

  if (lists.length > 0) {
    router.replace("/budget/dashboard");
    return null;
  }

  function handleCreate() {
    if (!listName.trim()) return;
    const id = addList(listName.trim());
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

      {/* Create Budget Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md p-8 rounded-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1 h-6 bg-blue-500 rounded-full" />
            <DialogTitle className="text-lg font-semibold text-gray-900">
              Name your budget list
            </DialogTitle>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              List name
            </label>
            <input
              type="text"
              value={listName}
              onChange={(e) => setListName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="Give a nice name to your list"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400 transition-colors placeholder:text-gray-400"
            />
          </div>

          <button
            onClick={handleCreate}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 rounded-lg transition-colors cursor-pointer"
          >
            Create Budget List
          </button>
        </DialogContent>
      </Dialog>
    </>
  );
}

