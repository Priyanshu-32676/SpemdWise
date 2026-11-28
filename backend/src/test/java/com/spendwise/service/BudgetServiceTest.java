package com.spendwise.service;

import com.spendwise.dto.BudgetResponse;
import com.spendwise.dto.CreateBudgetRequest;
import com.spendwise.dto.UpdateBudgetRequest;
import com.spendwise.entity.Budget;
import com.spendwise.entity.BudgetStatus;
import com.spendwise.entity.Role;
import com.spendwise.entity.User;
import com.spendwise.exception.DuplicateResourceException;
import com.spendwise.exception.ResourceNotFoundException;
import com.spendwise.repository.BudgetRepository;
import com.spendwise.repository.TransactionRepository;
import com.spendwise.repository.UserRepository;
import com.spendwise.security.CustomUserDetails;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.lang.reflect.Proxy;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;

class BudgetServiceTest {

    private final AtomicReference<Budget> savedBudgetRef = new AtomicReference<>();
    private final AtomicReference<BigDecimal> actualSpentRef = new AtomicReference<>(BigDecimal.ZERO);
    private BudgetService budgetService;

    @BeforeEach
    void setUp() {
        savedBudgetRef.set(null);
        actualSpentRef.set(BigDecimal.ZERO);

        User testUser = User.builder()
                .id(200L)
                .email("budgetuser@spendwise.com")
                .fullName("Budget User")
                .role(Role.ROLE_USER)
                .build();

        CustomUserDetails userDetails = new CustomUserDetails(testUser);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities())
        );

        BudgetRepository fakeBudgetRepo = (BudgetRepository) Proxy.newProxyInstance(
                BudgetRepository.class.getClassLoader(),
                new Class<?>[]{BudgetRepository.class},
                (proxy, method, args) -> {
                    String name = method.getName();
                    if ("existsByUserIdAndCategoryAndMonthAndYear".equals(name)) {
                        String category = (String) args[1];
                        return "EXISTING_CAT".equalsIgnoreCase(category);
                    }
                    if ("save".equals(name)) {
                        Budget b = (Budget) args[0];
                        if (b.getId() == null) {
                            b.setId(700L);
                            b.setCreatedAt(Instant.now());
                        }
                        b.setUpdatedAt(Instant.now());
                        savedBudgetRef.set(b);
                        return b;
                    }
                    if ("findByIdAndUserId".equals(name)) {
                        Long id = (Long) args[0];
                        Long userId = (Long) args[1];

                        if (Long.valueOf(700L).equals(id) && Long.valueOf(200L).equals(userId)) {
                            Budget b = Budget.builder()
                                    .id(700L)
                                    .user(testUser)
                                    .category("FOOD")
                                    .monthlyLimit(new BigDecimal("500.00"))
                                    .month(11)
                                    .year(2026)
                                    .createdAt(Instant.now())
                                    .updatedAt(Instant.now())
                                    .build();
                            return Optional.of(b);
                        }
                        return Optional.empty();
                    }
                    if ("delete".equals(name)) {
                        savedBudgetRef.set(null);
                        return null;
                    }
                    return null;
                }
        );

        TransactionRepository fakeTxRepo = (TransactionRepository) Proxy.newProxyInstance(
                TransactionRepository.class.getClassLoader(),
                new Class<?>[]{TransactionRepository.class},
                (proxy, method, args) -> {
                    if ("sumExpenseByUserIdAndCategoryAndDateBetween".equals(method.getName())) {
                        return actualSpentRef.get();
                    }
                    return null;
                }
        );

        UserRepository fakeUserRepo = (UserRepository) Proxy.newProxyInstance(
                UserRepository.class.getClassLoader(),
                new Class<?>[]{UserRepository.class},
                (proxy, method, args) -> {
                    if ("getReferenceById".equals(method.getName())) {
                        return testUser;
                    }
                    return null;
                }
        );

        budgetService = new BudgetService(fakeBudgetRepo, fakeTxRepo, fakeUserRepo);
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    @DisplayName("Create: Successfully creates budget with NORMAL status when spent < 80%")
    void shouldCreateBudgetWithNormalStatus() {
        actualSpentRef.set(new BigDecimal("150.00")); // 150 / 500 = 30%

        CreateBudgetRequest request = CreateBudgetRequest.builder()
                .category("FOOD")
                .monthlyLimit(new BigDecimal("500.00"))
                .month(11)
                .year(2026)
                .build();

        BudgetResponse response = budgetService.createBudget(request);

        assertNotNull(response);
        assertEquals(700L, response.getId());
        assertEquals("FOOD", response.getCategory());
        assertEquals(new BigDecimal("500.00"), response.getMonthlyLimit());
        assertEquals(new BigDecimal("150.00"), response.getSpentAmount());
        assertEquals(new BigDecimal("350.00"), response.getRemainingAmount());
        assertEquals(new BigDecimal("30.00"), response.getPercentageUsed());
        assertEquals(BudgetStatus.NORMAL, response.getStatus());
    }

    @Test
    @DisplayName("Threshold: Correctly flags WARNING status when spending is at or above 80%")
    void shouldFlagWarningStatusAt80Percent() {
        actualSpentRef.set(new BigDecimal("425.00")); // 425 / 500 = 85%

        BudgetResponse response = budgetService.getBudgetById(700L);

        assertEquals(new BigDecimal("85.00"), response.getPercentageUsed());
        assertEquals(BudgetStatus.WARNING, response.getStatus());
    }

    @Test
    @DisplayName("Threshold: Correctly flags REACHED status when spending is exactly 100%")
    void shouldFlagReachedStatusAt100Percent() {
        actualSpentRef.set(new BigDecimal("500.00")); // 500 / 500 = 100%

        BudgetResponse response = budgetService.getBudgetById(700L);

        assertEquals(new BigDecimal("100.00"), response.getPercentageUsed());
        assertEquals(BudgetStatus.REACHED, response.getStatus());
    }

    @Test
    @DisplayName("Threshold: Correctly flags EXCEEDED status when spending is above 100%")
    void shouldFlagExceededStatusAbove100Percent() {
        actualSpentRef.set(new BigDecimal("600.00")); // 600 / 500 = 120%

        BudgetResponse response = budgetService.getBudgetById(700L);

        assertEquals(new BigDecimal("120.00"), response.getPercentageUsed());
        assertEquals(BudgetStatus.EXCEEDED, response.getStatus());
        assertEquals(new BigDecimal("-100.00"), response.getRemainingAmount());
    }

    @Test
    @DisplayName("Duplicate: Rejects duplicate budget creation for the same period with DuplicateResourceException")
    void shouldRejectDuplicateBudget() {
        CreateBudgetRequest request = CreateBudgetRequest.builder()
                .category("EXISTING_CAT")
                .monthlyLimit(new BigDecimal("300.00"))
                .month(11)
                .year(2026)
                .build();

        assertThrows(DuplicateResourceException.class, () -> budgetService.createBudget(request));
    }

    @Test
    @DisplayName("Anti-IDOR: Throws ResourceNotFoundException when accessing another user's budget")
    void shouldPreventCrossUserBudgetAccess() {
        assertThrows(ResourceNotFoundException.class, () -> budgetService.getBudgetById(999L));
    }
}
