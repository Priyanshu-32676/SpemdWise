package com.spendwise.controller;

import com.spendwise.dto.ApiResponse;
import com.spendwise.dto.RegisterRequest;
import com.spendwise.dto.UserResponse;
import com.spendwise.entity.Role;
import com.spendwise.service.AuthService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;

class AuthControllerTest {

    @Test
    @DisplayName("POST /api/v1/auth/register returns HTTP 201 Created with valid UserResponse")
    void registerShouldReturnCreated() {
        AuthService fakeAuthService = new AuthService(null, null, null, null) {
            @Override
            public UserResponse register(RegisterRequest request) {
                return UserResponse.builder()
                        .id(1L)
                        .email(request.getEmail())
                        .fullName(request.getFullName())
                        .role(Role.ROLE_USER)
                        .createdAt(Instant.now())
                        .build();
            }
        };

        AuthController controller = new AuthController(fakeAuthService);
        RegisterRequest request = RegisterRequest.builder()
                .fullName("Priyanshu")
                .email("test@spendwise.com")
                .password("Password123")
                .build();

        ResponseEntity<ApiResponse<UserResponse>> response = controller.register(request);

        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().isSuccess());
        assertEquals("Account created successfully", response.getBody().getMessage());

        UserResponse data = response.getBody().getData();
        assertNotNull(data);
        assertEquals(1L, data.getId());
        assertEquals("test@spendwise.com", data.getEmail());
        assertEquals(Role.ROLE_USER, data.getRole());
    }
}
