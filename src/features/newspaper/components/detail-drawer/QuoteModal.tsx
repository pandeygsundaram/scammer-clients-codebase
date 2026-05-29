'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export function QuoteModal({
  open,
  projectName,
  adRequirements,
  onOpenChange,
  onProjectNameChange,
  onAdRequirementsChange,
  onSubmit,
}: {
  open: boolean;
  projectName: string;
  adRequirements: string;
  onOpenChange: (open: boolean) => void;
  onProjectNameChange: (value: string) => void;
  onAdRequirementsChange: (value: string) => void;
  onSubmit: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] z-[9999]">
        <DialogHeader>
          <DialogTitle className="text-slate-900">Request Custom Quote</DialogTitle>
          <DialogDescription className="text-slate-500">
            Share your requirements for a custom ad package. Our team will contact you shortly.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none text-slate-700" htmlFor="project">
              Project/Film Name
            </label>
            <input
              className="flex h-9 w-full rounded-md border border-slate-200 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4880FF]"
              id="project"
              value={projectName}
              onChange={(event) => onProjectNameChange(event.target.value)}
              placeholder="Enter project title"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium leading-none text-slate-700" htmlFor="requirements">
              Ad Requirements
            </label>
            <textarea
              className="flex min-h-[80px] w-full rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4880FF] resize-none"
              id="requirements"
              value={adRequirements}
              onChange={(event) => onAdRequirementsChange(event.target.value)}
              placeholder="Describe your ad needs (size, position, budget)..."
            />
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={onSubmit} className="bg-[#4880FF] hover:bg-[#3870EF] text-white">Send Request</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
