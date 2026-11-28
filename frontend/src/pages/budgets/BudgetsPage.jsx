import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { budgetService } from '../../services/budgetService';
import { formatCurrency, formatPercentage, formatMonthYear } from '../../utils/formatters';
import { PeriodSelector } from '../../components/common/PeriodSelector';
import { BudgetCard } from './components/BudgetCard';
import { BudgetFormModal } from './components/BudgetFormModal';
import { Plus, Target, AlertTriangle, ShieldCheck, RefreshCw } from 'lucide-react';

export const BudgetsPage = () => {
  const currentDate = new Date();
  const [month, setMonth] = useState(currentDate.getMonth() + 1);
  const [year, setYear] = useState(currentDate.getFullYear());

  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);

  // Delete dialog states
  const [deletingBudget, setDeletingBudget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load budgets for selected period
  const fetchBudgets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await budgetService.getBudgets(month, year);
      setBudgets(Array.isArray(data) ? data : data?.data || []);
    } catch (err) {
      console.error('Failed to load budgets:', err);
      setError(err.message || 'Unable to load budgets for this period.');
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  // Aggregate metrics
  const totalBudgeted = budgets.reduce(
    (sum, b) => sum + (Number(b.monthlyLimit) || 0),
    0
  );
  const totalSpent = budgets.reduce(
    (sum, b) => sum + (Number(b.spentAmount ?? b.actualSpent) || 0),
    0
  );
  const totalRemaining = totalBudgeted - totalSpent;
  const overallPercentage =
    totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0;

  const warningCount = budgets.filter((b) => b.status === 'WARNING').length;
  const exceededCount = budgets.filter((b) => b.status === 'EXCEEDED' || b.status === 'REACHED').length;

  const handleCreate = () => {
    setEditingBudget(null);
    setIsFormOpen(true);
  };

  const handleEdit = (budget) => {
    setEditingBudget(budget);
    setIsFormOpen(true);
  };

  const handleDeletePrompt = (budget) => {
    setDeletingBudget(budget);
  };

  const handleConfirmDelete = async () => {
    if (!deletingBudget) return;
    setIsDeleting(true);
    try {
      await budgetService.deleteBudget(deletingBudget.id);
      toast.success(`Budget for ${deletingBudget.category} deleted`);
      setDeletingBudget(null);
      fetchBudgets();
    } catch (err) {
      toast.error(err.message || 'Failed to delete budget');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Monthly Budgets & Limits"
        description={`Establish categorical spending boundaries and receive automated threshold alerts for ${formatMonthYear(
          month,
          year
        )}.`}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={RefreshCw}
              onClick={fetchBudgets}
              isLoading={loading}
              title="Refresh budgets"
            >
              Refresh
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={handleCreate}
            >
              Create Budget
            </Button>
          </div>
        }
      />

      {/* Period Selection Bar */}
      <PeriodSelector
        month={month}
        setMonth={setMonth}
        year={year}
        setYear={setYear}
      />

      {/* Monthly Budget Summary Banner */}
      {!loading && !error && budgets.length > 0 && (
        <Card className="bg-slate-900 text-white border-slate-800 shadow-sm overflow-hidden relative">
          <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Total Budgeted */}
              <div className="space-y-1">
                <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Total Budgeted
                </span>
                <p className="text-2xl font-bold text-white tabular-nums">
                  {formatCurrency(totalBudgeted)}
                </p>
                <p className="text-xs text-slate-400">
                  Across {budgets.length} {budgets.length === 1 ? 'category' : 'categories'}
                </p>
              </div>

              {/* Total Spent */}
              <div className="space-y-1">
                <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Actual Spent
                </span>
                <p className="text-2xl font-bold text-slate-100 tabular-nums">
                  {formatCurrency(totalSpent)}
                </p>
                <p className="text-xs text-slate-400 tabular-nums">
                  {formatPercentage(overallPercentage)} of total allocation
                </p>
              </div>

              {/* Net Remaining */}
              <div className="space-y-1">
                <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Net Remaining
                </span>
                <p
                  className={`text-2xl font-bold tabular-nums ${
                    totalRemaining < 0 ? 'text-rose-400' : 'text-emerald-400'
                  }`}
                >
                  {formatCurrency(totalRemaining)}
                </p>
                <p className="text-xs text-slate-400">
                  {totalRemaining < 0 ? 'Exceeding overall limit' : 'Available spending capacity'}
                </p>
              </div>

              {/* Alert Status */}
              <div className="space-y-1 flex flex-col justify-center border-t md:border-t-0 md:border-l border-slate-800 md:pl-6 pt-4 md:pt-0">
                <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Category Status
                </span>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {exceededCount > 0 ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {exceededCount} Over Limit
                    </span>
                  ) : null}
                  {warningCount > 0 ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {warningCount} Warning
                    </span>
                  ) : null}
                  {exceededCount === 0 && warningCount === 0 ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      All Within Limits
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Overall Progress Bar */}
            <div className="mt-6 pt-4 border-t border-slate-800 space-y-2">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Aggregate Spending Pace</span>
                <span className="font-semibold text-white tabular-nums">
                  {formatPercentage(overallPercentage)}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    overallPercentage > 100
                      ? 'bg-rose-500'
                      : overallPercentage >= 80
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(overallPercentage, 100)}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Budget Grid / States */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : error ? (
        <ErrorState
          title="Failed to Load Budgets"
          message={error}
          onRetry={fetchBudgets}
        />
      ) : budgets.length === 0 ? (
        <EmptyState
          icon={Target}
          title={`No budgets set for ${formatMonthYear(month, year)}`}
          description="Establish monthly spending thresholds for groceries, dining, shopping, and more to proactively control expenses."
          actionLabel="Create Monthly Budget"
          onAction={handleCreate}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {budgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              onEdit={handleEdit}
              onDelete={handleDeletePrompt}
            />
          ))}
        </div>
      )}

      {/* Budget Form Modal (Create / Edit) */}
      <BudgetFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={fetchBudgets}
        month={month}
        year={year}
        budgetToEdit={editingBudget}
      />

      {/* Confirm Deletion Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deletingBudget)}
        onClose={() => setDeletingBudget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Budget Target?"
        description={`Are you sure you want to delete the monthly budget for "${deletingBudget?.category}" in ${formatMonthYear(
          month,
          year
        )}? Historical transaction records will not be altered.`}
        confirmLabel="Delete Budget"
        isLoading={isDeleting}
        variant="danger"
      />
    </div>
  );
};

export default BudgetsPage;
