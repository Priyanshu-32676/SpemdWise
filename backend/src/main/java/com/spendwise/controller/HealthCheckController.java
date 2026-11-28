package com.spendwise.controller;

import com.spendwise.dto.ApiResponse;
import com.spendwise.dto.HealthCheckResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.time.Instant;

/**
 * Health check endpoint for system monitoring, Docker healthchecks, and CI/CD smoke tests.
 * Supports both /api/v1/health and /health.
 */
@RestController
@RequestMapping({"/api/v1/health", "/health"})
public class HealthCheckController {

    @Value("${spring.application.name:spendwise-backend}")
    private String applicationName;

    @Value("${spring.profiles.active:default}")
    private String activeProfile;

    @Autowired(required = false)
    private DataSource dataSource;

    @GetMapping
    public ResponseEntity<ApiResponse<HealthCheckResponse>> checkHealth() {
        String dbStatus = "UNKNOWN";
        String dbMessage = "DataSource bean not configured";

        if (dataSource != null) {
            try (Connection conn = dataSource.getConnection()) {
                if (conn.isValid(3)) {
                    dbStatus = "UP";
                    dbMessage = "Connected to " + conn.getMetaData().getDatabaseProductName();
                } else {
                    dbStatus = "DOWN";
                    dbMessage = "Connection check returned false";
                }
            } catch (Exception e) {
                dbStatus = "DOWN";
                dbMessage = e.getClass().getSimpleName() + ": " + e.getMessage();
            }
        }

        HealthCheckResponse health = HealthCheckResponse.builder()
                .status("DOWN".equals(dbStatus) ? "DEGRADED" : "UP")
                .application(applicationName)
                .version("0.0.1-SNAPSHOT")
                .environment(activeProfile)
                .database(dbStatus)
                .databaseMessage(dbMessage)
                .serverTime(Instant.now())
                .build();

        return ResponseEntity.ok(ApiResponse.success("SpendWise API is healthy and operational", health));
    }
}
