# Frontend Implementation Guide

This guide describes the proposed frontend structure, navigation, pages, flows, and the API endpoints each page should call. It reflects the domain hierarchy dormitory → fan → class → schedule and current backend capabilities.

## ⚠️ Important Note: MVP vs Enhancement Features

This guide contains **two types of specifications**:

1. **✅ MVP Features** (Based on Actual Backend Entities):
   - Core CRUD operations matching current backend API
   - Field validations matching actual entity constraints
   - Endpoints verified against `/internal/interfaces/http/router/router.go`
   - Entity fields verified against `/internal/domain/entity/*.go`

2. **🔮 Enhancement Ideas** (Future Extensions):
   - Advanced UI patterns (calendar views, timeline visualizations)
   - Extended fields not yet in backend entities (e.g., student address, photos, medical info)
   - Complex workflows (bulk operations, scheduled reports)
   - These marked with **"Note"** sections explaining backend extension needed

**For initial development**: Focus on MVP features with actual entity fields. Enhancement features require backend entity/API extensions first.

**Last Synced**: Backend entities dan routes - Nov 22, 2025

## 1. Principles
- Role- and permission-based UI. Hide/disable actions without permission.
- Dormitory guard. Some actions are scoped to dormitory access; show a clear message if blocked.
- Consistent page patterns: List → Detail → Create/Edit.
- Pagination and filters in list pages.
- Optimistic UX with safe fallbacks; clear error states for 400/403/404/500.

## 2. Global Navigation (Sidebar)
- Dashboard
- Dormitories
  - Dormitory List
  - Dormitory Detail (assign/remove users)
- Academic
  - Fans
  - Classes
  - Class Schedules
  - SKS Definitions
  - SKS Exams
- Students
  - Student List
  - Student Detail
  - SKS Results (per Student)
  - FAN Completion (per Student)
- Teachers
- Attendance
  - Sessions
  - Student Attendance
  - Teacher Attendance
- Security / UKS
  - Leave Permits
  - Health Statuses
- Reports
  - Attendance (Students/Teachers)
  - Leave Permits
  - Health Statuses
  - SKS Results
  - Mutations
- Administration
  - Users
  - Roles
  - Permissions
- Audit Logs

Notes
- Group related items. Use collapsible groups (Academic, Security/UKS, Reports, Administration).
- Add quick dormitory filter in top bar to scope lists where applicable.

## 3. Authentication & Authorization Flow

### 3.1 Registration (New User)
- **Page**: /register
- **Endpoint**: POST /api/auth/register
- **Fields**: username, password, name, (optional) role_ids, dormitory_ids
- **Response**: access_token, refresh_token, user profile
- **Behavior**: Auto-assign "user" role if no role specified; redirect to dashboard or onboarding
- **Use Case**: Self-service registration (jika enabled) atau admin create user via /admin/users

### 3.2 Login
- **Page**: /login
- **Endpoint**: POST /api/auth/login {username, password}
- **Response**: access_token, refresh_token, expires_at
- **Post-Login**: Store tokens → GET /api/me → build navigation from permissions → redirect dashboard

### 3.3 Token Refresh
- **Endpoint**: POST /api/auth/refresh {refresh_token}
- **Trigger**: On 401 response or proactive before expiry
- **Fallback**: If refresh fails, clear session → redirect login

### 3.4 Current User & Permissions
- **Endpoint**: GET /api/me
- **Response**: user profile, roles, permissions, accessible dormitories
- **Usage**: Cache for route guards, permission checks, UI controls

### 3.5 Authorization Guards
- **Permission-based**: Check user permissions (e.g., fans:create, classes:update) before showing actions
- **Dormitory-based**: Validate dormitory access for scoped resources (students, classes in specific dorms)
- **Error Handling**: 403 → show "Permission Denied" message; hide buttons proactively

### 3.6 Logout
- Clear tokens and state → redirect /login

## 4. Page Blueprints

**Layout Pattern (Global)**:
- **Header**: Logo, breadcrumbs, user menu (profile, settings, logout), notification bell
- **Sidebar**: Collapsible navigation tree with icons, permission-gated items
- **Top Bar**: Date picker (for attendance/reports), dormitory selector (global filter), quick search
- **Content Area**: Page title, action buttons (top-right), filters (collapsible panel), main content (table/cards/tabs)
- **Footer**: App version, support links

---

### 4.1 Dashboard
**Layout**: Grid 2x2 atau 3 kolom untuk widgets

**Widgets** (configurable per user role):
1. **Attendance Summary Card**
   - Metric: Today's attendance rate per dormitory
   - Chart: Donut chart (present/absent/permit/sick)
   - Action: "View Full Report" → /reports/attendance

2. **Upcoming SKS Exams**
   - List: Next 5 exams (date, SKS name, teacher, location)
   - Action: "Schedule Exam" → /sks-exams/create

3. **Recent Audit Logs**
   - Timeline: Last 10 actions (timestamp, user, action, resource)
   - Action: "View All Logs" → /audit-logs

4. **Student Status Overview** (admin only)
   - Bar chart: Active, Graduated, Leave, Inactive count per dormitory

5. **Leave Permits Pending Approval** (security staff)
   - Badge count: Pending permits with quick approve/reject

**Endpoints**:
- GET /api/reports/attendance/students?date=today&dormitory_id=...
- GET /api/sks-exams?start_date=today&end_date=+7days
- GET /api/audit-logs?limit=10
- GET /api/students?status=active (for count)
- GET /api/leave-permits?status=pending

**Empty State**: "No data for today. Configure widgets in settings."

### 4.2 Dormitories
**List Page**:
- **Table Columns**: Name, Gender (icon: ♂/♀), Level (badge), Code, Active (toggle), Capacity Info (current/max), Actions
- **Filters**:
  - Search by name (debounced input)
  - Gender (dropdown: All, Male, Female)
  - Level (dropdown: All, Junior, Senior, Mix)
  - Active status (toggle: Show inactive)
  - Sort by: Name, Code, Created Date
- **Top Actions**: [+ Add Dormitory] (permission: dorm:create)
- **Row Actions**: View, Edit, Manage Users, Delete (confirm modal)
- **Bulk Actions**: Export CSV, Bulk Activate/Deactivate
- **Endpoint**: GET /api/dormitories?gender=male&level=junior&is_active=true

**Detail Page**:
- **Layout**: Header card + 3 tabs
- **Header Card**:
  - Dormitory photo/icon
  - Name (h1), Code (badge), Gender (icon), Level (badge)
  - Active status toggle (inline update)
  - Quick stats: Total students, Total staff assigned, Total classes under this dorm's FANs
  - Action buttons: [Edit] [Manage Users] [Delete]

- **Tab 1: Overview**
  - **Metadata Section**:
    - Name, Code, Gender, Level, Description
    - Created at, Updated at
    - Active status history (if tracked)
  - **Statistics Cards** (3 columns):
    - Students enrolled (count + link to /students?dormitory_id=...)
    - Staff assigned (count + list top 5)
    - Active FANs (count + link to /fans?dormitory_id=...)

- **Tab 2: Assigned Users/Staff**
  - **Table Columns**: Photo, Name, Username, Roles (badges), Assigned Date, Actions
  - **Top Actions**: [+ Assign User] button → modal
  - **Row Actions**: Remove (confirm: "Remove [User] from [Dorm]?")
  - **Assign User Modal**:
    - Search user (autocomplete, shows: name, username, current roles)
    - Selected user preview card
    - Assignment reason (textarea, optional)
    - [Confirm Assign] button
  - **Endpoints**:
    - GET /api/dormitories/:id (includes assigned users)
    - POST /api/dormitories/:id/users {user_id}
    - DELETE /api/dormitories/:id/users/:user_id

- **Tab 3: FANs & Classes**
  - **Section: FANs in this Dormitory**
    - List cards (compact): FAN name, level, class count, created date
    - Click → navigate to /fans/:id
    - GET /api/fans?dormitory_id=:id
  - **Section: Schedule Slots**
    - Table: Slot name, time range, days, active, used by count
    - Click → navigate to /schedule-slots/:id
    - GET /api/schedule-slots?dormitory_id=:id

- **Tab 4: Audit Trail**
  - Timeline of changes: created, updated (what changed), user assignments, status changes
  - GET /api/audit-logs?resource_type=dormitory&resource_id=:id

**Create/Edit Form** (Modal or dedicated page):
- **Fields** (based on actual Dormitory entity):
  - **name** (text, required, max 100 chars, placeholder: "Asrama Putra A")
  - **code** (text, required, unique, max 16 chars, uppercase, placeholder: "DORMA")
  - **gender** (radio: male/female, required, max 10 chars)
  - **level** (text, required, max 50 chars, e.g., "junior", "senior")
  - **description** (textarea, optional)
  - **is_active** (toggle, default true)

- **Note**: Photo/icon field tidak ada di entity. Gunakan default icon/avatar atau extend entity jika diperlukan.

- **Validation**:
  - Code must be unique (real-time check), max 16 chars
  - Name required, min 3 chars, max 100 chars
  - Gender & level required
- **Create Mode**: All fields empty, is_active default true
- **Edit Mode**: Pre-filled from GET /api/dormitories/:id
- **Endpoints**:
  - POST /api/dormitories
  - PUT /api/dormitories/:id
  - DELETE /api/dormitories/:id (soft delete, confirm modal)

**Delete Confirmation Modal**:
- Warning: "This will affect X students, Y FANs, Z classes. Are you sure?"
- Checkbox: "I understand this action affects related records"
- [Cancel] [Confirm Delete] buttons
- Backend should soft-delete or prevent if has dependencies

**Empty State**: "No dormitories found. Create your first dormitory to organize students and staff."

### 4.3 Fans (Dormitory → Fan)
**List Page**:
- **Table Columns**: Name, Level (badge), Dormitory (link), Classes Count, Students Count, Active (toggle), Created Date, Actions
- **Filters** (collapsible panel):
  - **Dormitory** (dropdown with search, shows: name + gender icon, required for scoped view)
  - **Level** (multi-select: Junior, Senior, Advanced, All)
  - **Search by name** (debounced input)
  - **Active status** (toggle: Show inactive)
  - **Sort by**: Name (A-Z/Z-A), Created Date (newest/oldest)
- **Top Bar**: Dormitory selector (persistent filter, shows current dorm badge)
- **Top Actions**: [+ Create FAN] (permission: fans:create)
- **Row Actions**: View, Edit, Duplicate (copy for new dorm), Delete
- **Bulk Actions**: Export CSV, Bulk Activate/Deactivate
- **Pagination**: Bottom, shows "Showing 1-10 of 45 FANs"
- **Endpoint**: GET /api/fans?dormitory_id=...&level=...&page=1&page_size=10

**Detail Page**:
- **Layout**: Header card + 3 tabs
- **Header Card**:
  - FAN icon/badge
  - Name (h1), Level (badge), Dormitory (chip with link)
  - Active status toggle (inline update)
  - Quick metrics: X classes, Y students total, Z SKS definitions
  - Action buttons: [Edit] [Manage Classes] [Delete]

- **Tab 1: Overview**
  - **Basic Info Section**:
    - Name, Level, Dormitory (link to /dormitories/:id)
    - Description (read-only, expandable if long)
    - Created at, Updated at, Created by
  - **Progress Summary Cards** (if has students):
    - Total students enrolled across all classes
    - Average FAN completion rate (from SKS results)
    - Total SKS defined for this FAN
  - **Timeline**: FAN creation → first class created → first student enrolled

- **Tab 2: Classes**
  - **List/Grid View Toggle**
  - **Table Columns**: Class Name, Level, Homeroom Teacher, Students Count, Active, Actions
  - **Top Actions**: [+ Create Class] → redirect /classes/create?fan_id=:id
  - **Row Actions**: View, Edit, Archive
  - **Empty State**: "No classes in this FAN. Create first class to enroll students."
  - **Endpoint**: GET /api/classes?fan_id=:id

- **Tab 3: SKS Definitions**
  - **Table Columns**: SKS Name, Subject, Passing Score, Active, Exams Scheduled, Actions
  - **Top Actions**: [+ Define SKS] → redirect /sks/create?fan_id=:id
  - **Row Actions**: View, Edit, Schedule Exam, Deactivate
  - **Stats Card**: Total SKS defined (X active, Y inactive), Total exams scheduled
  - **Endpoint**: GET /api/sks?fan_id=:id

- **Tab 4: Student Progress** (if FAN has students)
  - **Summary Table**: Top 10 students by completion percentage
  - **Columns**: Student Name, Class, Completed SKS, Total SKS, Completion %, Status
  - **Chart**: Bar chart showing distribution of completion rates (0-20%, 21-40%, ..., 81-100%)
  - **Filter**: By class (dropdown)
  - **Link**: "View full report" → /reports/sks?fan_id=:id
  - **Endpoint**: GET /api/students/:id/fans (aggregated per student)

**Create/Edit Form** (Modal or drawer):
- **Fields**:
  - **dormitory_id** (dropdown with search, required, shows: name, gender, level)
    - Validation: Must select existing dormitory
    - Disabled in edit mode (show as read-only with "Change Dormitory" button for admin)
  - **name** (text, required, max 100 chars, placeholder: "FAN 2025 Junior Batch")
  - **level** (dropdown: Junior, Senior, Advanced, required)
  - **description** (textarea, optional, max 500 chars, placeholder: "Describe curriculum focus, target competencies...")
  - **is_active** (toggle, default true)
  - **start_date** (date picker, optional: when FAN program starts)
  - **end_date** (date picker, optional: target completion date)
- **Validation**:
  - dormitory_id required (create mode), must exist
  - Name required, min 3 chars, unique within dormitory
  - Level required
  - start_date < end_date if both provided
- **Change Dormitory Feature** (edit mode, admin only):
  - Button → modal: "Move FAN to another dormitory"
  - Warning: "Classes under this FAN will also move. Students may need re-enrollment."
  - Select new dormitory → [Confirm Move]
- **Endpoints**:
  - POST /api/fans {dormitory_id, name, level, description, is_active}
  - PUT /api/fans/:id (can update dormitory_id with validation)
  - DELETE /api/fans/:id

**Delete Confirmation Modal**:
- Warning: "This FAN has X classes and Y students. Deleting will affect:"
  - List affected classes (name, student count)
  - "Students will lose FAN association but remain in classes"
- Checkbox: "I understand students will be unlinked from this FAN"
- [Cancel] [Delete FAN] buttons
- Backend should cascade delete or prevent if has active students

**Empty State**: "No FANs found. Create your first FAN to organize academic curriculum by dormitory."

**Breadcrumb Example**: Dormitories > Asrama Putra A > FAN 2025 Junior

### 4.4 Classes (Fan → Class)
**List Page**:
- **Table Columns**: Name, FAN (link with dormitory badge), Level (badge), Homeroom Teacher (link), Students (count), Active (toggle), Actions
- **Filters** (collapsible):
  - **FAN** (dropdown with grouping by dormitory, shows: "Dorm A > FAN 2025")
  - **Level** (multi-select: Grade 7, Grade 8, ..., Senior, All)
  - **Homeroom Teacher** (dropdown with search)
  - **Active status** (toggle)
  - **Search by name** (debounced)
- **View Options**: Table (default) or Cards grid
- **Top Actions**: [+ Create Class] (permission: classes:create)
- **Row Actions**: View, Edit, Duplicate, Archive/Activate
- **Bulk Actions**: Export roster (CSV/PDF), Bulk archive
- **Endpoint**: GET /api/classes?fan_id=...&level=...&is_active=true

**Detail Page**:
- **Layout**: Header card + 4 tabs
- **Header Card**:
  - Class icon/photo
  - Name (h1), Level (badge), FAN link (chip: "FAN 2025 > Dorm A")
  - Homeroom teacher (with photo chip, link to teacher profile)
  - Active status toggle
  - Quick stats: X students enrolled, Y staff assigned, Z schedules
  - Action buttons: [Edit] [Enroll Student] [Assign Staff] [Archive]

- **Tab 1: Students**
  - **Table Columns**: Photo, Student Number, Name, Gender, Status (badge), Enrolled Since, Attendance Rate (%), Actions
  - **Top Bar Stats**: Total: 30, Active: 28, On leave: 1, Graduated: 1
  - **Filters**: Status (active/leave/graduated), Gender, Search by name/number
  - **Top Actions**: [+ Enroll Student] → modal
  - **Row Actions**: View Profile, Unenroll (set end_date), View Attendance
  - **Bulk Actions**: Export roster, Generate attendance sheet
  - **Enroll Student Modal**:
    - Search student (autocomplete, shows: photo, number, name, current class if any)
    - Warning if student already in another class: "Student is in [Class B]. Move to this class?"
    - start_date (date picker, default today)
    - end_date (date picker, optional, for transfers)
    - Notes (textarea, optional)
    - [Enroll] button
  - **Endpoint**: GET /api/classes/:id/students, POST /api/classes/:id/students

- **Tab 2: Staff Assignments**
  - **Table Columns**: Photo, Teacher Name, Subject(s), Role (Homeroom/Assistant/Subject Teacher), Assigned Since, Actions
  - **Top Actions**: [+ Assign Staff] → modal
  - **Row Actions**: Edit role, Remove assignment
  - **Assign Staff Modal**:
    - Search teacher (autocomplete, shows: photo, name, subjects)
    - role (dropdown: Homeroom Teacher, Assistant Teacher, Subject Teacher)
    - subject_id (multi-select, required for Subject Teacher role)
    - assigned_date (date picker, default today)
    - [Assign] button
  - **Validation**: Only 1 homeroom teacher per class
  - **Endpoint**: POST /api/classes/:id/staff

- **Tab 3: Schedules**
  - **Weekly Calendar View** (mini version, expandable to full)
  - **Table Columns**: Day, Time, Subject, Teacher, Room, Actions
  - **Filter**: Day (Mon-Sun tabs)
  - **Top Actions**: [+ Add Schedule] → redirect /class-schedules/create?class_id=:id
  - **Row Actions**: Edit, Cancel session, View attendance
  - **Stats**: Total weekly hours, Subjects covered (count)
  - **Endpoint**: GET /api/class-schedules?class_id=:id

- **Tab 4: Performance & Stats**
  - **Sections**:
    1. **Attendance Summary** (last 30 days):
       - Chart: Line graph (date vs attendance rate)
       - Average: 92% present
    2. **SKS Progress** (if FAN has SKS):
       - Table: SKS Name, Students Passed, Avg Score, Pass Rate
       - Overall FAN completion: "15/30 students completed all SKS"
    3. **Recent Activity Timeline**:
       - Student enrolled, Staff assigned, Schedule changes, Attendance locked
  - **Endpoints**:
    - GET /api/reports/attendance/students?class_id=:id
    - GET /api/students/:id/fans (aggregated per class)

**Create/Edit Form** (Modal or page):
- **Fields** (based on actual Class entity):
  - **fan_id** (dropdown with dormitory grouping, required, UUID)
    - Shows: "Dorm A > FAN 2025 Junior"
    - Disabled in edit mode (show read-only with "Move to FAN" button for admin)
  - **name** (text, required, max 150 chars, placeholder: "Kelas Alpha")
  - **capacity** (number, optional, integer, placeholder: "30")
  - **is_active** (toggle, default true)

- **Note**: Fields tidak ada di entity Class: level, homeroom_teacher_id, room/location, description, start_date. Gunakan assignment via Staff tab atau extend entity jika perlu.

- **Validation**:
  - fan_id required, must exist
  - Name required, min 2 chars, max 150 chars
  - Capacity must be positive integer if provided
- **Move to FAN Feature** (edit mode, admin only):
  - Button → modal: "Move class to another FAN"
  - Select new FAN (dropdown, filter by dormitory)
  - Warning: "Students remain enrolled. Schedules may need adjustment."
  - [Confirm Move]
- **Endpoints**:
  - POST /api/classes {fan_id, name, level, homeroom_teacher_id, ...}
  - PUT /api/classes/:id
  - DELETE /api/classes/:id (archive)

**Delete/Archive Modal**:
- Warning: "This class has X students and Y schedules. Archive will:"
  - Set class as inactive (students remain enrolled)
  - Future schedules won't create attendance sessions
  - "Students can be transferred to active classes"
- Option: "Also unenroll all students" (checkbox)
- [Cancel] [Archive Class] buttons

**Empty State**: "No classes found. Create classes within FANs to organize students and curriculum."

**Breadcrumb Example**: Dormitories > Dorm A > FAN 2025 > Kelas Alpha

### 4.5 Class Schedules
**List Page**:
- **Layout**: Weekly calendar grid (default) atau Table view (toggle)
- **Calendar View**:
  - 7 columns (Mon-Sun), rows per time slot
  - Cell shows: Class name, Teacher name, Subject (color-coded)
  - Click cell → open detail drawer
- **Table View Columns**: Class, Subject, Teacher, Day, Time, Slot (linked badge), Status (active/cancelled), Actions
- **Filters**:
  - Class (dropdown with fan grouping)
  - Teacher (dropdown)
  - Subject (multi-select)
  - Day (checkbox: Mon-Sun)
  - Date range (for historical view)
  - Dormitory (if admin)
- **Top Actions**: [+ Add Schedule] (permission: class_schedules:create)
- **Row Actions**: View, Edit, Duplicate (copy schedule for new class), Delete
- **Endpoint**: GET /api/class-schedules?class_id=...&teacher_id=...&day=monday

**Detail/Create/Edit Form** (Drawer):
- **Fields**:
  - class_id (dropdown with search, shows: "Kelas Alpha - FAN 2025 - Dorm A")
  - subject_id (dropdown)
  - teacher_id (dropdown with active filter, shows photo + name)
  - schedule_slot_id (dropdown, filter by class's dormitory)
    - Option: "Use Schedule Slot" (shows slot list: "Subuh Prayer (05:00-06:00)")
    - Option: "Manual Time" (show time pickers below)
  - Manual time fields (if no slot selected):
    - days (multi-select checkbox: Mon, Tue, Wed, ...)
    - start_time, end_time (time pickers)
  - start_date, end_date (date pickers, end_date optional for ongoing)
  - room/location (text, optional)
  - notes (textarea, optional)
- **Display Logic**:
  - If schedule_slot_id selected → hide manual time fields, show inherited time as read-only badge
  - If manual → show time/day pickers
  - Badge indicator: "Linked to Slot: Subuh Prayer" (blue) atau "Manual Schedule" (gray)
- **Validation**:
  - Teacher must be active
  - Warn if teacher has conflict (same day/time, different class)
  - Warn if slot changes affect this schedule
- **Endpoints**:
  - POST /api/class-schedules
  - PUT /api/class-schedules/:id
  - DELETE /api/class-schedules/:id

**Empty State**: "No schedules found. Create schedules to organize class sessions."

---

### 4.6 Schedule Slots (Reusable Time Slots per Dormitory)
**List Page**:
- **Table Columns**: Name, Days (chips: M T W T F S S), Time Range (start-end), Dormitory, Active (toggle), Used By (count), Actions
- **Filters**:
  - Dormitory (dropdown, required)
  - Active status (toggle)
  - Search by name
- **Top Actions**: [+ Create Slot] (permission: schedule_slots:create)
- **Row Actions**: View, Edit, Duplicate, Delete (warn if used by schedules), Toggle Active
- **Used By Count**: Click → modal shows list of schedules using this slot
- **Endpoint**: GET /api/schedule-slots?dormitory_id=...&is_active=true

**Detail/Create/Edit Form** (Modal):
- **Fields**:
  - dormitory_id (dropdown, required)
  - name (text: "Subuh Prayer", "Morning Study", "Tahfidz Session")
  - start_time (time picker: 05:00)
  - end_time (time picker: 06:00)
  - days (multi-select checkbox: Mon, Tue, ..., or "All Days" quick button)
  - is_active (toggle, default true)
  - description (textarea, optional)
- **Validation**:
  - start_time < end_time
  - Check overlap: warn if another slot in same dorm overlaps on same days
    - Overlap check: compare [start_time, end_time] range for each selected day
    - Example warning: "Overlaps with 'Morning Study' slot (05:30-07:00) on Monday"
  - Allow overlap override (admin only) with confirmation
- **Impact Preview** (if editing existing slot):
  - "This slot is used by 12 schedules. Changes will cascade to all linked schedules."
  - Show list of affected classes with option to unlink (convert to manual)
- **Endpoints**:
  - POST /api/schedule-slots
  - PUT /api/schedule-slots/:id
  - DELETE /api/schedule-slots/:id

**Cascading Update Modal** (when editing time):
- "You are changing the time from 05:00-06:00 to 05:15-06:15."
- "12 class schedules will automatically inherit the new time."
- List affected schedules (class name, teacher)
- Checkbox: "Exclude specific schedules" (multi-select to unlink before update)
- [Confirm Update] button

**Empty State**: "No schedule slots found. Create reusable time slots to standardize scheduling across classes."

### 4.7 SKS Definitions
**List Page**:
- **Table Columns**: SKS Name, FAN (link), Subject (badge), Passing Score, Min Score, Active (toggle), Exams Scheduled, Actions
- **Filters**:
  - **FAN** (dropdown with dormitory grouping, required for scoped view)
  - **Subject** (multi-select)
  - **Active status** (toggle)
  - **Search by name** (debounced)
- **Top Actions**: [+ Define SKS] (permission: sks_definitions:create)
- **Row Actions**: View, Edit, Schedule Exam, Deactivate, Duplicate
- **Bulk Actions**: Export list, Bulk activate/deactivate
- **Endpoint**: GET /api/sks?fan_id=...&subject_id=...&is_active=true

**Detail Page**:
- **Layout**: Header card + 3 tabs
- **Header Card**:
  - SKS icon/badge
  - Name (h1), FAN link, Subject badge
  - Active status toggle
  - Quick stats: Passing score (threshold), Exams scheduled (count), Students tested (count)
  - Action buttons: [Edit] [Schedule Exam] [Deactivate]

- **Tab 1: Overview**
  - **Basic Info**:
    - Name, FAN (link), Subject (link)
    - Description (competencies to be tested)
    - Passing score (e.g., 75), Min score (e.g., 0), Max score (e.g., 100)
    - Active status, Created at, Updated at
  - **Statistics Cards**:
    - Total exams scheduled
    - Students tested (count across all exams)
    - Average pass rate (% of students who passed)

- **Tab 2: Scheduled Exams**
  - **Table Columns**: Exam Date, Time, Examiner (Teacher), Location, Students Registered, Status (upcoming/completed), Actions
  - **Top Actions**: [+ Schedule Exam] → redirect /sks-exams/create?sks_id=:id
  - **Row Actions**: View, Edit, Cancel (if upcoming), View Results (if completed)
  - **Filter**: Status (upcoming/past), Date range
  - **Endpoint**: GET /api/sks-exams?sks_id=:id

- **Tab 3: Student Results**
  - **Table Columns**: Student Name, Class, Exam Date, Score, Pass/Fail (badge), Examiner, Notes
  - **Filters**: Pass/Fail, Date range, Class, Search student
  - **Stats**: Pass rate (%), Average score, Highest/Lowest score
  - **Chart**: Score distribution histogram (0-20, 21-40, ..., 81-100)
  - **Actions**: Export results (CSV/PDF), View individual student progress
  - **Endpoint**: GET /api/students/:id/sks-results?sks_id=:id (aggregated)

**Create/Edit Form** (Modal):
- **Fields**:
  - **fan_id** (dropdown with dormitory grouping, required, disabled in edit mode)
  - **name** (text, required, max 200 chars, placeholder: "Hafalan Juz 1")
  - **subject_id** (dropdown, optional, link to subjects table)
  - **description** (textarea, max 500 chars, placeholder: "Describe competencies, materials to be mastered...")
  - **passing_score** (number, required, min 0, max 100, default 75)
  - **min_score** (number, default 0)
  - **max_score** (number, default 100)
  - **is_active** (toggle, default true)
  - **exam_duration** (number, optional, in minutes, placeholder: "60")
- **Validation**:
  - fan_id required, must exist
  - Name required, min 3 chars
  - passing_score must be between min_score and max_score
  - min_score < passing_score < max_score
- **Endpoints**:
  - POST /api/sks {fan_id, name, subject_id, passing_score, ...}
  - PUT /api/sks/:id
  - DELETE /api/sks/:id

**Delete Confirmation**:
- Warning: "This SKS has X scheduled exams and Y student results. Delete will:"
  - Remove all exams (if not completed)
  - Keep student results (for historical record) or option to cascade delete
- Checkbox: "I understand student results will be affected"
- [Cancel] [Delete SKS] buttons

**Empty State**: "No SKS definitions found. Define SKS competencies to track student mastery."

---

### 4.8 SKS Exams (Exam Schedules)
**List Page**:
- **Table Columns**: SKS Name (link), FAN, Exam Date/Time, Examiner (Teacher), Location, Students Registered, Status (badge: upcoming/in-progress/completed/cancelled), Actions
- **Filters**:
  - **SKS** (dropdown, grouped by FAN)
  - **Examiner** (teacher dropdown)
  - **Status** (tabs: All, Upcoming, Completed, Cancelled)
  - **Date range** (date pickers: from-to)
  - **FAN** (dropdown)
- **View Options**: Calendar view (monthly) or Table view (toggle)
- **Calendar View**:
  - Month grid, cells show exam count per day
  - Color-coded by status (green: completed, blue: upcoming, red: cancelled)
  - Click day → list exams in that day
- **Top Actions**: [+ Schedule Exam] (permission: sks_exams:create)
- **Row Actions**: View, Edit, Cancel (if upcoming), Record Results (if completed), Duplicate
- **Endpoint**: GET /api/sks-exams?sks_id=...&examiner_id=...&date_from=...&status=upcoming

**Detail Page**:
- **Layout**: Header card + 2 tabs
- **Header Card**:
  - Exam icon
  - SKS name (h1, link to SKS detail), FAN badge
  - Exam date & time (large, prominent)
  - Examiner (teacher photo + name, link)
  - Location (room/building)
  - Status badge (Upcoming/In-Progress/Completed/Cancelled)
  - Countdown timer (if upcoming: "3 days 5 hours remaining")
  - Action buttons: [Edit] [Cancel Exam] [Record Results] (if completed)

- **Tab 1: Exam Details**
  - **Info Section**:
    - SKS Definition (link), FAN, Subject
    - Date, Start time, End time (duration calculated)
    - Examiner (teacher), Assistant examiner (optional)
    - Location/Room, Capacity
    - Passing score (from SKS definition)
    - Exam materials/notes (textarea)
    - Created by, Created at, Updated at
  - **Students to be Tested**:
    - Target: Students in classes under this FAN who haven't passed this SKS
    - Auto-suggestion: "15 students eligible for this exam"
    - Manual list (if entered): Student names, classes

- **Tab 2: Results & Attendance**
  - **Attendance Checklist** (if exam day):
    - Table: Student Name, Class, Present (checkbox), Score (input), Pass/Fail (auto-calculated), Notes
    - Bulk actions: Mark all present, Quick score entry mode
    - [Save Results] button → POST /api/students/:id/sks-results (bulk)
  - **Results Summary** (after completion):
    - Total tested, Present, Absent
    - Pass rate, Average score
    - Chart: Score distribution
    - Export results button
  - **Endpoint**: GET /api/students/:id/sks-results?sks_id=:sks_id&exam_date=:date

**Create/Edit Form** (Modal or page):
- **Fields**:
  - **sks_id** (dropdown grouped by FAN, required, shows: "FAN 2025 > Hafalan Juz 1")
  - **exam_date** (date picker, required, min: today)
  - **start_time** (time picker, required, e.g., "08:00")
  - **end_time** (time picker, required, must be > start_time)
  - **examiner_id** (teacher dropdown with search, required)
    - Shows: photo, name, subjects
    - Filter: active teachers only
  - **assistant_examiner_id** (teacher dropdown, optional)
  - **location** (text, required, placeholder: "Masjid, Room 201")
  - **capacity** (number, optional, for room capacity check)
  - **notes** (textarea, optional, "Bring Al-Quran, writing tools")
- **Validation**:
  - sks_id required, must be active
  - exam_date >= today
  - start_time < end_time
  - examiner must be active teacher
  - Warn if examiner has conflict (another exam at same time)
  - Warn if location double-booked
- **Auto-suggestions** (after selecting SKS):
  - "15 students in FAN classes haven't passed this SKS yet"
  - "Recommended examiners: [Teacher A], [Teacher B]" (based on subject expertise)
- **Endpoints**:
  - POST /api/sks-exams {sks_id, exam_date, start_time, examiner_id, location, ...}
  - PUT /api/sks-exams/:id
  - DELETE /api/sks-exams/:id (cancel exam)

**Cancel Exam Modal**:
- Warning: "Cancel this exam scheduled for [Date]?"
- Cancellation reason (textarea, required)
- Notify students/staff (checkbox, default checked)
- [Cancel Exam] [Keep Exam] buttons
- Backend: set status to cancelled, send notifications

**Record Results Modal** (quick entry, alternative to tab):
- Student list (from FAN classes)
- Bulk entry: Score for each student (number input)
- Auto-calculate pass/fail based on passing_score
- Notes per student (optional)
- [Save All Results] button → POST /api/students/:id/sks-results (bulk)

**Empty State**: "No exams scheduled. Schedule exams to test student competencies in SKS."

**Breadcrumb Example**: Academic > SKS > Hafalan Juz 1 > Exam on Nov 25, 2025

### 4.9 Students
**List Page**:
- **Table Columns**: Photo, Student Number, Full Name, Gender (icon), Class, Dormitory, Status (badge), Age, Actions
- **Filters** (advanced collapsible panel):
  - **Dormitory** (dropdown with icons)
  - **Class** (dropdown grouped by FAN)
  - **Status** (multi-select: Active, Inactive, Leave, Graduated)
  - **Gender** (radio: All, Male, Female)
  - **Age range** (sliders: min-max)
  - **Search** (by name or student number, debounced)
  - **Sort by**: Name (A-Z), Student Number, Entry Date
- **View Options**: Table (default), Cards grid, or Export view
- **Top Actions**: [+ Add Student] (permission: student:create), [Import CSV]
- **Row Actions**: View Profile, Edit, Update Status, Print ID Card
- **Bulk Actions**: Export (CSV/PDF), Bulk status update, Generate reports
- **Stats Bar** (top): Total: 450, Active: 420, Leave: 15, Graduated: 15
- **Endpoint**: GET /api/students?dormitory_id=...&status=active&class_id=...

**Detail Page**:
- **Layout**: 3-column header + 4 tabs
- **Header Section**:
  - **Left**: Student photo (large), QR code (for scanning)
  - **Center**:
    - Full Name (h1), Student Number (badge)
    - Gender (icon), Age (calculated from birth_date)
    - Status (badge with color: active=green, leave=yellow, graduated=blue)
    - Current: Dormitory (link), Class (link)
  - **Right**:
    - Quick actions: [Edit Profile] [Update Status] [Print ID] [Delete]
    - Contact: Parent name, Phone number (click to call icon)

- **Tab 1: Profile & Personal Info**
  - **Basic Information** (actual Student entity fields):
    - Student Number, Full Name
    - Birth Date, Age (auto-calculated from birth_date)
    - Gender (male/female with icon)
    - Status (active/inactive/leave/graduated with colored badge)
    - Is Active (toggle indicator)
  - **Family Information**:
    - Parent/Guardian Name (parent_name field)
  - **Note**: Extended fields (address, phone, medical info, documents) memerlukan backend entity extension. Untuk MVP, gunakan fields yang ada di entity Student saat ini.
  - **Action Buttons**: [Edit Profile] [Update Status]

- **Tab 2: Dormitory & Class History**
  - **Current Placement** (card):
    - Dormitory (name, gender, level), Assigned since
    - Class (name, FAN, level), Enrolled since
    - [Change Dormitory] [Transfer Class] buttons
  - **Dormitory History Timeline**:
    - Card per entry: From-To dates, Dormitory name, Reason for mutation
    - Visual timeline with dots and lines
    - Filter: Show all history or last 3 entries
    - Endpoint: GET /api/students/:id (includes dormitory_history)
  - **Class Enrollment History**:
    - Table: Class, FAN, Enrolled Date, End Date (if transferred), Status
    - Link to class detail
  - **Mutate Dormitory Modal**:
    - New dormitory (dropdown, filter by gender)
    - Effective date (date picker, default today)
    - Reason (textarea: "Promotion to senior", "Disciplinary", "Parent request")
    - [Confirm Mutation] button
    - POST /api/students/:id/mutate-dormitory

- **Tab 3: Academic Progress (SKS Results & FAN Completion)**
  - **FAN Completion Summary Cards** (one per FAN):
    - FAN Name, Level
    - Progress bar: "3/5 SKS Completed (60%)"
    - Status badge: In Progress / Completed
    - Click → expand to show SKS list
  - **SKS Results Table** (per FAN, expandable):
    - Columns: SKS Name, Exam Date, Score, Pass/Fail (badge), Examiner, Attempts
    - Filter: FAN (dropdown), Pass/Fail, Date range
    - Actions per row: View Certificate (if passed), Retake (schedule new exam)
  - **Overall Statistics**:
    - Total SKS taken, Passed, Failed
    - Average score across all SKS
    - Latest exam date
  - **Chart**: FAN completion progress (donut chart per FAN)
  - **Add Result Button**: [Record SKS Result] → modal
  - **Record SKS Result Modal**:
    - FAN (dropdown), SKS (dropdown filtered by FAN)
    - Exam date, Examiner (teacher dropdown)
    - Score (number input, 0-100)
    - Pass/Fail (auto-calculated based on passing_score, shows badge)
    - Notes (textarea, optional)
    - [Save Result] button → POST /api/students/:id/sks-results
  - **Endpoints**:
    - GET /api/students/:id/fans (FAN completion aggregation)
    - GET /api/students/:id/sks-results?fan_id=...&is_passed=true

- **Tab 4: Attendance & Behavior**
  - **Attendance Summary** (date range selector):
    - Stats cards: Present (%), Absent, Permit, Sick (counts & percentages)
    - Chart: Line graph (date vs attendance status over time)
    - Filter: Last 7 days, Last 30 days, This semester, Custom range
  - **Recent Attendance Records** (table):
    - Date, Session (class schedule), Status (badge), Note
    - Link to attendance session detail
  - **Behavior Notes** (if implemented):
    - Timeline of disciplinary notes, achievements, awards
    - Add note button (permission: student:update)
  - **Leave Permits & Health Status**:
    - Active leave permits (card): Type, Dates, Status, Approved by
    - Health records (card): Active sick status, Diagnosis, Since when
    - Links to full leave permits & health status pages
  - **Endpoints**:
    - GET /api/attendance/sessions?student_id=:id
    - GET /api/leave-permits?student_id=:id&status=active
    - GET /api/health-statuses?student_id=:id&status=active

**Create/Edit Form** (Modal or page):
- **Fields** (based on actual Student entity):
  - **student_number** (text, required, unique, auto-generate button)
  - **full_name** (text, required, min 3 chars, max 150 chars)
  - **birth_date** (date picker, required)
  - **gender** (radio: male/female, required)
  - **parent_name** (text, optional, max 150 chars)
  - **status** (dropdown: active/inactive/leave/graduated, default: active)
  - **is_active** (toggle, default true, linked to status)

- **Note**: Untuk additional fields (address, phone, medical info, photos), perlu tambahkan di backend entity terlebih dahulu atau gunakan system terpisah untuk extended profile data.

- **Validation**:
  - student_number unique (real-time check), max 50 chars
  - full_name required, min 3 chars, max 150 chars
  - birth_date must be in past
  - gender must be "male" or "female"
  - status must be one of: active, inactive, leave, graduated

- **Endpoints**:
  - POST /api/students (create)
  - PUT /api/students/:id (update)
  - PATCH /api/students/:id/status {status: "active"/"inactive"/"leave"/"graduated"} (update status)
  - DELETE /api/students/:id (soft delete with confirmation)

**Update Status Modal**:
- Current status display
- New status (dropdown: Active, Inactive, Leave, Graduated)
- Reason (textarea, required: "Completed curriculum", "Family moved", etc.)
- Effective date (date picker)
- [Confirm Status Change] button

**Delete Confirmation**:
- Warning: "Delete student [Name] ([Number])? This will:"
  - Remove from all classes
  - Keep historical records (attendance, SKS results) for audit
- Checkbox: "I understand this action cannot be undone"
- [Cancel] [Delete Student] buttons

**Empty State**: "No students found. Add your first student to start managing academic records."

**Breadcrumb Example**: Students > [Student Number] [Full Name]

### 4.10 Teachers
**List Page**:
- **Table Columns**: Photo, NIP/ID, Full Name, Subjects (tags), Status (badge), Actions
- **Filters**: Status (active/inactive), Subject (multi-select), Search by name
- **Actions (row)**: View, Edit, Delete (with confirm modal)
- **Top Actions**: [+ Add Teacher] button (permission: teachers:create)
- **Endpoint**: GET /api/teachers?status=active&subject_id=...

**Detail Page**:
- **Layout**: 2 columns - Left: photo & basic info card, Right: tabs
- **Tabs**:
  1. **Profile**: NIP, full name, birth_date, gender, address, phone, email, join_date
  2. **Subjects**: List assigned subjects with expertise level
  3. **Schedules**: List class schedules (GET /api/class-schedules?teacher_id=...)
  4. **Attendance History**: Teacher's punctuality stats (late count, absent count)
- **Actions**: [Edit Profile] [Change Status] [Delete]
- **Endpoint**: GET /api/teachers/:id

**Create/Edit Form** (Modal or drawer):
- **Fields**:
  - user_id (dropdown: link to existing user account)
  - full_name (if no user linked)
  - nip (unique teacher ID)
  - subject_ids (multi-select)
  - phone, email
  - status (active/inactive)
- **Validation**: user_id or full_name required, subject_ids min 1
- **Endpoints**: POST /api/teachers, PUT /api/teachers/:id

**Empty State**: "No teachers found. Add your first teacher to start scheduling classes."

### 4.11 Attendance
**Sessions List Page**:
- **Layout**: Calendar view (default) atau Table view (toggle)
- **Calendar View**: Grid per hari, cell shows session count dengan color coding (complete/incomplete)
- **Table View Columns**: Date, Class, Schedule Slot, Teacher, Status (open/locked/cancelled), Actions
- **Filters**:
  - Date range picker (default: current week)
  - Teacher (dropdown)
  - Class (dropdown)
  - Status (open/locked)
  - Dormitory (if admin)
- **Top Actions**: [Open Sessions] (auto from schedules), [Bulk Import] (CSV)
- **Endpoint**: GET /api/attendance-sessions?date=...&teacher_id=...&class_id=...

**Session Detail Page**:
- **Header**: Class name, date, time, teacher, status badge
- **Layout**: Split panel - Left: Student roster table, Right: Summary stats card
- **Student Attendance Table**:
  - Columns: Photo, Student Number, Name, Status (dropdown), Note, Override Indicator (icon)
  - Bulk Actions: [Select All], [Mark Present], [Mark Absent]
  - Status Dropdown: Present, Absent, Permit, Sick (auto-disabled if override active)
  - Override Icon: Tooltip shows reason ("Active health status: Flu" atau "Leave permit: 22-25 Nov")
- **Summary Card**:
  - Total Students: 30
  - Present: 28 (93%)
  - Absent: 0
  - Permit: 1
  - Sick: 1
  - Chart: Mini donut chart
- **Actions**:
  - [Save Attendance] (bulk POST)
  - [Lock Day] (prevent edit for entire day)
  - [Export PDF]
- **Endpoints**:
  - GET /api/attendance-sessions?date=...&class_id=...
  - POST /api/attendance-sessions/:id/students (bulk payload)
  - POST /api/attendance-sessions/lock-day (lock all sessions for a date)

**Teacher Attendance Tab** (within session detail):
- **Form**:
  - Teacher name (read-only from schedule)
  - Arrival time (time picker)
  - Departure time (time picker)
  - Status: On-time / Late / Absent
  - Notes (textarea)
- **Auto-calculate**: If arrival > schedule start_time → status = "Late"
- **Endpoint**: POST /api/attendance-sessions/:id/teacher

**Empty State**: "No sessions found. Open sessions from class schedules using 'Open Sessions' action."

### 4.12 Security / UKS

**4.12.1 Leave Permits**
**List Page**:
- **Table Columns**: Student, Type (badge), Dates (start-end), Status (badge: pending/approved/rejected/completed), Requested By, Actions
- **Filters**:
  - Status (tabs: All, Pending, Approved, Rejected, Completed)
  - Type (home_leave, sick_leave, emergency)
  - Date range
  - Student (search)
  - Dormitory
- **Status Badge Colors**: Pending (yellow), Approved (green), Rejected (red), Completed (gray)
- **Top Actions**: [+ Request Leave] (permission: leave_permits:create)
- **Row Actions**: View, Approve (pending only), Reject (pending only), Mark Complete (approved only)
- **Endpoint**: GET /api/leave-permits?status=pending&type=...&date_from=...

**Detail/Form Page**:
- **View Mode** (for existing permit):
  - Student info card (photo, name, class, dormitory)
  - Permit details: Type, Dates, Reason, Destination, Contact number
  - Status timeline: Requested (timestamp, by) → Approved/Rejected (timestamp, by, notes) → Completed (timestamp, actual return date)
  - Actions: [Approve] [Reject] [Mark Complete] [Cancel] (based on current status & permission)
- **Create/Edit Form**:
  - student_id (search dropdown with photo preview)
  - type (radio: Home Leave, Sick Leave, Emergency)
  - start_date, end_date (date pickers)
  - reason (textarea, required)
  - destination_address (text)
  - contact_number (tel input)
  - guardian_name (if student minor)
- **Approval Modal**:
  - Approved by (auto from current user)
  - Notes (textarea, optional)
  - [Confirm Approve] button
- **Rejection Modal**:
  - Rejection reason (textarea, required)
  - [Confirm Reject] button
- **Complete Modal**:
  - Actual return date (date picker, default today)
  - Condition notes (textarea: "Returned in good health")
  - [Mark Complete] button
- **Endpoints**:
  - POST /api/leave-permits (create)
  - PUT /api/leave-permits/:id/approve
  - PUT /api/leave-permits/:id/reject
  - PUT /api/leave-permits/:id/complete

**Empty State**: "No leave permits found. Students can request leave permits here."

---

**4.12.2 Health Statuses**
**List Page**:
- **Table Columns**: Student, Status Type (badge), Diagnosis, Symptoms, Start Date, Days Sick, Status (active/revoked), Actions
- **Filters**:
  - Status (tabs: Active, Revoked, All)
  - Status Type (sick, quarantine, hospitalized)
  - Date range
  - Student (search)
  - Dormitory
- **Status Badge Colors**: Active (red), Revoked (green)
- **Top Actions**: [+ Record Health Status] (permission: health_statuses:create)
- **Row Actions**: View, Revoke (active only), Print Health Report
- **Endpoint**: GET /api/health-statuses?status=active&student_id=...

**Detail/Form Page**:
- **View Mode**:
  - Student info card
  - Health record: Status type, Diagnosis, Symptoms, Treatment, Start date, Expected recovery, Doctor notes
  - Status timeline: Created → Revoked (if applicable)
  - Related attendance: List of days where attendance was auto-overridden to "sick"
  - Actions: [Revoke Status] [Update Treatment] [Print]
- **Create/Edit Form**:
  - student_id (search with photo)
  - status_type (dropdown: Sick, Quarantine, Hospitalized)
  - symptoms (textarea: fever, cough, headache, etc.)
  - diagnosis (text: Influenza, COVID-19, Dengue, etc.)
  - treatment (textarea: medications, rest instructions)
  - start_date (date picker)
  - expected_recovery_date (date picker, optional)
  - doctor_notes (textarea, optional)
  - temperature, blood_pressure (optional vitals)
- **Revoke Modal**:
  - Revoked by (auto)
  - Revoked at (date-time picker, default now)
  - Recovery notes (textarea: "Fully recovered, cleared for activities")
  - [Confirm Revoke] button
- **Endpoints**:
  - POST /api/health-statuses (create)
  - PUT /api/health-statuses/:id (update treatment)
  - PUT /api/health-statuses/:id/revoke

**Empty State**: "No health records found. Record sick students here for attendance tracking."

**Alert Banner** (if active health statuses > 10 in one dorm): "High number of sick students in [Dorm Name]. Consider health assessment."

### 4.13 Reports (Analytics & Insights)
**Reports Dashboard** (Landing page for Reports section):
- **Layout**: 2x3 grid of report type cards
- **Cards**:
  1. **Student Attendance** (icon, description, [View Report] button)
  2. **Teacher Punctuality** (icon, description, [View Report] button)
  3. **Leave Permits Summary** (icon, description, [View Report] button)
  4. **Health Status Monitoring** (icon, description, [View Report] button)
  5. **SKS Performance** (icon, description, [View Report] button)
  6. **Student Mutations** (icon, description, [View Report] button)
- **Quick Stats** (top bar):
  - Today's attendance rate, Active leave permits, Sick students, Recent mutations
- **Recent Reports** (list): Last 5 generated reports with download links

---

**4.13.1 Student Attendance Report**
**Page Layout**:
- **Filters Panel** (top):
  - Date (date picker, default: today, or date range for historical)
  - Dormitory (dropdown, multi-select)
  - Class (dropdown, grouped by FAN)
  - FAN (dropdown)
  - Export format (dropdown: PDF, Excel, CSV)
  - [Generate Report] button
- **Results Section**:
  - **Summary Cards** (4 cards):
    - Total Students, Present (%), Absent, Permit, Sick (counts & %)
  - **Breakdown Table**:
    - Columns: Dormitory, Class, FAN, Total, Present, Absent, Permit, Sick, Attendance Rate (%)
    - Sortable columns
    - Color-coded attendance rate (green >90%, yellow 75-90%, red <75%)
  - **Charts**:
    - Pie chart: Overall status distribution (present/absent/permit/sick)
    - Bar chart: Attendance rate by dormitory/class
    - Line graph: Trend over selected date range (if range selected)
  - **Drill-down**: Click dormitory/class row → expand to show student list
- **Actions**:
  - [Export Report] (downloads in selected format)
  - [Schedule Email] (send report daily/weekly to recipients)
  - [Print] (print-friendly view)
- **Endpoint**: GET /api/reports/attendance/students?date=2025-11-22&dormitory_id=...&class_id=...

---

**4.13.2 Teacher Punctuality Report**
**Page Layout**:
- **Filters Panel**:
  - Date range (from-to, default: this week)
  - Teacher (dropdown, multi-select)
  - Schedule slot (dropdown)
  - Subject (dropdown)
  - Dormitory (filter teachers by assigned dorm)
- **Results Section**:
  - **Summary Cards**:
    - Total Sessions, On-Time (%), Late, Absent
    - Average delay (in minutes, for late arrivals)
  - **Teacher Performance Table**:
    - Columns: Teacher Name, Total Sessions, On-Time, Late, Absent, Punctuality Rate (%), Avg Delay
    - Sortable by punctuality rate
    - Color-coded rates
  - **Charts**:
    - Bar chart: Teacher comparison (on-time vs late vs absent)
    - Line graph: Punctuality trend over time
  - **Detail View** (expand row):
    - List sessions: Date, Time, Arrival Time, Status, Delay (minutes)
- **Actions**: Export, Print, Schedule email
- **Endpoint**: GET /api/reports/attendance/teachers?date_from=...&date_to=...&teacher_id=...

---

**4.13.3 Leave Permits Report**
**Page Layout**:
- **Filters Panel**:
  - Status (dropdown: All, Pending, Approved, Rejected, Completed, Active)
  - Type (multi-select: Home Leave, Sick Leave, Emergency)
  - Date range (submitted/effective dates)
  - Dormitory, Class, Student (search)
- **Results Section**:
  - **Summary Cards**:
    - Total Permits, Pending, Approved, Active (currently on leave), Completed
  - **Permits Table**:
    - Columns: Student, Type, Submit Date, Start-End Dates, Duration (days), Status, Approved By
    - Filter/Sort
  - **Charts**:
    - Pie: Distribution by type
    - Bar: Permits by dormitory
    - Timeline: Active permits calendar view
  - **Insights**:
    - "Top 5 students with most leaves"
    - "Average approval time: 1.5 days"
    - "Most common leave type: Home Leave (60%)"
- **Actions**: Export, Print
- **Endpoint**: GET /api/reports/leave-permits?status=active&type=...&date_from=...

---

**4.13.4 Health Status Report**
**Page Layout**:
- **Filters Panel**:
  - Status (Active/Revoked)
  - Status Type (Sick, Quarantine, Hospitalized)
  - Date range
  - Dormitory, Diagnosis (search)
- **Results Section**:
  - **Summary Cards**:
    - Active Cases, Recovered (this period), Avg Recovery Days
    - Most Common Diagnosis
  - **Health Records Table**:
    - Columns: Student, Diagnosis, Symptoms, Start Date, Days Sick, Status, Dormitory
    - Color-coded by severity (days sick)
  - **Charts**:
    - Bar: Cases by dormitory
    - Pie: Distribution by diagnosis
    - Line: Health trend (active cases over time)
  - **Alerts**:
    - "High flu cases in Dorm A (8 active)" (red banner)
    - "No new cases in last 7 days" (green info)
- **Actions**: Export, Print, Alert admin if threshold exceeded
- **Endpoint**: GET /api/reports/health-statuses?status=active&dormitory_id=...

---

**4.13.5 SKS Performance Report**
**Page Layout**:
- **Filters Panel**:
  - FAN (dropdown, required)
  - SKS (dropdown, filtered by FAN, optional for specific SKS)
  - Pass/Fail filter (All, Passed, Failed)
  - Date range (exam dates)
  - Class, Student (search)
- **Results Section**:
  - **Summary Cards** (per FAN or SKS):
    - Total Students Tested, Pass Rate (%), Avg Score, Highest/Lowest Score
  - **SKS Performance Table**:
    - Columns: SKS Name, Total Tested, Passed, Failed, Pass Rate (%), Avg Score
    - Sortable, color-coded pass rate
  - **Student Performance Table**:
    - Columns: Student Name, Class, SKS Taken, Passed, Failed, Completion (%), Avg Score
    - Filter by completion status
  - **Charts**:
    - Bar: Pass rate by SKS
    - Histogram: Score distribution
    - Donut: FAN completion status distribution
  - **Insights**:
    - "Top performer: [Student A] - 100% pass rate"
    - "Lowest pass rate: [SKS B] - 45%"
    - "15 students ready for graduation (all SKS completed)"
- **Actions**: Export, Print, Email to academic coordinator
- **Endpoint**: GET /api/reports/sks?fan_id=...&is_passed=true&date_from=...

---

**4.13.6 Student Mutations Report**
**Page Layout**:
- **Filters Panel**:
  - Mutation Type (Dormitory, Class, or Both)
  - Date range (mutation date)
  - From/To Dormitory (dropdowns)
  - Student (search)
- **Results Section**:
  - **Summary Cards**:
    - Total Mutations (this period), Dormitory Changes, Class Transfers
  - **Mutations Timeline**:
    - Visual timeline with cards per mutation
    - Card shows: Student name, From → To (dormitory/class), Date, Reason
  - **Mutations Table**:
    - Columns: Student, Type (Dorm/Class), From, To, Date, Reason, Initiated By
    - Sortable, filterable
  - **Charts**:
    - Sankey diagram: Flow of students between dormitories
    - Bar: Mutations by month/dormitory
  - **Insights**:
    - "Most common reason: Promotion to senior level"
    - "Peak mutation period: End of semester"
- **Actions**: Export, Print, Audit trail view
- **Endpoint**: GET /api/reports/mutations?student_id=...&mutation_type=dormitory&date_from=...

**Common Report Features (All Reports)**:
- **Save Report Configuration**: Save filter presets for quick access
- **Schedule Automated Reports**: Daily/Weekly/Monthly email delivery
- **Share Report**: Generate shareable link (with expiry) or send to specific users
- **Historical Comparison**: Compare current period vs previous period
- **Export Options**: PDF (formatted), Excel (with charts), CSV (raw data), Print view
- **Permission Gating**: Each report requires specific permission (reports:attendance:read, reports:academic:read, etc.)

### 4.14 Administration

**4.14.1 Users Management**
**List Page**:
- **Table Columns**: Photo, Username, Name, Roles (badges), Dormitories (badges), Active (toggle), Last Login, Actions
- **Filters**:
  - Role (dropdown, multi-select)
  - Dormitory (dropdown, multi-select)
  - Active status (toggle)
  - Search by username or name (debounced)
  - Sort by: Name, Username, Last Login, Created Date
- **Top Bar Stats**: Total Users, Active, Inactive, Admins
- **Top Actions**: [+ Add User] (permission: user:create), [Import Users CSV]
- **Row Actions**: View, Edit, Assign Roles, Manage Dorms, Deactivate/Activate, Delete
- **Bulk Actions**: Export list, Bulk role assignment, Bulk deactivate
- **Endpoint**: GET /api/users?role_id=...&dormitory_id=...&is_active=true

**Detail Page**:
- **Layout**: Header card + 3 tabs
- **Header Card**:
  - User photo (avatar)
  - Name (h1), Username (badge)
  - Active status toggle (inline update)
  - Roles (badges: "admin", "teacher", etc.)
  - Dormitories assigned (chips with links)
  - Last login timestamp
  - Action buttons: [Edit] [Assign Roles] [Manage Dorms] [Delete]

- **Tab 1: Profile & Account**
  - **Basic Info**:
    - Username (unique), Name, Email, Phone
    - Created at, Updated at
    - Is Active (toggle)
  - **Security**:
    - Password last changed (date)
    - [Reset Password] button → send reset email
    - Login history (last 10 logins with IP, device, timestamp)
  - **Statistics**:
    - Total logins, Average session duration
    - Last activity (timestamp)

- **Tab 2: Roles & Permissions**
  - **Assigned Roles** (cards):
    - Role name, Description, Permission count
    - [Remove Role] button per role
    - Protected roles (admin, super_admin) show locked icon
  - **Effective Permissions** (expandable sections by category):
    - Students: student:read, student:create, ...
    - Attendance: attendance_sessions:read, ...
    - (Resolved from all assigned roles, read-only)
  - **Assign Role Button**: [+ Assign Role] → modal
  - **Assign Role Modal**:
    - Search/select role from dropdown
    - Show role description + permission count
    - Preview permissions that will be added
    - [Confirm Assign] button
  - **Endpoints**:
    - GET /api/users/:id (includes roles & permissions)
    - POST /api/users/:id/roles {role_id}
    - DELETE /api/users/:id/roles/:role_id

- **Tab 3: Dormitory Access**
  - **Assigned Dormitories** (table):
    - Columns: Dormitory Name, Gender, Level, Assigned Date, Actions
    - Row actions: Remove access
  - **Access Scope**:
    - If no dormitories assigned: "Global access (can manage all dormitories)"
    - If dormitories assigned: "Limited to X dormitories"
  - **Assign Dormitory Button**: [+ Assign Dormitory] → modal
  - **Assign Dormitory Modal**:
    - Select dormitory (dropdown)
    - Assignment reason (textarea, optional)
    - [Confirm Assign] button
  - **Endpoints**:
    - POST /api/dormitories/:dormitory_id/users {user_id}
    - DELETE /api/dormitories/:dormitory_id/users/:user_id

**Create/Edit Form** (Modal or page):
- **Fields**:
  - **username** (text, required, unique, lowercase, alphanumeric+underscore only)
  - **password** (password input, required in create, optional in edit, min 8 chars)
  - **confirm_password** (must match password)
  - **name** (text, required, min 2 chars)
  - **email** (email input, optional, unique if provided)
  - **phone** (tel input, optional)
  - **role_ids** (multi-select, optional, default: ["user"])
    - Shows role name, description
  - **dormitory_ids** (multi-select, optional)
    - Leave empty for global access
  - **is_active** (toggle, default true)
- **Validation**:
  - Username unique, lowercase, alphanumeric+underscore
  - Password min 8 chars, mix of letters+numbers
  - Email unique if provided
  - At least one role must be assigned (auto-assign "user" if empty)
- **Create Mode**: All fields, password required
- **Edit Mode**: Password optional (only if changing), username read-only
- **Endpoints**:
  - POST /api/users {username, password, name, email, role_ids, dormitory_ids, is_active}
  - PUT /api/users/:id (can update all except username)
  - DELETE /api/users/:id (soft delete with confirmation)

**Delete Confirmation**:
- Warning: "Delete user [Username] ([Name])? This will:"
  - Revoke all access immediately
  - Keep audit trail (actions logged will remain)
- Checkbox: "I understand this action cannot be undone"
- [Cancel] [Delete User] buttons

**Empty State**: "No users found. Add users to manage access to the system."

---

**4.14.2 Roles Management**
**List Page**:
- **Table Columns**: Role Name, Slug, Permissions (count), Protected (icon), Users (count), Actions
- **Filters**:
  - Protected (toggle: show protected roles like admin/super_admin)
  - Search by name or slug
- **Top Actions**: [+ Create Role] (permission: role:create)
- **Row Actions**: View, Edit, Manage Permissions, Delete (disabled if protected)
- **Protected Roles** (locked icon): admin, super_admin (cannot edit permissions)
- **Endpoint**: GET /api/roles

**Detail Page**:
- **Layout**: Header card + 2 tabs
- **Header Card**:
  - Role icon/badge
  - Name (h1), Slug (code badge)
  - Protected badge (if is_protected=true)
  - Permissions count, Users assigned count
  - Action buttons: [Edit] [Manage Permissions] [Delete] (disabled if protected)

- **Tab 1: Overview**
  - **Basic Info**:
    - Name, Slug, Description
    - Is Protected (if true, show explanation: "This role's permissions cannot be modified")
    - Created at, Updated at
  - **Statistics**:
    - Total permissions assigned
    - Total users with this role
  - **Assigned Users** (table):
    - Columns: User Photo, Username, Name, Last Login
    - Link to user detail
    - Top 10, with "View all X users" link

- **Tab 2: Permissions**
  - **Grouped by Category** (expandable sections):
    - Students: [x] student:read, [x] student:create, [ ] student:update, ...
    - Attendance: [x] attendance_sessions:read, ...
    - (Checkboxes per permission, disabled if role is protected)
  - **Search Permissions** (input to filter list)
  - **Bulk Actions**: Select All in Category, Deselect All
  - **Save Changes Button**: [Save Permissions] (if not protected)
  - **Endpoint**: POST /api/roles/:id/permissions {permission_ids: [...]}

**Create/Edit Form** (Modal):
- **Fields**:
  - **name** (text, required, max 100 chars, placeholder: "Central Secretary")
  - **slug** (text, required, lowercase, alphanumeric+underscore, auto-generated from name)
  - **description** (textarea, optional, max 500 chars)
  - **permission_ids** (multi-select checkboxes grouped by category)
    - Can assign permissions during create
    - Or assign later in detail page
  - **is_protected** (checkbox, admin only, default false)
    - Explanation: "Protected roles cannot have permissions modified"
- **Validation**:
  - Name required, min 2 chars
  - Slug required, unique, lowercase, alphanumeric+underscore
  - Cannot set is_protected=true unless admin
- **Endpoints**:
  - POST /api/roles {name, slug, description, permission_ids, is_protected}
  - PUT /api/roles/:id (cannot edit if protected)
  - DELETE /api/roles/:id (cannot delete if protected or has users)

**Delete Confirmation**:
- Warning: "Delete role [Role Name]?"
- Check: "X users currently have this role. They will lose associated permissions."
- Prevent delete if role has users (show error: "Remove all users from this role before deleting")
- [Cancel] [Delete Role] buttons

**Empty State**: "No custom roles found. Create roles to organize permissions and assign to users."

---

**4.14.3 Permissions (Read-Only List)**
**List Page**:
- **Layout**: Grouped by category (expandable sections)
- **Categories**: Students, Teachers, Dormitories, FANs, Classes, Attendance, Reports, etc.
- **Table Columns** (per category): Permission Slug, Description, Roles Using (count)
- **Search**: Filter permissions by slug or description
- **Purpose**: Reference for admins to understand available permissions when creating/editing roles
- **No Create/Edit**: Permissions are system-defined (seeded), not user-created
- **Click Permission**: Show modal with:
  - Slug, Description
  - List of roles that have this permission
  - List of users (via roles) that have this permission
- **Endpoint**: GET /api/permissions

**Empty State**: N/A (permissions always exist from seed data)

---

**4.14.4 Audit Logs**
**List Page**:
- **Table Columns**: Timestamp, User (link), Action, Resource Type, Resource ID (link if applicable), IP Address, Details (expandable), Status (success/fail badge)
- **Filters** (advanced):
  - Date range (from-to, default: last 7 days)
  - User (dropdown search)
  - Action (dropdown: create, update, delete, login, etc.)
  - Resource Type (dropdown: student, dormitory, fan, class, etc.)
  - Resource ID (text input for specific resource)
  - Status (success/fail)
  - IP Address (text input)
- **View Options**: Table (default), Timeline view (visual timeline with cards)
- **Top Actions**: [Export Logs] (CSV for audit compliance)
- **Row Actions**: View Details (expand row or modal)
- **Detail View** (expand row):
  - Full request payload (if applicable)
  - Before/After values (for updates)
  - Stack trace (if error/fail)
  - User agent, Device info
- **Pagination**: Load more (infinite scroll) or traditional pagination
- **Endpoint**: GET /api/audit-logs?user_id=...&action=...&resource_type=...&date_from=...

**Detail Modal** (click timestamp or Details):
- **Header**: Action, Timestamp, User, Status
- **Sections**:
  1. **Event Info**: Resource Type, Resource ID (link), Action
  2. **User Info**: Username, Name, Roles, IP Address
  3. **Request Details**: HTTP Method, Endpoint, User Agent
  4. **Changes** (if update action):
     - Before: {old values}
     - After: {new values}
     - Diff highlighting
  5. **Metadata**: Session ID, Request ID, Duration (ms)
- **Actions**: [Export this log] (JSON), [View related logs] (same resource or user)

**Timeline View** (toggle from table):
- Visual timeline with date grouping
- Cards per log entry showing icon, time, user, action summary
- Click card → open detail modal
- Infinite scroll for historical data

**Empty State**: "No audit logs for selected filters. Adjust date range or filters."

**Search & Analytics**:
- Quick filters: "My actions", "Failed logins", "Critical changes" (delete actions)
- Stats bar: Total logs, Unique users, Failed actions, Most active user
- Chart: Actions over time (line graph)

**Permission**: audit:read required to view logs

## 5. Routing and URL Structure (Frontend)
- /login
- / (dashboard)
- /dormitories, /dormitories/:id
- /fans, /fans/:id
- /classes, /classes/:id
- /class-schedules, /class-schedules/:id
- /schedule-slots, /schedule-slots/:id
- /students, /students/:id
- /teachers, /teachers/:id
- /attendance/sessions, /attendance/sessions/:id
- /leave-permits, /health-statuses
- /reports/attendance, /reports/leave, /reports/health, /reports/sks, /reports/mutations
- /admin/users, /admin/roles, /admin/permissions
- /audit-logs

Breadcrumbs
- Reflect hierarchical context: Dormitory → Fan → Class → Schedule.
- Example: Dorm A / FAN 2026 / Class Alpha / Schedules.

## 6. State & Data Management
- Cache lookups (dormitories, fans) for filter dropdowns.
- Normalize pagination parameters: `page`, `page_size`.
- Handle 401: trigger refresh → retry; if refresh fails, redirect login.
- Handle 403: show permission error; hide restricted controls by default.
- Handle domain validation (e.g., require dormitory_id for creating fan).

## 7. UI Patterns & Components
- Filterable, paginated tables.
- Drawer/Modal for create/edit forms; prefer inline edit for small forms.
- Reusable date/time pickers; day-of-week multi-select for schedule slots.
- Tabs for detail pages (metadata vs related lists).

## 8. Roles & Permissions Mapping (Examples)
- fans:read/create/update/delete → Fans pages and actions
- classes:read/create/update/delete → Classes pages and actions
- schedule_slots:*, class_schedules:*, sks_definitions:*, sks_exams:*
- student:*, student_sks_results:* → Students and SKS sections
- teachers:* → Teachers section
- reports:* → Reports section
- role:*, user:* → Administration
- audit:read → Audit Logs

## 9. Authentication Pages
- Login Page
  - Form: username, password
  - Actions: submit → login; link to help/reset (if available)
  - On success: fetch /api/me, build menus from permissions, redirect to previous protected route or dashboard.

## 10. Error & Empty States
- List pages: empty state with CTA to create (if permitted).
- Detail pages: 404 when resource deleted/missing; show back to list.
- Validation errors: map backend field errors to form inputs.

## 11. Accessibility & i18n
- Keyboard navigation, focus trapping in modals.
- All strings translatable; dates formatted per locale.

## 12. Non-Functional
- Loading skeletons.
- Request cancellation on route change.
- Audit user-visible actions (surface audit log where applicable).

## 13. Quick API Reference (by entity)
- Auth: POST /api/auth/login, POST /api/auth/refresh, GET /api/me
- Dormitories: CRUD, assign/remove users
- Fans: GET /api/fans?dormitory_id=..., GET /api/fans/:id, POST /api/fans, PUT /api/fans/:id, DELETE /api/fans/:id
- Classes: GET /api/classes?fan_id=..., GET /api/classes/:id, POST /api/classes, PUT /api/classes/:id, DELETE /api/classes/:id, POST /api/classes/:id/students, POST /api/classes/:id/staff
- Schedule Slots: GET /api/schedule-slots?dormitory_id=..., POST/PUT/DELETE
- Class Schedules: GET /api/class-schedules?class_id=..., POST/PUT/DELETE
- SKS Definitions: GET /api/sks?fan_id=..., GET /api/sks/:id, POST/PUT/DELETE
- SKS Exams: GET /api/sks-exams?sks_id=..., GET /api/sks-exams/:id, POST/PUT/DELETE
- Students: CRUD, PATCH status, POST mutate dormitory, GET /students/:id/sks-results, GET /students/:id/fans
- Teachers: CRUD
- Attendance: sessions and bulk student/teacher attendance endpoints
- Reports: attendance, leave, health, sks, mutations
- Admin: users, roles, permissions; audit logs

---

## 14. User Journeys & Case Studies

### 14.1 Student Lifecycle: Pendaftaran sampai Kelulusan

**Cerita**: Ahmad mendaftar sebagai santri baru, ikuti semua tahap sampai lulus.

1. **Admin buat profil** → POST /api/students {student_number, full_name, birth_date, gender, parent_name}
2. **Assign asrama** → POST /api/students/:id/mutate-dormitory {dormitory_id, effective_date}
3. **Enroll kelas** → GET /api/fans?dormitory_id=... → pilih FAN → GET /api/classes?fan_id=... → POST /api/classes/:id/students
4. **Track attendance** → POST /api/attendance/sessions/:id/student-attendance (bulk per hari)
5. **Schedule SKS exam** → POST /api/sks-exams {sks_id, exam_date, teacher_id}
6. **Record SKS result** → POST /api/students/:id/sks-results {fan_id, sks_id, score} → backend hitung is_passed
7. **Check FAN completion** → GET /api/students/:id/fans → agregasi SKS results per FAN
8. **Update status kelulusan** → PATCH /api/students/:id/status {status: "graduated"}

**Endpoints**: students CRUD, mutate-dormitory, fans filter, classes enroll, attendance, sks-exams, sks-results, fans completion, status patch.

---

### 14.2 Leave Permit Workflow

**Cerita**: Fatimah izin pulang, approval oleh security, attendance auto-override.

1. **Submit izin** → POST /api/leave-permits {student_id, type: "home_leave", start_date, end_date, reason}
2. **Security review** → GET /api/leave-permits?status=pending
3. **Approve** → PUT /api/leave-permits/:id/approve {notes} → status jadi "approved"
4. **Attendance override** → saat teacher record attendance, backend cek active leave_permit → auto-override status jadi "permit"
5. **Mark complete** → PUT /api/leave-permits/:id/complete {actual_return_date} setelah kembali

**Permissions**: leave_permits:create, leave_permits:read, leave_permits:approve, leave_permits:complete.

---

### 14.3 Health Status & Attendance Override

**Cerita**: Zahra sakit flu, UKS catat, attendance jadi "sick" otomatis.

1. **UKS catat sakit** → POST /api/health-statuses {student_id, status_type: "sick", symptoms, diagnosis, start_date}
2. **Teacher record attendance** → POST /api/attendance/sessions/:id/student-attendance dengan status "absent"
3. **Backend auto-override** → cek active health_statuses → override jadi "sick"
4. **Revoke status** → PUT /api/health-statuses/:id/revoke {recovery_notes} setelah sembuh

**Auto-override priority**: health_status > leave_permit. UI tampilkan badge dan tooltip alasan override.

---

### 14.4 Schedule Slot Reuse

**Cerita**: Admin buat slot "Subuh Prayer" untuk semua kelas, update sekali semua schedule berubah.

1. **Buat slot** → POST /api/schedule-slots {dormitory_id, name, start_time: "05:00", end_time: "06:00", days: ["monday",...]}
2. **Assign ke schedule** → POST /api/class-schedules {class_id, teacher_id, schedule_slot_id} → inherit time dari slot
3. **Update slot time** → PUT /api/schedule-slots/:id {start_time: "05:15"} → 12 schedules affected otomatis
4. **Alternative manual** → POST /api/class-schedules tanpa schedule_slot_id → gunakan manual start/end time

**Validations**: overlap check per dormitory, teacher active status.

---

### 14.5 Dormitory Mutation & Access Control

**Cerita**: Ali pindah dari Dorm Junior ke Dorm Senior, admin dengan akses terbatas tidak bisa manage Ali lagi.

1. **Mutasi** → POST /api/students/:id/mutate-dormitory {new_dormitory_id, effective_date, reason}
2. **History update** → backend create dormitory_history entry, update current_dormitory
3. **Access control** → admin dengan akses hanya Dorm Junior coba edit Ali → 403 (Ali sekarang di Dorm Senior)
4. **Re-enroll kelas** → manual enroll Ali ke class di FAN senior → POST /api/classes/:id/students
5. **Mutation report** → GET /api/reports/mutations?student_id=... → timeline dorm & class changes

**Guard logic**: GET /api/me dormitories → frontend disable actions, backend enforce 403.

---

### 14.6 Bulk Attendance & Session Lock

**Cerita**: Ustadz Budi record 30 siswa sekaligus, lalu lock session.

1. **Open session** → GET /api/attendance/sessions?teacher_id=...&date=... atau auto-create dari schedule
2. **Load roster** → GET session detail, tampilkan 30 students dengan dropdown status
3. **Bulk submit** → POST /api/attendance/sessions/:id/student-attendance dengan array 30 records
4. **Backend override** → cek health_statuses & leave_permits → override status jika ada
5. **Lock session** → PUT /api/attendance/sessions/:id/lock → disable edit (admin bisa unlock)

**Response**: summary (total, present, absent, permit, sick) + list overrides dengan reason.

---

### 14.7 Role & Permission Management

**Cerita**: Buat role "Central Secretary" dengan akses report cross-dormitory.

1. **Create role** → POST /api/roles {name, slug, description}
2. **Assign permissions** → GET /api/permissions → POST /api/roles/:id/permissions {permission_ids: [reports:*]}
3. **Create user** → POST /api/users {username, password, role_ids: ["Central Secretary"], dormitory_ids: []} (empty = global)
4. **Login verify** → GET /api/me → roles & permissions hydrated → frontend build navigation
5. **Access control** → user coba akses route tanpa permission → route guard 403 atau hidden

**Protected roles**: admin/super_admin tidak bisa diubah permissionnya (backend enforce 403).

---

### 14.8 FAN Completion Tracking

**Cerita**: Track Hasan progress SKS, tentukan eligibility kelulusan.

1. **View FAN summary** → GET /api/students/:id/fans → agregasi: total_sks, passed_sks, failed_sks, is_completed per FAN
2. **Drill down** → GET /api/students/:id/sks-results?fan_id=... → detail per SKS: score, exam_date, is_passed
3. **Record result** → POST /api/students/:id/sks-results {sks_id, score, examiner_id} → backend hitung pass/fail
4. **Check graduation** → jika semua FAN is_completed=true → admin PATCH /api/students/:id/status {status: "graduated"}
5. **SKS report** → GET /api/reports/sks?fan_id=...&is_passed=false → list students failed, untuk remedial

**Business rule**: FAN completion server-side aggregation, graduation manual admin-triggered.

---

### 14.9 Teacher Punctuality Report

1. **Record teacher attendance** → POST /api/attendance/sessions/:id/teacher-attendance {teacher_id, arrival_time, status}
2. **Generate report** → GET /api/reports/attendance/teachers?date=...&slot_id=... → count on-time, late, absent per teacher
3. **Export** → UI provide PDF/Excel export untuk evaluasi kinerja

---

### 14.10 Cross-Module Dependencies

- **Dormitory → Fan → Class → Schedule**: hierarchical filtering cascade
- **Student → Dorm Mutation → Class Enrollment**: mutation requires manual re-enroll
- **Attendance ← Health Status**: active health_status override attendance to "sick"
- **Attendance ← Leave Permit**: active leave_permit override to "permit"
- **SKS Results → FAN Completion**: aggregation determines completion
- **Class Schedule ← Schedule Slot**: inherit reusable time slots
- **Permissions → UI Controls**: all actions gated by GET /api/me permissions
- **Dormitory Guard → CRUD**: users only manage resources in accessible dorms

**State Management**: cache reference data (dorms, fans, roles, permissions), invalidate on mutation, optimistic updates, sync via polling/WebSocket jika perlu.

---

This guide aligns UI structure with backend domain and endpoints, ensuring the frontend can be built incrementally with clear ownership and permission-scoped features.
