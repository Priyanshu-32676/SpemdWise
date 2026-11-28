package com.spendwise.repository;

import com.spendwise.entity.Role;
import com.spendwise.entity.User;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.dao.DataIntegrityViolationException;

import org.springframework.test.context.TestExecutionListeners;
import org.springframework.test.context.support.DependencyInjectionTestExecutionListener;
import org.springframework.test.context.transaction.TransactionalTestExecutionListener;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@TestExecutionListeners(listeners = {
    DependencyInjectionTestExecutionListener.class,
    TransactionalTestExecutionListener.class
})
class UserRepositoryTest {

    @Autowired
    private UserRepository userRepository;

    @Test
    @DisplayName("Should successfully persist and find a user by email")
    void shouldSaveAndFindUserByEmail() {
        User user = User.builder()
                .email("priyanshu@example.com")
                .password("$2a$12$hashedPasswordExample")
                .fullName("Priyanshu")
                .role(Role.ROLE_USER)
                .build();

        User savedUser = userRepository.save(user);

        assertNotNull(savedUser.getId());
        assertNotNull(savedUser.getCreatedAt());

        Optional<User> found = userRepository.findByEmail("priyanshu@example.com");
        assertTrue(found.isPresent());
        assertEquals("Priyanshu", found.get().getFullName());
    }

    @Test
    @DisplayName("Should enforce unique constraint on user email")
    void shouldThrowExceptionOnDuplicateEmail() {
        User user1 = User.builder()
                .email("duplicate@example.com")
                .password("hash1")
                .fullName("User One")
                .build();
        userRepository.saveAndFlush(user1);

        User user2 = User.builder()
                .email("duplicate@example.com")
                .password("hash2")
                .fullName("User Two")
                .build();

        assertThrows(DataIntegrityViolationException.class, () -> {
            userRepository.saveAndFlush(user2);
        });
    }
}
