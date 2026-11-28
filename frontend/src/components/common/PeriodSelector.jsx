import React from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { Button } from '../ui/Button';
import { formatMonthYear } from '../../utils/formatters';

const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

export const PeriodSelector = ({
  month,
  setMonth,
  year,
  setYear,
}) => {
  const currentDate = new Date();
  const isCurrentMonth =
    month === currentDate.getMonth() + 1 && year === currentDate.getFullYear();

  const handlePreviousMonth = () => {
    if (month === 1) {
      setMonth(12);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };

  const handleNextMonth = () => {
    if (month === 12) {
      setMonth(1);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  const handleJumpToCurrent = () => {
    setMonth(currentDate.getMonth() + 1);
    setYear(currentDate.getFullYear());
  };

  return (
    <div className="bg-white p-3 rounded-card border border-slate-200 shadow-subtle flex flex-col sm:flex-row items-center justify-between gap-3">
      {/* Month Navigation Chevrons */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handlePreviousMonth}
          className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors"
          title="Previous Month"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 px-3 py-1 bg-slate-50 border border-slate-200/80 rounded-md">
          <Calendar className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-semibold text-sm text-slate-900 whitespace-nowrap">
            {formatMonthYear(month, year)}
          </span>
        </div>

        <button
          type="button"
          onClick={handleNextMonth}
          className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors"
          title="Next Month"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Direct Dropdowns & Jump to Today */}
      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
        <select
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
          className="px-2.5 py-1.5 text-xs font-medium border border-slate-200 rounded-md bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          {MONTHS.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>

        <select
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="px-2.5 py-1.5 text-xs font-medium border border-slate-200 rounded-md bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          {[2024, 2025, 2026, 2027].map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>

        {!isCurrentMonth && (
          <Button
            variant="secondary"
            size="sm"
            onClick={handleJumpToCurrent}
            className="text-xs py-1 px-2.5 h-auto"
          >
            Today
          </Button>
        )}
      </div>
    </div>
  );
};

export default PeriodSelector;
