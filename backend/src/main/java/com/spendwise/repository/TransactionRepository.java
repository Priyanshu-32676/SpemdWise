package com.spendwise.repository;

import com.spendwise.entity.Transaction;
import com.spendwise.entity.TransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

/**
 * Spring Data JPA Repository for Transactions.
 * 
 * Anti-IDOR Guarantee:
 * Every data lookup or modification method mandates the user's ID
 * to prevent broken object level authorization (OWASP API Security Top 10).
 */
@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long>, JpaSpecificationExecutor<Transaction> {

    /**
     * Anti-IDOR Single Transaction Lookup:
     * Guarantees that a user can only retrieve a transaction they personally own.
     */
    Optional<Transaction> findByIdAndUserId(Long id, Long userId);

    /**
     * Delete with Anti-IDOR check.
     */
    void deleteByIdAndUserId(Long id, Long userId);

    /**
     * Paginated transaction listing for a specific user.
     */
    Page<Transaction> findByUserId(Long userId, Pageable pageable);

    /**
     * Comprehensive parameterized search & filter query.
     * Prevents SQL injection by using JPQL named parameters.
     */
    @Query("SELECT t FROM Transaction t WHERE t.user.id = :userId " +
           "AND (:type IS NULL OR t.type = :type) " +
           "AND (:category IS NULL OR t.category = :category) " +
           "AND (:startDate IS NULL OR t.transactionDate >= :startDate) " +
           "AND (:endDate IS NULL OR t.transactionDate <= :endDate) " +
           "AND (:search IS NULL OR LOWER(t.description) LIKE :search)")
    Page<Transaction> findFilteredTransactions(
            @Param("userId") Long userId,
            @Param("type") TransactionType type,
            @Param("category") String category,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("search") String search,
            Pageable pageable
    );

    /**
     * Financial Calculation Query:
     * Calculates sum with COALESCE to safely return 0 when no rows exist.
     */
    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t " +
           "WHERE t.user.id = :userId AND t.type = :type " +
           "AND t.transactionDate BETWEEN :startDate AND :endDate")
    BigDecimal sumAmountByUserIdAndTypeAndDateBetween(
            @Param("userId") Long userId,
            @Param("type") TransactionType type,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    /**
     * Category expense sum for budget usage comparisons.
     */
    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t " +
           "WHERE t.user.id = :userId AND t.type = com.spendwise.entity.TransactionType.EXPENSE " +
           "AND UPPER(t.category) = UPPER(:category) " +
           "AND t.transactionDate BETWEEN :startDate AND :endDate")
    BigDecimal sumExpenseByUserIdAndCategoryAndDateBetween(
            @Param("userId") Long userId,
            @Param("category") String category,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    /**
     * Category expense breakdown for analytics aggregation.
     */
    @Query("SELECT t.category, COALESCE(SUM(t.amount), 0) FROM Transaction t " +
           "WHERE t.user.id = :userId AND t.type = com.spendwise.entity.TransactionType.EXPENSE " +
           "AND t.transactionDate BETWEEN :startDate AND :endDate " +
           "GROUP BY t.category ORDER BY SUM(t.amount) DESC")
    java.util.List<Object[]> findCategoryExpenseBreakdown(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}
