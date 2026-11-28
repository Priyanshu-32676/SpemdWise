# SpendWise — System Architecture & Design Document

## 1. High-Level Architectural Vision

SpendWise uses a **Modular Monolith** architecture style.

### Why Modular Monolith instead of Microservices?
- **Beginner & Resume Reality:** In production, splitting an early-stage app into 5 microservices introduces distributed transactions (Saga pattern), network latency, service discovery, complex Docker orchestration, and high hosting costs.
- **Monolith Benefits:** A single codebase with clean package/module separation gives us high speed of development, single database transactions (`@Transactional`), easy local debugging, simple CI/CD, and lower hosting cost, while keeping code clean enough to be split later if scaling requires it.

```mermaid
graph TD
    subgraph ClientLayer ["Client Layer (Browser)"]
        UI["React SPA (Vite + Tailwind CSS)"]
        Router["React Router DOM"]
        State["Auth & UI Context"]
        APIClient["API Client (Fetch with credentials)"]
        UI --> Router --> State --> APIClient
    end

    subgraph TransportLayer ["Transport & Security"]
        CORS["CORS Filter"]
        CSRF["CSRF Protection"]
        AuthFilter["Session / Cookie Auth Filter"]
        RateLimit["Rate Limiting / Abuse Guard"]
        APIClient --> CORS --> CSRF --> AuthFilter --> RateLimit
    end

    subgraph BackendLayer ["Backend Layer (Spring Boot 3 / Java 21)"]
        direction TB
        subgraph Controllers ["Controller Layer (REST Endpoints)"]
            AC["AuthController"]
            TC["TransactionController"]
            BC["BudgetController"]
            AnC["AnalyticsController"]
        end

        subgraph Services ["Service Layer (Business Logic & Authorization)"]
            AS["AuthService"]
            TS["TransactionService"]
            BS["BudgetService"]
            AnS["AnalyticsService"]
        end

        subgraph Repositories ["Repository Layer (Spring Data JPA)"]
            UR["UserRepository"]
            TR["TransactionRepository"]
            BR["BudgetRepository"]
        end

        Controllers --> Services
        Services --> Repositories
    end

    subgraph DataLayer ["Data Storage"]
        DB[("MySQL 8.0 Database\n(InnoDB, Foreign Keys, Indexes)")]
        Repositories --> DB
    end

    RateLimit --> Controllers
```

---

## 2. In-Depth Layer Breakdown (English & Hinglish)

### A. Controller Layer (Presentation / API)
- **Role (English):** Exposes HTTP REST endpoints. Accepts JSON request bodies (DTOs), validates input formats with `@Valid`, and delegates the actual processing to the service layer. Never contains business logic.
- **Hinglish Explanation:** *Controller ka kaam sirf HTTP requests lena aur response dena hota hai. Yeh direct database se baat nahi karta. Request ka data validate karta hai (jaise check karna ki amount positive hai ya nahi) aur Service ko aage bhej deta hai.*

### B. Service Layer (Business Logic & Security)
- **Role (English):** The brain of the application. Enforces business rules (e.g., checking budget limits, preventing duplicate budgets for the same month/year, verifying that the current logged-in user owns the record being modified).
- **Hinglish Explanation:** *Yeh application ka dimaag (brain) hai. Saare rules yahan apply hote hain: Jaise "kya user A user B ke transaction ko edit karne ki koshish kar raha hai?" Agar haan, toh yahin access deny hoga.*

### C. Repository Layer (Data Access)
- **Role (English):** Interfaces extending Spring Data JPA's `JpaRepository`. Translates method calls to parameterized SQL queries. 
- **Hinglish Explanation:** *Database se baat karne ka kaam repository ka hai. Spring Data JPA queries auto-generate karta hai taaki hume raw SQL string manually concatenate na karni pade, jisse SQL Injection se 100% bacha ja sake.*

### D. Entity & DTO Layer (Data Models)
- **Entities:** JPA classes (`@Entity`) representing database tables with relational mappings (`@ManyToOne`, `@OneToMany`).
- **DTOs (Data Transfer Objects):** Plain Java objects used exclusively for API request/response payloads to decouple internal database schemas from external APIs.

---

## 3. Financial Precision Principle

> [!IMPORTANT]
> **Why `BigDecimal` is Mandatory:**
> In computer science, `float` and `double` are binary representations defined by the IEEE 754 standard. They cannot represent decimal fractions precisely:
> ```java
> double a = 0.1;
> double b = 0.2;
> System.out.println(a + b); // Prints: 0.30000000000000004
> ```
> In banking and personal finance, accumulating such rounding errors leads to missing pennies and financial discrepancy.
> SpendWise strictly uses:
> - Java: `java.math.BigDecimal` with `RoundingMode.HALF_EVEN` (Banker's Rounding)
> - MySQL: `DECIMAL(12, 2)` for amounts (up to 9,999,999,999.99 with exact 2 decimal places).

---

## 4. Frontend Architecture

The frontend follows an organized feature-based structure:

```text
frontend/src/
├── assets/          # Static images, icons, logos
├── components/      # Reusable UI elements (Buttons, Inputs, Modals, Navbar)
├── context/         # React Context for Global State (AuthContext, ThemeContext)
├── hooks/           # Custom React hooks (useTransactions, useBudgets)
├── layouts/         # Layout wrappers (AuthLayout, DashboardLayout)
├── pages/           # Route views (Login, Register, Dashboard, Transactions, Budgets, Analytics)
├── services/        # Centralized HTTP API services (apiClient.js, authService.js)
└── utils/           # Helper functions (currency formatting, date parsing)
```

---

## 5. Architectural Decision Records (ADRs)

- **ADR-001 (Modular Monolith):** Adopted to minimize infrastructure overhead while retaining strict separation of concerns.
- **ADR-002 (BigDecimal for Money):** Mandatory use of `BigDecimal` and `DECIMAL(12,2)`.
- **ADR-003 (Cookie-Based Session Auth vs JWT in LocalStorage):** We choose HttpOnly, SameSite cookies. Storing JWTs in browser `localStorage` leaves tokens vulnerable to Cross-Site Scripting (XSS). HttpOnly cookies cannot be read by JavaScript, significantly hardening authentication.
