# EduGuard Project: Tech Stack & Tooling Overview

## Frontend
- **Framework:** React (with Vite)
  - Fast, modern UI development.
- **Routing:** react-router-dom
  - Handles navigation and protected routes.
- **State Management:** React Context API
  - Manages authentication state (user, token).
- **UI Libraries:**
  - lucide-react: Icon set for UI elements.
  - Custom CSS: For layout and styling.
- **HTTP Requests:** Fetch API
  - Used in `src/utils/api.js` for all backend communication.

## Backend
- **Framework:** FastAPI (Python)
  - High-performance API server.
- **Authentication:**
  - JWT (python-jose): Secure token-based authentication.
  - passlib: Password hashing.
- **Data Handling:**
  - pandas: CSV parsing and in-memory data manipulation.
  - In-memory Python dicts: Temporary storage for users and student data (demo only).
- **CORS:** fastapi.middleware.cors.CORSMiddleware
  - Allows frontend (localhost:5173) to access backend (localhost:8000).

## Project Structure
- **Frontend:** `src/`
  - Components, pages, context, and utilities for React app.
- **Backend:** `backend/app/`
  - FastAPI app, routes for auth, teacher, student, and config.

## How It Works
- **User Auth:**
  - Signup/Login endpoints create and verify users, issue JWT tokens.
  - React Context stores user/token and protects routes based on role.
- **Teacher Flow:**
  - Teacher uploads CSV → Backend parses and stores student data in memory.
  - Dashboard fetches and displays student stats and recent activity.
- **Student Flow:**
  - Student logs in with ID → Dashboard fetches their data from backend.
- **Security:**
  - JWT tokens required for protected endpoints.
  - CORS ensures only allowed origins can access backend.

## Development Tools
- **Vite:** Fast React dev server and build tool.
- **Uvicorn:** FastAPI server runner.
- **npm/pip:** For managing JS and Python dependencies.

---

This setup is for demo/development. For production, use a real database, secure secrets, and production-ready deployment.
