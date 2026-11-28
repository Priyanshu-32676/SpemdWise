# SpendWise — Comprehensive Security Architecture

Security is designed into SpendWise from Day 1, not retrofitted at the end. Every financial transaction and user interaction is guarded by defense-in-depth principles.

---

## Security Feature Matrix & Mitigation Framework

### 1. Insecure Direct Object References (IDOR) & Broken Object Level Authorization (BOLA)
- **Vulnerability Prevented:** An attacker modifies a URL parameter or JSON ID (e.g., changing `/api/v1/transactions/105` to `/api/v1/transactions/104`) to view, modify, or delete another user's financial record.
- **Why It Matters:** OWASP Top 10 #1 (Broken Access Control). In a personal finance app, this would expose another user's private income, expenses, and account balances.
- **How We Implement It:**
  1. We never query records solely by primary key `id`.
  2. Queries always incorporate the authenticated user's ID:
     ```java
     @Query("SELECT t FROM Transaction t WHERE t.id = :id AND t.user.id = :userId")
     Optional<Transaction> findByIdAndUserId(@Param("id") Long id, @Param("userId") Long userId);
     ```
  3. If a record with `id` exists but belongs to someone else, the service returns `404 Not Found` (rather than `403 Forbidden`) to prevent enumeration attacks (attackers cannot even confirm if ID 104 exists).
- **How We Test It:** Integration tests authenticated as User A attempting `GET`, `PUT`, `DELETE` against User B's transaction IDs, asserting `404 Not Found`.

---

### 2. Password Hashing (BCrypt with Salt)
- **Vulnerability Prevented:** Plaintext password exposure in database dumps or backups.
- **Why It Matters:** If the database is compromised, unsalted or weak hashes (MD5, SHA-256) can be cracked in seconds using rainbow tables.
- **How We Implement It:**
  Spring Security's `BCryptPasswordEncoder` with strength factor 12. BCrypt includes a cryptographically random salt per user and uses an intentionally slow key derivation function to resist GPU brute-force attacks.
- **How We Test It:** Unit tests asserting passwords stored in the database do not match raw input strings and verify correctly via `passwordEncoder.matches()`.

---

### 3. Session & Cookie Security (HttpOnly, SameSite, Secure)
- **Vulnerability Prevented:** Cross-Site Scripting (XSS) session hijacking and Cross-Site Request Forgery (CSRF).
- **Why It Matters:** Storing JWTs or session tokens in browser `localStorage` allows any injected JavaScript script (via third-party CDN or XSS flaw) to read tokens.
- **How We Implement It:**
  1. **HttpOnly:** Prevents JavaScript (`document.cookie`) from reading the cookie.
  2. **SameSite=Lax (or Strict):** Prevents cookies from being transmitted in cross-site requests.
  3. **Secure Flag:** Ensures cookies are only sent over encrypted HTTPS connections in production.
- **How We Test It:** Verify `Set-Cookie` header attributes in automated HTTP tests: `HttpOnly; SameSite=Lax; Path=/api; Secure`.

---

### 4. Cross-Site Request Forgery (CSRF)
- **Vulnerability Prevented:** A malicious website tricking an authenticated user's browser into executing unwanted actions (e.g., submitting an unauthorized expense or changing an email).
- **Why It Matters:** Browsers automatically attach cookies to cross-origin requests unless strictly guarded.
- **How We Implement It:**
  Spring Security CSRF token repository (`CookieCsrfTokenRepository.withHttpOnlyFalse()`). The frontend reads the CSRF token and passes it in the `X-XSRF-TOKEN` header on mutating requests (`POST`, `PUT`, `DELETE`).
- **How We Test It:** Send a `POST` request with an active session cookie but without the `X-XSRF-TOKEN` header and verify HTTP `403 Forbidden`.

---

### 5. Cross-Origin Resource Sharing (CORS) Hardening
- **Vulnerability Prevented:** Unauthorized cross-origin web apps reading API responses.
- **Why It Matters:** Default wildcard `*` CORS allows any random domain to make authenticated requests if credentials are enabled.
- **How We Implement It:**
  Explicit allowed origins configured strictly through environment variables (e.g., `http://localhost:5173` for dev, `https://spendwise.yourdomain.com` for prod). `allowCredentials(true)` is strictly tied to explicitly whitelisted origins.
- **How We Test It:** Automated tests verifying requests with disallowed `Origin` headers are blocked.

---

### 6. SQL Injection Prevention
- **Vulnerability Prevented:** Malicious SQL statements injected into input fields manipulating database queries.
- **Why It Matters:** Exposes or destroys entire databases.
- **How We Implement It:**
  Strict use of Spring Data JPA and parameterized Hibernate queries. Zero string concatenation in query construction.
- **How We Test It:** Automated tests passing malicious SQL payloads (e.g. `' OR '1'='1`) into search/filter endpoints, verifying they are treated as literal strings.

---

### 7. Input Validation & Defense-in-Depth
- **Vulnerability Prevented:** Malformed data, buffer issues, negative transaction amounts, or script injection.
- **Why It Matters:** Business logic bypass (e.g., sending negative expense to artificially increase balance).
- **How We Implement It:**
  Jakarta Bean Validation on all DTOs:
  - `@Positive(message = "Amount must be strictly greater than 0")`
  - `@NotNull`
  - `@Size(max = 255)`
  - `@Pattern` for category and type enums (`INCOME`, `EXPENSE`)
- **How We Test It:** Unit tests submitting negative amounts, null descriptions, and oversize strings, asserting HTTP `400 Bad Request` with structured field-level error messages.

---

### 8. Financial Floating-Point Arithmetic Vulnerability
- **Vulnerability Prevented:** Rounding inaccuracies, floating-point drift, and financial accounting discrepancies.
- **Why It Matters:** Binary IEEE 754 floating point types (`double`, `float`) introduce rounding errors that compound over thousands of transactions.
- **How We Implement It:**
  `java.math.BigDecimal` for all calculations and `DECIMAL(12,2)` in MySQL. No `float` or `double` is ever used for monetary values.
- **How We Test It:** Unit tests checking sums of fractions (e.g., 0.10 + 0.20 == 0.30) to verify exact precision.

---

### 9. Safe Error Responses & Information Disclosure
- **Vulnerability Prevented:** Stack traces, internal server file paths, or SQL syntax errors exposed to users.
- **Why It Matters:** Attackers use stack traces to fingerprint library versions and pinpoint vulnerabilities.
- **How We Implement It:**
  A centralized `@RestControllerAdvice` that intercepts all exceptions and returns a sanitized JSON payload:
  ```json
  {
    "timestamp": "2026-11-21T18:30:00Z",
    "status": 400,
    "error": "Bad Request",
    "message": "Validation failed for request fields",
    "details": ["Amount must be greater than zero"]
  }
  ```
- **How We Test It:** Trigger unexpected server errors in test cases and verify responses contain no Java stack traces or database driver details.

---

### 10. Secrets & Environment Variable Handling
- **Vulnerability Prevented:** Hardcoded API keys, database credentials, or secret tokens leaked in Git commits.
- **Why It Matters:** GitHub scans and public commits can be scraped within seconds.
- **How We Implement It:**
  Zero credentials committed to Git. All configuration sourced from environment variables (`application.properties` references `${DB_PASSWORD}`, etc.) and local `.env` files explicitly added to `.gitignore`.
- **How We Test It:** Git pre-commit inspection and CI scans for secrets.
