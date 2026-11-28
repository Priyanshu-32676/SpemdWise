package com.spendwise.controller;

import com.spendwise.dto.ApiResponse;
import com.spendwise.dto.HealthCheckResponse;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.*;

class HealthCheckControllerTest {

    @Test
    @DisplayName("checkHealth returns HTTP 200 with UP status and valid payload")
    void shouldReturnHealthyStatus() {
        HealthCheckController controller = new HealthCheckController();

        ResponseEntity<ApiResponse<HealthCheckResponse>> response = controller.checkHealth();

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().isSuccess());
        assertEquals("SpendWise API is healthy and operational", response.getBody().getMessage());

        HealthCheckResponse data = response.getBody().getData();
        assertNotNull(data);
        assertEquals("UP", data.getStatus());
        assertEquals("0.0.1-SNAPSHOT", data.getVersion());
        assertNotNull(data.getServerTime());
    }
}
