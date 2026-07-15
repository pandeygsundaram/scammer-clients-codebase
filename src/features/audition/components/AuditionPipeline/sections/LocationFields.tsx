"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type LocationFieldName =
  | "location"
  | "address"
  | "state"
  | "city"
  | "pincode"
  | "google_map_link";

export type LocationFieldValues = Record<LocationFieldName, string>;

type LocationFieldsProps = {
  value: LocationFieldValues;
  onChange: (field: LocationFieldName, value: string) => void;
};

export function LocationFields({
  value,
  onChange,
}: LocationFieldsProps) {
  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-slate-700">
          Location/Venue Name
        </Label>
        <Input
          value={value.location}
          onChange={(event) =>
            onChange("location", event.target.value)
          }
          placeholder="Venue name"
          className="h-9 text-xs"
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-slate-700">
          Address Line
        </Label>
        <Input
          value={value.address}
          onChange={(event) =>
            onChange("address", event.target.value)
          }
          placeholder="Address"
          className="h-9 text-xs"
        />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700">
            State
          </Label>
          <Input
            value={value.state}
            onChange={(event) =>
              onChange("state", event.target.value)
            }
            placeholder="Kerala"
            className="h-9 text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700">
            City
          </Label>
          <Input
            value={value.city}
            onChange={(event) =>
              onChange("city", event.target.value)
            }
            placeholder="e.g. Mumbai"
            className="h-9 text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700">
            Pin Code
          </Label>
          <Input
            value={value.pincode}
            onChange={(event) =>
              onChange("pincode", event.target.value)
            }
            placeholder="e.g. 460061"
            className="h-9 text-xs"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-slate-700">
          Google Map Link
        </Label>
        <Input
          value={value.google_map_link}
          onChange={(event) =>
            onChange("google_map_link", event.target.value)
          }
          placeholder="https://maps.google.com/..."
          className="h-9 text-xs"
        />
      </div>
    </div>
  );
}