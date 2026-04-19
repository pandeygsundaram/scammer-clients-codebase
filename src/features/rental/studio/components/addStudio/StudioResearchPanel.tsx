"use client";

import React, { useState } from "react";
import {
  X,
  ArrowLeft,
  ChevronRight,
  CheckCircle2,
  ArrowRight,
  Zap,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { categoryConfig, formSections } from "../../config/addStudio";
import { CategoryKey } from "../../types/addStudio";

// ── Types ──────────────────────────────────────────────────

interface StudioResearchPanelProps {
  open: boolean;
  onClose: () => void;
}

// ── Main Component ─────────────────────────────────────────

export function StudioResearchPanel({
  open,
  onClose,
}: StudioResearchPanelProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryKey | null>(
    null,
  );
  const [expandedSub, setExpandedSub] = useState<string | null>(null);
  const [expandedFormSection, setExpandedFormSection] = useState<string | null>(
    null,
  );

  if (!open) return null;

  const categories: CategoryKey[] = ["Audio", "Video"];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 "
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 animate-in fade-in duration-200 "
        onClick={onClose}
      />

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
            {activeCategory &&
              (() => {
                const cat = categoryConfig[activeCategory];
                return (
                  <div className="space-y-3">
                    {/* Category one-liner */}
                    <div
                      className={cn(
                        "rounded-xl border px-4 py-3 flex items-center gap-3",
                        cat.bg,
                        cat.border,
                      )}
                    >
                      <cat.icon className={cn("h-4 w-4 shrink-0", cat.color)} />
                      <p className="text-[12px] text-zinc-700 leading-relaxed">
                        {cat.description}
                      </p>
                    </div>

                    {/* Sub-type cards — flat, no accordion */}
                    {cat.subCategories.map((sub) => {
                      const SubIcon = sub.icon;
                      return (
                        <Card
                          key={sub.value}
                          className="rounded-xl border-zinc-200/80 shadow-sm"
                        >
                          <CardContent className="p-4">
                            {/* Header row */}
                            <div className="flex items-start gap-3 mb-3">
                              <div
                                className={cn(
                                  "h-9 w-9 rounded-lg flex items-center justify-center shrink-0",
                                  cat.bg,
                                )}
                              >
                                <SubIcon className={cn("h-4 w-4", cat.color)} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-[13px] font-semibold text-zinc-900">
                                  {sub.label}
                                </p>
                                <p className="text-[11px] text-zinc-500 mt-0.5">
                                  {sub.description}
                                </p>
                              </div>
                            </div>

                            {/* 3-column info row */}
                            <div className="grid grid-cols-3 gap-2.5">
                              <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-3 py-2.5">
                                <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                                  Equipment
                                </p>
                                <ul className="space-y-1">
                                  {sub.equipment.slice(0, 3).map((eq, i) => (
                                    <li
                                      key={i}
                                      className="text-[11px] text-zinc-700 flex items-start gap-1.5"
                                    >
                                      <CheckCircle2 className="h-3 w-3 text-emerald-500 mt-0.5 shrink-0" />
                                      <span className="line-clamp-1">{eq}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-3 py-2.5">
                                <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                                  Deliverables
                                </p>
                                <ul className="space-y-1">
                                  {sub.deliverables.slice(0, 3).map((d, i) => (
                                    <li
                                      key={i}
                                      className="text-[11px] text-zinc-700 flex items-start gap-1.5"
                                    >
                                      <ArrowRight className="h-3 w-3 text-[#007FFF] mt-0.5 shrink-0" />
                                      <span className="line-clamp-1">{d}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div className="rounded-lg bg-blue-50/60 border border-blue-100 px-3 py-2.5">
                                <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                                  Pricing
                                </p>
                                <p className="text-[11px] text-zinc-700 leading-relaxed">
                                  {sub.pricingHint.split(".")[0]}.
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                );
              })()}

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
    </div>
  );
}
