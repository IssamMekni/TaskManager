# Secure Task Management Application — Project Decisions

## Project Context

Academic project for Web Application Security.

Goal:
Build a secure web application for task management with authentication, authorization, and integrated security protections.

Main focus:
- Secure backend architecture
- Authentication and authorization
- SQL Injection prevention
- XSS prevention
- Session/JWT security
- Input validation
- Access control
- Logging and monitoring

---

# Final Tech Stack

## Frontend
- React
- Vite
- TailwindCSS
- Axios
- React Router

## Backend
- Node.js
- Express.js

## Database
- PostgreSQL

## Database Access Layer
- node-postgres (`pg`)

Reason:
- Simpler than Prisma
- Direct SQL control
- Easier debugging
- Better understanding of SQL security
- Better for learning prepared statements and SQL injection prevention

---

# Security Stack

## Authentication
- JWT Authentication
- JWT stored in HttpOnly cookies

## Password Security
- bcrypt

## Security Middleware
- helmet
- express-rate-limit
- cookie-parser
- cors
- express-validator
- dotenv

## Validation
- Backend validation is mandatory
- Never trust frontend validation alone

## SQL Injection Protection
Use parameterized queries only.

Example:

```js
const result = await pool.query(
  "SELECT * FROM users WHERE email = $1",
  [email]
);
```

Never concatenate user input into SQL queries.

---

# DevOps / Deployment

## Docker
The application will be dockerized.

## Docker Compose
Use Docker Compose to manage:
- frontend container
- backend container
- PostgreSQL container

Reason:
- Easier setup
- Consistent environment
- Professional deployment structure
- Easier project execution

---

# Architecture

```text
React Frontend
      |
      v
Express REST API
      |
      v
PostgreSQL Database
```

---

# Main Functionalities

## User Features
- Register
- Login
- Logout
- Update profile
- Create task
- Read tasks
- Update task
- Delete task
- Mark task as completed

## Admin Features
- View users
- Disable user account
- View logs
- Access protected admin routes

---

# Security Requirements

## Authentication Security
- Password hashing with bcrypt
- Generic error messages
- Rate limiting for login attempts

## Session/JWT Security
- HttpOnly cookies
- Secure cookie configuration
- Token verification middleware

## Authorization
- RBAC (Role-Based Access Control)
- Admin-only routes
- Users can access only their own tasks

## Input Validation
- Validate all incoming data
- Validate:
  - email
  - password
  - task title
  - task description

## XSS Protection
- Escape output properly
- React default escaping
- Never inject raw HTML from users

## CSRF Protection
Potential approaches:
- SameSite cookies
- CSRF token middleware

## Logging
Log:
- successful logins
- failed logins
- task deletion
- admin actions

## Error Handling
- Centralized error middleware
- No sensitive internal errors exposed to users

---

# Planned Folder Structure

```text
project/
│
├── client/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── services/
│   │   ├── context/
│   │   ├── hooks/
│   │   └── utils/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── validators/
│   ├── services/
│   ├── queries/
│   ├── utils/
│   ├── logs/
│   └── app.js
│
├── database/
│   ├── schema.sql
│   ├── seed.sql
│   └── migrations/
│
├── docker-compose.yml
└── .env
```

---

# Database Design

## users table

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  firstname TEXT NOT NULL,
  lastname TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT DEFAULT 'user',
  status TEXT DEFAULT 'active',
  failed_attempts INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## tasks table

```sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  title TEXT NOT NULL,
  description TEXT,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## logs table

```sql
CREATE TABLE logs (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  action TEXT NOT NULL,
  ip_address TEXT,
  details TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

# Backend Design Principles

## API Style
- REST API

## Authentication Flow

```text
User Login
    ↓
Validate Input
    ↓
Verify Password
    ↓
Generate JWT
    ↓
Send HttpOnly Cookie
```

## Access Control Flow

```text
Request
   ↓
JWT Middleware
   ↓
Role Middleware
   ↓
Controller
```

---

# Recommended Development Order

## Phase 1
Setup project structure.

## Phase 2
Setup PostgreSQL and database schema.

## Phase 3
Build authentication system.

## Phase 4
Build task CRUD.

## Phase 5
Add security middleware.

## Phase 6
Add admin functionality.

## Phase 7
Add logging and monitoring.

## Phase 8
Dockerize the application.

## Phase 9
Testing and security validation.

---

# Important Development Rules

## Security Rules
- Never trust client input
- Validate everything server-side
- Never expose stack traces
- Never store passwords in plaintext
- Never concatenate SQL queries
- Always use parameterized queries

## Code Organization Rules
- Separate routes/controllers/services
- Keep business logic outside routes
- Use middleware for reusable security logic

## Docker Rules
- Dockerize only after core functionality works locally
- Keep containers simple

---

# Final Selected Stack Summary

```text
Frontend:
- React
- Vite
- TailwindCSS

Backend:
- Node.js
- Express.js

Database:
- PostgreSQL

DB Access:
- pg

Security:
- JWT
- HttpOnly Cookies
- bcrypt
- helmet
- rate limiting
- validation middleware

DevOps:
- Docker Compose
```

---

# Main Objective

Build a secure, professional, and well-structured web application that demonstrates practical web security implementation using Express and PostgreSQL.

