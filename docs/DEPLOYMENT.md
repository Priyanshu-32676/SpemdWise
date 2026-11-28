# SpendWise — DevOps & Deployment Strategy

This document outlines the deployment architecture, CI/CD pipeline design, and production hosting strategy for SpendWise.

---

## 1. CI/CD Architecture (GitHub Actions)

SpendWise employs an automated Continuous Integration pipeline triggered on every `push` and `pull_request` to the `main` branch.

```mermaid
flowchart TD
    Commit["Git Push / Pull Request to main"] --> Trigger["GitHub Actions CI Workflow"]
    
    subgraph FrontendCI ["Frontend Pipeline"]
        direction TB
        F1["Lint & Typecheck (ESLint)"] --> F2["Run Frontend Tests (Vitest / RTL)"]
        F2 --> F3["Vite Production Build (`npm run build`)"]
    end

    subgraph BackendCI ["Backend Pipeline"]
        direction TB
        B1["Setup Java 21 JDK"] --> B2["Maven Dependency Check"]
        B2 --> B3["Run Unit & Integration Tests (`mvnw test`)"]
        B3 --> B4["Maven Package (`mvnw package -DskipTests=false`)"]
    end

    subgraph SecurityScan ["Security & Compliance"]
        S1["Trivy / OWASP Dependency Check"]
        S2["Secret Scanning (Gitleaks)"]
    end

    subgraph DockerCI ["Container Build Verification"]
        D1["Build Backend Docker Image"]
        D2["Build Frontend Docker Image"]
    end

    Trigger --> FrontendCI
    Trigger --> BackendCI
    Trigger --> SecurityScan
    FrontendCI --> DockerCI
    BackendCI --> DockerCI
    DockerCI --> DeployDecision{"All Checks Passed & on main?"}
    DeployDecision -- Yes --> DeployStage["Automated Deployment Trigger"]
    DeployDecision -- No --> Fail["Block Merge / Alert Developer"]
```

---

## 2. Production Hosting Evaluation

| Component | Platform Candidates | Selected Option | Rationale |
|---|---|---|---|
| **Frontend** | Vercel, Netlify, Cloudflare Pages | **Vercel** | Free global CDN edge network, instant preview deployments, automatic HTTPS, zero server maintenance for static Single Page Apps. |
| **Backend** | Render, Railway, Fly.io, AWS EC2 | **Render / Railway (Docker)** | Native Docker container hosting, environment variables dashboard, automated SSL/TLS certificates, free/low-cost tiers for portfolio projects. |
| **Database** | Aiven, TiDB Cloud, Railway MySQL, PlanetScale | **Aiven / Railway Managed MySQL** | True MySQL 8 engine with ACID compliance, automated daily backups, persistent storage, and secure connection strings with SSL. |

---

## 3. Production Environment & Security Configurations

### HTTPS Everywhere
- All client-to-server and server-to-database traffic must use TLS 1.3 / HTTPS.
- In production, cookies automatically enable the `Secure` flag and `SameSite=Lax`.

### Healthchecks & Zero-Downtime Monitoring
- Spring Boot Actuator exposes `/actuator/health` endpoint.
- Cloud platforms ping this endpoint to verify container readiness before directing production traffic.
