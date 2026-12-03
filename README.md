# Team Task & Activity Tracker

A full-stack team collaboration platform for managing projects, tasks, and assignments. Built with TypeScript, Express.js, Next.js, and PostgreSQL following industry best practices for scalability, security, and performance.


---

## 🎯 Overview

A complete web application showcasing professional full-stack development across the entire technology stack:

- **Backend**: Express.js with TypeScript, Prisma ORM, Redis caching, JWT authentication
- **Frontend**: React with Next.js, Tailwind CSS, responsive design
- **Database**: PostgreSQL with optimized schema and indexing
- **Features**: Project management, task workflow, team collaboration, granular permissions

---

## ✨ Key Features

**Project Management**
- Create, read, update, delete projects
- Ownership-based access control
- Project description and metadata

**Task Management**
- Full task lifecycle (TODO → IN_PROGRESS → DONE)
- Three-tier priority system (LOW, MEDIUM, HIGH)
- Due date tracking and status updates
- Filtering by status and priority
- Full-text search across tasks

**Team Collaboration**
- Email-based task assignment to team members
- Granular permissions:
  - Project owners: Full control over all tasks
  - Assignees: Can only update task status
- Prevents unauthorized modifications

**Performance & Security**
- Redis caching with intelligent cache invalidation
- Rate limiting on authentication endpoints (10 req/15 min)
- JWT-based authentication with token blacklisting
- Password hashing with bcryptjs
- Input validation with Zod schemas
- Comprehensive error handling

**User Experience**
- Clean, responsive UI for desktop and mobile
- Real-time task filtering and search
- Pagination for large datasets
- Loading states and error messages
- User profile management

---

## 🏗️ Technology Stack

| Component | Technology |
|-----------|-----------|
| **Frontend** | React 18, Next.js 16 (App Router), TypeScript |
| **Styling** | Tailwind CSS 4, Shadcn/ui components |
| **Backend** | Express.js, TypeScript |
| **Database** | PostgreSQL 14+ with Prisma ORM |
| **Caching** | Redis (cache-aside pattern) |
| **Authentication** | JWT with bcryptjs password hashing |
| **Validation** | Zod schemas |

---

## 📊 Architecture

### Layered Design

**Backend Structure**
- Controllers: Handle HTTP requests
- Services: Implement business logic
- Middleware: Authentication, rate limiting, error handling
- Validators: Input validation with Zod
- Database: Prisma ORM with PostgreSQL

**Frontend Structure**
- Pages: Next.js file-based routing
- Components: Reusable UI components
- Hooks: Custom React hooks (useDebounce, usePagination)
- API: Centralized API client with error handling
- Types: Full TypeScript interfaces throughout

---

## 🚀 Getting Started

### Prerequisites

Install these before starting:
- **Node.js** 18+ ([https://nodejs.org/](https://nodejs.org/))
- **PostgreSQL** 14+ ([https://www.postgresql.org/](https://www.postgresql.org/))
- **Redis** ([https://redis.io/](https://redis.io/))

### Quick Start 


**TL;DR:**
```bash
# Backend
cd backend
npm install
cp .env.example .env  # Edit with your config
npx prisma migrate dev
npm run dev

# Frontend (new terminal)
cd frontend
npm install
cp .env.example .env.local  # Edit API URL
npm run dev
```

Access at: **http://localhost:3000**

---

## 🔐 Authentication & Authorization

### JWT Authentication Flow
1. User registers with email and password
2. Password hashed with bcryptjs (10 salt rounds)
3. JWT token generated with 7-day expiry
4. Token stored in localStorage on client
5. All API requests include Bearer token
6. Backend validates token and extracts user info

### Permission Model
- **Project Owner**: Full CRUD rights on project and tasks
- **Task Assignee**: Can only update task status (not title, priority, etc.)
- **Neither**: Returns 403 Forbidden

### Rate Limiting
- Endpoint: `/auth/login`, `/auth/register`
- Limit: 10 requests per 15 minutes per IP
- Returns: HTTP 429 Too Many Requests when exceeded

---

## ⚡ Performance Optimizations

### Redis Caching
- **Pattern**: Cache-aside (read-through)
- **Keys**: Include filters (status, priority, search, pagination)
- **TTL**: 120 seconds for all caches
- **Invalidation**: Smart invalidation on task mutations
  - On create: Invalidates project owner's cache
  - On update: Invalidates owner and both assignees' caches
  - On delete: Invalidates project owner's cache


### Frontend Optimization
- Pagination (10 items per page by default)
- Debounced search (400ms delay)
- Component-level code splitting
- Lazy loading with Next.js

---

## 📡 API Endpoints

### Authentication
```
POST   /api/auth/register        # Register new user
POST   /api/auth/login           # Login (returns JWT)
POST   /api/auth/logout          # Logout (blacklist token)
```

### Profile
```
GET    /api/profile              # Get current user profile
PATCH  /api/profile              # Update name/email
```

### Projects
```
GET    /api/projects             # List user's projects
POST   /api/projects             # Create project
GET    /api/projects/:id         # Get project details
PATCH  /api/projects/:id         # Update project
DELETE /api/projects/:id         # Delete project
```

### Tasks (Project-Specific)
```
POST   /api/projects/:projectId/tasks            # Create task
GET    /api/projects/:projectId/tasks            # List tasks (with filters)
GET    /api/projects/:projectId/tasks/:taskId    # Get task
PATCH  /api/projects/:projectId/tasks/:taskId    # Update task
DELETE /api/projects/:projectId/tasks/:taskId    # Delete task
```

### Tasks (Assigned to Current User)
```
GET    /api/tasks/assigned       # List tasks assigned to me
```

### Query Parameters (all task endpoints)
```
status   - Filter by status (TODO, IN_PROGRESS, DONE)
priority - Filter by priority (LOW, MEDIUM, HIGH)
search   - Search by title (case-insensitive)
page     - Page number (default: 1)
limit    - Items per page (default: 10)
```

---

## 🧪 Testing the Application

### Sample Workflow

1. **Register or Login**
   - Create new account or use test account (if seeded)
   - Credentials: `susanta@test.com` / `Test@123456`

2. **Create Project**
   - Navigate to Projects page
   - Click "New Project"
   - Enter name and description

3. **Create Tasks**
   - Click on project
   - Add tasks with title, priority, due date
   - Assign to team members by email

4. **Update Task Status** (as assignee)
   - Login as assigned user
   - Go to "Assigned Tasks"
   - Click task and change status
   - Only status can be updated (permissions enforced)

5. **Test Caching**
   - Create task → Task appears in list (cache miss)
   - Refresh page → Data loads from cache (faster)
   - Update task → Cache invalidates, new data shown

6. **Test Rate Limiting**
   - Open DevTools Network tab
   - Try logging in 11+ times rapidly
   - 11th request returns HTTP 429

---

## 🛠️ Development Commands

### Backend
```bash
npm run dev              # Start development server
npm run build           # Build TypeScript
npm run type-check      # Check for TypeScript errors
npm run seed            # Populate database with test data
npx prisma studio      # Visual database browser
```

### Frontend
```bash
npm run dev             # Start development server
npm run build          # Build for production
npm run type-check     # Check for TypeScript errors
npm run start          # Start production server
```

---

## 📂 Project Structure

```
├── backend/
│   ├── src/
│   │   ├── app.ts                      # Express app setup
│   │   ├── server.ts                   # Entry point
│   │   ├── config/
│   │   │   ├── database.ts             # Prisma client
│   │   │   └── redis.ts                # Redis client
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.ts      # JWT validation
│   │   │   └── rateLimit.middleware.ts # Rate limiting
│   │   ├── controllers/                # Request handlers
│   │   ├── services/                   # Business logic
│   │   ├── validators/                 # Zod schemas
│   │   └── routes/                     # API routes
│   └── prisma/
│       ├── schema.prisma               # Database schema
│       └── seed.ts                     # Seed script
│
├── frontend/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── projects/page.tsx
│   │   │   ├── assigned-tasks/page.tsx
│   │   │   ├── profile/page.tsx
│   │   │   └── layout.tsx
│   ├── components/
│   │   ├── auth/
│   │   ├── projects/
│   │   ├── tasks/
│   │   ├── common/
│   │   └── layout/
│   ├── lib/
│   │   ├── api.ts
│   │   ├── auth.ts
│   │   ├── constants.ts
│   │   └── utils.ts
│   └── types/
│       └── index.ts
│
├── SETUP.md                            # Setup instructions
└── README.md                           # This file
```

---

<!-- ## 📈 Performance Metrics

- **Database Queries**: O(log n) with strategic indexing
- **Caching**: 120-second TTL reduces database load by ~90%
- **Rate Limiting**: Prevents brute-force with 10 req/15 min limit
- **Frontend**: Code splitting with Next.js automatic route-based bundles
- **API Response**: < 100ms average response time (cached), < 500ms (database) -->
