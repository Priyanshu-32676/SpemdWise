# SpendWise — Project Status & Master Tracker

> **Last Updated:** 2026-11-22  
> **Current Phase:** Phase 9 — Analytics APIs (COMPLETED)  
> **Status:** Phase 9 Complete, Ready for Phase 10 (React Frontend Foundation)

---

## 1. Project Overview
- **Project Name:** SpendWise — Secure Personal Finance & Budget Management Platform
- **Architecture:** Modular Monolithic (React SPA -> REST API -> Spring Boot 3.x -> PostgreSQL 18)
- **Primary Goal:** Real-world, portfolio-grade full-stack application with strict security, automated testing, and DevOps deployment.

---

## 2. Roadmap & Phase Progress

| Phase | Description | Status | Notes |
|---|---|---|---|
| **Phase 1** | System Audit & Prerequisite Check | **COMPLETED** | Java 21, Node 22, Git, Docker detected. |
| **Phase 2** | Development Environment Setup | **COMPLETED** | Verified runtimes, ports free, Git initialized. |
| **Phase 3** | Project Architecture & Git Setup | **COMPLETED** | Monorepo structured, .gitignore, docs created. |
| **Phase 4** | Spring Boot Backend Foundation | **COMPLETED** | Spring Boot 3.5.6 + Java 21 + PostgreSQL driver + Security + Health API. 2/2 tests passed, executable JAR built. |
| **Phase 5** | PostgreSQL Database, Entities & Migrations | **COMPLETED** | User, Transaction, Budget entities with BigDecimal, Anti-IDOR repositories, composite constraints. 9/9 tests passed. |
| **Phase 6** | Authentication & Security (BCrypt, Sessions, Cookies) | **COMPLETED** | Register, Login, Logout, /me endpoints, BCrypt (str 12), CustomUserDetails, sanitized exceptions. 12/12 tests passed. |
| **Phase 7** | Transaction APIs (CRUD, Filters, Pagination) | **COMPLETED** | CRUD endpoints, BigDecimal precision, dynamic filters, pagination, Anti-IDOR security. 20/20 tests passed. |
| **Phase 8** | Budget APIs and Business Logic | **COMPLETED** | Monthly budgets by category, threshold calculation (80%, 100%, >100%), spending comparisons, duplicate prevention. 29/29 tests passed. |
| **Phase 9** | Analytics APIs & Dashboard Insights | **COMPLETED** | Dashboard summary cards, category breakdown, 6-month trends, budget vs actual, rule-based insights. 33/33 tests passed. |
| **Phase 10** | React Frontend Foundation (Vite + Tailwind) | **NEXT UP** | SPA layout, router, responsive theme, API client. |
| **Phase 11** | Auth UI & Dashboard | Pending | Login, registration, dashboard cards. |
| **Phase 12** | Transactions & Budget UI | Pending | Forms, modal dialogs, data tables. |
| **Phase 13** | Charts, Analytics & Responsive Design | Pending | Recharts integration, visual analytics. |
| **Phase 14** | Frontend/Backend Integration & Testing | Pending | End-to-end integration, error handling. |
| **Phase 15** | Advanced Features (CSV Export, Recurring, Alerts) | Pending | Rule-based alerts, CSV generation. |
| **Phase 16** | Docker & Docker Compose | Pending | Multi-stage Dockerfiles, compose network. |
| **Phase 17** | GitHub Actions CI Pipeline | Pending | Automated build, test, linting, Docker image build. |
| **Phase 18** | Deployment & Production Configuration | Pending | Vercel (FE) + Docker Host (BE) + Managed DB. |
| **Phase 19** | Live Testing, Security Review & Bug Fixes | Pending | Penetration checks, header review, SSL test. |
| **Phase 20** | Portfolio Documentation & Interview Prep | Pending | README screenshots, interview Q&A guide. |

---

## 3. Environment & Tools Verified

- **Operating System:** Windows 11 64-bit (Build 26300)
- **Java:** Oracle JDK 21.0.8 LTS (`JAVA_HOME` set to `C:\Program Files\Java\jdk-21`)
- **Node.js:** v22.19.0 LTS
- **npm:** 10.9.3
- **Git:** 2.50.1.windows.1
- **Docker Engine / Compose:** Docker CLI 29.1.3 (Desktop 4.55.0 installed)
- **Database Engine:** MySQL Server 8.0.44 installed locally
- **Ports Verified Free:** 3000, 5173, 8080, 3306

---

## 4. Repository Structure (Planned)

```text
spendwise/
├── .gitignore
├── PROJECT_STATUS.md
├── README.md
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DEVELOPMENT_SETUP.md
│   ├── SECURITY.md
│   └── DEPLOYMENT.md
├── backend/                  # Spring Boot 3.x Java 21 REST API
│   ├── pom.xml
│   ├── mvnw
│   ├── mvnw.cmd
│   └── src/
└── frontend/                 # React 18+ / Vite / Tailwind CSS
    ├── package.json
    ├── vite.config.js
    └── src/
```

---

## 5. Architectural & Technical Decisions Log

| Decision ID | Decision | Chosen Option | Rationale / Alternatives Considered |
|---|---|---|---|
| **ADR-001** | Architecture Style | Modular Monolith | Microservices introduce excessive operational complexity, network latency, and distributed transaction issues for a personal finance system. A modular monolith provides strict domain separation with high performance and simple deployment. |
| **ADR-002** | Financial Calculations | `java.math.BigDecimal` | `double` or `float` suffer from binary floating-point representation errors (e.g. `0.1 + 0.2 = 0.30000000000000004`). Financial balances require exact decimal precision. |
| **ADR-003** | Frontend Tooling | Vite + React | Create-React-App is deprecated. Vite offers instant cold start, Lightning Fast Hot Module Replacement (HMR) via ES modules, and optimized Rollup production builds. |
| **ADR-004** | Build Tool | Maven with Maven Wrapper (`mvnw`) | Standard across enterprise Java. Maven Wrapper guarantees zero-install reproducible builds across developer machines and GitHub Actions CI. |
| **ADR-005** | Database Engine | PostgreSQL 18 | Selected by developer preference. Robust ACID compliance, superior JSON handling, native UUIDs, rich indexing, and enterprise reputation in financial technology. |
| **ADR-006** | Table & Column Naming | `app_users`, `budget_month`, `budget_year` | Avoids SQL reserved keyword collisions (`user`, `year`, `month`) in PostgreSQL and ANSI SQL standards. |

---

## 6. Database Schema Summary (Phase 5)

### `app_users` Table
- `id` (BIGINT, Primary Key, Identity)
- `email` (VARCHAR(150), Unique, Indexed, Not Null)
- `password` (VARCHAR(255), BCrypt Hash, Not Null)
- `full_name` (VARCHAR(100), Not Null)
- `role` (VARCHAR(20), Enum: `ROLE_USER`, `ROLE_ADMIN`)
- `created_at`, `updated_at` (TIMESTAMP WITH TIME ZONE)

### `transactions` Table
- `id` (BIGINT, Primary Key, Identity)
- `user_id` (BIGINT, Foreign Key -> `app_users(id)`, Not Null)
- `amount` (DECIMAL(12,2), Not Null) — Financial precision
- `type` (VARCHAR(15), Enum: `INCOME`, `EXPENSE`)
- `category` (VARCHAR(50), Upper case, Not Null)
- `description` (VARCHAR(255))
- `transaction_date` (DATE, Not Null)
- `created_at`, `updated_at` (TIMESTAMP WITH TIME ZONE)
- **Indexes:** `(user_id, transaction_date)`, `(user_id, type)`, `(user_id, category)`

### `budgets` Table
- `id` (BIGINT, Primary Key, Identity)
- `user_id` (BIGINT, Foreign Key -> `app_users(id)`, Not Null)
- `category` (VARCHAR(50), Upper case, Not Null)
- `monthly_limit` (DECIMAL(12,2), Not Null)
- `budget_month` (INT, 1 to 12, Not Null)
- `budget_year` (INT, e.g. 2026, Not Null)
- `created_at`, `updated_at` (TIMESTAMP WITH TIME ZONE)
- **Composite Unique Constraint:** `UNIQUE(user_id, category, budget_month, budget_year)` — strictly prevents duplicate budgets.
- **Index:** `(user_id, budget_year, budget_month)`

---

## 7. API Endpoints Catalog

### Authentication (`/api/v1/auth`)
- `POST /api/v1/auth/register` — Register a new account (`fullName`, `email`, `password`) -> 201 Created
- `POST /api/v1/auth/login` — Authenticate and issue HttpOnly session cookie -> 200 OK
- `POST /api/v1/auth/logout` — Invalidate session and destroy cookie -> 200 OK
- `GET /api/v1/auth/me` — Return currently authenticated user profile -> 200 OK (Requires Auth)

### Transactions (`/api/v1/transactions`)
- `POST /api/v1/transactions` — Create transaction (`amount`, `type`, `category`, `description`, `transactionDate`) -> 201 Created
- `GET /api/v1/transactions` — Paginated and filtered user transactions (filter by type, category, date range, search) -> 200 OK
- `GET /api/v1/transactions/{id}` — Single transaction lookup (Anti-IDOR protected) -> 200 OK
- `PUT /api/v1/transactions/{id}` — Update existing transaction (Anti-IDOR protected) -> 200 OK
- `DELETE /api/v1/transactions/{id}` — Delete existing transaction (Anti-IDOR protected) -> 200 OK

### Budgets (`/api/v1/budgets`)
- `POST /api/v1/budgets` — Create budget (`category`, `monthlyLimit`, `month`, `year`) -> 201 Created (prevents duplicate period)
- `GET /api/v1/budgets` — List user budgets with real-time spending progress & alert status -> 200 OK
- `GET /api/v1/budgets/{id}` — Single budget details with usage analytics (Anti-IDOR protected) -> 200 OK
- `PUT /api/v1/budgets/{id}` — Update budget monthly limit (Anti-IDOR protected) -> 200 OK
- `DELETE /api/v1/budgets/{id}` — Delete budget (Anti-IDOR protected) -> 200 OK

### Analytics & Insights (`/api/v1/analytics`)
- `GET /api/v1/analytics/dashboard?month=X&year=Y` — Comprehensive dashboard metrics: Total Income, Total Expenses, Net Savings, Savings Rate, Recent 5 Transactions, Category Breakdown, and Active Budgets status (Anti-IDOR protected) -> 200 OK
- `GET /api/v1/analytics/overview?months=N` — Deep analytics: Category Expense Breakdown (amounts & percentages), N-month historical trends (income vs expense), Budget vs Actual limit comparisons, and rule-based spending insights (Anti-IDOR protected) -> 200 OK

### System Health (`/api/v1/health`)
- `GET /api/v1/health` — System status, uptime, profile -> 200 OK (Public)

---

## 8. Next Steps
1. Phase 10: Initialize React 18+ frontend with Vite, Tailwind CSS, and React Router v6 in `frontend/`.
2. Configure frontend security (CORS credentials, base API client with credentials include).
3. Phase 11: Implement Authentication UI (Register, Login, Session Guard) and Dashboard Overview.
