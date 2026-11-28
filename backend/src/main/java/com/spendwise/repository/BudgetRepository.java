package com.spendwise.repository;

import com.spendwise.entity.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Spring Data JPA Repository for Budget entity.
 * 
 * Enforces user ownership and checks monthly category allocations.
 */
@Repository
public interface BudgetRepository extends JpaRepository<Budget, Long> {

    /**
     * Anti-IDOR Single Budget Lookup.
     */
    Optional<Budget> findByIdAndUserId(Long id, Long userId);

    /**
     * Delete with Anti-IDOR check.
     */
    void deleteByIdAndUserId(Long id, Long userId);

    /**
     * Retrieve all budgets for a given user in a specific month and year.
     */
    List<Budget> findByUserIdAndMonthAndYear(Long userId, Integer month, Integer year);

    /**
     * Check if a budget already exists for a user, category, month, and year
     * before attempting insert (defense-in-depth before DB unique constraint).
     */
    boolean existsByUserIdAndCategoryAndMonthAndYear(Long userId, String category, Integer month, Integer year);

    /**
     * Find specific category budget in a given period.
     */
    Optional<Budget> findByUserIdAndCategoryAndMonthAndYear(Long userId, String category, Integer month, Integer year);
}
