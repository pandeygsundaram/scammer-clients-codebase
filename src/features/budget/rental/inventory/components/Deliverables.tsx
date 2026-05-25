import { Monitor } from "lucide-react";

interface DeliverablesProps {
  details: any;
}

export const Deliverables = ({ details }: DeliverablesProps) => {
  return (
    <>
      <div className="space-y-1 pt-1">
        <h4 className="text-[10px] tracking-widest text-zinc-400 uppercase flex items-center gap-1.5 font-semibold">
          <Monitor className="h-3 w-3" /> Deliverables You Need
        </h4>
        <div className="h-px bg-zinc-100" />
      </div>

      {Object.entries(
        details.pricing.service_outputs as Record<
          string,
          Record<string, number>
        >,
      ).map(([category, outputs]) => {
        const categoryLabels: Record<string, string> = {
          dubbing: "Dubbing Outputs",
          sfx: "SFX Outputs",
          mixing: "Mixing Masters",
          full_suite: "Full Suite Masters",
          di: "DI Deliverables",
          editing: "Edit Deliverables",
          cgi: "CGI Outputs",
          comp: "Compositing Outputs",
          advanced: "Advanced VFX Outputs",
        };
        const outputLabels: Record<string, string> = {
          raw_mono_wav: "Raw Mono WAV",
          combined_mix: "Combined Mix",
          sync_session: "Sync Session",
          foley_stems: "Foley Stems",
          sfx_stems: "SFX Stems",
          combined_sfx_mix: "Combined SFX",
          sync_sfx_session: "Sync SFX Session",
          stereo_master: "Stereo Master",
          surround_51: "5.1 Surround",
          surround_71: "7.1 Surround",
          atmos: "Dolby Atmos",
          digital: "Digital Master",
          dts: "DTS Master",
          dcp_master: "DCP Master",
          ott_master: "OTT Master",
          prores_master: "ProRes Master",
          stems_delivery: "Stems",
          ref_copy: "Reference Copy",
          censor_dcp: "Censor DCP (CBFC)",
          theatrical_2k: "Theatrical 2K DCP",
          theatrical_4k: "Theatrical 4K DCP",
          satellite_mxf: "Satellite MXF",
          dubbing_master: "Dubbing Master",
          songs_4k: "Songs 4K Master",
          project_backup: "Project Backup",
          rough_cut: "Rough Cut",
          fine_cut: "Fine Cut",
          export_web: "Web (H.264)",
          di_handover: "DI Handover",
          master_ref: "Master Reference",
          social_promo: "Social Promo",
          turntable_render: "Turntable Render",
          model_file: "3D Model File",
          texture_pack: "Texture Pack",
          exr_sequence: "EXR Sequence",
          matte_painting: "Matte Painting",
          alpha_masks: "Alpha Masks",
          ue_project: "UE Project",
          mocap_data: "MoCap Data",
          dailies: "Dailies",
          exr_master: "EXR Master",
        };
        return (
          <div key={category} className="space-y-1.5">
            <p className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wide">
              {categoryLabels[category] || category}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {Object.entries(outputs).map(([key, price]) => (
                <label
                  key={`${category}-${key}`}
                  htmlFor={`del-${category}-${key}`}
                  className="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-100 hover:border-[#4880FF]/30 hover:bg-[#4880FF]/5 cursor-pointer transition-all text-xs text-zinc-700 has-[:checked]:border-[#4880FF]/50 has-[:checked]:bg-[#4880FF]/5 has-[:checked]:text-zinc-900"
                >
                  <span className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      id={`del-${category}-${key}`}
                      className="accent-[#4880FF] h-3 w-3 rounded"
                    />
                    {outputLabels[key] || key}
                  </span>
                  <span className="text-[10px] text-zinc-400 shrink-0">
                    ₹{(price as number).toLocaleString("en-IN")}
                  </span>
                </label>
              ))}
            </div>
          </div>
        );
      })}
    </>
  );
};
