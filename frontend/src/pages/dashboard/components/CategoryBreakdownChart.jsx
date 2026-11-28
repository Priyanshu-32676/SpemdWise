import React from 'react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip 
} from 'recharts';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../../components/ui/Card';
import { formatCurrency, formatPercentage } from '../../../utils/formatters';

const PALETTE = [
  '#059669', // Emerald
  '#3b82f6', // Blue
  '#f59e0b', // Amber
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#06b6d4', // Cyan
  '#64748b', // Slate
  '#f97316', // Orange
];

const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const amount = Number(data.amount ?? data.totalAmount) || 0;
    const percentage = Number(data.percentage ?? data.percentageOfTotal) || 0;

    return (
      <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-elevated text-xs space-y-1 z-50">
        <p className="font-semibold text-slate-900">{data.category}</p>
        <p className="text-slate-600">
          Amount: <span className="font-semibold text-slate-900 tabular-nums">{formatCurrency(amount)}</span>
        </p>
        <p className="text-slate-500">
          Share: <span className="font-semibold text-emerald-600">{formatPercentage(percentage)}</span>
        </p>
      </div>
    );
  }
  return null;
};

export const CategoryBreakdownChart = ({ categories = [], loading }) => {
  const normalizedData = (categories || []).map((cat) => ({
    category: cat.category,
    amount: Number(cat.amount ?? cat.totalAmount) || 0,
    percentage: Number(cat.percentage ?? cat.percentageOfTotal) || 0,
  }));

  const hasData = normalizedData.length > 0;

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div>
          <CardTitle>Spending by Category</CardTitle>
          <CardDescription>Distribution of expenses for current billing cycle</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-between p-4">
        {loading ? (
          <div className="w-full h-64 bg-slate-100/60 rounded animate-pulse" />
        ) : !hasData ? (
          <div className="text-center text-xs text-slate-400 py-12 flex-1 flex items-center justify-center">
            No categorized expenditures recorded for this period.
          </div>
        ) : (
          <>
            {/* Donut Chart */}
            <div className="h-52 w-full relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<CustomPieTooltip />} />
                  <Pie
                    data={normalizedData}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {normalizedData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={PALETTE[index % PALETTE.length]} 
                        stroke="#ffffff"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Category Legend List */}
            <div className="space-y-2 mt-4 pt-4 border-t border-slate-100 max-h-40 overflow-y-auto pr-1">
              {normalizedData.map((cat, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 truncate">
                    <span 
                      className="w-2.5 h-2.5 rounded-full shrink-0" 
                      style={{ backgroundColor: PALETTE[idx % PALETTE.length] }} 
                    />
                    <span className="text-slate-700 truncate font-medium">{cat.category}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 tabular-nums">
                    <span className="text-slate-900 font-semibold">{formatCurrency(cat.amount)}</span>
                    <span className="text-slate-400 text-[11px] w-12 text-right">{formatPercentage(cat.percentage)}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default CategoryBreakdownChart;
