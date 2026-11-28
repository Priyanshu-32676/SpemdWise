package com.spendwise.service;

import com.spendwise.dto.RegisterRequest;
import com.spendwise.dto.UserResponse;
import com.spendwise.entity.Role;
import com.spendwise.entity.User;
import com.spendwise.exception.DuplicateResourceException;
import com.spendwise.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;

import java.lang.reflect.Proxy;
import java.time.Instant;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;

class AuthServiceTest {

    private final AtomicReference<User> savedUserRef = new AtomicReference<>();
    private PasswordEncoder passwordEncoder;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        savedUserRef.set(null);
        passwordEncoder = new BCryptPasswordEncoder(12);

        // Dynamic proxy cleanly implements the complete UserRepository interface without boilerplate
        UserRepository fakeUserRepository = (UserRepository) Proxy.newProxyInstance(
                UserRepository.class.getClassLoader(),
                new Class<?>[]{UserRepository.class},
                (proxy, method, args) -> {
                    String methodName = method.getName();
                    if ("existsByEmail".equals(methodName)) {
                        return "existing@example.com".equalsIgnoreCase((String) args[0]);
                    }
                    if ("findByEmail".equals(methodName)) {
                        String email = (String) args[0];
                        if ("existing@example.com".equalsIgnoreCase(email)) {
                            return Optional.of(User.builder().id(1L).email(email).fullName("Existing").role(Role.ROLE_USER).build());
                        }
                        return Optional.ofNullable(savedUserRef.get());
                    }
                    if ("save".equals(methodName)) {
                        User user = (User) args[0];
                        user.setId(10L);
                        user.setCreatedAt(Instant.now());
                        user.setUpdatedAt(Instant.now());
                        savedUserRef.set(user);
                        return user;
                    }
                    return null;
                }
        );

        AuthenticationManager fakeAuthManager = authentication -> authentication;
        authService = new AuthService(fakeUserRepository, passwordEncoder, fakeAuthManager, new HttpSessionSecurityContextRepository());
    }

    @Test
    @DisplayName("Registration: Successfully hashes password with BCrypt and creates user")
    void shouldRegisterNewUserSuccessfully() {
        RegisterRequest request = RegisterRequest.builder()
                .fullName("Priyanshu Test")
                .email("newuser@example.com")
                .password("SecureP@ss123")
                .build();

        UserResponse response = authService.register(request);

        assertNotNull(response);
        assertEquals(10L, response.getId());
        assertEquals("newuser@example.com", response.getEmail());
        assertEquals("Priyanshu Test", response.getFullName());
        assertEquals(Role.ROLE_USER, response.getRole());

        // Verify password was hashed with BCrypt (never stored as plain text)
        User storedUser = savedUserRef.get();
        assertNotNull(storedUser);
        assertNotEquals("SecureP@ss123", storedUser.getPassword());
        assertTrue(passwordEncoder.matches("SecureP@ss123", storedUser.getPassword()));
    }

    @Test
    @DisplayName("Registration: Rejects duplicate email registration with DuplicateResourceException")
    void shouldRejectDuplicateEmailRegistration() {
        RegisterRequest request = RegisterRequest.builder()
                .fullName("Duplicate User")
                .email("existing@example.com")
                .password("Password123")
                .build();

        assertThrows(DuplicateResourceException.class, () -> authService.register(request));
    }
}
