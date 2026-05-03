# Secure Task Manager (PERN Stack)

A secure, professional task management web application built using the PERN stack (PostgreSQL, Express, React, Node.js). This project implements robust security measures, including parameterized SQL queries, JWT authentication with HttpOnly cookies, password hashing, and role-based access control, all containerized with Docker.

## 🚀 Features

- **Frontend**: React + Vite, styled beautifully with Tailwind CSS v4.
- **Backend API**: Node.js + Express.
- **Database**: PostgreSQL database.
- **Authentication**: Secure JWT-based authentication stored in `HttpOnly` cookies.
- **Password Security**: Used `bcryptjs` for secure hashing.
- **SQL Injection Prevention**: Forced utilization of parameterized queries using `pg`.
- **Security Middleware**: Includes protections like `helmet` (HTTP headers), `cors`, `express-rate-limit` (brute-force protection), and `express-validator` (input validation).
- **Access Control (RBAC)**: Distinct User and Admin features via `requireAuth` and `requireAdmin` middleware.

## 📦 Requirements

- [Docker](https://docs.docker.com/get-docker/) installed.
- [Docker Compose](https://docs.docker.com/compose/install/) installed.
- Locally available ports `5000`, `5173`, and `5454` mapped for services.

## 🛠️ Setup Instructions

This project is fully containerized with Docker, meaning you don't need to manually install Node.js modules or configure PostgreSQL manually.

### 1. Clone the repository

```bash
git clone https://github.com/IssamMekni/TaskManager.git
cd TaskManager
```

*(Note: Ensure your local terminal is in the root directory where `docker-compose.yml` is located).*

### 2. Configure Environment Variables (Optional)

The `docker-compose.yml` file already handles necessary defaults, but for extra security or local adaptation, you can modify environment variables mapped in the `server` and `database` services within `docker-compose.yml` directly, or utilize `.env` files. Ensure you have `JWT_SECRET` set if deploying beyond local development.

### 3. Build & Run the Application

Launch the full PERN stack with standard Docker Compose commands:

```bash
docker-compose up -d --build
```
This process will:
1. Initialize the PostgreSQL database on port `5454`.
2. Automatically run the initial `schema.sql` migrations.
3. Build the backend server Docker image utilizing host node_modules bindings.
4. Build the Vite React frontend.

*Check Logs (optional):*
```bash
docker-compose logs --tail 50 -f
```

### 4. Access the Application

Once Docker spins everything up, you can access the applications locally:

- **Frontend (UI)**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:5000](http://localhost:5000)

## 🛑 Stopping the Application

To gracefull bring down the development containers and preserve your database volumes:

```bash
docker-compose down
```

## 🔒 Security Auditing

When manually testing endpoints, attempt logging in with both admin and normal accounts to verify authorization enforcement. Use browser dev tools to inspect that Authorization tokens are strictly locked in secure `HttpOnly` cookies to mitigate XSS (Cross Site Scripting).
