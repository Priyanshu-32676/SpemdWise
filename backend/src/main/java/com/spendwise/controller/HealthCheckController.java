package com.spendwise.controller;

import com.spendwise.dto.ApiResponse;
import com.spendwise.dto.HealthCheckResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

/**
 * Health check endpoint for system monitoring, Docker healthchecks, and CI/CD smoke tests.
 */
@RestController
@RequestMapping("/api/v1/health")
public class HealthCheckController {

    @Value("${spring.application.name:spendwise-backend}")
    private String applicationName;

    @Value("${spring.profiles.active:default}")
    private String activeProfile;

    @GetMapping
    public ResponseEntity<ApiResponse<HealthCheckResponse>> checkHealth() {
        HealthCheckResponse health = HealthCheckResponse.builder()
                .status("UP")
                .application(applicationName)
                .version("0.0.1-SNAPSHOT")
                .environment(activeProfile)
                .serverTime(Instant.now())
                .build();

        return ResponseEntity.ok(ApiResponse.success("SpendWise API is healthy and operational", health));
    }
}
