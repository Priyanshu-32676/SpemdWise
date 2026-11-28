import React from 'react';
import { Card, CardContent } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { formatCurrency, formatPercentage } from '../../../utils/formatters';
import { TrendingUp, TrendingDown, PiggyBank, Percent } from 'lucide-react';

export const AnalyticsKpiStrip = ({
  totalIncome = 0,
  totalExpense = 0,
  netSavings = 0,
}) => {
  const incomeNum = Number(totalIncome) || 0;
  const expenseNum = Number(totalExpense) || 0;
  const savingsNum = Number(netSavings) || (incomeNum - expenseNum);

  const savingsRate = incomeNum > 0 ? (savingsNum / incomeNum) * 100 : 0;

  // Evaluate financial health
  let healthBadge = { label: 'Balanced', variant: 'slate' };
  if (savingsRate >= 30) {
    healthBadge = { label: 'Super Saver (≥30%)', variant: 'emerald' };
  } else if (savingsRate >= 20) {
    healthBadge = { label: 'Optimal Health (≥20%)', variant: 'emerald' };
  } else if (savingsRate >= 10) {
    healthBadge = { label: 'Steady Growth (≥10%)', variant: 'blue' };
  } else if (savingsRate > 0) {
    healthBadge = { label: 'Low Buffer (<10%)', variant: 'amber' };
  } else if (savingsNum < 0) {
    healthBadge = { label: 'Cash Deficit', variant: 'rose' };
  }

  const metrics = [
    {
      title: 'Total Inflow',
      value: formatCurrency(incomeNum),
      caption: 'Gross monthly earnings',
      icon: TrendingUp,
      iconColor: 'text-emerald-600 bg-emerald-50 border-emerald-100',
      valueColor: 'text-slate-900',
    },
    {
      title: 'Total Outflow',
      value: formatCurrency(expenseNum),
      caption: 'Monthly expenditure',
      icon: TrendingDown,
      iconColor: 'text-rose-600 bg-rose-50 border-rose-100',
      valueColor: 'text-slate-900',
    },
    {
      title: 'Net Capital Retained',
      value: formatCurrency(savingsNum),
      caption: savingsNum >= 0 ? 'Surplus added to wealth' : 'Excess outflow drawn',
      icon: PiggyBank,
      iconColor: savingsNum >= 0 ? 'text-emerald-600 bg-emerald-50 border-emerald-100' : 'text-rose-600 bg-rose-50 border-rose-100',
      valueColor: savingsNum >= 0 ? 'text-emerald-600' : 'text-rose-600',
    },
    {
      title: 'Savings Efficiency Rate',
      value: formatPercentage(savingsRate),
      caption: (
        <span className="flex items-center gap-1.5 mt-0.5">
          <Badge variant={healthBadge.variant}>{healthBadge.label}</Badge>
        </span>
      ),
      icon: Percent,
      iconColor: 'text-blue-600 bg-blue-50 border-blue-100',
      valueColor: 'text-slate-900',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((m, idx) => {
        const Icon = m.icon;
        return (
          <Card key={idx} className="hover:border-slate-300 transition-all">
            <CardContent className="p-5 flex items-start justify-between">
              <div className="space-y-1">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                  {m.title}
                </span>
                <p className={`text-2xl font-bold tabular-nums tracking-tight ${m.valueColor}`}>
                  {m.value}
                </p>
                <div className="text-xs text-slate-500">{m.caption}</div>
              </div>
              <div className={`p-2.5 rounded-lg border ${m.iconColor}`}>
                <Icon className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default AnalyticsKpiStrip;
