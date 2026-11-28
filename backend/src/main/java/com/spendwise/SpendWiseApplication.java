package com.spendwise;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * SpendWise Application Entry Point.
 * 
 * Modular Monolith architecture orchestrating:
 * - REST API Controllers
 * - Domain Services & Financial Logic (BigDecimal calculations)
 * - Spring Security with BCrypt & Session Protection
 * - Spring Data JPA Repositories (PostgreSQL)
 */
@SpringBootApplication
public class SpendWiseApplication {

    public static void main(String[] args) {
        SpringApplication.run(SpendWiseApplication.class, args);
    }
}
