import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../../components/ui/Card';
import { formatCurrency, formatPercentage } from '../../../utils/formatters';
import { CATEGORY_COLORS, PALETTE_FALLBACK } from '../../../constants/theme';
import { PieChart as PieIcon } from 'lucide-react';

export const CategoryDistributionChart = ({
  categoryBreakdown = [],
  totalExpense = 0,
}) => {
  const data = Array.isArray(categoryBreakdown)
    ? categoryBreakdown.map((item) => ({
        name: item.category,
        value: Number(item.amount) || 0,
        percentage: Number(item.percentage) || 0,
      }))
    : [];

  const sortedData = [...data].sort((a, b) => b.value - a.value);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0];
      return (
        <div className="bg-slate-900 text-white px-3.5 py-2.5 rounded-lg shadow-xl text-xs space-y-1 border border-slate-800">
          <p className="font-semibold text-slate-200">{item.name}</p>
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Total Spent:</span>
            <span className="font-bold text-emerald-400 tabular-nums">
              {formatCurrency(item.value)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Share of Outflow:</span>
            <span className="font-semibold text-slate-200 tabular-nums">
              {formatPercentage(item.payload.percentage)}
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="flex flex-col justify-between">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PieIcon className="w-4 h-4 text-emerald-600" />
          Category Expense Allocation
        </CardTitle>
        <CardDescription>
          Distribution of monthly expenditures across spending categories.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {data.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-sm">
            <p>No expense data recorded for this month.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Donut Chart */}
            <div className="md:col-span-6 h-64 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<CustomTooltip />} />
                  <Pie
                    data={sortedData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {sortedData.map((entry, index) => {
                      const color =
                        CATEGORY_COLORS[entry.name] ||
                        PALETTE_FALLBACK[index % PALETTE_FALLBACK.length];
                      return <Cell key={`cell-${index}`} fill={color} />;
                    })}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                  Total
                </span>
                <span className="text-sm font-bold text-slate-900 tabular-nums">
                  {formatCurrency(totalExpense)}
                </span>
              </div>
            </div>

            {/* Categorical Breakdown List */}
            <div className="md:col-span-6 space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {sortedData.map((item, idx) => {
                const color =
                  CATEGORY_COLORS[item.name] ||
                  PALETTE_FALLBACK[idx % PALETTE_FALLBACK.length];

                return (
                  <div
                    key={item.name}
                    className="flex items-center justify-between text-xs p-2 rounded-md hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <span className="font-medium text-slate-800 truncate">
                        {item.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 tabular-nums">
                      <span className="font-semibold text-slate-900">
                        {formatCurrency(item.value)}
                      </span>
                      <span className="text-slate-400 w-12 text-right">
                        {formatPercentage(item.percentage)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CategoryDistributionChart;
