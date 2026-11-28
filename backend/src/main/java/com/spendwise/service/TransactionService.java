package com.spendwise.service;

import com.spendwise.dto.CreateTransactionRequest;
import com.spendwise.dto.PagedResponse;
import com.spendwise.dto.TransactionResponse;
import com.spendwise.dto.UpdateTransactionRequest;
import com.spendwise.entity.Transaction;
import com.spendwise.entity.TransactionType;
import com.spendwise.entity.User;
import com.spendwise.exception.ResourceNotFoundException;
import com.spendwise.repository.TransactionRepository;
import com.spendwise.repository.UserRepository;
import com.spendwise.security.SecurityUtils;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

/**
 * Service managing financial transactions.
 * 
 * Strict Anti-IDOR:
 * Every transaction query, update, or deletion enforces server-side ownership.
 * A user can never view or modify another user's financial record.
 */
@Service
public class TransactionService {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("transactionDate", "amount", "createdAt");

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    public TransactionService(TransactionRepository transactionRepository, UserRepository userRepository) {
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
    }

    /**
     * Creates a new transaction bound to the currently authenticated user.
     */
    @Transactional
    public TransactionResponse createTransaction(CreateTransactionRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        User user = userRepository.getReferenceById(userId);

        Transaction transaction = Transaction.builder()
                .user(user)
                .amount(request.getAmount())
                .type(request.getType())
                .category(request.getCategory().trim().toUpperCase())
                .description(request.getDescription())
                .transactionDate(request.getTransactionDate())
                .build();

        Transaction saved = transactionRepository.save(transaction);
        return TransactionResponse.fromEntity(saved);
    }

    /**
     * Retrieves a single transaction by ID with Anti-IDOR ownership verification.
     */
    @Transactional(readOnly = true)
    public TransactionResponse getTransactionById(Long id) {
        Long userId = SecurityUtils.getCurrentUserId();

        Transaction transaction = transactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found with id: " + id));

        return TransactionResponse.fromEntity(transaction);
    }

    /**
     * Updates an existing transaction with Anti-IDOR ownership verification.
     */
    @Transactional
    public TransactionResponse updateTransaction(Long id, UpdateTransactionRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();

        Transaction transaction = transactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found with id: " + id));

        transaction.setAmount(request.getAmount());
        transaction.setType(request.getType());
        transaction.setCategory(request.getCategory().trim().toUpperCase());
        transaction.setDescription(request.getDescription());
        transaction.setTransactionDate(request.getTransactionDate());

        Transaction updated = transactionRepository.save(transaction);
        return TransactionResponse.fromEntity(updated);
    }

    /**
     * Deletes a transaction with Anti-IDOR ownership verification.
     */
    @Transactional
    public void deleteTransaction(Long id) {
        Long userId = SecurityUtils.getCurrentUserId();

        Transaction transaction = transactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found with id: " + id));

        transactionRepository.delete(transaction);
    }

    /**
     * Lists and filters transactions for the authenticated user with pagination and sorting.
     */
    @Transactional(readOnly = true)
    public PagedResponse<TransactionResponse> getFilteredTransactions(
            TransactionType type,
            String category,
            LocalDate startDate,
            LocalDate endDate,
            String search,
            int page,
            int size,
            String sortBy,
            String sortDirection) {

        Long userId = SecurityUtils.getCurrentUserId();

        // Sanitize page and size parameters
        int safePage = Math.max(page, 0);
        int safeSize = Math.clamp(size, 1, 100);

        // Sanitize sort field to prevent SQL injection or bad property references
        String safeSortBy = ALLOWED_SORT_FIELDS.contains(sortBy) ? sortBy : "transactionDate";
        Sort.Direction direction = "ASC".equalsIgnoreCase(sortDirection) ? Sort.Direction.ASC : Sort.Direction.DESC;

        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(direction, safeSortBy));

        String normalizedCategory = (category != null && !category.isBlank()) ? category.trim().toUpperCase() : null;
        String normalizedSearch = (search != null && !search.isBlank()) ? "%" + search.trim().toLowerCase() + "%" : null;

        Specification<Transaction> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            // Anti-IDOR: Always restrict to current user
            predicates.add(cb.equal(root.get("user").get("id"), userId));

            if (type != null) {
                predicates.add(cb.equal(root.get("type"), type));
            }
            if (normalizedCategory != null) {
                predicates.add(cb.equal(root.get("category"), normalizedCategory));
            }
            if (startDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("transactionDate"), startDate));
            }
            if (endDate != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("transactionDate"), endDate));
            }
            if (normalizedSearch != null) {
                predicates.add(cb.like(cb.lower(root.get("description")), normalizedSearch));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<Transaction> pageResult = transactionRepository.findAll(spec, pageable);

        return PagedResponse.fromPage(pageResult, TransactionResponse::fromEntity);
    }
}
