package com.spendwise.service;

import com.spendwise.dto.BudgetResponse;
import com.spendwise.dto.CreateBudgetRequest;
import com.spendwise.dto.UpdateBudgetRequest;
import com.spendwise.entity.Budget;
import com.spendwise.entity.User;
import com.spendwise.exception.DuplicateResourceException;
import com.spendwise.exception.ResourceNotFoundException;
import com.spendwise.repository.BudgetRepository;
import com.spendwise.repository.TransactionRepository;
import com.spendwise.repository.UserRepository;
import com.spendwise.security.SecurityUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * Service managing monthly category budgets, spending comparisons, and threshold alerts.
 */
@Service
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    public BudgetService(BudgetRepository budgetRepository,
                         TransactionRepository transactionRepository,
                         UserRepository userRepository) {
        this.budgetRepository = budgetRepository;
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
    }

    /**
     * Creates a new monthly budget with duplicate period check.
     */
    @Transactional
    public BudgetResponse createBudget(CreateBudgetRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        String normalizedCategory = request.getCategory().trim().toUpperCase();

        // Prevent duplicate budgets for the same user, category, month, and year
        if (budgetRepository.existsByUserIdAndCategoryAndMonthAndYear(
                userId, normalizedCategory, request.getMonth(), request.getYear())) {
            throw new DuplicateResourceException(
                    "A budget for category '" + normalizedCategory + "' already exists for period " +
                    request.getMonth() + "/" + request.getYear()
            );
        }

        User user = userRepository.getReferenceById(userId);

        Budget budget = Budget.builder()
                .user(user)
                .category(normalizedCategory)
                .monthlyLimit(request.getMonthlyLimit())
                .month(request.getMonth())
                .year(request.getYear())
                .build();

        Budget saved = budgetRepository.save(budget);
        BigDecimal actualSpent = calculateSpentAmount(userId, normalizedCategory, saved.getMonth(), saved.getYear());

        return BudgetResponse.of(saved, actualSpent);
    }

    /**
     * Retrieves single budget by ID with Anti-IDOR ownership verification.
     */
    @Transactional(readOnly = true)
    public BudgetResponse getBudgetById(Long id) {
        Long userId = SecurityUtils.getCurrentUserId();

        Budget budget = budgetRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found with id: " + id));

        BigDecimal actualSpent = calculateSpentAmount(userId, budget.getCategory(), budget.getMonth(), budget.getYear());
        return BudgetResponse.of(budget, actualSpent);
    }

    /**
     * Retrieves all budgets for a given month and year with real-time spending progress.
     */
    @Transactional(readOnly = true)
    public List<BudgetResponse> getBudgetsForPeriod(Integer month, Integer year) {
        Long userId = SecurityUtils.getCurrentUserId();

        int targetMonth = (month != null) ? month : LocalDate.now().getMonthValue();
        int targetYear = (year != null) ? year : LocalDate.now().getYear();

        List<Budget> budgets = budgetRepository.findByUserIdAndMonthAndYear(userId, targetMonth, targetYear);

        return budgets.stream()
                .map(budget -> {
                    BigDecimal actualSpent = calculateSpentAmount(userId, budget.getCategory(), budget.getMonth(), budget.getYear());
                    return BudgetResponse.of(budget, actualSpent);
                })
                .toList();
    }

    /**
     * Updates an existing budget's limit with Anti-IDOR ownership verification.
     */
    @Transactional
    public BudgetResponse updateBudget(Long id, UpdateBudgetRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();

        Budget budget = budgetRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found with id: " + id));

        budget.setMonthlyLimit(request.getMonthlyLimit());
        Budget updated = budgetRepository.save(budget);

        BigDecimal actualSpent = calculateSpentAmount(userId, updated.getCategory(), updated.getMonth(), updated.getYear());
        return BudgetResponse.of(updated, actualSpent);
    }

    /**
     * Deletes an existing budget with Anti-IDOR ownership verification.
     */
    @Transactional
    public void deleteBudget(Long id) {
        Long userId = SecurityUtils.getCurrentUserId();

        Budget budget = budgetRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found with id: " + id));

        budgetRepository.delete(budget);
    }

    /**
     * Computes sum of expenses for a specific user, category, and month range.
     */
    private BigDecimal calculateSpentAmount(Long userId, String category, int month, int year) {
        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());

        return transactionRepository.sumExpenseByUserIdAndCategoryAndDateBetween(
                userId, category, startDate, endDate
        );
    }
}
