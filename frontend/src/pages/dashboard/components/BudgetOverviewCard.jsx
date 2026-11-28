import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { formatCurrency, formatPercentage } from '../../../utils/formatters';
import { BUDGET_STATUS_CONFIG } from '../../../constants/theme';
import { ArrowRight, Target } from 'lucide-react';

export const BudgetOverviewCard = ({ budgets, loading }) => {
  const hasBudgets = budgets && budgets.length > 0;

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div>
          <CardTitle>Budget Health & Limits</CardTitle>
          <CardDescription>Real-time threshold tracking against monthly caps</CardDescription>
        </div>
        <Link to="/budgets">
          <Button variant="ghost" size="sm" className="text-xs -mr-2">
            <span>Manage</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent className="flex-1 p-6">
        {loading ? (
          <div className="space-y-4">
            <div className="h-10 bg-slate-100 rounded animate-pulse" />
            <div className="h-10 bg-slate-100 rounded animate-pulse" />
            <div className="h-10 bg-slate-100 rounded animate-pulse" />
          </div>
        ) : !hasBudgets ? (
          <div className="text-center py-8 space-y-3">
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto">
              <Target className="w-5 h-5" />
            </div>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              No budgets established for this month. Set category limits to prevent overspending.
            </p>
            <Link to="/budgets">
              <Button variant="secondary" size="sm">
                Create First Budget
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {budgets.slice(0, 4).map((b, idx) => {
              const statusCfg = BUDGET_STATUS_CONFIG[b.status] || BUDGET_STATUS_CONFIG.NORMAL;
              const percent = Math.min(Number(b.percentageUsed) || 0, 100);

              return (
                <div key={idx} className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-800">{b.category}</span>
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${statusCfg.badgeClass}`}>
                        {statusCfg.label}
                      </span>
                    </div>
                    <div className="tabular-nums text-slate-600">
                      <span className="font-semibold text-slate-900">{formatCurrency(b.spentAmount ?? b.actualSpent ?? 0)}</span>
                      <span className="text-slate-400 mx-1">/</span>
                      <span>{formatCurrency(b.monthlyLimit)}</span>
                    </div>
                  </div>

                  {/* Progress Bar Container */}
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 rounded-full ${statusCfg.barClass}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
                    <span>{formatPercentage(b.percentageUsed)} utilized</span>
                    <span>
                      {Number(b.remainingAmount) >= 0
                        ? `${formatCurrency(b.remainingAmount)} remaining`
                        : `${formatCurrency(Math.abs(b.remainingAmount))} over limit`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BudgetOverviewCard;
