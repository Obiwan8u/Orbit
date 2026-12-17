# Orbit — Education Management

A premium, role-based education management workspace built with plain HTML, CSS and JavaScript. The demo data models an ITPEC school with **FE** (Fundamental Information Technology Engineer) and **IP** (Information Technology Passport) tracks. It runs entirely in the browser and persists demo data in `localStorage`, so it works without a bundler, server-side setup or external dependencies.

## Run locally

1. Extract the ZIP and open the `Orbit-Test` folder in Visual Studio Code.
2. Run the included static server with SPA fallback: `node serve.js` (optionally `node serve.js 8081`).
3. Open `http://127.0.0.1:8081`.

The included server allows direct browser URLs such as `http://127.0.0.1:8081/timetable` and `http://127.0.0.1:8081/admin-timetable`; Orbit resolves them to the signed-in role's timetable. You can also use the hash routes directly, for example `http://127.0.0.1:8081/#/admin-timetable`, or open any role page file directly:

- `http://127.0.0.1:8081/admin/teachers.html`
- `http://127.0.0.1:8081/teacher/students.html`
- `http://127.0.0.1:8081/student/timetable.html`

Opening `index.html` or any page file directly from disk also works. A static server is still recommended so browser storage behaves consistently across reloads.

## Demo accounts

| Role | Username | Password |
| --- | --- | --- |
| Admin | `admin` | `admin123` |
| Teacher | `teacher` | `teacher123` |
| Student | `student` | `student123` |

Each account type has its own navigation, dashboard and permissions. Records created from the Admin workspace receive the default password `orbit123`.

## What is included

### Admin

- **Overview** dashboard with attendance trend, people summary and pending approvals.
- **Manage teachers** with profiles, employment details, class assignments, search/filter, CSV export and delete cleanup.
- **Manage students** with registration, guardians, class assignment, status and CSV export.
- **Batches & classes** with batch management, class capacity, teacher assignment and student enrolment.
- **Timetable & meetings** with weekly class scheduling, conflict checks and staff meetings.
- **Attendance details** with date, role, batch, class and status filters plus filtered CSV export.
- **Attendance summary** with charts, class breakdowns and teacher attendance.
- **Leave & resignation** review with approve/reject confirmations and requester notifications.
- **Notification management** with audience targeting, priority flags, filtering and deletion.
- **Reports & exports** for teachers, students, attendance, leave and resignations.

### Teacher

- Dashboard, position status and today's schedule.
- Upcoming classes, attendance register, class attendance history and weekly overviews.
- Classes & batches and assigned student directory.
- **Add students** directly to their own assigned classes from My students or the quick-actions menu.
- Timetable and meetings, including week and day views.
- Leave and resignation requests, request history and leave type policies.
- Notifications with read state.

### Student

- Dashboard, profile, today's classes and class timetable (week/day views).
- Personal attendance with 7-day, 30-day and all-time ranges.
- Leave requests, leave balances and request history.
- Notifications with read state.

### Shared experience

- Three enforced roles: **ADMIN**, **TEACHER**, **STUDENT**. Legacy Employee records are migrated into Teacher on first load.
- Responsive sidebar and topbar, collapsible desktop navigation and a mobile drawer.
- Global search across pages, people, classes and schedule entries.
- Light and dark themes.
- Searchable and filterable tables, validated forms, confirmation dialogs and toast feedback.
- Per-role route guards for every page, including direct hash links.
- Accessible labels, focus handling, keyboard escape/close behaviour and print styles.

## Data and migration

- Storage keys: `orbit.frontend.v1` for records and `orbit.session.v1` for the active demo session.
- `schema: 3` is the current data shape. Older saved data is migrated in place:
  - `employees` becomes `teachers`;
  - the `EMPLOYEE` role becomes `TEACHER`;
  - the legacy `employee` username becomes `teacher`;
  - legacy Grade 10/9/8 batches and classes become the ITPEC **FE** and **IP** tracks.
- Admin profile menu → **Reset demo data** restores the original demo records.

## Project structure

```text
index.html              App entry (login + hash routes)
styles.css              Design tokens, layout and all components
login.css               Login screen design
admin/                  Admin page files
  index.html            Admin dashboard
  teachers.html
  students.html
  batchandcourses.html
  timetable.html
  attendance.html
  attendance-summary.html
  leave.html
  notifications.html
  reports.html
teacher/                Teacher page files
  index.html            Teacher dashboard
  position.html
  today.html
  upcoming.html
  manage-attendance.html
  attendance.html
  classes.html
  students.html
  timetable.html
  requests.html
  leave.html
  leave-types.html
  notifications.html
student/                Student page files
  index.html            Student dashboard
  profile.html
  today.html
  attendance.html
  timetable.html
  leave.html
  notifications.html
js/nav-admin.js         Admin sidebar groups + admin page map
js/nav-teacher.js       Teacher sidebar groups + teacher page map
js/nav-student.js       Student sidebar groups + student page map
js/data.js              Seed data, storage, migration and derived helpers
js/components.js        Icons, charts, tables and form builder
js/views-shared.js      Shared notifications, leave cards and timeline
js/views-student.js     Student page content
js/views-teacher.js     Teacher page content
js/views-admin.js       Admin dashboard, people and classes
js/views-admin-ops.js   Admin timetable, attendance, leave and notifications
js/forms.js             Validated forms and detail dialogs
js/actions.js           Permissions, CRUD, approvals, attendance and exports
js/login.js             Login screen behaviour
js/app.js               Routing, auth, search and event wiring
serve.js                Local static server with directory index support
```

Each file in `admin/`, `teacher/` and `student/` is a complete, standalone HTML page. It contains the real markup you see in the browser — icon sprite, login screen, sidebar with every navigation item, topbar and the page's own content (cards, tables, forms) — while CSS and JavaScript stay in separate files (`styles.css`, `login.css`, `js/*`). There is no shell-injection script any more, so the HTML is directly readable and editable.

On load, the page keeps that HTML and only refreshes small dynamic slots (date, unread badge). When you interact — filters, forms, navigation — the matching `views-*.js` renderer rebuilds the content, so make permanent content changes in the view function and quick visual/text edits directly in the page file. Sidebar labels and links live in `js/nav-admin.js`, `js/nav-teacher.js` and `js/nav-student.js`.

Page transitions flash-free: each page is painted from its own HTML, CSS/JS are cached with the `?v=` query, `html` carries the page background, and an inline script adds `.orbit-authed` / `.dark` before first paint so reloading a signed-in page never flashes the login screen.

The root `app.js` file is the previous implementation and is not loaded by `index.html`; the active application lives in `js/`.

## Important architecture note

This is a frontend-only prototype. Authentication and role checks are demonstrated in the browser and are not production-secure. Connect a real backend, replace the demo sign-in and enforce permissions server-side before deployment. The empty `src/main/java` and resource folders do not contain a Spring Boot backend or database implementation.
