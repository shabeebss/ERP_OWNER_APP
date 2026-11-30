import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DatePreset, DateRangeValue, formatRangeLabel, getPresetRange } from '@/lib/dates';

interface FilterState extends DateRangeValue {
  setPreset: (preset: Exclude<DatePreset, 'custom'>) => void;
  setCustomRange: (fromDate: string, toDate: string) => void;
  resetToDefault: () => void;
}

const initialRange = getPresetRange('this_month');

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      ...initialRange,
      setPreset: (preset) => set(getPresetRange(preset)),
      setCustomRange: (fromDate, toDate) => {
        const [start, end] = fromDate <= toDate ? [fromDate, toDate] : [toDate, fromDate];
        set({
          preset: 'custom',
          fromDate: start,
          toDate: end,
          label: formatRangeLabel(start, end),
        });
      },
      resetToDefault: () => set(getPresetRange('this_month')),
    }),
    {
      name: 'olive_global_filters',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
