import React from 'react';
import { Card, CardContent } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { SkeletonCard } from '../../../components/ui/Skeleton';
import { formatCurrency, formatPercentage } from '../../../utils/formatters';
import { ArrowUpRight, ArrowDownRight, Wallet, TrendingUp, AlertTriangle } from 'lucide-react';

export const KpiSummaryGrid = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  const totalIncome = Number(data?.totalIncome) || 0;
  const totalExpenses = Number(data?.totalExpenses ?? data?.totalExpense) || 0;
  const netSavings = Number(data?.netSavings) || 0;
  const savingsRatePercentage = Number(data?.savingsRate ?? data?.savingsRatePercentage) || 0;

  const isNetPositive = Number(netSavings) >= 0;
  const isHealthySavings = Number(savingsRatePercentage) >= 20.0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {/* 1. Total Income */}
      <Card className="hover:border-slate-300 transition-colors">
        <CardContent className="p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Income</span>
            <div className="p-1.5 rounded-md bg-emerald-50 text-emerald-600">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(totalIncome)}
          </div>
          <p className="text-xs text-emerald-600 font-medium">
            Active cash inflow
          </p>
        </CardContent>
      </Card>

      {/* 2. Total Expenses */}
      <Card className="hover:border-slate-300 transition-colors">
        <CardContent className="p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Expenses</span>
            <div className="p-1.5 rounded-md bg-rose-50 text-rose-600">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(totalExpenses)}
          </div>
          <p className="text-xs text-rose-600 font-medium">
            Monthly expenditures
          </p>
        </CardContent>
      </Card>

      {/* 3. Net Savings */}
      <Card className="hover:border-slate-300 transition-colors">
        <CardContent className="p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Net Savings</span>
            <div className={`p-1.5 rounded-md ${isNetPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className={`text-2xl font-bold tabular-nums ${isNetPositive ? 'text-emerald-700' : 'text-rose-700'}`}>
            {formatCurrency(netSavings)}
          </div>
          <p className="text-xs text-slate-500 font-medium">
            {isNetPositive ? 'Retained capital' : 'Deficit this period'}
          </p>
        </CardContent>
      </Card>

      {/* 4. Savings Rate */}
      <Card className="hover:border-slate-300 transition-colors">
        <CardContent className="p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Savings Rate</span>
            <div className="p-1.5 rounded-md bg-slate-100 text-slate-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {formatPercentage(savingsRatePercentage)}
          </div>
          <div className="pt-0.5">
            <Badge variant={isHealthySavings ? 'emerald' : 'amber'}>
              {isHealthySavings ? 'Healthy (>20%)' : 'Needs Attention'}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default KpiSummaryGrid;
