"use client";

import { X, ArrowLeft, ChevronRight, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { categoryConfig, formSections } from "../../config/addStudio";
import { CategoryKey } from "../../types/addStudio";
import Modal from "../../../../../components/ui/Modal";
interface StudioResearchPanelProps {
  open: boolean;
  onClose: () => void;
}

export function StudioResearchPanel({
  open,
  onClose,
}: StudioResearchPanelProps) {
  if (!open) return null;

  const categories: CategoryKey[] = ["Audio", "Video"];

  return (
    <Modal onClose={onClose}>
      {/* Panel */}
      <div className="relative m-auto w-full max-w-[960px] h-full bg-white shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-300 rounded-2xl">
        {/* Header */}
        <div className="shrink-0 border-b border-zinc-200 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="h-8 w-8 rounded-lg border border-zinc-200 flex items-center justify-center text-zinc-500 hover:text-zinc-700 hover:bg-zinc-50 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-[18px] font-bold text-zinc-900 tracking-tight">
                    Research & Insights
                  </h1>
                  <Badge className="bg-blue-50 text-[#007FFF] border-blue-200/60 text-[10px] h-5 px-1.5">
                    Reference Guide
                  </Badge>
                </div>
                <p className="text-[12px] text-zinc-500 mt-0.5">
                  Studio categories, sub-types, and form-filling guidelines
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="h-8 w-8 rounded-lg border border-zinc-200 flex items-center justify-center text-zinc-400 hover:text-zinc-600 hover:bg-zinc-50 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto bg-zinc-50/50">
          <div className="p-6 space-y-6">
            {/* ── Intro ── */}
            <p className="text-[13px] text-zinc-500 leading-relaxed">
              Pick a studio category below to see its sub-types, what each one
              covers, and key details to help you fill the{" "}
              <span className="font-medium text-zinc-700">Add Studio</span>{" "}
              form.
            </p>

            {/* ── Quick Reference Table ── */}
            <Card className="rounded-xl border-zinc-200/80 shadow-sm">
              <CardContent className="p-0">
                <div className="px-5 py-3 border-b border-zinc-100">
                  <h3 className="text-[13px] font-bold text-zinc-900 flex items-center gap-2">
                    <Zap className="h-4 w-4 text-[#007FFF]" />
                    Quick Reference — All Categories & Sub-types
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-[12px]">
                    <thead>
                      <tr className="border-b border-zinc-100 bg-zinc-50/50">
                        <th className="text-left px-5 py-2.5 font-semibold text-black">
                          Category
                        </th>
                        <th className="text-left px-5 py-2.5 font-semibold text-black">
                          Sub-Category
                        </th>
                        <th className="text-left px-5 py-2.5 font-semibold text-black">
                          Description
                        </th>
                        <th className="text-left px-5 py-2.5 font-semibold text-black">
                          Pricing Model
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.flatMap((cat) =>
                        categoryConfig[cat].subCategories.map((sub, i) => {
                          const c = categoryConfig[cat];
                          const SubIcon = sub.icon;
                          return (
                            <tr
                              key={`${cat}-${sub.value}`}
                              className="border-b border-zinc-50 hover:bg-blue-50/20 transition-colors"
                            >
                              <td className="px-5 py-2.5">
                                {i === 0 && (
                                  <span className="text-[12px] font-medium flex items-center gap-1 text-black">
                                    <c.icon className="h-3 w-3 text-black" />
                                    {cat}
                                  </span>
                                )}
                              </td>
                              <td className="px-5 py-2.5">
                                <div className="flex items-center gap-1.5">
                                  <SubIcon
                                    className={cn("h-3.5 w-3.5", c.color)}
                                  />
                                  <span className="font-medium text-zinc-800">
                                    {sub.label}
                                  </span>
                                </div>
                              </td>
                              <td className="px-5 py-2.5 text-zinc-600 max-w-[200px]">
                                {sub.description}
                              </td>
                              <td className="px-5 py-2.5 text-zinc-600 max-w-[180px] text-[11px]">
                                {sub.pricingHint.split(".")[0]}
                              </td>
                            </tr>
                          );
                        }),
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* ── Selected Category Detail ── */}

            <Separator />

            {/* ── Form Steps — simple stepper ── */}
            <div className="rounded-xl border border-zinc-200/80 bg-white p-4">
              <p className="text-[12px] font-semibold text-zinc-900 mb-3">
                Add Studio — 7 Steps
              </p>
              <div className="flex items-center gap-1 overflow-x-auto">
                {formSections.map((sec, idx) => {
                  const SecIcon = sec.icon;
                  return (
                    <div key={sec.id} className="contents">
                      <div className="flex items-center gap-1.5 shrink-0 rounded-lg bg-zinc-50 border border-zinc-100 px-2.5 py-1.5">
                        <span className="text-[10px] font-bold text-[#007FFF]">
                          {idx + 1}
                        </span>
                        <SecIcon className="h-3 w-3 text-zinc-400" />
                        <span className="text-[11px] text-zinc-700 whitespace-nowrap">
                          {sec.label}
                        </span>
                      </div>
                      {idx < formSections.length - 1 && (
                        <ChevronRight className="h-3 w-3 text-zinc-300 shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
