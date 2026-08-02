"use client";

import { useState } from "react";
import { LoaderCircle, Map, MapPin, X } from "lucide-react";

function ShapesIcon() {
  return (
    <svg width="19" height="20" viewBox="0 0 19 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3.5 9L9 0L14.5 9H3.5ZM14.5 20C13.25 20 12.1875 19.5625 11.3125 18.6875C10.4375 17.8125 10 16.75 10 15.5C10 14.25 10.4375 13.1875 11.3125 12.3125C12.1875 11.4375 13.25 11 14.5 11C15.75 11 16.8125 11.4375 17.6875 12.3125C18.5625 13.1875 19 14.25 19 15.5C19 16.75 18.5625 17.8125 17.6875 18.6875C16.8125 19.5625 15.75 20 14.5 20ZM0 19.5V11.5H8V19.5H0ZM14.5 18C15.2 18 15.7917 17.7583 16.275 17.275C16.7583 16.7917 17 16.2 17 15.5C17 14.8 16.7583 14.2083 16.275 13.725C15.7917 13.2417 15.2 13 14.5 13C13.8 13 13.2083 13.2417 12.725 13.725C12.2417 14.2083 12 14.8 12 15.5C12 16.2 12.2417 16.7917 12.725 17.275C13.2083 17.7583 13.8 18 14.5 18ZM2 17.5H6V13.5H2V17.5ZM7.05 7H10.95L9 3.85L7.05 7Z" fill="#111827"/>
    </svg>
  );
}

export type LocationDraft = {
  name: string;
  set_name: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  link: string;
};

interface AddLocationDialogProps {
  draft: LocationDraft;
  onDraftChange: (draft: LocationDraft) => void;
  onClose: () => void;
  onSave: () => void | Promise<void>;
  saving: boolean;
  isEdit?: boolean;
}

export default function AddLocationDialog({
  draft,
  onDraftChange,
  onClose,
  onSave,
  saving,
  isEdit = false,
}: AddLocationDialogProps) {
  const [pincodeError, setPincodeError] = useState(false);
  const pincodeInvalid =
    draft.pincode.trim() !== "" &&
    !/^\d{6}$/.test(draft.pincode.trim());

  async function handleSave() {
    if (saving) return;
    if (pincodeInvalid) {
      setPincodeError(true);
      return;
    }
    await onSave();
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/35 px-4">
      <div className="relative bg-white rounded-[12px] border border-[#E5E7EB] shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.25)] w-[540px] animate-in zoom-in-95 duration-200">
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full text-[#9CA3AF] transition-colors hover:bg-[#F3F4F6] hover:text-[#111827] disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Close address dialog"
          title="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col gap-6 px-8 py-6">
          <div className="flex flex-row items-center gap-[14px] h-8">
            <ShapesIcon />
            <h2
              className="text-2xl font-bold leading-8 text-[#111827]"
              style={{ letterSpacing: "-0.6px" }}
            >
              {isEdit ? "Edit Address" : "Add Address"}
            </h2>
          </div>

          <div className="flex flex-col gap-6">
            <div className="flex flex-col">
              <div className="px-1 pb-2">
                <span className="text-[12px] font-bold uppercase tracking-[1px] text-black">
                  Location Name
                </span>
              </div>
              <div className="flex flex-row items-center gap-2 pb-3 border-b-2 border-[#F3F4F6]">
                <input
                  type="text"
                  placeholder="e.g., Studio B"
                  value={draft.name}
                  disabled={saving}
                  onChange={(e) => onDraftChange({ ...draft, name: e.target.value })}
                  className="flex-1 text-[14px] font-semibold text-gray-900 placeholder:text-[#D1D5DB] placeholder:font-semibold bg-transparent outline-none disabled:cursor-not-allowed disabled:opacity-60"
                />
                <MapPin className="w-[13px] shrink-0 text-[#D1D5DB]" style={{ height: "16.67px" }} />
              </div>
            </div>

            <div className="flex flex-col">
              <div className="px-1 pb-2">
                <span className="text-[12px] font-bold uppercase tracking-[1px] text-black">
                  Set Name (Optional)
                </span>
              </div>
              <div className="flex flex-row items-center gap-2 pb-3 border-b-2 border-[#F3F4F6]">
                <input
                  type="text"
                  placeholder="e.g., Studio B, Police Station Set"
                  value={draft.set_name}
                  disabled={saving}
                  onChange={(e) => onDraftChange({ ...draft, set_name: e.target.value })}
                  className="flex-1 text-[14px] font-semibold text-gray-900 placeholder:text-[#D1D5DB] placeholder:font-semibold bg-transparent outline-none disabled:cursor-not-allowed disabled:opacity-60"
                />
                <MapPin className="w-[13px] shrink-0 text-[#D1D5DB]" style={{ height: "16.67px" }} />
              </div>
            </div>

            <div className="flex flex-col">
              <div className="px-1 pb-2">
                <span className="text-[12px] font-bold uppercase tracking-[1px] text-black">
                  Address Line
                </span>
              </div>
              <div className="flex flex-row items-center gap-2 pb-3 border-b-2 border-[#F3F4F6]">
                <input
                  type="text"
                  placeholder="Building name, Street..."
                  value={draft.area}
                  disabled={saving}
                  onChange={(e) => onDraftChange({ ...draft, area: e.target.value })}
                  className="flex-1 text-[14px] font-semibold text-gray-900 placeholder:text-[#D1D5DB] placeholder:font-semibold bg-transparent outline-none disabled:cursor-not-allowed disabled:opacity-60"
                />
                <Map className="w-[15px] h-[15px] shrink-0 text-[#D1D5DB]" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6">
              <div className="flex flex-col">
                <div className="px-1 pb-2">
                  <span className="text-[12px] font-bold uppercase tracking-[1px] text-black">City</span>
                </div>
                <div className="pb-2 border-b-2 border-[#F3F4F6]">
                  <input
                    type="text"
                    placeholder="City"
                    value={draft.city}
                    disabled={saving}
                    onChange={(e) => onDraftChange({ ...draft, city: e.target.value })}
                    className="w-full text-[14px] font-semibold text-gray-900 placeholder:text-[#D1D5DB] placeholder:font-semibold bg-transparent outline-none disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="flex flex-col">
                <div className="px-1 pb-2">
                  <span className="text-[12px] font-bold uppercase tracking-[1px] text-black">State</span>
                </div>
                <div className="pb-2 border-b-2 border-[#F3F4F6]">
                  <input
                    type="text"
                    placeholder="State"
                    value={draft.state}
                    disabled={saving}
                    onChange={(e) => onDraftChange({ ...draft, state: e.target.value })}
                    className="w-full text-[14px] font-semibold text-gray-900 placeholder:text-[#D1D5DB] placeholder:font-semibold bg-transparent outline-none disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="flex flex-col">
                <div className="px-1 pb-2">
                  <span className="text-[12px] font-bold uppercase tracking-[1px] text-[#202224]">Pincode</span>
                </div>
                <div className={`pb-2 border-b-2 ${pincodeError && pincodeInvalid ? "border-red-400" : "border-[#F3F4F6]"}`}>
                  <input
                    type="text"
                    placeholder="123456"
                    maxLength={6}
                    value={draft.pincode}
                    disabled={saving}
                    onChange={(e) => {
                      onDraftChange({ ...draft, pincode: e.target.value });
                      setPincodeError(false);
                    }}
                    className="w-full text-[14px] font-semibold text-gray-900 placeholder:text-[#D1D5DB] placeholder:font-semibold bg-transparent outline-none disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
                {pincodeError && pincodeInvalid && (
                  <span className="text-[10px] font-semibold text-red-500 mt-1">Must be 6 digits</span>
                )}
              </div>
            </div>

            <div className="flex flex-col">
              <div className="px-1 pb-1">
                <span className="text-[10px] font-bold uppercase tracking-[1px] text-black">Map Link</span>
              </div>
              <div className="pb-2 border-b-2 border-[#F3F4F6]">
                <input
                  type="text"
                  placeholder="Paste Google Maps link here..."
                  value={draft.link}
                  disabled={saving}
                  onChange={(e) => onDraftChange({ ...draft, link: e.target.value })}
                  className="w-full text-[14px] font-semibold text-gray-900 placeholder:text-[#D1D5DB] placeholder:font-semibold bg-transparent outline-none disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-row items-center justify-center gap-4 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="w-[176px] h-10 flex items-center justify-center bg-white border border-[#E5E7EB] rounded-[12px] text-base font-semibold text-[#4B5563] transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={
                saving ||
                !draft.name.trim() ||
                (draft.pincode.trim() !== "" && pincodeInvalid)
              }
              onClick={handleSave}
              className="relative w-[284px] h-10 flex items-center justify-center gap-2 bg-[#2563EB] rounded-[12px] text-base font-semibold text-white shadow-[0px_4px_6px_-1px_rgba(59,130,246,0.1),0px_2px_4px_-2px_rgba(59,130,246,0.1)] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors"
            >
              {saving && <LoaderCircle className="h-4 w-4 animate-spin" />}
              {saving
                ? "Updating location..."
                : isEdit
                  ? "Update Address"
                  : "Save Address"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}