export function LoadingSpinner({ large = false }: { large?: boolean }) {
  if (large) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#4880FF] mx-auto mb-3" />
          <p className="text-sm text-slate-600">Loading details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-12">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4880FF]" />
    </div>
  );
}
