import React from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../../components/ui/Card';
import { formatCurrency } from '../../../utils/formatters';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-elevated text-xs space-y-1.5 z-50">
        <p className="font-semibold text-slate-800 border-b border-slate-100 pb-1">
          {label}
        </p>
        {payload.map((item, index) => (
          <div key={index} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-sm"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-slate-600">{item.name}:</span>
            </div>
            <span className="font-semibold text-slate-900 tabular-nums">
              {formatCurrency(item.value)}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export const CashflowTrendChart = ({ trends, loading }) => {
  const hasData = trends && trends.length > 0;

  // Format data for Recharts
  const chartData = hasData
    ? trends.map((t) => ({
        name: `${t.monthName?.substring(0, 3)}`,
        Income: Number(t.income) || 0,
        Expenses: Number(t.expense) || 0,
        Net: Number(t.netSavings) || 0,
      }))
    : [];

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div>
          <CardTitle>Cash Flow Momentum (6 Months)</CardTitle>
          <CardDescription>Historical comparison of monthly income against expenditures</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-1 min-h-[300px] flex items-center justify-center p-4">
        {loading ? (
          <div className="w-full h-64 bg-slate-100/60 rounded animate-pulse" />
        ) : !hasData ? (
          <div className="text-center text-xs text-slate-400 py-12">
            No historical trend data available yet.
          </div>
        ) : (
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                barGap={6}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  tickLine={false} 
                  axisLine={{ stroke: '#e2e8f0' }} 
                  tick={{ fontSize: 11, fill: '#64748b' }} 
                />
                <YAxis 
                  tickLine={false} 
                  axisLine={false} 
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickFormatter={(val) => `₹${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  verticalAlign="top" 
                  align="right" 
                  iconType="circle"
                  wrapperStyle={{ fontSize: '11px', paddingBottom: '12px' }}
                />
                <Bar 
                  dataKey="Income" 
                  name="Income" 
                  fill="#10b981" 
                  radius={[4, 4, 0, 0]} 
                  maxBarSize={32}
                />
                <Bar 
                  dataKey="Expenses" 
                  name="Expenses" 
                  fill="#ef4444" 
                  radius={[4, 4, 0, 0]} 
                  maxBarSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CashflowTrendChart;
