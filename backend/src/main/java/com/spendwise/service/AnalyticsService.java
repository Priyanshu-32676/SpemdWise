package com.spendwise.service;

import com.spendwise.dto.*;
import com.spendwise.entity.BudgetStatus;
import com.spendwise.entity.Transaction;
import com.spendwise.entity.TransactionType;
import com.spendwise.repository.TransactionRepository;
import com.spendwise.security.SecurityUtils;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Service calculating analytics, dashboard metrics, category breakdowns, and spending insights.
 */
@Service
public class AnalyticsService {

    private final TransactionRepository transactionRepository;
    private final BudgetService budgetService;

    public AnalyticsService(TransactionRepository transactionRepository, BudgetService budgetService) {
        this.transactionRepository = transactionRepository;
        this.budgetService = budgetService;
    }

    /**
     * Aggregates dashboard summary cards and recent activity.
     */
    @Transactional(readOnly = true)
    public DashboardSummaryResponse getDashboardSummary(Integer month, Integer year) {
        Long userId = SecurityUtils.getCurrentUserId();

        int targetMonth = (month != null) ? month : LocalDate.now().getMonthValue();
        int targetYear = (year != null) ? year : LocalDate.now().getYear();

        LocalDate startDate = LocalDate.of(targetYear, targetMonth, 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());

        BigDecimal totalIncome = transactionRepository.sumAmountByUserIdAndTypeAndDateBetween(
                userId, TransactionType.INCOME, startDate, endDate
        );
        BigDecimal totalExpenses = transactionRepository.sumAmountByUserIdAndTypeAndDateBetween(
                userId, TransactionType.EXPENSE, startDate, endDate
        );

        totalIncome = (totalIncome != null) ? totalIncome.setScale(2, RoundingMode.HALF_UP) : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        totalExpenses = (totalExpenses != null) ? totalExpenses.setScale(2, RoundingMode.HALF_UP) : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

        BigDecimal netSavings = totalIncome.subtract(totalExpenses).setScale(2, RoundingMode.HALF_UP);
        BigDecimal savingsRate = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

        if (totalIncome.compareTo(BigDecimal.ZERO) > 0) {
            savingsRate = netSavings.divide(totalIncome, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                    .setScale(2, RoundingMode.HALF_UP);
        }

        // Fetch top 5 recent transactions
        Page<Transaction> recentTxPage = transactionRepository.findByUserId(
                userId,
                PageRequest.of(0, 5, Sort.by(Sort.Direction.DESC, "transactionDate", "createdAt"))
        );
        List<TransactionResponse> recentTransactions = recentTxPage.getContent().stream()
                .map(TransactionResponse::fromEntity)
                .toList();

        // Fetch budgets for this period
        List<BudgetResponse> budgets = budgetService.getBudgetsForPeriod(targetMonth, targetYear);

        return DashboardSummaryResponse.builder()
                .month(targetMonth)
                .year(targetYear)
                .totalIncome(totalIncome)
                .totalExpenses(totalExpenses)
                .remainingBalance(netSavings)
                .netSavings(netSavings)
                .savingsRate(savingsRate)
                .recentTransactions(recentTransactions)
                .budgets(budgets)
                .build();
    }

    /**
     * Generates comprehensive analytics for charts and spending insights.
     */
    @Transactional(readOnly = true)
    public AnalyticsOverviewResponse getAnalyticsOverview(Integer month, Integer year) {
        Long userId = SecurityUtils.getCurrentUserId();

        int targetMonth = (month != null) ? month : LocalDate.now().getMonthValue();
        int targetYear = (year != null) ? year : LocalDate.now().getYear();

        LocalDate startDate = LocalDate.of(targetYear, targetMonth, 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());

        BigDecimal totalIncome = transactionRepository.sumAmountByUserIdAndTypeAndDateBetween(
                userId, TransactionType.INCOME, startDate, endDate
        );
        BigDecimal totalExpenses = transactionRepository.sumAmountByUserIdAndTypeAndDateBetween(
                userId, TransactionType.EXPENSE, startDate, endDate
        );

        totalIncome = (totalIncome != null) ? totalIncome.setScale(2, RoundingMode.HALF_UP) : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        totalExpenses = (totalExpenses != null) ? totalExpenses.setScale(2, RoundingMode.HALF_UP) : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        BigDecimal netSavings = totalIncome.subtract(totalExpenses).setScale(2, RoundingMode.HALF_UP);

        // 1. Category Expense Breakdown
        List<CategoryExpenseBreakdown> categoryBreakdowns = new ArrayList<>();
        List<Object[]> categoryRows = transactionRepository.findCategoryExpenseBreakdown(userId, startDate, endDate);

        for (Object[] row : categoryRows) {
            String cat = (String) row[0];
            BigDecimal amount = ((BigDecimal) row[1]).setScale(2, RoundingMode.HALF_UP);
            BigDecimal percentage = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

            if (totalExpenses.compareTo(BigDecimal.ZERO) > 0) {
                percentage = amount.divide(totalExpenses, 4, RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100))
                        .setScale(2, RoundingMode.HALF_UP);
            }

            categoryBreakdowns.add(CategoryExpenseBreakdown.builder()
                    .category(cat)
                    .amount(amount)
                    .percentage(percentage)
                    .build());
        }

        // 2. 6-Month Monthly Trends
        List<MonthlyTrendItem> monthlyTrends = new ArrayList<>();
        YearMonth currentYearMonth = YearMonth.of(targetYear, targetMonth);

        for (int i = 5; i >= 0; i--) {
            YearMonth ym = currentYearMonth.minusMonths(i);
            LocalDate mStart = ym.atDay(1);
            LocalDate mEnd = ym.atEndOfMonth();

            BigDecimal mIncome = transactionRepository.sumAmountByUserIdAndTypeAndDateBetween(userId, TransactionType.INCOME, mStart, mEnd);
            BigDecimal mExpense = transactionRepository.sumAmountByUserIdAndTypeAndDateBetween(userId, TransactionType.EXPENSE, mStart, mEnd);

            mIncome = (mIncome != null) ? mIncome.setScale(2, RoundingMode.HALF_UP) : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
            mExpense = (mExpense != null) ? mExpense.setScale(2, RoundingMode.HALF_UP) : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
            BigDecimal mSavings = mIncome.subtract(mExpense).setScale(2, RoundingMode.HALF_UP);

            monthlyTrends.add(MonthlyTrendItem.builder()
                    .month(ym.getMonthValue())
                    .year(ym.getYear())
                    .monthName(ym.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH))
                    .income(mIncome)
                    .expense(mExpense)
                    .savings(mSavings)
                    .build());
        }

        // 3. Budget vs Actual
        List<BudgetResponse> budgets = budgetService.getBudgetsForPeriod(targetMonth, targetYear);
        List<BudgetVsActualItem> budgetVsActual = budgets.stream()
                .map(b -> BudgetVsActualItem.builder()
                        .category(b.getCategory())
                        .budgetLimit(b.getMonthlyLimit())
                        .actualSpent(b.getSpentAmount())
                        .remaining(b.getRemainingAmount())
                        .percentageUsed(b.getPercentageUsed())
                        .status(b.getStatus())
                        .build())
                .toList();

        // 4. Rule-Based Spending Insights
        List<SpendingInsight> insights = generateInsights(totalIncome, totalExpenses, netSavings, categoryBreakdowns, budgetVsActual);

        return AnalyticsOverviewResponse.builder()
                .month(targetMonth)
                .year(targetYear)
                .totalIncome(totalIncome)
                .totalExpense(totalExpenses)
                .netSavings(netSavings)
                .categoryBreakdown(categoryBreakdowns)
                .monthlyTrends(monthlyTrends)
                .budgetVsActual(budgetVsActual)
                .insights(insights)
                .build();
    }

    /**
     * Rule-based engine that produces actionable spending insights without unnecessary AI complexity.
     */
    private List<SpendingInsight> generateInsights(
            BigDecimal totalIncome,
            BigDecimal totalExpenses,
            BigDecimal netSavings,
            List<CategoryExpenseBreakdown> categories,
            List<BudgetVsActualItem> budgets) {

        List<SpendingInsight> insights = new ArrayList<>();

        // Savings Rate Insight
        if (totalIncome.compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal savingsRate = netSavings.divide(totalIncome, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100));

            if (savingsRate.compareTo(BigDecimal.valueOf(20)) >= 0) {
                insights.add(SpendingInsight.builder()
                        .type("SUCCESS")
                        .title("Healthy Savings Rate")
                        .message("You saved " + savingsRate.setScale(1, RoundingMode.HALF_UP) + "% of your income this month. Great job!")
                        .build());
            } else if (savingsRate.compareTo(BigDecimal.ZERO) < 0) {
                insights.add(SpendingInsight.builder()
                        .type("WARNING")
                        .title("Negative Cash Flow")
                        .message("Your expenses exceeded your income by ₹" + netSavings.abs().setScale(2, RoundingMode.HALF_UP) + " this month.")
                        .build());
            }
        }

        // Top Spending Category Insight
        if (!categories.isEmpty()) {
            CategoryExpenseBreakdown topCategory = categories.get(0);
            if (topCategory.getPercentage().compareTo(BigDecimal.valueOf(30)) >= 0) {
                insights.add(SpendingInsight.builder()
                        .type("INFO")
                        .title("High Category Concentration")
                        .message("Your largest expense category is '" + topCategory.getCategory() +
                                "' accounting for " + topCategory.getPercentage() + "% of all expenses.")
                        .build());
            }
        }

        // Budget Overrun Alerts
        long exceededCount = budgets.stream().filter(b -> b.getStatus() == BudgetStatus.EXCEEDED).count();
        if (exceededCount > 0) {
            insights.add(SpendingInsight.builder()
                    .type("WARNING")
                    .title("Budget Exceeded Alert")
                    .message("You have exceeded your monthly limit in " + exceededCount + " budget category/categories.")
                    .build());
        }

        if (insights.isEmpty()) {
            insights.add(SpendingInsight.builder()
                    .type("INFO")
                    .title("Finances On Track")
                    .message("Your spending and budgets are well balanced for this period.")
                    .build());
        }

        return insights;
    }
}
