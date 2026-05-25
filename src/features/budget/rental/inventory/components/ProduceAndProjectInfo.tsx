import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Film } from "lucide-react";

export const ProducerAndProjectInfo = () => {
  return (
    <>
      <div className="space-y-1">
        <h4 className="text-[10px] tracking-widest text-zinc-400 uppercase flex items-center gap-1.5 font-semibold">
          <Film className="h-3 w-3" /> Your Project
        </h4>
        <div className="h-px bg-zinc-100" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label htmlFor="cq-producer" className="text-xs">
            Producer / Production House <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="cq-producer"
            placeholder="e.g. Dharma Productions"
            className="h-8 text-sm"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="cq-project" className="text-xs">
            Project Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="cq-project"
            placeholder="e.g. Untitled Action Thriller"
            className="h-8 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1">
          <Label htmlFor="cq-type" className="text-xs">
            Project Type <span className="text-rose-500">*</span>
          </Label>
          <select
            id="cq-type"
            className="flex h-8 w-full rounded-md border border-zinc-200 bg-transparent px-2.5 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950"
            defaultValue=""
          >
            <option value="" disabled>
              Select…
            </option>
            <option value="feature_film">Feature Film</option>
            <option value="web_series">Web Series / OTT</option>
            <option value="short_film">Short Film</option>
            <option value="ad_film">Ad Film / TVC</option>
            <option value="music_video">Music Video / Album</option>
            <option value="documentary">Documentary</option>
            <option value="corporate">Corporate / AVP</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="cq-lang" className="text-xs">
            Language(s)
          </Label>
          <select
            id="cq-lang"
            className="flex h-8 w-full rounded-md border border-zinc-200 bg-transparent px-2.5 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950"
            defaultValue=""
          >
            <option value="" disabled>
              Select…
            </option>
            <option value="hindi">Hindi</option>
            <option value="tamil">Tamil</option>
            <option value="telugu">Telugu</option>
            <option value="kannada">Kannada</option>
            <option value="malayalam">Malayalam</option>
            <option value="bengali">Bengali</option>
            <option value="marathi">Marathi</option>
            <option value="english">English</option>
            <option value="multi">Multi-Language</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="cq-runtime" className="text-xs">
            Est. Runtime (mins)
          </Label>
          <Input
            id="cq-runtime"
            type="number"
            placeholder="e.g. 150"
            min={1}
            className="h-8 text-sm"
          />
        </div>
      </div>
    </>
  );
};
