import React from 'react';
import { Card, CardContent } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { formatCurrency, formatPercentage } from '../../../utils/formatters';
import { BUDGET_STATUS_CONFIG } from '../../../constants/theme';
import { Pencil, Trash2, AlertCircle } from 'lucide-react';

export const BudgetCard = ({
  budget,
  onEdit,
  onDelete,
}) => {
  const {
    id,
    category,
    monthlyLimit = 0,
    spentAmount,
    actualSpent = 0,
    remainingAmount = 0,
    percentageUsed = 0,
    status = 'NORMAL',
  } = budget;

  const resolvedSpent = spentAmount !== undefined ? spentAmount : actualSpent;
  const statusCfg = BUDGET_STATUS_CONFIG[status] || BUDGET_STATUS_CONFIG.NORMAL;
  const percentBar = Math.min(Number(percentageUsed) || 0, 100);
  const isOverBudget = Number(remainingAmount) < 0;

  return (
    <Card className="hover:border-slate-300 transition-all duration-150 flex flex-col justify-between">
      <CardContent className="p-5 space-y-4">
        {/* Header: Category & Status Badge */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold text-slate-900 text-sm tracking-tight">
              {category}
            </h3>
            <span className={`inline-block mt-1 text-[10px] font-medium px-2 py-0.5 rounded-full border ${statusCfg.badgeClass}`}>
              {statusCfg.label}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1 -mr-1">
            <button
              type="button"
              onClick={() => onEdit(budget)}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
              title="Edit budget limit"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(budget)}
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
              title="Delete budget"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Figures: Spent vs Monthly Limit */}
        <div className="space-y-1">
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-bold text-slate-900 tabular-nums">
              {formatCurrency(resolvedSpent)}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              limit of <span className="font-medium text-slate-700">{formatCurrency(monthlyLimit)}</span>
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 rounded-full ${statusCfg.barClass}`}
              style={{ width: `${percentBar}%` }}
            />
          </div>
        </div>

        {/* Footer Metrics */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 tabular-nums">
          <span>{formatPercentage(percentageUsed)} used</span>
          <span className={isOverBudget ? 'text-rose-600 font-semibold' : 'text-slate-700 font-medium'}>
            {isOverBudget
              ? `₹${Math.abs(remainingAmount).toFixed(2)} over limit`
              : `${formatCurrency(remainingAmount)} remaining`}
          </span>
        </div>
      </CardContent>
    </Card>
  );
};

export default BudgetCard;
