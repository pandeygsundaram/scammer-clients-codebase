"use client";

import { CategoryDefaultsView } from "@/features/rental/equipment/components/CategoryDefaultsView";

export default function CategoryDefaultsPage() {
  return (
    <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950">
      <div className="p-4 md:p-6">
        <CategoryDefaultsView />
      </div>
    </main>
  );
}
