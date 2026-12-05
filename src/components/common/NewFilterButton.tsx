import React from "react";
import { Sparkles, X } from "lucide-react";

/**
 * Toggle that shows only contacts which moved into their current status in the last 24 hours.
 * Styled to match the NewStatusTag shown on those rows.
 */
const NewFilterButton: React.FC<{
  active: boolean;
  count: number;
  onToggle: () => void;
  className?: string;
}> = ({ active, count, onToggle, className = "" }) => (
  <button
    type="button"
    onClick={onToggle}
    title={
      active
        ? "Showing contacts moved to their status in the last 24 hours — click to clear"
        : `Show contacts moved to their status in the last 24 hours (${count})`
    }
    className={`shrink-0 inline-flex items-center justify-center gap-1.5 px-3 text-xs font-semibold rounded-lg border transition-all cursor-pointer whitespace-nowrap ${
      active
        ? "bg-gradient-to-r from-emerald-500 to-teal-500 border-emerald-500 text-white shadow-sm shadow-emerald-500/30"
        : "bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800"
    } ${className}`}
  >
    <Sparkles className="w-3.5 h-3.5" />
    New
    <span
      className={`rounded-full px-1.5 text-[10px] leading-4 font-bold ${
        active ? "bg-white/25" : "bg-emerald-600/10 dark:bg-white/10"
      }`}
    >
      {count}
    </span>
    {active && <X className="w-3 h-3" />}
  </button>
);

export default NewFilterButton;
