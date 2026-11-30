import { Calendar, Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DATE_PRESETS, formatRangeLabel } from '@/lib/dates';
import { useFilterStore } from '@/store/filterStore';
import { BottomSheet } from './BottomSheet';

interface DateRangeSheetProps {
  open: boolean;
  onClose: () => void;
}

export function DateRangeSheet({ open, onClose }: DateRangeSheetProps) {
  const { preset, fromDate, toDate, setPreset, setCustomRange } = useFilterStore();
  const [customFrom, setCustomFrom] = useState(fromDate);
  const [customTo, setCustomTo] = useState(toDate);

  useEffect(() => {
    if (open) {
      setCustomFrom(fromDate);
      setCustomTo(toDate);
    }
  }, [open, fromDate, toDate]);

  const handleSelectPreset = (id: (typeof DATE_PRESETS)[number]['id']) => {
    setPreset(id);
    onClose();
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customFrom || !customTo) return;
    setCustomRange(customFrom, customTo);
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Reporting Period"
      subtitle={`Active: ${formatRangeLabel(fromDate, toDate)}`}
    >
      <div className="grid grid-cols-2 gap-2">
        {DATE_PRESETS.map((item) => {
          const active = preset === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectPreset(item.id)}
              className={`tap-press flex min-h-[46px] items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                active
                  ? 'border-olive-600 bg-olive-50 text-olive-800 dark:border-olive-500 dark:bg-olive-950/60 dark:text-olive-200'
                  : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200'
              }`}
            >
              <span>{item.label}</span>
              {active && <Check className="h-4 w-4 shrink-0 text-olive-600 dark:text-olive-400" />}
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleApplyCustom}
        className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
      >
        <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          <Calendar className="h-3.5 w-3.5" />
          Custom Range
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <label className="block">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">From</span>
            <input
              type="date"
              value={customFrom}
              onChange={(e) => setCustomFrom(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-olive-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              required
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">To</span>
            <input
              type="date"
              value={customTo}
              onChange={(e) => setCustomTo(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-olive-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              required
            />
          </label>
        </div>
        <button
          type="submit"
          className="tap-press mt-3 min-h-[46px] w-full rounded-xl bg-olive-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-olive-700"
        >
          Apply Custom Dates
        </button>
      </form>
    </BottomSheet>
  );
}
