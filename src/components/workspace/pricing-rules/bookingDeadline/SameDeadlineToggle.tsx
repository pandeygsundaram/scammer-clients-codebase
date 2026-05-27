type SameDeadlineToggleProps = {
  sameForAll: boolean;
  onChange: (checked: boolean) => void;
};

export function SameDeadlineToggle({
  sameForAll,
  onChange,
}: SameDeadlineToggleProps) {
  return (
    <div className="mt-4 rounded-[14px] bg-[#F8FAFC] border border-[#F1F5F9] px-4 py-4 flex items-center justify-between">
      <div>
        <h3 className="text-[14px] font-[500] text-[#314158]">
          Same deadline for all days
        </h3>
        <p className="text-[11px] text-[#90A1B9] mt-1">
          Apply one deadline across all publication days
        </p>
      </div>

      <button
        type="button"
        onClick={() => onChange(!sameForAll)}
        className={`relative h-6 w-11 rounded-full transition ${
          sameForAll ? "bg-[#4880FF]" : "bg-[#D1D5DB]"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
            sameForAll ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}