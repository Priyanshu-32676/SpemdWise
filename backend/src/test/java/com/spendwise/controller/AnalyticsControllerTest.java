package com.spendwise.controller;

import com.spendwise.dto.AnalyticsOverviewResponse;
import com.spendwise.dto.ApiResponse;
import com.spendwise.dto.DashboardSummaryResponse;
import com.spendwise.service.AnalyticsService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;

class AnalyticsControllerTest {

    @Test
    @DisplayName("GET /api/v1/analytics/dashboard returns HTTP 200 OK and DashboardSummaryResponse")
    void getDashboardSummaryReturnsOk() {
        AnalyticsService fakeService = new AnalyticsService(null, null) {
            @Override
            public DashboardSummaryResponse getDashboardSummary(Integer m, Integer y) {
                return DashboardSummaryResponse.builder()
                        .month(11)
                        .year(2026)
                        .totalIncome(new BigDecimal("5000.00"))
                        .totalExpenses(new BigDecimal("2500.00"))
                        .netSavings(new BigDecimal("2500.00"))
                        .savingsRate(new BigDecimal("50.00"))
                        .recentTransactions(Collections.emptyList())
                        .budgets(Collections.emptyList())
                        .build();
            }
        };

        AnalyticsController controller = new AnalyticsController(fakeService);
        ResponseEntity<ApiResponse<DashboardSummaryResponse>> response = controller.getDashboardSummary(11, 2026);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().isSuccess());
        assertEquals(new BigDecimal("5000.00"), response.getBody().getData().getTotalIncome());
    }

    @Test
    @DisplayName("GET /api/v1/analytics/overview returns HTTP 200 OK and AnalyticsOverviewResponse")
    void getAnalyticsOverviewReturnsOk() {
        AnalyticsService fakeService = new AnalyticsService(null, null) {
            @Override
            public AnalyticsOverviewResponse getAnalyticsOverview(Integer m, Integer y) {
                return AnalyticsOverviewResponse.builder()
                        .month(11)
                        .year(2026)
                        .totalIncome(new BigDecimal("5000.00"))
                        .totalExpense(new BigDecimal("2000.00"))
                        .netSavings(new BigDecimal("3000.00"))
                        .categoryBreakdown(Collections.emptyList())
                        .monthlyTrends(Collections.emptyList())
                        .budgetVsActual(Collections.emptyList())
                        .insights(Collections.emptyList())
                        .build();
            }
        };

        AnalyticsController controller = new AnalyticsController(fakeService);
        ResponseEntity<ApiResponse<AnalyticsOverviewResponse>> response = controller.getAnalyticsOverview(11, 2026);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().isSuccess());
        assertEquals(new BigDecimal("3000.00"), response.getBody().getData().getNetSavings());
    }
}
