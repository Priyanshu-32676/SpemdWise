package com.spendwise.repository;

import com.spendwise.entity.Role;
import com.spendwise.entity.Transaction;
import com.spendwise.entity.TransactionType;
import com.spendwise.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import org.springframework.test.context.TestExecutionListeners;
import org.springframework.test.context.support.DependencyInjectionTestExecutionListener;
import org.springframework.test.context.transaction.TransactionalTestExecutionListener;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@TestExecutionListeners(listeners = {
    DependencyInjectionTestExecutionListener.class,
    TransactionalTestExecutionListener.class
})
class TransactionRepositoryTest {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private UserRepository userRepository;

    private User userA;
    private User userB;

    @BeforeEach
    void setUp() {
        userA = userRepository.save(User.builder()
                .email("usera@example.com")
                .password("hashA")
                .fullName("User A")
                .role(Role.ROLE_USER)
                .build());

        userB = userRepository.save(User.builder()
                .email("userb@example.com")
                .password("hashB")
                .fullName("User B")
                .role(Role.ROLE_USER)
                .build());
    }

    @Test
    @DisplayName("Anti-IDOR: User B cannot retrieve User A's transaction by ID")
    void shouldPreventCrossUserTransactionAccess() {
        Transaction txA = transactionRepository.save(Transaction.builder()
                .user(userA)
                .amount(new BigDecimal("150.75"))
                .type(TransactionType.EXPENSE)
                .category("FOOD")
                .description("Dinner")
                .transactionDate(LocalDate.now())
                .build());

        // User A accesses their own transaction -> Found
        Optional<Transaction> accessByOwner = transactionRepository.findByIdAndUserId(txA.getId(), userA.getId());
        assertTrue(accessByOwner.isPresent());

        // User B attempts to access User A's transaction with User A's transaction ID -> NOT FOUND (Anti-IDOR)
        Optional<Transaction> accessByAttacker = transactionRepository.findByIdAndUserId(txA.getId(), userB.getId());
        assertFalse(accessByAttacker.isPresent(), "Attacker must never retrieve another user's transaction");
    }

    @Test
    @DisplayName("BigDecimal Precision: Calculation sums fractions accurately without rounding drift")
    void shouldMaintainExactBigDecimalPrecision() {
        LocalDate today = LocalDate.now();

        transactionRepository.save(Transaction.builder()
                .user(userA)
                .amount(new BigDecimal("100.10"))
                .type(TransactionType.EXPENSE)
                .category("GROCERIES")
                .transactionDate(today)
                .build());

        transactionRepository.save(Transaction.builder()
                .user(userA)
                .amount(new BigDecimal("200.20"))
                .type(TransactionType.EXPENSE)
                .category("GROCERIES")
                .transactionDate(today)
                .build());

        BigDecimal sum = transactionRepository.sumAmountByUserIdAndTypeAndDateBetween(
                userA.getId(),
                TransactionType.EXPENSE,
                today.minusDays(1),
                today.plusDays(1)
        );

        // 100.10 + 200.20 must equal 300.30 exactly (not 300.29999999999995 as double would yield)
        assertEquals(new BigDecimal("300.30"), sum);
    }
}
