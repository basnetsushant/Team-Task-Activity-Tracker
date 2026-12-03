# Team Task & Activity Tracker

A full-stack team collaboration application for managing projects, tasks, and assignments. Built with modern technologies following industry best practices.

**Status**: Core implementation complete with caching, rate limiting, and team collaboration features.

---

## 🎯 Overview

This is a **Junior Full-Stack Developer Assessment** project demonstrating:
- Full-stack architecture with TypeScript
- Relational database design with Prisma
- Redis caching and rate limiting
- RESTful API with proper authentication
- React + Next.js frontend with responsive UI
- Task assignment and status workflow
- Team collaboration features

**Key Features:**
- ✅ User registration & authentication with JWT
- ✅ Project management (create, read, update, delete)
- ✅ Task management with filtering & search
- ✅ Task assignment to team members
- ✅ Assignees can update task status
- ✅ Redis caching with cache invalidation
- ✅ Rate limiting on auth endpoints
- ✅ User profile management
- ✅ Responsive UI on desktop and mobile

---

## 📋 Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React, Next.js (App Router), TypeScript |
| **Backend** | Express.js with TypeScript |
| **Database** | PostgreSQL with Prisma ORM |
| **Caching** | Redis (cache-aside pattern) |
| **Rate Limiting** | Redis-backed rate limiter |
| **Authentication** | JWT (access tokens) |
| **UI Framework** | Shadcn/ui, Tailwind CSS |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis 6+
- npm or yarn

### 1. Clone & Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Environment Setup

**Backend** (`backend/.env`):
```env
DATABASE_URL=postgresql://user:password@localhost:5432/inventure
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-jwt-secret-key-here
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000
```

**Frontend** (`frontend/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Copy from examples:
```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env.local
```

### 3. Database Setup

```bash
cd backend

# Create database
createdb inventure

# Run migrations
npx prisma migrate dev

# Seed sample data (optional)
npx prisma db seed
```

### 4. Start Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Access the application at `http://localhost:3000`

---

## 🏗️ Architecture

### Project Structure

```
├── backend/
│   ├── src/
│   │   ├── app.ts                 # Express app setup
│   │   ├── server.ts              # Server entry point
│   │   ├── config/
│   │   │   ├── database.ts        # Prisma client
│   │   │   └── redis.ts           # Redis client
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.ts # JWT authentication
│   │   │   └── rateLimit.middleware.ts # Rate limiting
│   │   ├── routes/                # API routes
│   │   ├── controllers/           # Request handlers
│   │   ├── services/              # Business logic
│   │   └── validators/            # Input validation
│   └── prisma/
│       └── schema.prisma          # Database schema
│
├── frontend/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/         # Home page
│   │   │   ├── projects/          # Projects list & detail
│   │   │   ├── tasks/             # All tasks & detail
│   │   │   ├── assigned-tasks/    # Tasks assigned to me
│   │   │   └── profile/           # User profile
│   │   └── layout.tsx
│   ├── components/
│   │   ├── auth/                  # Auth components
│   │   ├── projects/              # Project components
│   │   ├── tasks/                 # Task components
│   │   └── ui/                    # Shadcn UI components
│   ├── lib/
│   │   ├── api.ts                 # API client
│   │   ├── auth.ts                # Auth utilities
│   │   └── utils.ts               # Helper functions
│   └── types/
│       └── index.ts               # TypeScript types
```

### Database Schema

```sql
-- Users
CREATE TABLE User {
  id            UUID PRIMARY KEY
  name          String
  email         String UNIQUE
  password_hash String
  role          UserRole (ADMIN | MEMBER)
  created_at    DateTime DEFAULT now()
}

-- Projects (owned by a single user)
CREATE TABLE Project {
  id          UUID PRIMARY KEY
  name        String
  description String?
  owner_id    UUID FOREIGN KEY -> User.id
  created_at  DateTime DEFAULT now()
  updated_at  DateTime DEFAULT now()
}

-- Tasks
CREATE TABLE Task {
  id          UUID PRIMARY KEY
  title       String
  description String?
  status      Status (TODO | IN_PROGRESS | DONE)
  priority    Priority (LOW | MEDIUM | HIGH)
  due_date    DateTime?
  project_id  UUID FOREIGN KEY -> Project.id
  assignee_id UUID? FOREIGN KEY -> User.id
  created_at  DateTime DEFAULT now()
  updated_at  DateTime DEFAULT now()
}
```

**Indexes:**
- `tasks.project_id` - Fast project task filtering
- `tasks.status` - Fast status filtering
- `tasks.assignee_id` - Fast "my assigned tasks" queries
- `users.email` - Fast email lookups

---

## 🔐 Authentication & Authorization

### JWT Flow
1. User registers/logs in with email & password
2. Backend hashes password with bcrypt, generates JWT
3. Frontend stores JWT in localStorage
4. All API requests include `Authorization: Bearer <token>`
5. Middleware verifies token and decodes user info

### Permission Model

**Project Access:**
- Only project owner can view, edit, delete projects
- Project owner can create tasks in their projects

**Task Access:**
- Project owner can create, edit, delete tasks
- Assignee can update **status only** (not other fields)
- Both project owner and assignee can view the task

**Profile Access:**
- Users can only view/edit their own profile

### Rate Limiting
- 10 requests per 15 minutes on `/auth/login` and `/auth/register`
- Prevents brute-force attacks
- Returns `HTTP 429` when exceeded

---

## ⚙️ API Endpoints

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
POST   /api/profile/change-password # Change password
```

### Projects
```
GET    /api/projects             # List user's projects
POST   /api/projects             # Create project
GET    /api/projects/:id         # Get project details
PATCH  /api/projects/:id         # Update project
DELETE /api/projects/:id         # Delete project
```

### Tasks (All User's Tasks)
```
GET    /api/tasks                # All tasks (owned projects only)
GET    /api/tasks/assigned       # Tasks assigned to me
```

### Tasks (Project-Specific)
```
POST   /api/projects/:projectId/tasks            # Create task
GET    /api/projects/:projectId/tasks            # List tasks
GET    /api/projects/:projectId/tasks/:taskId    # Get task
PATCH  /api/projects/:projectId/tasks/:taskId    # Update task
DELETE /api/projects/:projectId/tasks/:taskId    # Delete task
```

### Query Parameters
All task endpoints support:
- `status` - Filter by status (TODO, IN_PROGRESS, DONE)
- `priority` - Filter by priority (LOW, MEDIUM, HIGH)
- `search` - Search by title (case-insensitive)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)

---

## 💾 Redis Caching

### Cache-Aside Pattern
On read request:
1. Check if data exists in Redis cache
2. If hit → return cached data
3. If miss → fetch from database, store in Redis, return data

### Cache Keys
```
# Tasks for a project owned by user
tasks:{projectId}:{userId}:{status}:{priority}:{search}:{page}:{limit}

# All tasks across user's projects
tasks:all:{userId}:{status}:{priority}:{search}:{page}:{limit}

# Tasks assigned to user
assigned_tasks:{userId}:{status}:{priority}:{search}:{page}:{limit}
```

### Cache Invalidation
When a task is created/updated/deleted:
- Invalidate project-specific task cache
- Invalidate all-tasks cache for project owner
- Invalidate assigned-tasks cache for assigned user (if changed)
- TTL: 120 seconds

---

## 🧪 Testing the Application

### Sample Data
Run seed script to populate test data:
```bash
cd backend
npm run seed
```

Creates:
- 3 sample users
- 2 projects (owned by different users)
- 5 tasks with assignments

### Test Workflow

1. **Register & Login**
   - Open `http://localhost:3000/register`
   - Create account with email/password
   - Login automatically redirects to dashboard

2. **Create Project**
   - Click "New Project" on projects page
   - Enter name and description
   - Project appears in list

3. **Create Task**
   - Navigate to project
   - Click "Add Task"
   - Fill details: title, description, priority, due date
   - Assign to a team member (email)

4. **Update Task Status** (as assignee)
   - Login as assigned user
   - View "My Assigned Tasks"
   - Click task and change status
   - Task status updates immediately

5. **Cache Verification**
   - Create a task → see it in list
   - Refresh page → data loads from cache
   - Update task → cache invalidates, new data shown

6. **Rate Limiting**
   - Open Network tab (DevTools)
   - Try logging in 11+ times quickly
   - 11th request gets `HTTP 429 Too Many Requests`

---

## 🔧 Development Commands

### Backend
```bash
cd backend

# Start dev server
npm run dev

# Type check
npm run type-check

# Run migrations
npx prisma migrate dev

# Reset database
npx prisma migrate reset

# Seed data
npm run seed

# Generate Prisma client
npx prisma generate
```

### Frontend
```bash
cd frontend

# Start dev server
npm run dev

# Type check
npm run type-check

# Build for production
npm run build

# Start production server
npm run start
```

---

## 📝 Key Implementation Details

### Task Assignment Workflow

**Permission Check (Backend)**
```typescript
// User can update task if they are:
// 1. Project owner (full rights), OR
// 2. Task assignee (status-only rights)

if (!isOwner && !isAssignee) {
  throw new Error("FORBIDDEN");
}

// Assignees can only change status
if (isAssignee && !isOwner) {
  const disallowedFields = Object.keys(data).filter(f => f !== 'status');
  if (disallowedFields.length > 0) {
    throw new Error("FORBIDDEN");
  }
}
```

### Cache Invalidation Strategy

When task is updated:
1. Invalidate project owner's cache (project-specific)
2. Invalidate project owner's cache (all tasks)
3. Invalidate previous assignee's cache (assigned tasks)
4. Invalidate new assignee's cache (assigned tasks)

Prevents stale data across all relevant user views.

### Rate Limiting Implementation

```typescript
// Key: `rate_limit:{endpoint}:{ip_address}`
// Tracks requests per IP per endpoint
// Auto-resets after window (15 minutes)
// Fail-open: if Redis down, allow requests

const requests = await redis.incr(key);
if (requests === 1) {
  await redis.expire(key, 15 * 60);
}

if (requests > MAX_REQUESTS) {
  return res.status(429).json({ message: "Too many requests" });
}
```

---

## 🚨 Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": { "field": ["error message"] }
}
```

**Common Status Codes:**
- `400` - Validation error
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Resource not found
- `429` - Too many requests (rate limited)
- `500` - Server error

---

## 📱 Responsive Design

- Mobile-first approach using Tailwind CSS
- Breakpoints: sm (640px), md (768px), lg (1024px)
- Flexbox and Grid layouts
- Touch-friendly button sizes (min 44px × 44px)
- Readable font sizes on all devices

---

## 🔒 Security Best Practices

1. **Password Hashing** - bcryptjs (10 salt rounds)
2. **JWT Secrets** - Stored in environment variables
3. **Input Validation** - Zod schemas on all endpoints
4. **CORS** - Restricted to frontend origin
5. **Rate Limiting** - Prevents brute-force attacks
6. **SQL Injection Prevention** - Prisma ORM parameterized queries
7. **Token Blacklisting** - Logout invalidates tokens in Redis

---

## 📊 Performance Optimization

1. **Redis Caching** - Reduces database load
2. **Database Indexes** - Fast queries on common filters
3. **Pagination** - Limits data transfer (default 10 items/page)
4. **Lazy Loading** - Frontend components load on demand
5. **Code Splitting** - Next.js automatic route-based splitting
6. **Image Optimization** - Next.js Image component (not used yet)

---

## 🐛 Troubleshooting

### "Cannot connect to PostgreSQL"
```bash
# Check if PostgreSQL is running
# macOS: brew services list
# Linux: sudo systemctl status postgresql
# Windows: Check Services in Task Manager

# Verify connection string in .env
DATABASE_URL=postgresql://user:password@localhost:5432/inventure
```

### "Cannot connect to Redis"
```bash
# Check if Redis is running
# macOS: brew services list
# Linux: sudo systemctl status redis
# Windows: Check Services in Task Manager

# Verify Redis URL in .env
REDIS_URL=redis://localhost:6379
```

### "CORS Error"
```bash
# Backend CORS is restricted to FRONTEND_URL
# In backend/.env, set:
FRONTEND_URL=http://localhost:3000
```

### "JWT Token Expired"
```bash
# Token expires after 7 days
# User must login again
# Frontend automatically redirects to /login on 401
```

---

## 📚 Learning Resources

- [Express.js Docs](https://expressjs.com/)
- [Prisma Docs](https://www.prisma.io/docs/)
- [Redis Docs](https://redis.io/documentation)
- [Next.js Docs](https://nextjs.org/docs)
- [JWT Introduction](https://jwt.io/introduction)
- [Tailwind CSS](https://tailwindcss.com/docs)

---

## 📄 License

This project is part of a technical assessment and is provided as-is for educational purposes.

---

## ✅ Implementation Checklist

- [x] Database design with proper schema
- [x] User authentication with JWT
- [x] Project CRUD operations
- [x] Task CRUD operations
- [x] Task assignment workflow
- [x] Assignee status update permissions
- [x] Redis caching with TTL
- [x] Cache invalidation strategy
- [x] Rate limiting on auth endpoints
- [x] Profile management endpoints
- [x] Frontend authentication pages
- [x] Frontend dashboard
- [x] Frontend project management
- [x] Frontend task management
- [x] Frontend assigned tasks view
- [x] Frontend profile page
- [x] Error handling
- [x] Input validation
- [x] Responsive UI
- [x] TypeScript strict mode
- [ ] Unit tests (Bonus)
- [ ] Integration tests (Bonus)
- [ ] Swagger documentation (Bonus)
- [ ] Docker Compose setup (Bonus)
- [ ] BullMQ background jobs (Bonus)

---

## 🎓 Key Concepts Demonstrated

1. **Full-Stack Architecture** - Layered design with clear separation
2. **Database Modeling** - Relational schema with foreign keys and indexes
3. **Authentication** - JWT tokens with secure password hashing
4. **Authorization** - Role and permission-based access control
5. **Caching Strategy** - Redis cache-aside with smart invalidation
6. **Rate Limiting** - IP-based request throttling
7. **API Design** - RESTful endpoints with proper HTTP semantics
8. **Error Handling** - Consistent error responses
9. **Frontend Architecture** - Next.js with client-side state management
10. **TypeScript** - Strict typing for type safety

---

**Last Updated**: November 30, 2024
**Status**: Complete core implementation ✅
