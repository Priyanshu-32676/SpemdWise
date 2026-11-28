package com.spendwise.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Breakdown of expenses for a single category with amount and percentage.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CategoryExpenseBreakdown {
    private String category;
    private BigDecimal amount;
    private BigDecimal percentage;
}
