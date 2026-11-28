package com.spendwise.entity;

/**
 * Health and alert status of a categorized monthly budget.
 * 
 * Thresholds:
 * - NORMAL: Spending is below 80% of budget limit.
 * - WARNING: Spending is at or above 80% but below 100%.
 * - REACHED: Spending is exactly at 100% of budget limit.
 * - EXCEEDED: Spending has exceeded 100% of budget limit.
 */
public enum BudgetStatus {
    NORMAL,
    WARNING,
    REACHED,
    EXCEEDED
}
