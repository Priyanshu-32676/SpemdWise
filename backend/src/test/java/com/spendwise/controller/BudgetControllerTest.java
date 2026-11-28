package com.spendwise.controller;

import com.spendwise.dto.ApiResponse;
import com.spendwise.dto.BudgetResponse;
import com.spendwise.dto.CreateBudgetRequest;
import com.spendwise.entity.BudgetStatus;
import com.spendwise.service.BudgetService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class BudgetControllerTest {

    @Test
    @DisplayName("POST /api/v1/budgets returns HTTP 201 Created and BudgetResponse")
    void createBudgetReturnsCreated() {
        BudgetService fakeService = new BudgetService(null, null, null) {
            @Override
            public BudgetResponse createBudget(CreateBudgetRequest req) {
                return BudgetResponse.builder()
                        .id(1L)
                        .category(req.getCategory())
                        .monthlyLimit(req.getMonthlyLimit())
                        .month(req.getMonth())
                        .year(req.getYear())
                        .spentAmount(BigDecimal.ZERO)
                        .remainingAmount(req.getMonthlyLimit())
                        .percentageUsed(BigDecimal.ZERO)
                        .status(BudgetStatus.NORMAL)
                        .createdAt(Instant.now())
                        .build();
            }
        };

        BudgetController controller = new BudgetController(fakeService);
        CreateBudgetRequest request = CreateBudgetRequest.builder()
                .category("ENTERTAINMENT")
                .monthlyLimit(new BigDecimal("250.00"))
                .month(11)
                .year(2026)
                .build();

        ResponseEntity<ApiResponse<BudgetResponse>> response = controller.createBudget(request);

        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().isSuccess());
        assertEquals("ENTERTAINMENT", response.getBody().getData().getCategory());
    }

    @Test
    @DisplayName("GET /api/v1/budgets returns HTTP 200 OK and list of budgets")
    void getBudgetsReturnsOk() {
        BudgetService fakeService = new BudgetService(null, null, null) {
            @Override
            public List<BudgetResponse> getBudgetsForPeriod(Integer m, Integer y) {
                return List.of(BudgetResponse.builder()
                        .id(1L)
                        .category("FOOD")
                        .monthlyLimit(new BigDecimal("400.00"))
                        .build());
            }
        };

        BudgetController controller = new BudgetController(fakeService);
        ResponseEntity<ApiResponse<List<BudgetResponse>>> response = controller.getBudgets(11, 2026);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().getData().size());
    }

    @Test
    @DisplayName("DELETE /api/v1/budgets/{id} returns HTTP 200 OK")
    void deleteBudgetReturnsOk() {
        BudgetService fakeService = new BudgetService(null, null, null) {
            @Override
            public void deleteBudget(Long id) {
                // No-op
            }
        };

        BudgetController controller = new BudgetController(fakeService);
        ResponseEntity<ApiResponse<Void>> response = controller.deleteBudget(5L);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().isSuccess());
        assertEquals("Budget deleted successfully", response.getBody().getMessage());
    }
}
