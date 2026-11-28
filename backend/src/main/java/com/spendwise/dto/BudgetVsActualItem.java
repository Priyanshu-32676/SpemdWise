package com.spendwise.dto;

import com.spendwise.entity.BudgetStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Comparison between planned budget limit and actual spending for a category.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BudgetVsActualItem {
    private String category;
    private BigDecimal budgetLimit;
    private BigDecimal actualSpent;
    private BigDecimal remaining;
    private BigDecimal percentageUsed;
    private BudgetStatus status;
}
