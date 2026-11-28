# SpendWise — Local Development Setup Guide

This guide details how to set up, configure, and run SpendWise on your local development machine.

---

## 1. Prerequisites Checklist

Ensure your environment meets the minimum version requirements:
- **Operating System:** Windows 10/11, macOS, or Linux
- **Java Development Kit (JDK):** Java 21 LTS
- **Node.js:** v20+ LTS (Tested on v22 LTS)
- **Package Manager:** npm (v10+)
- **Git:** v2.30+
- **Docker & Docker Compose:** Docker Desktop installed (WSL2 backend on Windows)
- **Database (Optional without Docker):** MySQL Server 8.0+

---

## 2. Ports Allocation

Ensure the following default ports are unoccupied on your system:
- **5173:** Frontend Vite Development Server
- **8080:** Spring Boot Backend REST API
- **3306:** MySQL 8 Database

---

## 3. Backend Setup & Run

The backend includes the **Maven Wrapper** (`mvnw` for Linux/macOS, `mvnw.cmd` for Windows), so standalone Maven is not required.

### Step 1: Navigate to the backend directory
```powershell
cd backend
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `.env` or set the following local environment variables:
```properties
SPRING_PROFILES_ACTIVE=dev
DB_HOST=localhost
DB_PORT=3306
DB_NAME=spendwise_dev
DB_USER=root
DB_PASSWORD=your_password
```

### Step 3: Run the Spring Boot Application
```powershell
# Using the Maven Wrapper (Windows)
.\mvnw.cmd spring-boot:run

# Or run tests
.\mvnw.cmd test
```

---

## 4. Frontend Setup & Run

### Step 1: Navigate to the frontend directory
```powershell
cd frontend
```

### Step 2: Install Dependencies
```powershell
npm install
```

### Step 3: Start Development Server
```powershell
npm run dev
```
The frontend UI will be accessible at: `http://localhost:5173`.

---

## 5. Running the Complete Stack with Docker Compose

When running via Docker Compose (Phase 16), the entire ecosystem boots with one command:
```powershell
docker compose up --build
```
This automatically initializes:
- MySQL container on port 3306 with healthchecks
- Spring Boot container on port 8080 (waiting for DB healthcheck to pass)
- React container on port 80 / 5173
