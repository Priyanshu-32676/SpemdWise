package com.spendwise.repository;

import com.spendwise.entity.Budget;
import com.spendwise.entity.Role;
import com.spendwise.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.dao.DataIntegrityViolationException;

import org.springframework.test.context.TestExecutionListeners;
import org.springframework.test.context.support.DependencyInjectionTestExecutionListener;
import org.springframework.test.context.transaction.TransactionalTestExecutionListener;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@TestExecutionListeners(listeners = {
    DependencyInjectionTestExecutionListener.class,
    TransactionalTestExecutionListener.class
})
class BudgetRepositoryTest {

    @Autowired
    private BudgetRepository budgetRepository;

    @Autowired
    private UserRepository userRepository;

    private User user;

    @BeforeEach
    void setUp() {
        user = userRepository.save(User.builder()
                .email("budgetuser@example.com")
                .password("hash")
                .fullName("Budget Tester")
                .role(Role.ROLE_USER)
                .build());
    }

    @Test
    @DisplayName("Should successfully persist budget and retrieve by month and year")
    void shouldSaveAndRetrieveBudget() {
        Budget budget = Budget.builder()
                .user(user)
                .category("FOOD")
                .monthlyLimit(new BigDecimal("500.00"))
                .month(11)
                .year(2026)
                .build();

        budgetRepository.save(budget);

        List<Budget> budgets = budgetRepository.findByUserIdAndMonthAndYear(user.getId(), 11, 2026);
        assertEquals(1, budgets.size());
        assertEquals("FOOD", budgets.get(0).getCategory());
        assertEquals(new BigDecimal("500.00"), budgets.get(0).getMonthlyLimit());
    }

    @Test
    @DisplayName("Should enforce composite unique constraint preventing duplicate budgets")
    void shouldPreventDuplicateBudgetForSamePeriodAndCategory() {
        Budget budget1 = Budget.builder()
                .user(user)
                .category("ENTERTAINMENT")
                .monthlyLimit(new BigDecimal("200.00"))
                .month(11)
                .year(2026)
                .build();
        budgetRepository.saveAndFlush(budget1);

        Budget budget2 = Budget.builder()
                .user(user)
                .category("ENTERTAINMENT") // Same user, category, month, year!
                .monthlyLimit(new BigDecimal("350.00"))
                .month(11)
                .year(2026)
                .build();

        // Must throw DataIntegrityViolationException
        assertThrows(DataIntegrityViolationException.class, () -> {
            budgetRepository.saveAndFlush(budget2);
        });
    }

    @Test
    @DisplayName("Anti-IDOR: findByIdAndUserId protects budget ownership")
    void shouldEnforceBudgetOwnership() {
        User otherUser = userRepository.save(User.builder()
                .email("other@example.com")
                .password("hash")
                .fullName("Other")
                .build());

        Budget budget = budgetRepository.save(Budget.builder()
                .user(user)
                .category("TRAVEL")
                .monthlyLimit(new BigDecimal("1000.00"))
                .month(12)
                .year(2026)
                .build());

        Optional<Budget> ownerAccess = budgetRepository.findByIdAndUserId(budget.getId(), user.getId());
        assertTrue(ownerAccess.isPresent());

        Optional<Budget> unauthorizedAccess = budgetRepository.findByIdAndUserId(budget.getId(), otherUser.getId());
        assertFalse(unauthorizedAccess.isPresent(), "Other users must not access another's budget");
    }
}
