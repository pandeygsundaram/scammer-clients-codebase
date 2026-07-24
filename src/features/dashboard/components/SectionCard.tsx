"use client";

import React from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface SectionCardProps {
  title: string;
  /** Renders a blue "View all" style link on the right of the header. */
  action?: { label: string; href: string };
  /** Arbitrary header-right content (tabs, toggles, buttons). Wins over `action`. */
  headerRight?: React.ReactNode;
  /** Small count badge next to the title, e.g. the open-disputes count. */
  badge?: React.ReactNode;
  className?: string;
  contentClassName?: string;
  children: React.ReactNode;
}

export function SectionCard({
  title,
  action,
  headerRight,
  badge,
  className,
  contentClassName,
  children,
}: SectionCardProps) {
  return (
    <Card className={cn("rounded-xl border-zinc-200/80 shadow-sm", className)}>
      <CardContent className={cn("p-5", contentClassName)}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-[17px] font-semibold text-zinc-900">{title}</h2>
            {badge}
          </div>
          {headerRight ??
            (action ? (
              <Link
                href={action.href}
                className="text-sm font-medium text-blue-600 transition-colors hover:text-blue-700"
              >
                {action.label}
              </Link>
            ) : null)}
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

/** Consistent empty state for any dashboard section. */
export function SectionEmpty({ message }: { message: string }) {
  return (
    <p className="py-8 text-center text-sm text-zinc-400">{message}</p>
  );
}
