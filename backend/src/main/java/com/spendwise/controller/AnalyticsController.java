package com.spendwise.controller;

import com.spendwise.dto.AnalyticsOverviewResponse;
import com.spendwise.dto.ApiResponse;
import com.spendwise.dto.DashboardSummaryResponse;
import com.spendwise.service.AnalyticsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST Controller for financial analytics, dashboard summaries, and spending insights.
 */
@RestController
@RequestMapping("/api/v1/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    /**
     * Get dashboard summary cards (income, expenses, net savings, savings rate, recent transactions, budgets).
     */
    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<DashboardSummaryResponse>> getDashboardSummary(
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year) {

        DashboardSummaryResponse response = analyticsService.getDashboardSummary(month, year);
        return ResponseEntity.ok(ApiResponse.success("Dashboard metrics retrieved successfully", response));
    }

    /**
     * Get analytics charts data (category expense breakdown, 6-month trends, budget vs actual, insights).
     */
    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<AnalyticsOverviewResponse>> getAnalyticsOverview(
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year) {

        AnalyticsOverviewResponse response = analyticsService.getAnalyticsOverview(month, year);
        return ResponseEntity.ok(ApiResponse.success("Analytics overview retrieved successfully", response));
    }
}
