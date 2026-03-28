# Academix — Multi-Tenant SaaS Education Platform

<div align="center">

![Academix Banner](https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&q=80)

**A next-generation, AI-powered learning management system built for educational institutions of every scale.**

[![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Express](https://img.shields.io/badge/Express-5.2-000000?logo=express&logoColor=white)](https://expressjs.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)](https://typescriptlang.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-4169E1?logo=postgresql&logoColor=white)](https://postgresql.org)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-4.2-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o--mini-412991?logo=openai&logoColor=white)](https://openai.com)

[Live Demo](#getting-started) · [Features](#features) · [Architecture](#architecture) · [API Reference](#api-reference)

</div>

---

## Table of Contents

- [Why Academix Exists](#why-academix-exists)
- [Platform Overview](#platform-overview)
- [What Makes Academix Different](#what-makes-academix-different)
- [Features](#features)
- [Architecture](#architecture)
- [Multi-Tenancy Deep Dive](#multi-tenancy-deep-dive)
- [AI Integration & Results](#ai-integration--results)
- [Development Challenges & Solutions](#development-challenges--solutions)
- [Tech Stack](#tech-stack)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)

---

## Why Academix Exists

### The Niche Market Gap

The global EdTech market is projected to reach $400B by 2028, yet the industry faces a critical structural problem: **the mid-market is underserved.**

On one end, platforms like Moodle and Canvas LMS offer deep functionality but demand significant IT resources, on-premise infrastructure, and months of configuration. They were designed for large universities with dedicated tech teams. On the other end, platforms like Teachable and Thinkific target individual course creators — solo entrepreneurs selling a single course. They lack institutional features like role hierarchies, cross-course analytics, and multi-department management.

This leaves a vast, underserved segment: **small-to-mid-size educational institutions** — language schools, coding bootcamps, corporate training departments, tutoring centers, professional certification bodies, and emerging-market universities. These organizations need:

- **Institutional-grade features** (user roles, grading, analytics, compliance) without enterprise-grade complexity
- **Complete data isolation** so multiple institutions can share infrastructure without compromising privacy
- **AI-powered assistance** to compensate for limited instructional design staff
- **Affordable, predictable pricing** that scales with their student body — not a six-figure annual contract

Academix was built to fill this gap. It is a **multi-tenant SaaS platform** that gives every institution — from a 20-student tutoring center to a 1,000-student online academy — the same powerful toolset, without requiring a single server, a single DevOps engineer, or a single line of code from the institution's side.

---

## Platform Overview

Academix is a full-stack, production-ready education platform built with **React 19**, **Express 5**, **PostgreSQL**, and **TypeScript**, with integrated **OpenAI GPT-4o-mini** for intelligent tutoring and content generation.

### At a Glance

| Metric | Count |
|--------|-------|
| Database Tables | 20 |
| API Endpoints | 60+ |
| Frontend Pages | 22 |
| User Roles | 4 (Super Admin, Admin, Instructor, Student) |
| Subscription Plans | 4 (Free, Starter, Professional, Enterprise) |
| Pre-built Badges | 12 |
| Help Center Articles | 18 |

### Core Capabilities

- **Multi-tenant architecture** with complete data isolation per institution
- **Role-based access control** (RBAC) across four permission levels
- **AI-powered tutoring** with context-aware chat, quiz generation, and content summarization
- **Gamification engine** with XP, streaks, badges, and a competitive leaderboard
- **Full learning management** — courses, lessons, assignments, submissions, grading
- **Subscription billing** with plan management and payment history
- **Real-time analytics** with 10+ data visualizations
- **Discussion forums** with threaded replies and a like system
- **Certificate issuance** on course completion
- **Calendar system** integrating assignment deadlines and live class events
- **Institutional branding** — custom colors, logos, and domain configuration
- **Help center** with searchable FAQ across 6 categories

---

## What Makes Academix Different

### vs. Moodle / Canvas LMS (Enterprise LMS)
Moodle and Canvas are powerful but heavyweight. They require dedicated hosting, plugin management, and significant technical overhead. Academix is **zero-infrastructure SaaS** — institutions sign up, configure their branding, and start teaching in minutes. No servers, no plugins, no IT team required.

### vs. Teachable / Thinkific (Creator Platforms)
Teachable and Thinkific are designed for individual creators selling courses. They lack multi-user role hierarchies, institutional analytics, assignment-grading workflows, and tenant isolation. Academix is built from the ground up for **institutions with multiple instructors, departments, and student cohorts**, with proper RBAC and data separation.

### vs. Google Classroom (Free Tools)
Google Classroom is free but limited. It has no subscription management, no gamification, no AI tutoring, no analytics dashboards, and no white-label branding. Academix offers a **complete, brandable platform** that an institution can call its own.

### The Academix Differentiator: AI + Gamification + Multi-Tenancy

No platform in the mid-market segment combines all three:

1. **AI Integration** — Not a bolt-on chatbot, but a deeply integrated AI tutor that understands course context, generates quizzes, and summarizes content. It makes every institution feel like it has a 24/7 teaching assistant on staff.

2. **Gamification** — XP points, 12 achievement badges, daily streaks, and a competitive leaderboard. Research shows gamification increases course completion rates by up to 40%. Most institutional LMS platforms ignore this entirely.

3. **True Multi-Tenancy** — Not "separate databases per customer" (expensive) or "shared data with filters" (risky), but a **row-level tenant isolation** model where every query is scoped to the institution's `tenant_id`. This provides enterprise-grade data separation at SaaS economics.

---

## Features

### Learning Management
- **Course Builder** — Create courses with categories, pricing, thumbnails, and publication controls
- **Lesson Viewer** — Sequential lesson consumption with content display, video placeholders, and progress tracking
- **Assignment Engine** — Create assignments with due dates, receive submissions, grade with feedback, auto-detect late submissions
- **Grade Book** — Per-student and per-course grading with letter grades, filtering, and summary statistics
- **Progress Tracking** — Lesson-level completion tracking that rolls up into course progress percentages
- **Enrollment System** — Students browse published courses, enroll, and track their learning journey

### AI-Powered Features
- **AI Tutor Chat** — Conversational AI that understands the student's current course context and provides personalized explanations
- **Quiz Generator** — Instructors provide a topic and difficulty; the AI generates multiple-choice questions with explanations
- **Content Summarizer** — Summarize any text into student-friendly study notes
- **Persistent Chat History** — Conversations are saved per user and course for continuity

### Gamification & Engagement
- **XP System** — Earn XP for completing lessons (+10), posting discussions (+5), maintaining streaks (+5/day), and earning certificates (+100)
- **Level Progression** — XP maps to levels (Level = XP ÷ 100), providing a visible sense of advancement
- **12 Achievement Badges** — From "First Steps" (complete 1 lesson) to "Unstoppable" (30-day streak)
- **Daily Streaks** — Log in daily to build streaks; missing a day resets the counter
- **Leaderboard** — Ranked table of top 50 students by XP, with badges, grades, and streak data

### Community & Communication
- **Discussion Forums** — Course-scoped threads with reply system, like/unlike toggle, and role badges
- **Announcements** — Institutional or course-specific announcements with pinning support
- **Notifications** — In-app notification center with read/unread management
- **Certificates** — Auto-generated certificates of completion with unique certificate numbers, grades, and shareable design

### Administration & Analytics
- **Role-Based Dashboards** — Admin sees institutional KPIs; instructors see their courses and pending submissions; students see their progress
- **Advanced Analytics** — 10 data visualizations including enrollment trends, grade distribution, course performance, engagement heatmaps, completion rates, and revenue tracking
- **User Management** — Add, deactivate, and manage students and instructors with role assignment
- **Institution Branding** — Configure institution name, logo, custom domain, and brand color with live preview
- **Calendar** — Monthly calendar grid with assignment due dates, custom events, live class scheduling, and meeting URLs

### Billing & Subscription
- **4-Tier Pricing** — Free (50 students), Starter ($49/mo, 200 students), Professional ($149/mo, 1,000 students), Enterprise ($499/mo, unlimited)
- **Plan Management** — Upgrade/downgrade with immediate effect
- **Payment History** — Complete transaction log with status tracking
- **Stripe-Ready** — Architecture supports Stripe integration for production payments

---

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (React 19)                         │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐   │
│  │  Zustand  │ │  Router  │ │  Axios   │ │  Recharts/Framer │   │
│  │  (State)  │ │ (22 pgs) │ │  (HTTP)  │ │  (Viz/Animate)   │   │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────────┘   │
│                  TailwindCSS 4 + Vite 8                          │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP/JSON (Proxy :5173 → :5000)
┌────────────────────────────▼────────────────────────────────────┐
│                      SERVER (Express 5)                          │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    Middleware Stack                        │   │
│  │  Helmet → CORS → Morgan → JSON Parser → Auth → Tenant    │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                   16 Route Modules                        │   │
│  │  Auth · Courses · Lessons · Assignments · Dashboard       │   │
│  │  Billing · AI · Announcements · Notifications · Grades    │   │
│  │  Discussions · Certificates · Gamification · Calendar     │   │
│  │  Analytics · Tenant                                       │   │
│  └──────────────────────────────────────────────────────────┘   │
│                  TypeScript 6 + Node.js                           │
└────────────────────────────┬────────────────────────────────────┘
              ┌──────────────┼──────────────┐
              ▼              ▼              ▼
┌──────────────────┐ ┌─────────────┐ ┌──────────────┐
│   PostgreSQL 15  │ │  OpenAI API │ │  Stripe API  │
│   (20 tables)    │ │ (GPT-4o-mini│ │  (Payments)  │
│   Aiven Cloud    │ │  Chat/Quiz) │ │              │
└──────────────────┘ └─────────────┘ └──────────────┘
```

### Request Lifecycle

```
Client Request
  → Vite Dev Proxy (/api → :5000)
    → Helmet (security headers)
      → CORS (origin validation)
        → Morgan (request logging)
          → express.json (body parsing)
            → authenticate (JWT verification + user lookup)
              → tenantIsolation (auto-scope to tenant_id)
                → Route Handler (business logic)
                  → PostgreSQL (tenant-scoped query)
                    → JSON Response
```

### Frontend Architecture

The frontend follows a **page-centric architecture** with centralized state:

```
App.tsx (BrowserRouter)
├── Public Routes
│   ├── Landing (marketing page with hero, features, pricing, testimonials)
│   ├── Login (tenant-aware authentication)
│   └── Register (institution + admin creation)
│
└── Protected Routes (Layout wrapper with sidebar)
    ├── Dashboard (role-based: admin/instructor/student views)
    ├── Course System
    │   ├── Courses (catalog with search, create, publish)
    │   ├── CourseDetail (lesson viewer + curriculum sidebar)
    │   └── MyCourses (student enrollment tracker)
    ├── Academic
    │   ├── Assignments (CRUD + course selector)
    │   ├── Grades (admin table with filters / student view)
    │   └── Certificates (completion certificates)
    ├── Community
    │   ├── Discussions (threaded forums with likes)
    │   ├── Announcements (pinned + chronological)
    │   └── Notifications (read/unread management)
    ├── Engagement
    │   ├── Leaderboard (XP rankings + badge gallery)
    │   ├── Calendar (monthly grid + event sidebar)
    │   └── AITutor (chat interface with history)
    └── Administration
        ├── Users (CRUD + role assignment)
        ├── Analytics (10-chart dashboard)
        ├── Billing (plan management + payments)
        ├── TenantSettings (branding + configuration)
        ├── HelpCenter (searchable FAQ)
        └── Settings (profile + password)
```

### State Management

- **Authentication**: Zustand store (`authStore.ts`) persists user, tenant, and token to localStorage with automatic 401 interception and redirect
- **API Layer**: Centralized Axios instance (`api.ts`) with JWT injection and auth error handling
- **Page State**: Each page manages its own state via React hooks — no global store bloat

---

## Multi-Tenancy Deep Dive

### The SaaS Multi-Tenant Model

Academix implements **shared-database, shared-schema multi-tenancy** with row-level isolation. This is the most cost-effective approach for SaaS, allowing hundreds of institutions to share the same PostgreSQL instance while maintaining complete data separation.

#### How It Works

1. **Every data table includes a `tenant_id` column** (foreign key to the `tenants` table)
2. **Every query is scoped**: The `tenantIsolation` middleware automatically injects the user's `tenant_id` into request bodies and query parameters
3. **Authentication is tenant-aware**: Login requires both credentials AND the institution's slug, preventing cross-tenant access
4. **JWT tokens encode the tenant**: Every token carries `{ id, email, role, tenant_id }`, making it impossible to access another tenant's data without forging the token

#### Isolation Guarantees

```sql
-- Every query follows this pattern:
SELECT * FROM courses WHERE tenant_id = $1 AND ...

-- Enrollments cannot cross tenants:
INSERT INTO enrollments (student_id, course_id, tenant_id) VALUES ($1, $2, $3)

-- Even admin queries are scoped:
SELECT COUNT(*) FROM users WHERE tenant_id = $1 AND role = 'student'
```

#### Tenant Lifecycle

```
Institution Registers
  → Tenant record created (name, slug, settings)
    → Admin user created (linked to tenant)
      → Free subscription provisioned
        → Institution is operational
```

#### Per-Tenant Isolation Includes:
- Users (students, instructors, admins)
- Courses, lessons, and all content
- Enrollments and progress data
- Grades, assignments, and submissions
- Announcements and notifications
- Discussion forums
- Certificates
- Calendar events
- AI chat history
- Billing and payment records
- Branding and configuration

---

## AI Integration & Results

### Implementation

Academix integrates OpenAI's **GPT-4o-mini** model across three features:

#### 1. AI Tutor Chat (`POST /api/ai/chat`)

The tutor is not a generic chatbot — it is **course-context-aware**. When a student chats from within a course, the system:

1. Fetches the course title, description, and category
2. Retrieves the student's last 5 conversation messages for continuity
3. Constructs a system prompt that positions the AI as an educational tutor for that specific course
4. Sends the full context to GPT-4o-mini with `temperature: 0.7` for balanced creativity

```typescript
const messages = [
  {
    role: 'system',
    content: `You are an AI tutor for "${course.title}" which covers: ${course.description}.
              Be encouraging, clear, and educational.`
  },
  // ...last 5 messages for context continuity
  { role: 'user', content: studentMessage }
];
```

Every conversation is persisted to `ai_chat_history`, creating a longitudinal learning record.

#### 2. Quiz Generator (`POST /api/ai/generate-quiz`)

Instructors specify a topic, difficulty level, and question count. The AI returns structured JSON:

```json
[{
  "question": "What is the time complexity of binary search?",
  "options": ["O(n)", "O(log n)", "O(n²)", "O(1)"],
  "correct_answer": 1,
  "explanation": "Binary search halves the search space each iteration..."
}]
```

This uses `response_format: { type: 'json_object' }` for reliable structured output.

#### 3. Content Summarizer (`POST /api/ai/summarize`)

Students or instructors paste content and receive a concise, student-friendly summary at `temperature: 0.5` for factual accuracy.

### Results & Impact

- **24/7 availability**: Students get help outside instructor office hours
- **Personalized**: Context-aware responses tailored to the specific course
- **Scalable**: One AI tutor serves unlimited students simultaneously — a cost-effective alternative to hiring additional teaching assistants
- **Content generation**: Quiz generation reduces instructor prep time for assessments
- **Engagement**: The chat interface encourages students to ask questions they might hesitate to ask in class

---

## Development Challenges & Solutions

### Challenge 1: Express 5 Migration

**Problem**: Express 5 introduced breaking changes from Express 4, including modified middleware signatures, changes to body parsing, and stricter TypeScript type definitions. The `jsonwebtoken` library's `expiresIn` option conflicted with Express 5's updated type system, causing compilation failures.

**Solution**: We resolved the JWT typing issue by casting the `expiresIn` value (`{ expiresIn: '7d' as any }`), and ensured all route handlers properly returned `void` by using explicit `return` statements after every `res.status().json()` call instead of relying on Express 4's implicit return behavior. This required auditing every route handler — across 16 route files and 60+ endpoints.

### Challenge 2: Multi-Tenant Data Isolation at Scale

**Problem**: The most critical architectural decision was how to isolate tenant data. Three approaches were considered:
- **Separate databases per tenant**: Maximum isolation but operationally expensive (connection pooling, migrations per DB)
- **Separate schemas per tenant**: Moderate isolation but complex migration management
- **Shared schema with row-level filtering**: Most economical but requires discipline

**Solution**: We chose shared-schema with row-level filtering, implemented through three layers of defense:

1. **Middleware layer**: `tenantIsolation` middleware automatically injects `tenant_id` into every request
2. **Query layer**: Every SQL query includes `WHERE tenant_id = $1`
3. **Authentication layer**: JWT tokens encode `tenant_id`, and login requires the institution's slug

The key insight was making tenant scoping **implicit rather than explicit** — developers don't need to remember to add tenant filters because the middleware handles it. This prevents the most common multi-tenancy bug: accidentally leaking data across tenants.

### Challenge 3: Role-Based UI Rendering

**Problem**: Four user roles (super_admin, admin, instructor, student) each need different navigation items, dashboard views, and feature access. A naive approach would litter the codebase with `if (role === 'admin')` checks.

**Solution**: We implemented role-based rendering at three levels:

1. **Navigation**: The `Layout.tsx` component defines separate link arrays per role and selects the correct one based on `user.role`
2. **Route protection**: The `ProtectedRoute` component accepts a `roles` prop for server-confirmed access control
3. **Page-level**: Components like `Dashboard.tsx` render entirely different UIs per role — not hidden sections, but distinct layouts with role-specific API calls

### Challenge 4: Gamification Without Performance Impact

**Problem**: Gamification features (XP, streaks, badges, leaderboard) require frequent writes and complex aggregation queries. Naively checking badge eligibility on every action would create performance bottlenecks.

**Solution**: We adopted an **event-driven XP model** where XP is awarded at the point of action (completing a lesson, posting a discussion) with simple `UPDATE users SET xp = xp + N` queries. Streak calculation is done once per day on the first activity. The leaderboard query uses a single aggregate query with subselects rather than joining every activity table. Badge checking is deferred to the badges endpoint rather than evaluated on every action.

### Challenge 5: Real-Time Calendar with Mixed Data Sources

**Problem**: The calendar needs to display two fundamentally different data types — custom events (from the `events` table) and assignment due dates (from the `assignments` table) — in a unified interface. These have different schemas, different access patterns, and different color coding.

**Solution**: The calendar API endpoint (`GET /api/calendar`) performs two parallel queries and **normalizes both into a common event format** before returning them. Assignment due dates are transformed to include `event_type: 'assignment'` and `color: '#EF4444'` (red), while custom events retain their user-defined colors. The frontend renders them identically, with the `event_type` field determining the icon displayed. For students, assignment queries are further filtered to only show assignments from enrolled courses.

---

## Tech Stack

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Node.js | 20.x | Runtime |
| Express | 5.2 | HTTP framework |
| TypeScript | 6.0 | Type safety |
| PostgreSQL | 15+ | Primary database |
| jsonwebtoken | 9.0 | JWT authentication |
| bcryptjs | 3.0 | Password hashing (12 rounds) |
| OpenAI SDK | 6.33 | AI tutor, quiz generation |
| Stripe | 21.0 | Payment processing (ready) |
| Helmet | 8.1 | Security headers |
| CORS | 2.8 | Cross-origin requests |

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 19.2 | UI framework |
| Vite | 8.0 | Build tool & dev server |
| TypeScript | 5.9 | Type safety |
| TailwindCSS | 4.2 | Utility-first styling |
| Zustand | 5.0 | State management |
| React Router | 7.13 | Client-side routing |
| Recharts | 3.8 | Data visualizations |
| Framer Motion | 12.38 | Animations |
| Axios | 1.14 | HTTP client |
| react-hot-toast | 2.6 | Toast notifications |

### Infrastructure
| Service | Purpose |
|---------|---------|
| Aiven Cloud | Managed PostgreSQL hosting |
| OpenAI API | GPT-4o-mini for AI features |

---

## Database Schema

### Entity Relationship Overview

```
tenants (1) ──────────── (N) users
   │                          │
   │                          ├── (N) enrollments ── (1) courses
   │                          ├── (N) submissions ── (1) assignments
   │                          ├── (N) grades
   │                          ├── (N) lesson_progress
   │                          ├── (N) discussions
   │                          ├── (N) certificates
   │                          ├── (N) user_badges ── (1) badges
   │                          ├── (N) ai_chat_history
   │                          └── (N) notifications
   │
   ├── (N) courses
   │       ├── (N) lessons
   │       ├── (N) assignments ── (N) submissions
   │       ├── (N) enrollments
   │       ├── (N) discussions
   │       ├── (N) events
   │       └── (N) resources
   │
   ├── (N) subscriptions ── (N) payments
   ├── (N) announcements
   └── (N) events
```

### Tables (20 total)

| # | Table | Rows (typical) | Purpose |
|---|-------|----------------|---------|
| 1 | tenants | ~100s | Institution records |
| 2 | users | ~1000s | All user accounts |
| 3 | courses | ~100s | Course catalog |
| 4 | lessons | ~1000s | Course content units |
| 5 | enrollments | ~10000s | Student-course enrollment |
| 6 | lesson_progress | ~50000s | Per-lesson completion tracking |
| 7 | assignments | ~500s | Course assignments |
| 8 | submissions | ~5000s | Student submissions |
| 9 | grades | ~5000s | Final course grades |
| 10 | announcements | ~500s | News and updates |
| 11 | subscriptions | ~100s | Billing plans |
| 12 | payments | ~1000s | Transaction records |
| 13 | ai_chat_history | ~10000s | AI conversation logs |
| 14 | notifications | ~10000s | User notifications |
| 15 | discussions | ~5000s | Forum posts and replies |
| 16 | discussion_likes | ~10000s | Like tracking |
| 17 | certificates | ~1000s | Completion certificates |
| 18 | badges | 12 | Achievement definitions |
| 19 | user_badges | ~5000s | Earned badges |
| 20 | events | ~500s | Calendar events |

---

## API Reference

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | Public | Register institution + admin |
| POST | `/api/auth/login` | Public | Login (requires slug) |
| GET | `/api/auth/me` | JWT | Get current profile |
| POST | `/api/auth/users` | Admin | Add user to institution |
| GET | `/api/auth/users` | Admin | List institution users |
| PUT | `/api/auth/users/:id` | JWT | Update user |
| PUT | `/api/auth/change-password` | JWT | Change password |

### Courses & Learning
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/courses` | JWT | List courses |
| GET | `/api/courses/enrolled/me` | JWT | My enrolled courses |
| GET | `/api/courses/:id` | JWT | Course detail + lessons |
| POST | `/api/courses` | Instructor+ | Create course |
| PUT | `/api/courses/:id` | Instructor+ | Update course |
| DELETE | `/api/courses/:id` | Admin | Delete course |
| POST | `/api/courses/:id/enroll` | JWT | Enroll in course |
| POST | `/api/lessons` | Instructor+ | Create lesson |
| PUT | `/api/lessons/:id` | Instructor+ | Update lesson |
| POST | `/api/lessons/:id/progress` | JWT | Mark lesson complete |

### Assignments & Grades
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/assignments` | Instructor+ | Create assignment |
| GET | `/api/assignments/course/:id` | JWT | Course assignments |
| POST | `/api/assignments/:id/submit` | JWT | Submit assignment |
| GET | `/api/assignments/:id/submissions` | Instructor+ | View submissions |
| PUT | `/api/assignments/submissions/:id/grade` | Instructor+ | Grade submission |
| GET | `/api/grades/student/:id` | JWT | Student grades |
| GET | `/api/grades/all` | Instructor+ | All grades |
| POST | `/api/grades` | Instructor+ | Set/update grade |

### AI Features
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/ai/chat` | JWT | AI tutor conversation |
| POST | `/api/ai/generate-quiz` | Instructor+ | Generate quiz questions |
| POST | `/api/ai/summarize` | JWT | Summarize content |
| GET | `/api/ai/history` | JWT | Chat history |

### Community & Engagement
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/discussions/course/:id` | JWT | Course discussions |
| POST | `/api/discussions` | JWT | Create post/reply |
| POST | `/api/discussions/:id/like` | JWT | Toggle like |
| GET | `/api/gamification/leaderboard` | JWT | XP leaderboard |
| GET | `/api/gamification/badges` | JWT | All badges + earned |
| GET | `/api/gamification/stats` | JWT | User gamification stats |
| POST | `/api/gamification/streak` | JWT | Update daily streak |

### Administration
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/dashboard/admin` | Admin | Admin dashboard data |
| GET | `/api/analytics` | Admin | Advanced analytics |
| GET | `/api/tenant/settings` | JWT | Institution settings |
| PUT | `/api/tenant/settings` | Admin | Update settings |
| GET | `/api/billing/plans` | Public | Pricing plans |
| POST | `/api/billing/subscribe` | Admin | Change plan |
| GET | `/api/calendar` | JWT | Calendar events |
| POST | `/api/calendar` | Instructor+ | Create event |

---

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 15+ (or Aiven cloud instance)
- OpenAI API key

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/academix.git
cd academix

# Install server dependencies
cd server
npm install

# Configure environment
# Edit .env with your database and API credentials

# Initialize database
npm run db:init

# (Optional) Seed demo data
npx ts-node src/database/seed.ts

# Start the server
npm run dev
```

```bash
# In a new terminal — install and start the client
cd client
npm install
npm run dev
```

### Environment Variables

Create `server/.env`:

```env
DB_HOST=your-postgres-host
DB_PORT=5432
DB_DATABASE=academix_db
DB_USERNAME=your-username
DB_PASSWORD=your-password
DB_SSLMODE=require

JWT_SECRET=your-jwt-secret
JWT_EXPIRES_IN=7d

PORT=5000

OPENAI_API_KEY=sk-your-openai-key

CLIENT_URL=http://localhost:5173
```

### Access the Platform

1. Open http://localhost:5173
2. Click **Get Started** to register a new institution
3. Log in with your institution code, email, and password
4. Add instructors and students from the Users page
5. Create courses, add lessons, and start teaching

---

## Project Structure

```
academix/
├── server/                    # Backend (Express 5 + TypeScript)
│   ├── src/
│   │   ├── index.ts           # App entry, middleware, route registration
│   │   ├── config/
│   │   │   ├── database.ts    # PostgreSQL connection pool
│   │   │   └── openai.ts      # OpenAI client configuration
│   │   ├── database/
│   │   │   ├── init.ts        # Schema creation (13 core tables)
│   │   │   ├── migrate.ts     # Feature tables (7 additional)
│   │   │   └── seed.ts        # Demo data seeding
│   │   ├── middleware/
│   │   │   └── auth.ts        # JWT auth, RBAC, tenant isolation
│   │   └── routes/            # 16 route modules (60+ endpoints)
│   │       ├── auth.ts        # Registration, login, user CRUD
│   │       ├── courses.ts     # Course CRUD + enrollment
│   │       ├── lessons.ts     # Lesson CRUD + progress tracking
│   │       ├── assignments.ts # Assignment submission + grading
│   │       ├── dashboard.ts   # Role-based dashboard data
│   │       ├── billing.ts     # Subscription + payment management
│   │       ├── ai.ts          # OpenAI chat, quiz, summarize
│   │       ├── announcements.ts
│   │       ├── notifications.ts
│   │       ├── grades.ts      # Grade management + analytics
│   │       ├── discussions.ts # Forum threads + replies + likes
│   │       ├── certificates.ts # Certificate issuance
│   │       ├── gamification.ts # XP, badges, streaks, leaderboard
│   │       ├── calendar.ts    # Events + assignment calendar
│   │       ├── analytics.ts   # 10-query analytics endpoint
│   │       └── tenant.ts      # Institution settings
│   ├── .env                   # Environment configuration
│   ├── tsconfig.json
│   └── package.json
│
├── client/                    # Frontend (React 19 + Vite 8)
│   ├── src/
│   │   ├── main.tsx           # React entry point
│   │   ├── App.tsx            # Route configuration (21 routes)
│   │   ├── index.css          # Tailwind theme (primary + dark palettes)
│   │   ├── lib/
│   │   │   └── api.ts         # Axios instance with JWT interceptor
│   │   ├── store/
│   │   │   └── authStore.ts   # Zustand auth state + localStorage
│   │   ├── components/
│   │   │   ├── Layout.tsx     # Sidebar + header + role-based nav
│   │   │   └── ProtectedRoute.tsx  # Auth + role guard
│   │   └── pages/             # 22 page components
│   │       ├── Landing.tsx    # Marketing page (hero, features, pricing)
│   │       ├── Login.tsx      # Tenant-aware login
│   │       ├── Register.tsx   # Institution registration
│   │       ├── Dashboard.tsx  # 3-view role-based dashboard
│   │       ├── Courses.tsx    # Course catalog
│   │       ├── CourseDetail.tsx # Lesson viewer + curriculum
│   │       ├── MyCourses.tsx  # Enrolled courses
│   │       ├── Users.tsx      # User management
│   │       ├── Assignments.tsx
│   │       ├── Grades.tsx     # Admin table + student view
│   │       ├── Discussions.tsx # Threaded forums
│   │       ├── Certificates.tsx # Completion certificates
│   │       ├── Calendar.tsx   # Monthly calendar + events
│   │       ├── Leaderboard.tsx # XP rankings + badges
│   │       ├── Analytics.tsx  # 10-chart analytics dashboard
│   │       ├── AITutor.tsx    # AI chat interface
│   │       ├── Billing.tsx    # Subscription management
│   │       ├── TenantSettings.tsx # Institution branding
│   │       ├── Announcements.tsx
│   │       ├── Notifications.tsx
│   │       ├── HelpCenter.tsx # Searchable FAQ
│   │       └── Settings.tsx   # Profile + password
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
│
└── README.md
```

---

<div align="center">

**Built with TypeScript, powered by AI, designed for educators.**

MIT License · © 2026 Academix

</div>
