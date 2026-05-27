"use client";

export function WorkspaceLoading({ className = "" }: { className?: string }) {
  return (
    <main className={`flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950 ${className}`}>
      <div className="p-4 md:p-6 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">
            Loading workspace...
          </p>
        </div>
      </div>
    </main>
  );
}
