# SpendWise — Secure Personal Finance & Budget Management Platform

SpendWise is an enterprise-grade, secure, full-stack personal finance and budget management platform designed to help users track transactions, manage categorized monthly budgets, analyze spending trends, and safeguard sensitive financial data.

---

## Architecture at a Glance

SpendWise is built as a **Modular Monolith**:

```mermaid
flowchart LR
    subgraph Client ["Client Tier"]
        FE["React 18 + Vite SPA\n(Tailwind CSS, Recharts)"]
    end

    subgraph Server ["Application Tier (Spring Boot 3.x / Java 21)"]
        direction TB
        SEC["Spring Security Filter Chain\n(BCrypt, HttpOnly Cookies, CSRF)"]
        CTRL["REST Controllers\n(Auth, Transactions, Budgets, Analytics)"]
        SVC["Domain Services\n(Business Logic, Validation, Ownership Checks)"]
        REPO["Spring Data JPA Repositories"]
        SEC --> CTRL --> SVC --> REPO
    end

    subgraph Data ["Database Tier"]
        DB[(MySQL 8.0\nRelational Schema & Flyway Migrations)]
        REPO --> DB
    end

    FE -- "HTTPS / JSON (REST API)" --> SEC
```

---

## Technology Stack

### Frontend
- **Framework:** React 18+ (JavaScript)
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **Routing:** React Router v6
- **Charts & Visualization:** Recharts
- **HTTP Client:** Fetch API with centralized request/error interceptors

### Backend
- **Language:** Java 21 (LTS)
- **Framework:** Spring Boot 3.x
- **Security:** Spring Security 6 (BCrypt password hashing, HttpOnly session cookies, CSRF protection)
- **Data Access:** Spring Data JPA / Hibernate
- **Validation:** Bean Validation (Jakarta Validation)
- **Build & Dependency Management:** Maven with Maven Wrapper (`./mvnw`)

### Database
- **Engine:** MySQL 8.0
- **Migration & Versioning:** Flyway
- **Data Precision:** Decimal columns (`DECIMAL(12,2)`) mapped to Java `BigDecimal`

### DevOps & Infrastructure
- **Version Control:** Git & GitHub
- **Containerization:** Docker & Docker Compose
- **Continuous Integration (CI):** GitHub Actions
- **Testing:** JUnit 5, Mockito, AssertJ, React Testing Library

---

## Security Foundations

SpendWise incorporates security as a first-class citizen at every layer:

1. **Exact Precision Financial Arithmetic:** Strict usage of `BigDecimal` ensures zero floating-point rounding errors.
2. **Server-Side Authorization & Anti-IDOR:** Every single query verifies ownership at the database query level (`WHERE user_id = :currentUserId`).
3. **Session & Cookie Protection:** Sessions are secured via `HttpOnly`, `SameSite=Lax/Strict`, and `Secure` cookie attributes.
4. **Injection Prevention:** Parameterized SQL queries via Spring Data JPA and strict bean validation (`@NotNull`, `@Positive`, `@Size`, etc.).

---

## Documentation Directory

Detailed design and guides are located in the `docs/` folder:
- [Architecture & Design Guide](docs/ARCHITECTURE.md)
- [Local Development Setup](docs/DEVELOPMENT_SETUP.md)
- [Security Specifications](docs/SECURITY.md)
- [DevOps & Deployment Strategy](docs/DEPLOYMENT.md)
- [Master Project Tracker](PROJECT_STATUS.md)

---

## License

This project is licensed under the MIT License.
