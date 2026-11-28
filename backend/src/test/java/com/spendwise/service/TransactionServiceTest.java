package com.spendwise.service;

import com.spendwise.dto.CreateTransactionRequest;
import com.spendwise.dto.TransactionResponse;
import com.spendwise.dto.UpdateTransactionRequest;
import com.spendwise.entity.Role;
import com.spendwise.entity.Transaction;
import com.spendwise.entity.TransactionType;
import com.spendwise.entity.User;
import com.spendwise.exception.ResourceNotFoundException;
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

class TransactionServiceTest {

    private final AtomicReference<Transaction> savedTxRef = new AtomicReference<>();
    private TransactionService transactionService;

    @BeforeEach
    void setUp() {
        savedTxRef.set(null);

        // Authenticate as User ID: 100L
        User testUser = User.builder()
                .id(100L)
                .email("user100@spendwise.com")
                .fullName("User 100")
                .role(Role.ROLE_USER)
                .build();
        CustomUserDetails userDetails = new CustomUserDetails(testUser);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities())
        );

        TransactionRepository fakeTxRepo = (TransactionRepository) Proxy.newProxyInstance(
                TransactionRepository.class.getClassLoader(),
                new Class<?>[]{TransactionRepository.class},
                (proxy, method, args) -> {
                    String name = method.getName();
                    if ("save".equals(name)) {
                        Transaction tx = (Transaction) args[0];
                        if (tx.getId() == null) {
                            tx.setId(500L);
                            tx.setCreatedAt(Instant.now());
                        }
                        tx.setUpdatedAt(Instant.now());
                        savedTxRef.set(tx);
                        return tx;
                    }
                    if ("findByIdAndUserId".equals(name)) {
                        Long id = (Long) args[0];
                        Long userId = (Long) args[1];

                        // If ID is 500 and user is 100 -> return transaction
                        if (Long.valueOf(500L).equals(id) && Long.valueOf(100L).equals(userId)) {
                            Transaction tx = Transaction.builder()
                                    .id(500L)
                                    .user(testUser)
                                    .amount(new BigDecimal("75.50"))
                                    .type(TransactionType.EXPENSE)
                                    .category("FOOD")
                                    .description("Lunch")
                                    .transactionDate(LocalDate.now())
                                    .createdAt(Instant.now())
                                    .updatedAt(Instant.now())
                                    .build();
                            return Optional.of(tx);
                        }
                        // Any other ID or wrong user returns empty (Anti-IDOR)
                        return Optional.empty();
                    }
                    if ("delete".equals(name)) {
                        savedTxRef.set(null);
                        return null;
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

        transactionService = new TransactionService(fakeTxRepo, fakeUserRepo);
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    @DisplayName("Create: Successfully saves transaction with exact BigDecimal and uppercase category")
    void shouldCreateTransactionSuccessfully() {
        CreateTransactionRequest request = CreateTransactionRequest.builder()
                .amount(new BigDecimal("125.75"))
                .type(TransactionType.EXPENSE)
                .category("groceries")
                .description("Supermarket trip")
                .transactionDate(LocalDate.now())
                .build();

        TransactionResponse response = transactionService.createTransaction(request);

        assertNotNull(response);
        assertEquals(500L, response.getId());
        assertEquals(new BigDecimal("125.75"), response.getAmount());
        assertEquals("GROCERIES", response.getCategory());
        assertEquals(TransactionType.EXPENSE, response.getType());
        assertEquals("Supermarket trip", response.getDescription());
    }

    @Test
    @DisplayName("Anti-IDOR: Successfully retrieves transaction owned by user")
    void shouldRetrieveOwnedTransaction() {
        TransactionResponse response = transactionService.getTransactionById(500L);
        assertNotNull(response);
        assertEquals(500L, response.getId());
        assertEquals("FOOD", response.getCategory());
    }

    @Test
    @DisplayName("Anti-IDOR: Throws ResourceNotFoundException when attempting to access another user's transaction")
    void shouldThrowExceptionWhenAccessingUnownedTransaction() {
        // Attempt to access transaction ID 999 (not owned by user 100)
        assertThrows(ResourceNotFoundException.class, () -> {
            transactionService.getTransactionById(999L);
        });
    }

    @Test
    @DisplayName("Update: Successfully updates transaction fields")
    void shouldUpdateTransactionSuccessfully() {
        UpdateTransactionRequest request = UpdateTransactionRequest.builder()
                .amount(new BigDecimal("99.99"))
                .type(TransactionType.EXPENSE)
                .category("DINING")
                .description("Fancy dinner")
                .transactionDate(LocalDate.now())
                .build();

        TransactionResponse response = transactionService.updateTransaction(500L, request);
        assertNotNull(response);
        assertEquals(new BigDecimal("99.99"), response.getAmount());
        assertEquals("DINING", response.getCategory());
    }

    @Test
    @DisplayName("Anti-IDOR: Delete throws ResourceNotFoundException on unowned transaction")
    void shouldPreventDeleteOnUnownedTransaction() {
        assertThrows(ResourceNotFoundException.class, () -> {
            transactionService.deleteTransaction(888L);
        });
    }
}
