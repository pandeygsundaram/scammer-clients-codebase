"use client";

import { useState } from "react";
import Image from "next/image";
import { PrimaryWelcomeButton } from "@/components/ui/WelcomeButtons";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

export default function BudgetWelcome() {
  const [open, setOpen] = useState(false);
  const [listName, setListName] = useState("");
  const [createdList, setCreatedList] = useState<string | null>(null);

  function handleCreate() {
    if (!listName.trim()) return;
    setOpen(false);
    setCreatedList(listName.trim());
    setListName("");
  }

  if (createdList) {
    return <BudgetEmptyState listName={createdList} />;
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

/* ── Empty state shown after a list is created ── */
function BudgetEmptyState({ listName }: { listName: string }) {
  return (
    <div className="flex flex-col min-h-screen bg-[#F5F6FA]">
      {/* Topbar */}
      <header className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-100 h-[60px]">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-gray-900 flex items-center justify-center flex-shrink-0">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <rect x="1" y="1" width="5" height="5" rx="1" fill="white"/>
                <rect x="8" y="1" width="5" height="5" rx="1" fill="white"/>
                <rect x="1" y="8" width="5" height="5" rx="1" fill="white"/>
                <rect x="8" y="8" width="5" height="5" rx="1" fill="white"/>
              </svg>
            </div>
            <span className="font-semibold text-sm text-gray-900">{listName}</span>
          </div>

          <div className="h-5 w-px bg-gray-200" />
          <span className="text-sm text-gray-500 font-medium">1 Lists</span>

          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 w-48">
            <svg className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              type="text"
              placeholder="Search"
              className="text-sm bg-transparent outline-none text-gray-700 placeholder:text-gray-400 w-full"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition cursor-pointer">
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>
            </svg>
          </button>
          <button className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition cursor-pointer">
            <img src="/chat.svg" alt="chat" className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Empty state content */}
      <div className="flex-1 flex flex-col items-center justify-center gap-6 px-4">
        <div className="relative w-[280px] h-[260px]">
          <Image
            src="/icons/empty-list.svg"
            alt="Empty list"
            fill
            className="object-contain"
          />
        </div>

        <p className="text-sm text-gray-500 text-center max-w-xs leading-relaxed">
          Your list is waiting! Start adding your favourite cast and crew<br />
          to bring your project to life.
        </p>

        <button className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-8 py-3 rounded-full transition-colors cursor-pointer">
          Start adding to your item in list
        </button>
      </div>
    </div>
  );
}
