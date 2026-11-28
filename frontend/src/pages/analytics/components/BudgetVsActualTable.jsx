import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../../components/ui/Card';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '../../../components/ui/Table';
import { formatCurrency, formatPercentage } from '../../../utils/formatters';
import { BUDGET_STATUS_CONFIG } from '../../../constants/theme';
import { Target, CheckCircle2, AlertTriangle, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const BudgetVsActualTable = ({ budgetVsActual = [] }) => {
  const items = Array.isArray(budgetVsActual) ? budgetVsActual : [];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-600" />
            Budget vs Actual Variance
          </CardTitle>
          <CardDescription>
            Categorical spending performance against configured monthly thresholds.
          </CardDescription>
        </div>
        <Link
          to="/budgets"
          className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
        >
          Manage Budgets
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </CardHeader>

      <CardContent>
        {items.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto">
              <Target className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-slate-700">No active budgets for this period</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Establish monthly limits on the Budgets page to monitor variance, prevent overspending, and generate variance metrics.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead align="right">Budgeted Limit</TableHead>
                  <TableHead align="right">Actual Spent</TableHead>
                  <TableHead align="right">Variance</TableHead>
                  <TableHead align="center">Utilization</TableHead>
                  <TableHead align="right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((row, idx) => {
                  const statusCfg =
                    BUDGET_STATUS_CONFIG[row.status] || BUDGET_STATUS_CONFIG.NORMAL;
                  const limit = Number(row.budgetLimit) || 0;
                  const spent = Number(row.actualSpent) || 0;
                  const remaining = Number(row.remaining) || (limit - spent);
                  const percent = Number(row.percentageUsed) || 0;
                  const isOver = remaining < 0;

                  return (
                    <TableRow key={idx}>
                      <TableCell className="font-semibold text-slate-900">
                        {row.category}
                      </TableCell>
                      <TableCell align="right" className="tabular-nums font-medium text-slate-700">
                        {formatCurrency(limit)}
                      </TableCell>
                      <TableCell align="right" className="tabular-nums font-semibold text-slate-900">
                        {formatCurrency(spent)}
                      </TableCell>
                      <TableCell align="right" className="tabular-nums">
                        <span
                          className={`font-semibold ${
                            isOver ? 'text-rose-600' : 'text-emerald-600'
                          }`}
                        >
                          {isOver
                            ? `+₹${Math.abs(remaining).toFixed(2)} (Over)`
                            : `-${formatCurrency(remaining)} (Under)`}
                        </span>
                      </TableCell>
                      <TableCell align="center">
                        <div className="w-24 mx-auto space-y-1">
                          <div className="flex justify-between text-[10px] text-slate-500 tabular-nums">
                            <span>{formatPercentage(percent)}</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${statusCfg.barClass}`}
                              style={{ width: `${Math.min(percent, 100)}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell align="right">
                        <span
                          className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusCfg.badgeClass}`}
                        >
                          {statusCfg.label}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BudgetVsActualTable;
