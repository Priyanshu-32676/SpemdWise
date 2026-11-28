import React, { useState, useEffect, useCallback } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/ui/Button';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/common/ErrorState';
import { PeriodSelector } from '../../components/common/PeriodSelector';
import { analyticsService } from '../../services/analyticsService';
import { formatMonthYear } from '../../utils/formatters';

// Analytics Page Components
import { AnalyticsKpiStrip } from './components/AnalyticsKpiStrip';
import { CategoryDistributionChart } from './components/CategoryDistributionChart';
import { CashflowTrendsChart } from './components/CashflowTrendsChart';
import { BudgetVsActualTable } from './components/BudgetVsActualTable';
import { SmartInsightsList } from './components/SmartInsightsList';

import { RefreshCw, Download } from 'lucide-react';
import { toast } from 'react-hot-toast';

export const AnalyticsPage = () => {
  const currentDate = new Date();
  const [month, setMonth] = useState(currentDate.getMonth() + 1);
  const [year, setYear] = useState(currentDate.getFullYear());

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await analyticsService.getOverview(month, year);
      setData(response?.data || response || {});
    } catch (err) {
      console.error('Failed to load analytics overview:', err);
      setError(err.message || 'Unable to load analytics data for this period.');
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const handleExportSummary = () => {
    if (!data) return;
    const summaryData = {
      period: formatMonthYear(month, year),
      totalIncome: data.totalIncome || 0,
      totalExpense: data.totalExpense || 0,
      netSavings: data.netSavings || 0,
      categories: data.categoryBreakdown || [],
      budgetsVsActual: data.budgetVsActual || [],
    };
    const jsonStr = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(summaryData, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonStr);
    downloadAnchor.setAttribute(
      'download',
      `SpendWise_Analytics_${year}_${String(month).padStart(2, '0')}.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success('Analytics summary exported successfully');
  };

  const totalIncome = Number(data?.totalIncome) || 0;
  const totalExpense = Number(data?.totalExpense) || 0;
  const netSavings = Number(data?.netSavings) || (totalIncome - totalExpense);
  const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Financial Analytics & Insights"
        description={`Categorical distributions, 6-month historical cash flow trends, and smart recommendations for ${formatMonthYear(
          month,
          year
        )}.`}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={RefreshCw}
              onClick={fetchAnalytics}
              isLoading={loading}
              title="Refresh telemetry"
            >
              Refresh
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={Download}
              onClick={handleExportSummary}
              disabled={loading || !data}
              title="Export period analytics as JSON"
            >
              Export
            </Button>
          </div>
        }
      />

      {/* Period Selector */}
      <PeriodSelector
        month={month}
        setMonth={setMonth}
        year={year}
        setYear={setYear}
      />

      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5"><SkeletonCard /></div>
            <div className="lg:col-span-7"><SkeletonCard /></div>
          </div>
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : error ? (
        <ErrorState
          title="Telemetry Unavailable"
          message={error}
          onRetry={fetchAnalytics}
        />
      ) : (
        <div className="space-y-6">
          {/* Executive KPI Ribbon */}
          <AnalyticsKpiStrip
            totalIncome={totalIncome}
            totalExpense={totalExpense}
            netSavings={netSavings}
          />

          {/* Charts Row: Category Donut & 6-Month Trends */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5">
              <CategoryDistributionChart
                categoryBreakdown={data?.categoryBreakdown || []}
                totalExpense={totalExpense}
              />
            </div>
            <div className="lg:col-span-7">
              <CashflowTrendsChart
                monthlyTrends={data?.monthlyTrends || []}
              />
            </div>
          </div>

          {/* Budget vs Actual Performance Variance */}
          <BudgetVsActualTable
            budgetVsActual={data?.budgetVsActual || []}
          />

          {/* Rule-Based Smart Advisory & Insights */}
          <SmartInsightsList
            insights={data?.insights || []}
            savingsRate={savingsRate}
          />
        </div>
      )}
    </div>
  );
};

export default AnalyticsPage;
