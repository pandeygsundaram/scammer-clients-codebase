"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { PrimaryWelcomeButton } from "@/components/ui/WelcomeButtons";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { useBudgetStore } from "@/store/useBudgetStore";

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
    <div className="min-h-screen">
      <div className="bg-white rounded-xl border-[0.3px] border-[#B9B9B9]/40 min-h-screen">
        <div className="max-w-7xl px-10 pt-10">

          {/* Hero */}
          <div className="flex flex-col lg:flex-row items-start justify-start gap-16">
            {/* Left content */}
            <div className="flex flex-col items-start">
              <div className="bg-indigo-50 rounded-full p-3 w-fit mb-4">
                <img src="/icons/budget-circle.svg" alt="budget" className="w-8 h-8" />
              </div>

              <b className="text-[#4880FF] font-semibold tracking-wide text-xl">Budget</b>

              <div className="pt-3 mb-8">
                <h3 className="text-xl font-medium text-[#202224]">Budgeting your crew members</h3>
                <p className="text-sm text-[#202224]/70 font-light mt-1.5 max-w-sm leading-normal">
                  Plan and allocate your film expenses efficiently across every department.
                </p>
              </div>

              <PrimaryWelcomeButton
                label="Create Budget"
                onClick={() => setOpen(true)}
              />
            </div>

            {/* Right illustration */}
            <div className="flex-shrink-0 flex justify-center">
              <div className="relative lg:w-[680px] lg:h-[520px] w-[400px] h-[300px]">
                <Image
                  src="/budget-welcome-illustration.svg"
                  alt="Budget illustration"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="mt-12 pb-12 flex flex-row gap-16">
            <div className="flex flex-col items-start group hover:-translate-y-1 transition-transform duration-300">
              <div className="bg-[#EFF1FE] rounded-full p-4 mb-3 group-hover:bg-indigo-100 transition-colors">
                <div className="w-8 h-8 flex items-center justify-center">
                  <img src="/icons/create-list.svg" alt="create list" className="w-6 h-6" />
                </div>
              </div>
              <h4 className="font-semibold text-base text-[#202224]">Create List</h4>
              <p className="text-sm text-[#202224]/70 font-light mt-0.5 max-w-[180px] leading-snug line-clamp-2">
                Select and customise your cast and crew list.
              </p>
            </div>

            <div className="flex flex-col items-start group hover:-translate-y-1 transition-transform duration-300">
              <div className="bg-[#EFF1FE] rounded-full p-4 mb-3 group-hover:bg-indigo-100 transition-colors">
                <div className="w-8 h-8 flex items-center justify-center">
                  <img src="/icons/collaborate.svg" alt="collaborate" className="w-6 h-6" />
                </div>
              </div>
              <h4 className="font-semibold text-base text-[#202224]">Collaborate List</h4>
              <p className="text-sm text-[#202224]/70 font-light mt-0.5 max-w-[180px] leading-snug line-clamp-2">
                Collaborate effortlessly. Share list via links or secured PDFs.
              </p>
            </div>
          </div>

        </div>
      </div>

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
    </div>
  );
}

