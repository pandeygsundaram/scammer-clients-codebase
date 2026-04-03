/**
 * components/workspace/settings/ui/SettingsUI.tsx
 *
    
 */

import { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";

// ─── Section card wrapper ─────────────────────────────────────────────────────

interface SectionCardProps {
  title: string;
  description?: string;
  children: ReactNode;
  /** Optional icon node rendered next to the title */
  icon?: ReactNode;
}

export function SectionCard({ title, description, children, icon }: SectionCardProps) {
  return (
    <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
      <div className="bg-[#F0F5FF] px-6 py-4 border-b border-[#D6E4FF] flex items-center gap-3">
        {icon && <span className="text-[#4880FF]">{icon}</span>}
        <div>
          <h3 className="text-base font-semibold text-slate-800">{title}</h3>
          {description && (
            <p className="text-sm text-slate-500 mt-0.5">{description}</p>
          )}
        </div>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

// ─── Field label + input wrapper ──────────────────────────────────────────────

interface FieldProps {
  label: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}

export function Field({ label, required, hint, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-slate-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
      {hint && <p className="text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

// ─── Controlled text input ────────────────────────────────────────────────────

interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function TextInput({ className = "", ...props }: TextInputProps) {
  return (
    <input
      {...props}
      className={`w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 placeholder:text-slate-400
        focus:outline-none focus:ring-2 focus:ring-[#4880FF]/30 focus:border-[#4880FF] transition-all
        disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed ${className}`}
    />
  );
}

// ─── Controlled textarea ──────────────────────────────────────────────────────

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

export function TextArea({ className = "", ...props }: TextAreaProps) {
  return (
    <textarea
      {...props}
      className={`w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 placeholder:text-slate-400
        focus:outline-none focus:ring-2 focus:ring-[#4880FF]/30 focus:border-[#4880FF] transition-all resize-none
        disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed ${className}`}
    />
  );
}

// ─── Read-only display field ──────────────────────────────────────────────────

export function ReadOnlyField({ value, placeholder = "—" }: { value: string; placeholder?: string }) {
  return (
    <div className="w-full h-10 px-3 flex items-center text-sm border border-slate-100 rounded-lg bg-slate-50 text-slate-600">
      {value || <span className="text-slate-400">{placeholder}</span>}
    </div>
  );
}

// ─── Save button ──────────────────────────────────────────────────────────────

interface SaveButtonProps {
  saving: boolean;
  onClick: () => void;
  label?: string;
}

export function SaveButton({ saving, onClick, label = "Save Changes" }: SaveButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={saving}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      className="h-10 px-6 bg-[#4880FF] hover:bg-[#3b6acc] text-white text-sm font-medium rounded-lg
        flex items-center gap-2 disabled:opacity-50 transition-all shadow-sm"
    >
      {saving ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Saving…
        </>
      ) : (
        label
      )}
    </motion.button>
  );
}

// ─── Boolean toggle pills (Yes / No / Not set) ────────────────────────────────

interface BooleanToggleProps {
  value: boolean | null;
  onChange: (v: boolean | null) => void;
  label: string;
}

export function BooleanToggle({ value, onChange, label }: BooleanToggleProps) {
  const options: { label: string; value: boolean | null }[] = [
    { label: "Yes", value: true },
    { label: "No", value: false },
  ];
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <div className="flex gap-2">
        {options.map((opt) => (
          <button
            key={String(opt.label)}
            type="button"
            onClick={() => onChange(value === opt.value ? null : opt.value)}
            className={`h-9 px-4 rounded-lg border-2 text-sm font-medium transition-all ${
              value === opt.value
                ? "border-[#4880FF] bg-[#F0F5FF] text-[#4880FF]"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Two-column grid helper ───────────────────────────────────────────────────

export function FieldGrid({ children, cols = 2 }: { children: ReactNode; cols?: 1 | 2 | 3 }) {
  const colClass = cols === 1 ? "grid-cols-1" : cols === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2";
  return <div className={`grid ${colClass} gap-4`}>{children}</div>;
}

// ─── Section footer with save button ─────────────────────────────────────────

export function SectionFooter({ children }: { children: ReactNode }) {
  return (
    <div className="pt-4 flex justify-end border-t border-slate-100 mt-6">
      {children}
    </div>
  );
}
