package com.spendwise.exception;

/**
 * Thrown when attempting to create an entity that conflicts with existing records
 * (e.g. duplicate email, duplicate budget for same month/year).
 */
public class DuplicateResourceException extends RuntimeException {
    public DuplicateResourceException(String message) {
        super(message);
    }
}
