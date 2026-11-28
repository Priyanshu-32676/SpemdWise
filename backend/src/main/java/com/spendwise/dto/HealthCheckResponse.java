package com.spendwise.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

/**
 * Health check DTO returning system status, environment profile, and uptime details.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HealthCheckResponse {
    private String status;
    private String application;
    private String version;
    private String environment;
    private String database;
    private String databaseMessage;
    private Instant serverTime;
}
