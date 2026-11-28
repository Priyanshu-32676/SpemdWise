package com.spendwise.service;

import com.spendwise.entity.AuthProvider;
import com.spendwise.entity.Role;
import com.spendwise.entity.User;
import com.spendwise.repository.UserRepository;
import com.spendwise.security.CustomUserDetails;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.UUID;

/**
 * Service managing Google OAuth 2.0 / OpenID Connect authentication flow.
 */
@Service
@Slf4j
public class GoogleOAuthService {

    private static final String GOOGLE_AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
    private static final String GOOGLE_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
    private static final String GOOGLE_USERINFO_ENDPOINT = "https://www.googleapis.com/oauth2/v3/userinfo";
    private static final String OAUTH_STATE_SESSION_KEY = "SPENDWISE_OAUTH2_STATE";

    @Value("${spendwise.oauth2.google.client-id:}")
    private String clientId;

    @Value("${spendwise.oauth2.google.client-secret:}")
    private String clientSecret;

    @Value("${spendwise.oauth2.google.redirect-uri:http://localhost:8080/api/v1/auth/oauth2/callback/google}")
    private String redirectUri;

    @Value("${spendwise.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    private final UserRepository userRepository;
    private final SecurityContextRepository securityContextRepository;
    private final RestTemplate restTemplate;

    public GoogleOAuthService(UserRepository userRepository,
                              SecurityContextRepository securityContextRepository) {
        this.userRepository = userRepository;
        this.securityContextRepository = securityContextRepository;
        this.restTemplate = new RestTemplate();
    }

    /**
     * Builds the Google OAuth consent URL and attaches CSRF state to user session.
     */
    public String buildAuthorizationUrl(HttpSession session) {
        if (clientId == null || clientId.isBlank()) {
            log.warn("Google OAuth client ID is not configured. Redirecting to frontend with helpful error.");
            return frontendUrl + "/login?error=" + URLEncoder.encode("Google OAuth is not configured yet. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Render environment variables.", StandardCharsets.UTF_8);
        }

        String state = UUID.randomUUID().toString();
        if (session != null) {
            session.setAttribute(OAUTH_STATE_SESSION_KEY, state);
        }

        return UriComponentsBuilder.fromHttpUrl(GOOGLE_AUTH_ENDPOINT)
                .queryParam("client_id", clientId)
                .queryParam("redirect_uri", redirectUri)
                .queryParam("response_type", "code")
                .queryParam("scope", "openid email profile")
                .queryParam("state", state)
                .queryParam("access_type", "offline")
                .queryParam("prompt", "select_account")
                .build()
                .toUriString();
    }

    /**
     * Handles Google OAuth callback, validates state, retrieves user profile,
     * provisions user, and establishes session.
     */
    @Transactional
    public String handleCallback(String code, String state, String error,
                                 HttpServletRequest request, HttpServletResponse response) {
        // Handle user cancellation or provider error
        if (error != null && !error.isEmpty()) {
            log.warn("Google OAuth callback returned error: {}", error);
            return frontendUrl + "/login?error=" + URLEncoder.encode("Google sign-in was cancelled or failed", StandardCharsets.UTF_8);
        }

        if (code == null || code.isEmpty()) {
            log.error("Google OAuth callback missing authorization code");
            return frontendUrl + "/login?error=" + URLEncoder.encode("Invalid authorization code from Google", StandardCharsets.UTF_8);
        }

        // Validate state parameter to prevent CSRF
        HttpSession session = request.getSession(false);
        String expectedState = (session != null) ? (String) session.getAttribute(OAUTH_STATE_SESSION_KEY) : null;
        if (session != null) {
            session.removeAttribute(OAUTH_STATE_SESSION_KEY);
        }

        if (expectedState != null && !expectedState.equals(state)) {
            log.error("Google OAuth state mismatch: expected={}, received={}", expectedState, state);
            return frontendUrl + "/login?error=" + URLEncoder.encode("Session state verification failed. Please try again.", StandardCharsets.UTF_8);
        }

        try {
            // 1. Exchange authorization code for tokens
            Map<String, Object> tokenResponse = exchangeCodeForTokens(code);
            String accessToken = (String) tokenResponse.get("access_token");
            if (accessToken == null) {
                log.error("Failed to retrieve access token from Google: {}", tokenResponse);
                return frontendUrl + "/login?error=" + URLEncoder.encode("Failed to authenticate with Google", StandardCharsets.UTF_8);
            }

            // 2. Fetch verified Google user info
            Map<String, Object> userInfo = fetchGoogleUserInfo(accessToken);
            String googleSub = (String) userInfo.get("sub");
            String email = (String) userInfo.get("email");
            String name = (String) userInfo.get("name");
            Boolean emailVerified = (Boolean) userInfo.get("email_verified");

            if (email == null || (emailVerified != null && !emailVerified)) {
                log.error("Google account email is missing or unverified: {}", userInfo);
                return frontendUrl + "/login?error=" + URLEncoder.encode("Google account email is not verified", StandardCharsets.UTF_8);
            }

            // 3. Lookup existing user or safely provision a new one
            User user = processGoogleUser(googleSub, email.toLowerCase().trim(), name);

            // 4. Establish server-side session authentication (HttpOnly JSESSIONID)
            CustomUserDetails userDetails = new CustomUserDetails(user);
            Authentication authentication = new UsernamePasswordAuthenticationToken(
                    userDetails,
                    null,
                    userDetails.getAuthorities()
            );

            SecurityContext context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(authentication);
            SecurityContextHolder.setContext(context);
            securityContextRepository.saveContext(context, request, response);

            log.info("Google OAuth login successful for user: {}", user.getEmail());
            return frontendUrl + "/?oauth_success=true";

        } catch (Exception e) {
            log.error("Error processing Google OAuth callback", e);
            return frontendUrl + "/login?error=" + URLEncoder.encode("Authentication error occurred. Please try again.", StandardCharsets.UTF_8);
        }
    }

    private Map<String, Object> exchangeCodeForTokens(String code) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
        body.add("code", code);
        body.add("client_id", clientId);
        body.add("client_secret", clientSecret);
        body.add("redirect_uri", redirectUri);
        body.add("grant_type", "authorization_code");

        HttpEntity<MultiValueMap<String, String>> entity = new HttpEntity<>(body, headers);
        ResponseEntity<Map> response = restTemplate.postForEntity(GOOGLE_TOKEN_ENDPOINT, entity, Map.class);
        return response.getBody();
    }

    private Map<String, Object> fetchGoogleUserInfo(String accessToken) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(accessToken);
        headers.setAccept(java.util.List.of(MediaType.APPLICATION_JSON));

        HttpEntity<Void> entity = new HttpEntity<>(headers);
        ResponseEntity<Map> response = restTemplate.exchange(
                GOOGLE_USERINFO_ENDPOINT,
                HttpMethod.GET,
                entity,
                Map.class
        );
        return response.getBody();
    }

    private User processGoogleUser(String googleSub, String email, String name) {
        // Check by provider ID first
        if (googleSub != null) {
            var existingByProvider = userRepository.findByProviderId(googleSub);
            if (existingByProvider.isPresent()) {
                return existingByProvider.get();
            }
        }

        // Check by email for existing account linking
        var existingByEmail = userRepository.findByEmail(email);
        if (existingByEmail.isPresent()) {
            User existingUser = existingByEmail.get();
            if (existingUser.getProviderId() == null && googleSub != null) {
                existingUser.setProviderId(googleSub);
                existingUser.setAuthProvider(AuthProvider.GOOGLE);
                return userRepository.save(existingUser);
            }
            return existingUser;
        }

        // Provision brand new Google user
        String resolvedName = (name != null && !name.trim().isEmpty()) ? name.trim() : email.split("@")[0];
        User newUser = User.builder()
                .email(email)
                .fullName(resolvedName)
                .password(null) // No password required for Google OAuth accounts
                .authProvider(AuthProvider.GOOGLE)
                .providerId(googleSub)
                .role(Role.ROLE_USER)
                .build();

        return userRepository.save(newUser);
    }
}
