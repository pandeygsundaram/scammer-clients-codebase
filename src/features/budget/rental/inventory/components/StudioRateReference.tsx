import { Calculator, Info } from "lucide-react";

type StudioRateReferenceProps = {
  product: any;
  isAudio: boolean;
  isDI: boolean;
  isVFX: boolean;
  details: any;
};

export const StudioRateReference = ({
  isAudio,
  isDI,
  isVFX,
  details,
  product,
}: StudioRateReferenceProps) => {
  return (
    <>
      <div className="space-y-1 pt-1">
        <h4 className="text-[10px] tracking-widest text-zinc-400 uppercase flex items-center gap-1.5 font-semibold">
          <Calculator className="h-3 w-3" /> Studio Rate Card (Reference)
        </h4>
        <div className="h-px bg-zinc-100" />
      </div>

      <div className="rounded-xl border border-zinc-100 overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-zinc-50/80">
              <th className="text-left px-3 py-1.5 text-zinc-400 font-medium">
                Service
              </th>
              <th className="text-right px-3 py-1.5 text-zinc-400 font-medium">
                Rate (₹)
              </th>
              <th className="text-right px-3 py-1.5 text-zinc-400 font-medium">
                Unit
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-50">
            {((): {
              label: string;
              rate: number;
              unit: string;
            }[] => {
              if (isAudio)
                return [
                  {
                    label: "Dubbing",
                    rate: details.pricing.dubbing_hr || 0,
                    unit: "/hr",
                  },
                  {
                    label: "Dubbing (Day)",
                    rate: details.pricing.dubbing_day || 0,
                    unit: "/day",
                  },
                  {
                    label: "SFX Design",
                    rate: details.pricing.sfx_min || 0,
                    unit: "/min",
                  },
                  {
                    label: "Atmos Mix",
                    rate: details.pricing.mix_atmos_min || 0,
                    unit: "/min",
                  },
                  {
                    label: "7.1 Mix",
                    rate: details.pricing.mix_71_min || 0,
                    unit: "/min",
                  },
                  {
                    label: "5.1 Mix",
                    rate: details.pricing.mix_51_min || 0,
                    unit: "/min",
                  },
                  {
                    label: "Full Audio Pkg",
                    rate: details.pricing.dubbing_movie_pkg
                      ? details.pricing.dubbing_movie_pkg +
                        (details.pricing.sfx_movie || 0) +
                        (details.pricing.mix_atmos_movie || 0)
                      : 0,
                    unit: "/film",
                  },
                ].filter((r) => r.rate > 0);
              if (isDI)
                return [
                  {
                    label: "DI / Grading",
                    rate: details.pricing.di_hr || 0,
                    unit: "/hr",
                  },
                  {
                    label: "DI (Day)",
                    rate: details.pricing.di_day || 0,
                    unit: "/day",
                  },
                  {
                    label: "Full Film DI",
                    rate: details.pricing.di_movie || 0,
                    unit: "/film",
                  },
                ].filter((r) => r.rate > 0);
              if (isVFX)
                return [
                  {
                    label: "2D CGI",
                    rate: details.pricing.cgi_sec_2d || 0,
                    unit: "/sec",
                  },
                  {
                    label: "3D CGI",
                    rate: details.pricing.cgi_sec_3d || 0,
                    unit: "/sec",
                  },
                  {
                    label: "3D Asset",
                    rate: details.pricing.cgi_asset || 0,
                    unit: "/asset",
                  },
                  {
                    label: "Comp (Simple)",
                    rate: details.pricing.comp_shot_simple || 0,
                    unit: "/shot",
                  },
                  {
                    label: "Comp (Complex)",
                    rate: details.pricing.comp_shot_complex || 0,
                    unit: "/shot",
                  },
                  {
                    label: "VP Stage",
                    rate: details.pricing.vp_stage_day || 0,
                    unit: "/day",
                  },
                  {
                    label: "MoCap",
                    rate: details.pricing.mocap_day || 0,
                    unit: "/day",
                  },
                  {
                    label: "FX Sim",
                    rate: details.pricing.sim_shot || 0,
                    unit: "/shot",
                  },
                ].filter((r) => r.rate > 0);
              if (
                product.subType === "Post-Production" ||
                product.subType === "Editing"
              )
                return [
                  {
                    label: "Editing",
                    rate: details.pricing.edit_hr || 0,
                    unit: "/hr",
                  },
                  {
                    label: "Editing (Day)",
                    rate: details.pricing.edit_day || 0,
                    unit: "/day",
                  },
                  {
                    label: "Full Edit Pkg",
                    rate: details.pricing.edit_movie || 0,
                    unit: "/film",
                  },
                  {
                    label: "DI / Grading",
                    rate: details.pricing.di_hr || 0,
                    unit: "/hr",
                  },
                  {
                    label: "DI (Day)",
                    rate: details.pricing.di_day || 0,
                    unit: "/day",
                  },
                  {
                    label: "Full Film DI",
                    rate: details.pricing.di_movie || 0,
                    unit: "/film",
                  },
                ].filter((r) => r.rate > 0);
              return [
                {
                  label: "8-Hr Shift",
                  rate: details.pricing.shift_8 || 0,
                  unit: "/shift",
                },
                {
                  label: "12-Hr Shift",
                  rate: details.pricing.shift_12 || 0,
                  unit: "/shift",
                },
                {
                  label: "Lockout",
                  rate: details.pricing.lockout || 0,
                  unit: "/day",
                },
              ].filter((r) => r.rate > 0);
            })().map((r, i) => (
              <tr key={i} className="hover:bg-zinc-50/50">
                <td className="px-3 py-1.5 text-zinc-700">{r.label}</td>
                <td className="px-3 py-1.5 text-right font-medium text-zinc-900">
                  ₹{r.rate.toLocaleString("en-IN")}
                </td>
                <td className="px-3 py-1.5 text-right text-zinc-400">
                  {r.unit}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="px-3 py-1.5 bg-zinc-50/50 text-[10px] text-zinc-400 flex items-center gap-1">
          <Info className="h-2.5 w-2.5" /> Rates are indicative. Final quote may
          vary based on scope &amp; volume.
        </div>
      </div>
    </>
  );
};
