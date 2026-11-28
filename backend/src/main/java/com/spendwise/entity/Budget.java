package com.spendwise.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

/**
 * Budget Entity representing a user's monthly spending limit for a specific category.
 * 
 * Strict Constraint:
 * Enforces UNIQUE(user_id, category, month, year) at the database layer
 * to prevent duplicate budgets for the same category and period.
 */
@Entity
@Table(
    name = "budgets",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uq_budget_user_cat_period",
            columnNames = {"user_id", "category", "budget_month", "budget_year"}
        )
    },
    indexes = {
        @Index(name = "idx_budget_user_period", columnList = "user_id, budget_year, budget_month")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Budget {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, updatable = false)
    private User user;

    @Column(name = "category", nullable = false, length = 50)
    private String category;

    @Column(name = "monthly_limit", precision = 12, scale = 2, nullable = false)
    private BigDecimal monthlyLimit;

    @Column(name = "budget_month", nullable = false)
    private Integer month; // 1 to 12

    @Column(name = "budget_year", nullable = false)
    private Integer year;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
        if (this.category != null) {
            this.category = this.category.trim().toUpperCase();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
        if (this.category != null) {
            this.category = this.category.trim().toUpperCase();
        }
    }
}
