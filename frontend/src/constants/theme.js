/**
 * SpendWise Design Tokens & Domain Constants
 */

export const TRANSACTION_TYPES = {
  INCOME: {
    value: 'INCOME',
    label: 'Income',
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    prefix: '+',
  },
  EXPENSE: {
    value: 'EXPENSE',
    label: 'Expense',
    color: 'text-rose-600',
    bgColor: 'bg-rose-50',
    borderColor: 'border-rose-200',
    prefix: '-',
  },
};

export const TRANSACTION_CATEGORIES = [
  { value: 'SALARY', label: 'Salary', type: 'INCOME' },
  { value: 'FREELANCE', label: 'Freelance & Consulting', type: 'INCOME' },
  { value: 'INVESTMENTS', label: 'Investments & Dividends', type: 'INCOME' },
  { value: 'HOUSING', label: 'Housing & Rent', type: 'EXPENSE' },
  { value: 'FOOD', label: 'Food & Dining', type: 'EXPENSE' },
  { value: 'UTILITIES', label: 'Utilities & Bills', type: 'EXPENSE' },
  { value: 'TRANSPORT', label: 'Transport & Fuel', type: 'EXPENSE' },
  { value: 'ENTERTAINMENT', label: 'Entertainment & Leisure', type: 'EXPENSE' },
  { value: 'HEALTHCARE', label: 'Healthcare & Medical', type: 'EXPENSE' },
  { value: 'SHOPPING', label: 'Shopping & Retail', type: 'EXPENSE' },
  { value: 'OTHER', label: 'Other', type: 'BOTH' },
];

export const BUDGET_STATUS_CONFIG = {
  NORMAL: {
    label: 'On Track',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    barClass: 'bg-emerald-500',
    textClass: 'text-emerald-600',
  },
  WARNING: {
    label: 'Near Limit (>80%)',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    barClass: 'bg-amber-500',
    textClass: 'text-amber-600',
  },
  REACHED: {
    label: 'Limit Reached (100%)',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
    barClass: 'bg-orange-500',
    textClass: 'text-orange-600',
  },
  EXCEEDED: {
    label: 'Over Budget',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    barClass: 'bg-rose-500',
    textClass: 'text-rose-600',
  },
};

export const CATEGORY_COLORS = {
  HOUSING: '#3B82F6',
  FOOD: '#F59E0B',
  UTILITIES: '#6366F1',
  TRANSPORT: '#8B5CF6',
  ENTERTAINMENT: '#EC4899',
  HEALTHCARE: '#10B981',
  SHOPPING: '#F97316',
  SALARY: '#059669',
  FREELANCE: '#0D9488',
  INVESTMENTS: '#2563EB',
  OTHER: '#64748B',
};

export const PALETTE_FALLBACK = [
  '#3B82F6',
  '#F59E0B',
  '#10B981',
  '#6366F1',
  '#EC4899',
  '#8B5CF6',
  '#F97316',
  '#0D9488',
  '#64748B',
  '#14B8A6',
];

