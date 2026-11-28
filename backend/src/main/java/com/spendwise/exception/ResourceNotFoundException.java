package com.spendwise.exception;

/**
 * Thrown when an expected entity (User, Transaction, Budget) is not found.
 */
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
