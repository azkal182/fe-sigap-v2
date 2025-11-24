# SIGAP Frontend - Phase Planning
**Project**: SIGAP (Sistem Informasi Pondok Pesantren)  
**Tech Stack**: Next.js 16, TailwindCSS 4, shadcn/ui, React Query, Zustand  
**Last Updated**: Nov 23, 2025

## 📋 Overview
Aplikasi manajemen pondok pesantren dengan hierarki: **Dormitory → FAN → Class → Schedule**

## 🎯 MVP Focus
Implementasi fitur core berdasarkan backend entities dan API yang sudah tersedia sesuai `openapi.yaml` dan `frontend_guide.md`.

---

## Phase 0: Foundation & Setup ✅
**Status**: COMPLETED
- [x] Next.js 16 project setup
- [x] TailwindCSS 4 configuration
- [x] shadcn/ui components installed
- [x] Sidebar component ready (unused)
- [x] Dependencies: React Query, Zustand, date-fns, recharts

---

## Phase 1: Core Infrastructure (Week 1)
**Goal**: Setup API client, auth system, layout structure

## phase(ke 1)_progress
- [x] Konfigurasi API client dengan base URL `http://localhost:8080/api` dan env vars
- [x] Integrasi QueryClient global + devtools
- [x] Setup store auth (Zustand) + helper hook `useAuth`
- [x] Implementasi halaman `/login` dan `/register`
- [x] Middleware/route guard + token refresh handler
- [x] Layout utama (header, sidebar, breadcrumbs, user menu)
- [x] Komponen umum: data table dasar, form wrapper, loading & toast utilities

### 1.1 API Client & Configuration
- [x] Create API client with axios/fetch
  - Base URL configuration (`/api`)
  - Request/response interceptors
  - Error handling utilities
  - Types from OpenAPI schema
- [x] Setup React Query
  - QueryClient configuration
  - Default options (staleTime, cacheTime)
  - Devtools setup
- [x] Environment variables
  - `.env.local` template
  - API base URL
  - Token storage keys

### 1.2 Authentication System
**Endpoints**: 
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `GET /api/me`

**Tasks**:
- [x] Auth store (Zustand)
  - User state
  - Tokens (access, refresh)
  - Login/logout actions
  - Token refresh logic
- [x] Auth pages
  - `/login` - Login form with validation
  - `/register` - Registration form
  - Redirect logic (authenticated → dashboard)
- [x] Current user hook
  - `useCurrentUser()` - GET /api/me
  - Permissions & roles caching
  - Dormitory access list
- [x] Auth middleware
  - Protected route wrapper
  - Auto token refresh on 401
  - Redirect to login on auth failure

### 1.3 Layout & Navigation
**Reference**: `frontend_guide.md` Section 2 & 4

- [x] Main layout structure
  - Header: Logo, breadcrumbs, user menu, notifications
  - Sidebar: Collapsible navigation with icons
  - Content area with page title
  - Footer
- [x] Sidebar navigation
  - Permission-based menu items
  - Collapsible groups (Academic, Security/UKS, Reports, Admin)
  - Active state highlighting
  - Icons from Lucide/Tabler
- [x] Dashboard placeholder
  - `/dashboard` page dengan kartu dummy sesuai widget rencana
  - Menandai endpoint API yang akan dihubungkan di Phase berikutnya
- [x] Breadcrumb component
  - Dynamic breadcrumb generation
  - Link navigation
- [x] User menu dropdown
  - Profile link
  - Settings
  - Logout

**Navigation Structure**:
```
Dashboard
Dormitories
  - List
  - Detail
Academic
  - FANs
  - Classes
  - Class Schedules
  - SKS Definitions
  - SKS Exams
Students
  - Student List
  - Student Detail
  - SKS Results
  - FAN Completion
Teachers
Attendance
  - Sessions
  - Student Attendance
  - Teacher Attendance
Security/UKS
  - Leave Permits
  - Health Statuses
Reports
  - Attendance
  - Leave Permits
  - Health
  - SKS Results
  - Mutations
Administration
  - Users
  - Roles
  - Permissions
Audit Logs
```

### 1.4 Common Components
- [x] Data table component
  - Pagination
  - Sorting
  - Filtering
  - Column visibility
  - Using @tanstack/react-table
- [x] Form components
  - Form wrapper dengan react-hook-form
  - Field validation dengan Zod
  - Error display
- [x] Loading states
  - Skeleton loaders
  - Spinner components
- [x] Empty states
  - Generic empty state component
  - Context-specific messages
- [x] Error boundaries
  - Global error boundary (`src/app/global-error.tsx`)
  - Page-level error handling (`src/app/(dashboard)/error.tsx`)
- [x] Toast notifications (Sonner)

**Deliverables**: 
- Working auth flow
- Protected layout with navigation
- Reusable components library

---

## Phase 2: Dormitory Management (Week 2)
**Goal**: Complete dormitory CRUD with user assignments

**Preparation**
- [x] Migrasi struktur ke feature-based (`src/features/...`) dimulai dengan modul Auth (store, hooks, api, guard, types)
- [ ] Dokumentasikan guideline penempatan file untuk feature berikutnya (Dormitories, FAN, dll.)

### 2.1 Dormitory List Page
**Endpoint**: `GET /api/dormitories`

**Components**:
- [x] Dormitory list table
  - Columns: Name, Gender, Level, Code, Active, Capacity, Actions
  - Filters: Gender, Level, Active status, Search
  - Sorting: Name, Code, Created date
- [x] Filter panel (collapsible)
- [x] Pagination controls
- [x] Top actions: Create button
- [x] Row actions: View, Edit, Delete

### 2.2 Dormitory Detail Page
**Endpoint**: `GET /api/dormitories/:id`

**Layout**: Header card + Tabs

**Tabs**:
1. **Overview**: Basic info, statistics
2. **Assigned Users**: User assignment table
3. **FANs & Classes**: Related entities
4. **Audit Trail**: Change history

**Tasks**:
- [x] Header card with quick stats
- [x] Overview tab with metadata
- [x] User assignment table
  - `POST /api/dormitories/:id/users`
  - `DELETE /api/dormitories/:id/users/:user_id`
- [x] Assign user modal
- [x] Related FANs list
- [x] Audit logs integration

### 2.3 Dormitory Forms
**Endpoints**: 
- `POST /api/dormitories` (create)
- `PUT /api/dormitories/:id` (update)
- `DELETE /api/dormitories/:id` (delete)

**Fields** (from entity):
- name (string, required, max 100)
- code (string, required, unique, max 16)
- gender (enum: male/female, required)
- level (string, required, max 50)
- description (string, optional)
- is_active (boolean)

**Tasks**:
- [x] Create/Edit modal or page
- [x] Form validation with Zod
- [x] Unique code validation
- [x] Delete confirmation modal
- [x] Success/error handling

**Deliverables**: 
- Complete dormitory management
- User assignment feature
- Data validation

---

## Phase 3: Academic Structure (Week 3-4)

### 3.1 FAN Management
**Hierarchy**: Dormitory → FAN

**Endpoints**:
- `GET /api/fans` (list with filters)
- `GET /api/fans/:id` (detail)
- `POST /api/fans` (create)
- `PUT /api/fans/:id` (update)
- `DELETE /api/fans/:id` (delete)

**Pages**:
- [x] FAN list page
  - Filter by dormitory, level
  - Search by name
  - Pagination
- [x] FAN detail page
  - Overview tab
  - Classes tab
  - SKS Definitions tab
  - Student Progress tab
- [x] FAN create/edit form
  - dormitory_id (required)
  - name, level, description
  - Validation

**Fields**:
- dormitory_id (UUID, required)
- name (string, required)
- level (string, required)
- description (string, optional)

### 3.2 Class Management
**Hierarchy**: FAN → Class

**Endpoints**:
- `GET /api/classes`
- `GET /api/classes/:id`
- `POST /api/classes`
- `PUT /api/classes/:id`
- `DELETE /api/classes/:id`

-**Pages**:
- [x] Class list page
  - Filter by FAN, level
  - View toggle: Table/Cards
- [x] Class detail page
  - Students tab
  - Staff assignments tab
  - Schedules tab
  - Performance & Stats tab
- [x] Class forms
  - fan_id, name, capacity
  - is_active toggle

**Additional Endpoints**:
- `POST /api/classes/:id/students` (enroll)
- `POST /api/classes/:id/staff` (assign)

**Tasks**:
- [x] Student enrollment modal
- [x] Staff assignment modal
- [x] Class roster display

**Fields**:
- fan_id (UUID, required)
- name (string, required, max 150)
- capacity (integer, optional)
- is_active (boolean)

### 3.3 Class Schedules
**Endpoints**:
- `GET /api/class-schedules`
- `POST /api/class-schedules`
- `PUT /api/class-schedules/:id`
- `DELETE /api/class-schedules/:id`

**Pages**:
- [x] Schedule list (calendar/table view)
- [x] Schedule form drawer
  - class_id, subject_id, teacher_id
  - schedule_slot_id or manual time
  - days, start_time, end_time
  - start_date, end_date
  - room, notes

**View Options**:
- [x] Weekly calendar grid
- [x] Table view with filters
- [ ] Conflict detection

### 3.4 Schedule Slots (Reusable Templates)
**Endpoints**:
- `GET /api/schedule-slots`
- `POST /api/schedule-slots`
- `PUT /api/schedule-slots/:id`
- `DELETE /api/schedule-slots/:id`

**Tasks**:
- [x] Slot list per dormitory
- [ ] Slot form modal
  - dormitory_id, name
  - start_time, end_time
  - slot_number
  - is_active
- [ ] Overlap detection
- [ ] Impact preview on edit (show schedules using slot)

**Deliverables**:
- Complete academic hierarchy
- Schedule management
- Reusable slot templates

---

## Phase 4: SKS System (Week 5)

### 4.1 SKS Definitions
**Endpoints**:
- `GET /api/sks`
- `GET /api/sks/:id`
- `POST /api/sks`
- `PUT /api/sks/:id`
- `DELETE /api/sks/:id`

**Fields**:
- fan_id (UUID, required)
- subject_id (UUID, nullable)
- code (string, required)
- name (string, required)
- kkm (number, passing score)
- description (string)
- is_active (boolean)

**Pages**:
- [ ] SKS list page
  - Filter by FAN, subject
- [ ] SKS detail page
  - Overview
  - Scheduled exams
  - Student results
- [ ] SKS forms

### 4.2 SKS Exams
**Endpoints**:
- `GET /api/sks-exams`
- `POST /api/sks-exams`
- `PUT /api/sks-exams/:id`
- `DELETE /api/sks-exams/:id`

**Fields**:
- sks_id (UUID, required)
- examiner_id (UUID, nullable)
- exam_date (string, required)
- exam_time (string, required)
- location (string)
- notes (string)

**Pages**:
- [ ] Exam list (calendar/table)
- [ ] Exam detail
  - Exam info
  - Results & attendance
- [ ] Exam scheduling form
- [ ] Record results modal

**Deliverables**:
- SKS definition management
- Exam scheduling
- Result recording interface

---

## Phase 5: Student Management (Week 6)

### 5.1 Student CRUD
**Endpoints**:
- `GET /api/students`
- `GET /api/students/:id`
- `POST /api/students`
- `PUT /api/students/:id`
- `PATCH /api/students/:id/status`

**Fields**:
- student_number (string, required, unique)
- full_name (string, required)
- birth_date (datetime, required)
- gender (enum: male/female, required)
- parent_name (string, required)
- status (enum: active/inactive/leave/graduated)
- is_active (boolean)

**Pages**:
- [ ] Student list page
  - Filters: Dormitory, Class, Status, Gender, Age range
  - Search by name/number
  - Stats bar
- [ ] Student detail page
  - Profile overview
  - Dormitory history
  - Class enrollment
  - SKS results
  - Attendance summary
  - Health records
- [ ] Student forms
  - Create/edit modal
  - Status update

### 5.2 Student SKS Results
**Endpoints**:
- `GET /api/students/:id/sks-results`
- `POST /api/students/:id/sks-results`
- `PUT /api/students/:id/sks-results/:result_id`

**Fields**:
- student_id (UUID, required)
- sks_id (UUID, required)
- score (number, required)
- is_passed (boolean)
- exam_date (string)
- examiner_id (UUID)

**Pages**:
- [ ] Student SKS results tab
- [ ] FAN completion status
  - `GET /api/students/:id/fans`
- [ ] Result entry form

### 5.3 Student Mutations
**Endpoint**: `POST /api/students/:id/mutations`

**Fields**:
- dormitory_id (UUID, required)
- start_date (datetime, required)

**Tasks**:
- [ ] Dormitory mutation modal
- [ ] Mutation history display

**Deliverables**:
- Complete student management
- SKS progress tracking
- Dormitory transfer system

---

## Phase 6: Teachers & Staff (Week 7)

### 6.1 Teacher Management
**Endpoints**:
- `GET /api/teachers`
- `GET /api/teachers/:id`
- `POST /api/teachers`
- `PUT /api/teachers/:id`

**Fields**:
- teacher_code (string, required)
- full_name (string, required)
- gender (string)
- phone (string)
- email (string, email format)
- specialization (string)
- employment_status (string)
- joined_at (datetime)
- existing_username (string, for linking to user)
- is_active (boolean)

**Pages**:
- [ ] Teacher list page
- [ ] Teacher detail page
  - Profile
  - Class assignments
  - Schedule
  - SKS exams
- [ ] Teacher forms

**Deliverables**:
- Teacher CRUD
- User account linking
- Assignment tracking

---

## Phase 7: Attendance System (Week 8)

### 7.1 Attendance Sessions
**Endpoints**: Per `openapi.yaml` attendance endpoints

**Pages**:
- [ ] Session list
- [ ] Session detail
- [ ] Student attendance marking
- [ ] Teacher attendance
- [ ] Attendance reports

**Features**:
- [ ] Daily attendance view
- [ ] Calendar view
- [ ] Batch marking
- [ ] Status: Present, Absent, Permit, Sick
- [ ] Late tracking

**Deliverables**:
- Attendance marking interface
- Daily/weekly reports
- Calendar views

---

## Phase 8: Security & UKS (Week 9)

### 8.1 Leave Permits
**Endpoints**:
- `GET /api/leave-permits`
- `POST /api/leave-permits`
- `PATCH /api/leave-permits/:id/status`

**Fields**:
- student_id (UUID, required)
- type (enum: home_leave/official_duty, required)
- reason (string, required)
- start_date, end_date (string, required)
- status (enum: pending/approved/rejected/completed)

**Pages**:
- [ ] Leave permit list
  - Filter by status, type, date range
- [ ] Create permit form
- [ ] Approval interface
- [ ] Status tracking

### 8.2 Health Status
**Endpoints**:
- `GET /api/health-statuses`
- `POST /api/health-statuses`
- `PATCH /api/health-statuses/:id/revoke`

**Fields**:
- student_id (UUID, required)
- diagnosis (string, required)
- notes (string)
- start_date (string, required)
- end_date (string, nullable)
- status (string)

**Pages**:
- [ ] Health status list
- [ ] Record health issue form
- [ ] Revoke status modal
- [ ] Student health history

**Deliverables**:
- Leave permit workflow
- Health tracking system
- Approval mechanisms

---

## Phase 9: Reports & Analytics (Week 10)

### 9.1 Report Pages
**Endpoints**:
- `GET /api/reports/attendance/students`
- `GET /api/reports/attendance/teachers`
- `GET /api/reports/leave-permits`
- `GET /api/reports/health-statuses`
- `GET /api/reports/sks-results`
- `GET /api/reports/mutations`

**Pages**:
- [ ] Attendance reports
  - Student attendance (by dormitory, class, date range)
  - Teacher attendance
  - Charts: donut, line graphs
- [ ] Leave permit reports
- [ ] Health status reports
- [ ] SKS results reports
- [ ] Mutation reports

**Features**:
- [ ] Date range filters
- [ ] Dormitory/class filters
- [ ] Export to CSV/PDF
- [ ] Charts with recharts
- [ ] Summary cards

**Deliverables**:
- Comprehensive reporting
- Data visualization
- Export functionality

---

## Phase 10: Administration (Week 11)

### 10.1 User Management
**Endpoints**:
- `GET /api/users`
- `GET /api/users/:id`
- `POST /api/users`
- `PUT /api/users/:id`
- `DELETE /api/users/:id`

**Pages**:
- [x] User list
- [x] User detail
- [x] User form (create/edit)
- [x] Password reset
- [x] Activate/Deactivate action
- [x] Assign dormitory

### 10.2 Role & Permission Management
**Endpoints**:
- `GET /api/roles`
- `GET /api/permissions`
- Role-permission assignment endpoints

**Pages**:
- [x] Role list
- [x] Role detail with permissions
- [x] Role form (create/edit)
- [x] Permission list/matrix
- [x] Permission assignment (checkbox matrix)
- [x] Activate/Deactivate role action

### 10.3 Audit Logs
**Endpoint**: `GET /api/audit-logs`

**Pages**:
- [x] Audit log list
  - [x] Filter by user, action, resource, date
  - [x] Search
  - [x] Pagination
- [ ] Timeline view (optional)
- [ ] Export logs (optional)

**Deliverables**:
- User administration
- RBAC system
- Activity tracking

---

## Phase 11: Dashboard & Widgets (Week 12)

### 11.1 Dashboard Page
**Reference**: `frontend_guide.md` Section 4.1

**Widgets**:
- [ ] Attendance summary card
  - Today's attendance rate
  - Donut chart
  - GET /api/reports/attendance/students?date=today
- [ ] Upcoming SKS exams
  - Next 5 exams
  - GET /api/sks-exams?start_date=today
- [ ] Recent audit logs
  - Last 10 actions
  - GET /api/audit-logs?limit=10
- [ ] Student status overview
  - Bar chart by dormitory
  - GET /api/students (aggregated)
- [ ] Leave permits pending approval
  - Badge count
  - GET /api/leave-permits?status=pending

**Layout**:
- [ ] Grid layout (2x2 or 3 columns)
- [ ] Responsive cards
- [ ] Quick action links
- [ ] Role-based widget visibility

**Deliverables**:
- Interactive dashboard
- Real-time data widgets
- Quick navigation

---

## Phase 12: Enhancement & Polish (Week 13-14)

### 12.1 UX Improvements
- [ ] Loading skeletons on all pages
- [ ] Empty states with helpful messages
- [ ] Error state improvements
- [ ] Form validation messages
- [ ] Success notifications
- [ ] Confirmation dialogs
- [ ] Keyboard shortcuts
- [ ] Accessibility (ARIA labels, focus management)

### 12.2 Performance Optimization
- [ ] React Query optimization
  - Proper staleTime/cacheTime
  - Prefetching
  - Optimistic updates
- [ ] Code splitting
- [ ] Image optimization
- [ ] Bundle size analysis
- [ ] Lazy loading

### 12.3 Mobile Responsiveness
- [ ] Mobile-friendly navigation
- [ ] Responsive tables
- [ ] Touch-friendly controls
- [ ] Bottom sheets for mobile forms

### 12.4 Testing & QA
- [ ] Manual testing all flows
- [ ] Permission testing
- [ ] Cross-browser testing
- [ ] Mobile device testing
- [ ] Error scenario testing

**Deliverables**:
- Production-ready application
- Optimized performance
- Mobile support

---

## 📦 Reusable Components Library

### Forms
- FormField wrapper
- Input with validation
- Select/Combobox
- DatePicker
- TimePicker
- Checkbox/Radio
- Switch/Toggle
- Textarea
- File upload

### Data Display
- DataTable (with react-table)
- Card layouts
- Badge/Chip
- Avatar
- Stats card
- Empty state
- Error state
- Skeleton loader

### Navigation
- Breadcrumbs
- Tabs
- Pagination
- Sidebar
- Dropdown menu

### Feedback
- Toast (Sonner)
- Alert dialog
- Confirmation modal
- Loading spinner
- Progress bar

### Layout
- Page header
- Section container
- Grid layouts
- Responsive wrapper

---

## 🔧 Technical Implementation Notes

### API Client Structure
```typescript
// lib/api/client.ts
- Base axios instance
- Interceptors (auth token, error handling)
- Response envelope unwrapping

// lib/api/endpoints/
- dormitories.ts
- fans.ts
- classes.ts
- students.ts
- etc.

// lib/api/types/
- Generated from OpenAPI schema
- Request/Response types
```

### State Management
```typescript
// stores/auth.ts (Zustand)
- User state
- Tokens
- Login/logout
- Token refresh

// React Query for server state
- All API calls
- Caching strategy
- Optimistic updates
```

### Routing Structure
```
/app
  /(auth)
    /login
    /register
  /(dashboard)
    /dashboard
    /dormitories
      /page.tsx (list)
      /[id]/page.tsx (detail)
      /create/page.tsx
    /fans
    /classes
    /students
    /teachers
    /attendance
    /leave-permits
    /health-statuses
    /reports
    /users
    /roles
    /audit-logs
```

### Permission Guards
```typescript
// Use throughout app
<PermissionGuard permission="dormitories:create">
  <CreateButton />
</PermissionGuard>

// Or hook
const { hasPermission } = usePermissions();
if (hasPermission('students:update')) { ... }
```

---

## 🚀 Deployment Checklist

- [ ] Environment variables configured
- [ ] API endpoints verified
- [ ] Build successful
- [ ] Error tracking setup (Sentry?)
- [ ] Analytics setup (optional)
- [ ] Performance monitoring
- [ ] SEO optimization
- [ ] Security headers
- [ ] CORS configuration
- [ ] Rate limiting awareness

---

## 📊 Progress Tracking

| Phase | Status | Start Date | End Date | Notes |
|-------|--------|------------|----------|-------|
| 0: Foundation | ✅ Done | - | - | Setup complete |
| 1: Infrastructure | 🔄 In Progress | - | - | - |
| 2: Dormitory | ⏳ Pending | - | - | - |
| 3: Academic | ⏳ Pending | - | - | - |
| 4: SKS | ⏳ Pending | - | - | - |
| 5: Students | ⏳ Pending | - | - | - |
| 6: Teachers | ⏳ Pending | - | - | - |
| 7: Attendance | ⏳ Pending | - | - | - |
| 8: Security/UKS | ⏳ Pending | - | - | - |
| 9: Reports | ⏳ Pending | - | - | - |
| 10: Admin | ⏳ Pending | - | - | - |
| 11: Dashboard | ⏳ Pending | - | - | - |
| 12: Polish | ⏳ Pending | - | - | - |

---

## 📝 Notes

### Backend Alignment
- All entity fields verified against `openapi.yaml`
- API endpoints match backend routes
- Validation rules match DTO constraints
- Enhancement features marked (require backend extension)

### Design System
- Consistent with shadcn/ui patterns
- TailwindCSS utilities
- Dark mode support (next-themes)
- Lucide icons for consistency

### Best Practices
- TypeScript strict mode
- Zod for validation
- React Query for data fetching
- Optimistic UI updates
- Error boundaries
- Loading states
- Accessible components

---

## 🎯 Success Criteria

### Phase 1-3 (MVP Core)
- ✅ User can login and see personalized navigation
- ✅ CRUD operations for Dormitory, FAN, Class working
- ✅ Permission-based UI rendering
- ✅ Responsive layout with sidebar

### Phase 4-6 (Academic System)
- ✅ SKS definitions and exam scheduling functional
- ✅ Student management with enrollment
- ✅ Teacher management with assignments

### Phase 7-9 (Operations)
- ✅ Daily attendance marking
- ✅ Leave permit workflow
- ✅ Health tracking
- ✅ Reports generation

### Phase 10-12 (Complete)
- ✅ Full administration panel
- ✅ Dashboard with widgets
- ✅ Production-ready, tested, optimized

---

**Next Action**: Begin Phase 1 implementation
