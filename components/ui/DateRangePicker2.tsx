import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface DatePickerProps {
  value: string;
  onChange: (date: string) => void;
  minDate?: string;
  maxDate?: string;
  placeholder?: string;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const formatIndian = (dateStr: string): string => {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  const day = String(d.getDate()).padStart(2, "0");
  const mon = d.toLocaleDateString("en-IN", { month: "short" });
  const year = d.getFullYear();
  return `${day} ${mon} ${year}`;
};

export default function DatePicker2({
  value,
  onChange,
  minDate,
  maxDate,
  placeholder = "Select date",
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(() => {
    if (value) return new Date(value + "T00:00:00");
    // Default to ~20 years ago for DOB-friendly UX
    const d = new Date();
    d.setFullYear(d.getFullYear() - 20);
    return d;
  });
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);
  const [yearInput, setYearInput] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const yearScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
        setShowMonthPicker(false);
        setShowYearPicker(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (showYearPicker && yearScrollRef.current) {
      const activeEl =
        yearScrollRef.current.querySelector("[data-active-year]");
      if (activeEl)
        activeEl.scrollIntoView({ block: "center", behavior: "instant" });
    }
  }, [showYearPicker]);

  const formatDate = (date: Date): string => date.toISOString().split("T")[0];

  const isDateDisabled = (date: Date) => {
    const s = formatDate(date);
    if (minDate && s < minDate) return true;
    if (maxDate && s > maxDate) return true;
    return false;
  };

  const isSelected = (date: Date) => value === formatDate(date);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days: (Date | null)[] = [];
    for (let i = 0; i < firstDay.getDay(); i++) days.push(null);
    for (let d = 1; d <= lastDay.getDate(); d++)
      days.push(new Date(year, month, d));
    return days;
  };

  const handleDateClick = (date: Date) => {
    if (isDateDisabled(date)) return;
    onChange(formatDate(date));
    setIsOpen(false);
  };

  const handleMonthSelect = (monthIdx: number) => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), monthIdx));
    setShowMonthPicker(false);
  };

  const handleYearSelect = (year: number) => {
    setCurrentMonth(new Date(year, currentMonth.getMonth()));
    setShowYearPicker(false);
    setYearInput("");
  };

  const handleYearInputSubmit = () => {
    const y = parseInt(yearInput, 10);
    if (!isNaN(y) && y >= 1900 && y <= 2100) handleYearSelect(y);
  };

  const isToday = (date: Date) => {
    const t = new Date();
    return (
      date.getDate() === t.getDate() &&
      date.getMonth() === t.getMonth() &&
      date.getFullYear() === t.getFullYear()
    );
  };

  const years = Array.from({ length: 201 }, (_, i) => 1900 + i);
  const weekDays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  return (
    <div className="relative space-y-2" ref={containerRef}>
      {/* Optional label support */}
      <label className="text-sm font-medium text-zinc-700">
        Date of Birth <span className="text-red-500">*</span>
      </label>

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full h-9 rounded-md border border-zinc-200 bg-zinc-50/50 px-3 shadow-sm",
          "focus:border-[#007FFF] focus:outline-none",
          "flex items-center justify-between text-left transition-colors",
          "hover:border-zinc-300",
        )}
      >
        <span
          className={cn("truncate", value ? "text-zinc-900" : "text-zinc-400")}
        >
          {value ? formatIndian(value) : placeholder}
        </span>

        <Calendar className="w-4 h-4 text-zinc-400 shrink-0" />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-card rounded-xl shadow-2xl border border-border z-50 p-4 pointer-events-auto w-full"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <button
                type="button"
                onClick={() =>
                  setCurrentMonth(
                    new Date(
                      currentMonth.getFullYear(),
                      currentMonth.getMonth() - 1,
                    ),
                  )
                }
                className="p-1.5 hover:bg-muted rounded-lg transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-muted-foreground" />
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowMonthPicker(!showMonthPicker);
                    setShowYearPicker(false);
                  }}
                  className="text-sm font-semibold text-foreground hover:bg-muted px-2 py-1 rounded-md transition-colors flex items-center gap-1"
                >
                  {MONTHS[currentMonth.getMonth()]}
                  <ChevronDown className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowYearPicker(!showYearPicker);
                    setShowMonthPicker(false);
                  }}
                  className="text-sm font-semibold text-foreground hover:bg-muted px-2 py-1 rounded-md transition-colors flex items-center gap-1"
                >
                  {currentMonth.getFullYear()}
                  <ChevronDown className="w-3 h-3" />
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  setCurrentMonth(
                    new Date(
                      currentMonth.getFullYear(),
                      currentMonth.getMonth() + 1,
                    ),
                  )
                }
                className="p-1.5 hover:bg-muted rounded-lg transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            {/* Calendar / Overlays */}
            <div className="relative">
              {/* Weekday headers */}
              <div className="grid grid-cols-7 gap-0.5 mb-1">
                {weekDays.map((day) => (
                  <div
                    key={day}
                    className="text-center text-xs font-medium text-muted-foreground py-1.5"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Day grid */}
              <div className="grid grid-cols-7 gap-0.5">
                {getDaysInMonth(currentMonth).map((d, i) => {
                  if (!d) return <div key={`e-${i}`} />;
                  const disabled = isDateDisabled(d);
                  const selected = isSelected(d);
                  const todayClass = isToday(d) && !selected;
                  return (
                    <motion.button
                      key={i}
                      type="button"
                      whileHover={!disabled ? { scale: 1.15 } : undefined}
                      whileTap={!disabled ? { scale: 0.95 } : undefined}
                      onClick={() => handleDateClick(d)}
                      disabled={disabled}
                      className={`
                        h-9 text-xs font-medium rounded-md transition-colors
                        ${disabled ? "text-muted-foreground/40 cursor-not-allowed" : "text-foreground cursor-pointer"}
                        ${selected ? "bg-primary text-primary-foreground" : ""}
                        ${todayClass ? "ring-1 ring-primary/50" : ""}
                        ${!disabled && !selected ? "hover:bg-muted" : ""}
                      `}
                    >
                      {d.getDate()}
                    </motion.button>
                  );
                })}
              </div>

              {/* Month picker overlay */}
              <AnimatePresence>
                {showMonthPicker && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute inset-0 bg-card rounded-xl z-10 p-2 grid grid-cols-3 gap-1.5 content-start"
                  >
                    {MONTHS.map((m, i) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => handleMonthSelect(i)}
                        className={`text-xs py-2.5 rounded-md font-medium transition-colors ${
                          i === currentMonth.getMonth()
                            ? "bg-primary text-primary-foreground"
                            : "hover:bg-muted text-foreground"
                        }`}
                      >
                        {m.slice(0, 3)}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Year picker overlay */}
              <AnimatePresence>
                {showYearPicker && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute inset-0 bg-card rounded-xl z-10 flex flex-col"
                  >
                    <div className="p-2 border-b border-border">
                      <input
                        type="text"
                        placeholder="Type year…"
                        value={yearInput}
                        onChange={(e) =>
                          setYearInput(
                            e.target.value.replace(/\D/g, "").slice(0, 4),
                          )
                        }
                        onKeyDown={(e) =>
                          e.key === "Enter" && handleYearInputSubmit()
                        }
                        className={cn(
                          "w-full h-10 rounded-md border border-zinc-200 bg-zinc-50/50 px-3 shadow-sm focus:border-[#007FFF] focus:outline-none",
                        )}
                        autoFocus
                      />
                    </div>
                    <div
                      ref={yearScrollRef}
                      className="flex-1 overflow-y-auto p-2 grid grid-cols-4 gap-1 max-h-[220px]"
                    >
                      {years.map((y) => (
                        <button
                          key={y}
                          type="button"
                          data-active-year={
                            y === currentMonth.getFullYear() ? true : undefined
                          }
                          onClick={() => handleYearSelect(y)}
                          className={`text-xs py-1.5 rounded-md font-medium transition-colors ${
                            y === currentMonth.getFullYear()
                              ? "bg-primary text-primary-foreground"
                              : "hover:bg-muted text-foreground"
                          }`}
                        >
                          {y}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// const Index = () => {
//   const [dob, setDob] = useState("");

//   return (
//     <div className="flex min-h-screen items-center justify-center bg-background p-6">
//       <div className="w-full max-w-xs space-y-8">
//         <div className="space-y-1">
//           <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
//             When's your birthday?
//           </h1>
//           <p className="text-sm text-muted-foreground">
//             We'll use this to verify your age.
//           </p>
//         </div>

// <DatePicker
//   value={dob}
//   onChange={setDob}
//   maxDate={new Date().toISOString().split("T")[0]}
//   placeholder="Add date"
// />

//         {dob && (
//           <p className="text-sm text-muted-foreground">
//             Selected: <span className="font-semibold text-foreground">{dob}</span>
//           </p>
//         )}
//       </div>
//     </div>
//   );
// };

// export default Index;
