package com.spendwise.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

/**
 * Detailed analytics response powering visual charts and data breakdowns.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsOverviewResponse {

    private int month;
    private int year;
    private BigDecimal totalIncome;
    private BigDecimal totalExpense;
    private BigDecimal netSavings;
    private List<CategoryExpenseBreakdown> categoryBreakdown;
    private List<MonthlyTrendItem> monthlyTrends;
    private List<BudgetVsActualItem> budgetVsActual;
    private List<SpendingInsight> insights;
}
