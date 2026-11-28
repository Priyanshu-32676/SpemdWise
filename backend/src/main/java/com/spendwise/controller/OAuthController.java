package com.spendwise.controller;

import com.spendwise.service.GoogleOAuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.view.RedirectView;

import java.io.IOException;

/**
 * Controller managing OAuth 2.0 authorization redirects and callbacks.
 */
@RestController
public class OAuthController {

    private final GoogleOAuthService googleOAuthService;

    public OAuthController(GoogleOAuthService googleOAuthService) {
        this.googleOAuthService = googleOAuthService;
    }

    /**
     * Initiates Google OAuth2 login flow.
     */
    @GetMapping({"/api/v1/auth/oauth2/google", "/auth/oauth2/google", "/oauth2/authorization/google"})
    public void initiateGoogleLogin(HttpServletRequest request, HttpServletResponse response) throws IOException {
        HttpSession session = request.getSession(true);
        String authUrl = googleOAuthService.buildAuthorizationUrl(session);
        response.sendRedirect(authUrl);
    }

    /**
     * Handles Google OAuth2 callback.
     */
    @GetMapping({"/api/v1/auth/oauth2/callback/google", "/auth/oauth2/callback/google", "/login/oauth2/code/google"})
    public RedirectView handleGoogleCallback(
            @RequestParam(required = false) String code,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String error,
            HttpServletRequest request,
            HttpServletResponse response) {

        String redirectUrl = googleOAuthService.handleCallback(code, state, error, request, response);
        return new RedirectView(redirectUrl);
    }
}
