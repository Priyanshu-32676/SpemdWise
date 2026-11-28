package com.spendwise.dto;

import com.spendwise.entity.Budget;
import com.spendwise.entity.BudgetStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;

/**
 * Budget response model with dynamic spending metrics and alert thresholds.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BudgetResponse {

    private Long id;
    private String category;
    private BigDecimal monthlyLimit;
    private Integer month;
    private Integer year;
    private BigDecimal spentAmount;
    private BigDecimal remainingAmount;
    private BigDecimal percentageUsed;
    private BudgetStatus status;
    private Instant createdAt;
    private Instant updatedAt;

    public static BudgetResponse of(Budget budget, BigDecimal actualSpent) {
        BigDecimal spent = (actualSpent != null) ? actualSpent : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        BigDecimal limit = budget.getMonthlyLimit().setScale(2, RoundingMode.HALF_UP);
        BigDecimal remaining = limit.subtract(spent).setScale(2, RoundingMode.HALF_UP);

        BigDecimal percentage;
        if (limit.compareTo(BigDecimal.ZERO) > 0) {
            percentage = spent.divide(limit, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                    .setScale(2, RoundingMode.HALF_UP);
        } else {
            percentage = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }

        BudgetStatus status;
        int comparison = spent.compareTo(limit);
        if (comparison > 0) {
            status = BudgetStatus.EXCEEDED;
        } else if (comparison == 0) {
            status = BudgetStatus.REACHED;
        } else if (percentage.compareTo(BigDecimal.valueOf(80.00)) >= 0) {
            status = BudgetStatus.WARNING;
        } else {
            status = BudgetStatus.NORMAL;
        }

        return BudgetResponse.builder()
                .id(budget.getId())
                .category(budget.getCategory())
                .monthlyLimit(limit)
                .month(budget.getMonth())
                .year(budget.getYear())
                .spentAmount(spent)
                .remainingAmount(remaining)
                .percentageUsed(percentage)
                .status(status)
                .createdAt(budget.getCreatedAt())
                .updatedAt(budget.getUpdatedAt())
                .build();
    }
}
