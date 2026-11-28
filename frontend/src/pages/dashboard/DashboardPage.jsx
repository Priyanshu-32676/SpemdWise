import React, { useState, useEffect, useCallback } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { ErrorState } from '../../components/common/ErrorState';
import { KpiSummaryGrid } from './components/KpiSummaryGrid';
import { CashflowTrendChart } from './components/CashflowTrendChart';
import { CategoryBreakdownChart } from './components/CategoryBreakdownChart';
import { BudgetOverviewCard } from './components/BudgetOverviewCard';
import { RecentTransactionsTable } from './components/RecentTransactionsTable';
import { QuickTransactionModal } from './components/QuickTransactionModal';
import { analyticsService } from '../../services/analyticsService';
import { Plus, RotateCw } from 'lucide-react';
import { formatMonthYear } from '../../utils/formatters';

export const DashboardPage = () => {
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

  const [dashboardData, setDashboardData] = useState(null);
  const [overviewData, setOverviewData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Parallel requests for optimal load performance
      const [summaryRes, overviewRes] = await Promise.all([
        analyticsService.getDashboardSummary(selectedMonth, selectedYear),
        analyticsService.getOverview(selectedMonth, selectedYear),
      ]);

      setDashboardData(summaryRes?.data || summaryRes || {});
      setOverviewData(overviewRes?.data || overviewRes || {});
    } catch (err) {
      setError(err.message || 'Failed to fetch financial metrics from the server.');
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const activePeriodLabel = formatMonthYear(selectedMonth, selectedYear);

  return (
    <div className="space-y-8">
      {/* Page Header with Quick Actions */}
      <PageHeader
        title="Executive Financial Dashboard"
        description={`Real-time overview of monthly cashflow, category expenditures, and budget limits for ${activePeriodLabel}.`}
        badge={
          <Badge variant="emerald" dot>
            Live Sync
          </Badge>
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={RotateCw}
              onClick={fetchDashboardData}
              disabled={loading}
              title="Refresh dashboard metrics"
            >
              Refresh
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => setIsQuickAddOpen(true)}
            >
              Add Transaction
            </Button>
          </div>
        }
      />

      {/* Error Banner if API fails */}
      {error && (
        <ErrorState
          title="Could not retrieve financial data"
          message={error}
          onRetry={fetchDashboardData}
        />
      )}

      {/* 1. Top KPI Summary Grid */}
      <KpiSummaryGrid
        data={dashboardData}
        loading={loading}
      />

      {/* 2. Visual Charts Row (Cashflow Trends & Category Breakdown) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CashflowTrendChart
            trends={overviewData?.monthlyTrends}
            loading={loading}
          />
        </div>
        <div className="lg:col-span-1">
          <CategoryBreakdownChart
            categories={overviewData?.categoryBreakdown}
            loading={loading}
          />
        </div>
      </div>

      {/* 3. Operational Data Row (Budget Health & Recent Transactions) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BudgetOverviewCard
          budgets={dashboardData?.budgetVsActual}
          loading={loading}
        />
        <RecentTransactionsTable
          transactions={dashboardData?.recentTransactions}
          loading={loading}
        />
      </div>

      {/* Quick Add Transaction Modal */}
      <QuickTransactionModal
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
        onSuccess={fetchDashboardData}
      />
    </div>
  );
};

export default DashboardPage;
