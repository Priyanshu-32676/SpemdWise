package com.spendwise.security;

import com.spendwise.exception.UnauthorizedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

/**
 * Utility helper to safely access currently authenticated user credentials.
 */
public final class SecurityUtils {

    private SecurityUtils() {}

    /**
     * Retrieve the authenticated user's ID from the SecurityContext.
     * Throws UnauthorizedException if no authenticated user session exists.
     */
    public static Long getCurrentUserId() {
        CustomUserDetails userDetails = getCurrentUserDetails();
        return userDetails.getId();
    }

    /**
     * Retrieve the authenticated user's email.
     */
    public static String getCurrentUserEmail() {
        CustomUserDetails userDetails = getCurrentUserDetails();
        return userDetails.getEmail();
    }

    /**
     * Retrieve current CustomUserDetails object.
     */
    public static CustomUserDetails getCurrentUserDetails() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated() || 
                !(authentication.getPrincipal() instanceof CustomUserDetails userDetails)) {
            throw new UnauthorizedException("User is not authenticated");
        }

        return userDetails;
    }
}
