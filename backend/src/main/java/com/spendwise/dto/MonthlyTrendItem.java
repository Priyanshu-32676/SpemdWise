package com.spendwise.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Monthly trend item representing income, expense, and net savings for a specific month.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MonthlyTrendItem {
    private int month;
    private int year;
    private String monthName;
    private BigDecimal income;
    private BigDecimal expense;
    private BigDecimal savings;
}
