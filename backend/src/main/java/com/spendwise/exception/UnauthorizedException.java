package com.spendwise.exception;

/**
 * Thrown when an unauthenticated or invalid session attempt is made.
 */
public class UnauthorizedException extends RuntimeException {
    public UnauthorizedException(String message) {
        super(message);
    }
}
