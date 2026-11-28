package com.spendwise.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Rule-based personal finance recommendation or alert.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SpendingInsight {
    private String type; // "INFO", "WARNING", "SUCCESS"
    private String title;
    private String message;
}
