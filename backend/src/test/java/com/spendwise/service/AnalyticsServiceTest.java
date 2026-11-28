package com.spendwise.service;

import com.spendwise.dto.AnalyticsOverviewResponse;
import com.spendwise.dto.DashboardSummaryResponse;
import com.spendwise.entity.Role;
import com.spendwise.entity.TransactionType;
import com.spendwise.entity.User;
import com.spendwise.repository.TransactionRepository;
import com.spendwise.security.CustomUserDetails;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.lang.reflect.Proxy;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class AnalyticsServiceTest {

    private AnalyticsService analyticsService;

    @BeforeEach
    void setUp() {
        User testUser = User.builder()
                .id(300L)
                .email("analytics@spendwise.com")
                .fullName("Analytics User")
                .role(Role.ROLE_USER)
                .build();

        CustomUserDetails userDetails = new CustomUserDetails(testUser);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities())
        );

        TransactionRepository fakeTxRepo = (TransactionRepository) Proxy.newProxyInstance(
                TransactionRepository.class.getClassLoader(),
                new Class<?>[]{TransactionRepository.class},
                (proxy, method, args) -> {
                    String name = method.getName();
                    if ("sumAmountByUserIdAndTypeAndDateBetween".equals(name)) {
                        TransactionType type = (TransactionType) args[1];
                        if (type == TransactionType.INCOME) {
                            return new BigDecimal("5000.00");
                        } else {
                            return new BigDecimal("3000.00");
                        }
                    }
                    if ("findFilteredTransactions".equals(name) || "findByUserId".equals(name)) {
                        return new PageImpl<>(Collections.emptyList());
                    }
                    if ("findCategoryExpenseBreakdown".equals(name)) {
                        List<Object[]> rows = new ArrayList<>();
                        rows.add(new Object[]{"FOOD", new BigDecimal("1800.00")});
                        rows.add(new Object[]{"UTILITIES", new BigDecimal("1200.00")});
                        return rows;
                    }
                    return null;
                }
        );

        BudgetService fakeBudgetService = new BudgetService(null, null, null) {
            @Override
            public List<com.spendwise.dto.BudgetResponse> getBudgetsForPeriod(Integer m, Integer y) {
                return Collections.emptyList();
            }
        };

        analyticsService = new AnalyticsService(fakeTxRepo, fakeBudgetService);
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    @DisplayName("Dashboard Summary: Calculates net savings and savings rate with exact precision")
    void shouldCalculateDashboardSummaryAccurately() {
        DashboardSummaryResponse summary = analyticsService.getDashboardSummary(11, 2026);

        assertNotNull(summary);
        assertEquals(new BigDecimal("5000.00"), summary.getTotalIncome());
        assertEquals(new BigDecimal("3000.00"), summary.getTotalExpenses());
        assertEquals(new BigDecimal("2000.00"), summary.getNetSavings());
        // 2000 / 5000 = 40%
        assertEquals(new BigDecimal("40.00"), summary.getSavingsRate());
    }

    @Test
    @DisplayName("Analytics Overview: Computes category breakdown and generates healthy savings insight")
    void shouldComputeAnalyticsAndGenerateInsights() {
        AnalyticsOverviewResponse overview = analyticsService.getAnalyticsOverview(11, 2026);

        assertNotNull(overview);
        assertEquals(2, overview.getCategoryBreakdown().size());

        // Category 1: FOOD 1800 / 3000 = 60.00%
        assertEquals("FOOD", overview.getCategoryBreakdown().get(0).getCategory());
        assertEquals(new BigDecimal("60.00"), overview.getCategoryBreakdown().get(0).getPercentage());

        // Category 2: UTILITIES 1200 / 3000 = 40.00%
        assertEquals("UTILITIES", overview.getCategoryBreakdown().get(1).getCategory());
        assertEquals(new BigDecimal("40.00"), overview.getCategoryBreakdown().get(1).getPercentage());

        // 6-Month trends should have 6 items
        assertEquals(6, overview.getMonthlyTrends().size());

        // Insights generated
        assertFalse(overview.getInsights().isEmpty());
        assertTrue(overview.getInsights().stream().anyMatch(i -> "Healthy Savings Rate".equals(i.getTitle())));
        assertTrue(overview.getInsights().stream().anyMatch(i -> "High Category Concentration".equals(i.getTitle())));
    }
}
