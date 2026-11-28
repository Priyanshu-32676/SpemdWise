package com.spendwise.controller;

import com.spendwise.dto.ApiResponse;
import com.spendwise.dto.CreateTransactionRequest;
import com.spendwise.dto.TransactionResponse;
import com.spendwise.dto.UpdateTransactionRequest;
import com.spendwise.entity.TransactionType;
import com.spendwise.service.TransactionService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

class TransactionControllerTest {

    @Test
    @DisplayName("POST /api/v1/transactions returns HTTP 201 Created and TransactionResponse")
    void createTransactionReturnsCreated() {
        TransactionService fakeService = new TransactionService(null, null) {
            @Override
            public TransactionResponse createTransaction(CreateTransactionRequest req) {
                return TransactionResponse.builder()
                        .id(1L)
                        .amount(req.getAmount())
                        .type(req.getType())
                        .category(req.getCategory())
                        .description(req.getDescription())
                        .transactionDate(req.getTransactionDate())
                        .createdAt(Instant.now())
                        .build();
            }
        };

        TransactionController controller = new TransactionController(fakeService);
        CreateTransactionRequest request = CreateTransactionRequest.builder()
                .amount(new BigDecimal("50.00"))
                .type(TransactionType.EXPENSE)
                .category("COFFEE")
                .description("Latte")
                .transactionDate(LocalDate.now())
                .build();

        ResponseEntity<ApiResponse<TransactionResponse>> response = controller.createTransaction(request);

        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().isSuccess());
        assertEquals(new BigDecimal("50.00"), response.getBody().getData().getAmount());
    }

    @Test
    @DisplayName("GET /api/v1/transactions/{id} returns HTTP 200 OK")
    void getTransactionByIdReturnsOk() {
        TransactionService fakeService = new TransactionService(null, null) {
            @Override
            public TransactionResponse getTransactionById(Long id) {
                return TransactionResponse.builder()
                        .id(id)
                        .amount(new BigDecimal("100.00"))
                        .type(TransactionType.INCOME)
                        .category("SALARY")
                        .transactionDate(LocalDate.now())
                        .build();
            }
        };

        TransactionController controller = new TransactionController(fakeService);
        ResponseEntity<ApiResponse<TransactionResponse>> response = controller.getTransactionById(42L);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(42L, response.getBody().getData().getId());
    }

    @Test
    @DisplayName("DELETE /api/v1/transactions/{id} returns HTTP 200 OK")
    void deleteTransactionReturnsOk() {
        TransactionService fakeService = new TransactionService(null, null) {
            @Override
            public void deleteTransaction(Long id) {
                // No-op
            }
        };

        TransactionController controller = new TransactionController(fakeService);
        ResponseEntity<ApiResponse<Void>> response = controller.deleteTransaction(10L);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().isSuccess());
        assertEquals("Transaction deleted successfully", response.getBody().getMessage());
    }
}
