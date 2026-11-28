import React from 'react';
import { Search, X, RotateCcw, Calendar, Filter } from 'lucide-react';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
import { TRANSACTION_CATEGORIES } from '../../../constants/theme';

export const TransactionFilterBar = ({
  search,
  setSearch,
  type,
  setType,
  category,
  setCategory,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  onReset,
}) => {
  const isFiltered = Boolean(search || type || category || startDate || endDate);

  return (
    <div className="bg-white p-4 rounded-card border border-slate-200 shadow-subtle space-y-3.5">
      {/* Top Row: Search and Type Pills */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search Bar */}
        <div className="flex-1 relative">
          <Input
            placeholder="Search transactions by description (e.g. salary, rent, groceries)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leadingIcon={Search}
            className="w-full text-sm"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Type Filter Buttons */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => setType('')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
              !type ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setType('INCOME')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
              type === 'INCOME' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Income
          </button>
          <button
            type="button"
            onClick={() => setType('EXPENSE')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
              type === 'EXPENSE' ? 'bg-white text-rose-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Expense
          </button>
        </div>
      </div>

      {/* Bottom Row: Category and Date Range */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1 border-t border-slate-100 text-xs">
        {/* Category Select */}
        <div className="sm:col-span-2">
          <Select
            placeholder="All Categories"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={[
              { value: '', label: 'All Categories' },
              ...TRANSACTION_CATEGORIES.map((c) => ({
                value: c.value,
                label: `${c.label} (${c.type})`,
              })),
            ]}
          />
        </div>

        {/* Start Date */}
        <div>
          <Input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            title="Start date filter"
            placeholder="From date"
          />
        </div>

        {/* End Date & Reset Button */}
        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            title="End date filter"
            placeholder="To date"
            className="flex-1"
          />

          {isFiltered && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onReset}
              icon={RotateCcw}
              className="text-slate-500 hover:text-slate-800 shrink-0"
              title="Reset all filters"
            >
              Reset
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TransactionFilterBar;
