import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Layers, Plus } from "lucide-react";
import {
  audioServices,
  diServices,
  editingServices,
  postProductionServices,
} from "../config";

type DynamicServicesRequiredProps = {
  isAudio?: boolean;
  isDI?: boolean;
  product: any;
};

export const DynamicServicesRequired = ({
  isAudio,
  isDI,
  product,
}: DynamicServicesRequiredProps) => {
  return (
    <>
      <div className="space-y-1 pt-1">
        <h4 className="text-[10px] tracking-widest text-zinc-400 uppercase flex items-center gap-1.5 font-semibold">
          <Layers className="h-3 w-3" /> Services You Need from This Studio
        </h4>
        <div className="h-px bg-zinc-100" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
        {((): { id: string; label: string }[] => {
          if (isAudio) return audioServices;
          if (isDI) return diServices;

          if (product.subType === "Post-Production")
            return postProductionServices;
          if (product.subType === "Editing") return editingServices;
          return [
            { id: "svc-rental", label: "Equipment Rental" },
            { id: "svc-operator", label: "With Operator" },
            { id: "svc-pkg", label: "Full Shoot Package" },
            { id: "svc-insurance", label: "Insurance Cover" },
          ];
        })().map((svc) => (
          <label
            key={svc.id}
            htmlFor={svc.id}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-zinc-100 hover:border-[#4880FF]/30 hover:bg-[#4880FF]/5 cursor-pointer transition-all text-xs text-zinc-700 has-[:checked]:border-[#4880FF]/50 has-[:checked]:bg-[#4880FF]/5 has-[:checked]:text-zinc-900 has-[:checked]:font-medium"
          >
            <input
              type="checkbox"
              id={svc.id}
              className="accent-[#4880FF] h-3.5 w-3.5 rounded"
            />
            {svc.label}
          </label>
        ))}

        {/* ── Expandable: Cross-Category Suggestions ── */}
        <details className="col-span-2 sm:col-span-3 mt-1 group/more">
          <summary className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-dashed border-zinc-200 hover:border-[#4880FF]/30 hover:bg-[#4880FF]/5 cursor-pointer transition-all text-xs text-zinc-500 hover:text-zinc-700 list-none [&::-webkit-details-marker]:hidden">
            <Plus className="h-3 w-3 transition-transform group-open/more:rotate-45" />
            <span>Need more services? Browse additional suggestions</span>
            <span className="ml-auto text-[9px] transition-transform group-open/more:rotate-180">
              ▾
            </span>
          </summary>

          <div className="mt-2 space-y-3">
            {!isAudio && (
              <div className="space-y-1">
                <p className="text-[9px] font-semibold text-zinc-400 uppercase tracking-widest px-1">
                  Audio / Sound
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {[
                    {
                      id: "xsvc-dubbing",
                      label: "Dubbing / Voice-Over",
                    },
                    {
                      id: "xsvc-sfx",
                      label: "SFX / Foley Design",
                    },
                    {
                      id: "xsvc-atmos",
                      label: "Dolby Atmos Mix",
                    },
                    {
                      id: "xsvc-songs",
                      label: "Song Recording",
                    },
                    {
                      id: "xsvc-adr",
                      label: "ADR / Sync Sound",
                    },
                  ].map((s) => (
                    <label
                      key={s.id}
                      htmlFor={s.id}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-zinc-100 hover:border-amber-300/50 hover:bg-amber-50/50 cursor-pointer transition-all text-xs text-zinc-500 has-[:checked]:border-amber-400/50 has-[:checked]:bg-amber-50 has-[:checked]:text-zinc-800 has-[:checked]:font-medium"
                    >
                      <input
                        type="checkbox"
                        id={s.id}
                        className="accent-amber-500 h-3 w-3 rounded"
                      />
                      {s.label}
                    </label>
                  ))}
                </div>
              </div>
            )}

            {!isDI &&
              product.subType !== "Editing" &&
              product.subType !== "Post-Production" && (
                <div className="space-y-1">
                  <p className="text-[9px] font-semibold text-zinc-400 uppercase tracking-widest px-1">
                    Post / Editing / DI
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {[
                      {
                        id: "xsvc-edit",
                        label: "Offline / Online Edit",
                      },
                      {
                        id: "xsvc-di",
                        label: "DI / Color Grading",
                      },
                      {
                        id: "xsvc-hdr",
                        label: "HDR / Dolby Vision",
                      },
                      {
                        id: "xsvc-dcp",
                        label: "DCP Mastering",
                      },
                    ].map((s) => (
                      <label
                        key={s.id}
                        htmlFor={s.id}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-zinc-100 hover:border-emerald-300/50 hover:bg-emerald-50/50 cursor-pointer transition-all text-xs text-zinc-500 has-[:checked]:border-emerald-400/50 has-[:checked]:bg-emerald-50 has-[:checked]:text-zinc-800 has-[:checked]:font-medium"
                      >
                        <input
                          type="checkbox"
                          id={s.id}
                          className="accent-emerald-500 h-3 w-3 rounded"
                        />
                        {s.label}
                      </label>
                    ))}
                  </div>
                </div>
              )}

            {/* Common add-on services */}
            <div className="space-y-1">
              <p className="text-[9px] font-semibold text-zinc-400 uppercase tracking-widest px-1">
                Common Add-ons
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {[
                  {
                    id: "xsvc-subtitle",
                    label: "Subtitling / Captioning",
                  },
                  {
                    id: "xsvc-trailer",
                    label: "Trailer / Teaser Cut",
                  },
                  {
                    id: "xsvc-censor",
                    label: "CBFC / Censor Copy",
                  },
                  {
                    id: "xsvc-ott-pkg",
                    label: "OTT Packaging (IMF)",
                  },
                  { id: "xsvc-qc", label: "Technical QC" },
                  {
                    id: "xsvc-backup",
                    label: "Archival / LTO Backup",
                  },
                ].map((s) => (
                  <label
                    key={s.id}
                    htmlFor={s.id}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-zinc-100 hover:border-zinc-300 hover:bg-zinc-50 cursor-pointer transition-all text-xs text-zinc-500 has-[:checked]:border-[#4880FF]/50 has-[:checked]:bg-[#4880FF]/5 has-[:checked]:text-zinc-800 has-[:checked]:font-medium"
                  >
                    <input
                      type="checkbox"
                      id={s.id}
                      className="accent-[#4880FF] h-3 w-3 rounded"
                    />
                    {s.label}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </details>

        {/* ── Custom Service Input with Autocomplete Suggestions ── */}
        <div className="col-span-2 sm:col-span-3 mt-1">
          <div className="relative">
            <input
              type="text"
              list="cq-svc-suggestions"
              id="cq-custom-svc"
              placeholder="Type to search or add any custom service…"
              className="w-full h-8 rounded-lg border border-dashed border-zinc-200 bg-zinc-50/50 pl-7 pr-3 text-xs text-zinc-700 placeholder:text-zinc-400 focus:border-[#4880FF]/40 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#4880FF]/20 transition-all"
            />
            <Plus className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-zinc-300 pointer-events-none" />
          </div>
          <datalist id="cq-svc-suggestions">
            <option value="Dubbing / Voice-Over" />
            <option value="SFX / Foley Design" />
            <option value="5.1 Surround Mix" />
            <option value="7.1 Surround Mix" />
            <option value="Dolby Atmos Mix" />
            <option value="Song Recording & Mix" />
            <option value="ADR / Sync Sound" />
            <option value="Background Score Recording" />
            <option value="Dialogue Editing" />
            <option value="Music Composition" />
            <option value="2D Animation / MoGraph" />
            <option value="3D CGI / Modeling" />
            <option value="Compositing" />
            <option value="Roto / Wire Removal" />
            <option value="Virtual Production (LED)" />
            <option value="Motion Capture" />
            <option value="FX Simulation (Fire/Water)" />
            <option value="Matte Painting" />
            <option value="Previz / Techviz" />
            <option value="DI / Color Grading" />
            <option value="HDR Grading (Dolby Vision)" />
            <option value="Offline Editing" />
            <option value="Online / Conform" />
            <option value="DCP Mastering" />
            <option value="OTT Packaging (IMF)" />
            <option value="Subtitling / Captioning" />
            <option value="Trailer / Teaser Cut" />
            <option value="CBFC / Censor Copy" />
            <option value="Technical QC" />
            <option value="Archival / LTO Backup" />
            <option value="Title Design / Graphics" />
            <option value="Poster / Key Art Design" />
            <option value="Behind the Scenes (BTS)" />
            <option value="Social Media Promos" />
            <option value="Lyrics Video / Visualizer" />
            <option value="Censor Cuts / Alternate Versions" />
            <option value="Pan & Scan (TV Version)" />
            <option value="Foreign Language Dub" />
            <option value="Described Video (AD)" />
            <option value="Closed Captioning (CC)" />
          </datalist>
          <p className="text-[9px] text-zinc-400 mt-1 px-1">
            Start typing to see suggestions, or enter any custom service the
            studio should quote for.
          </p>
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor="cq-other-svc" className="text-xs">
          Other Services Not Listed Above
        </Label>
        <Input
          id="cq-other-svc"
          placeholder="e.g. Subtitle creation, Song recording, Trailer edit…"
          className="h-8 text-sm"
        />
      </div>
    </>
  );
};
