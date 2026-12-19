# Orbit — Education Management

Orbit is a role-based education management interface (ADMIN / TEACHER / STUDENT) prepared for a **Java + Spring Boot + Thymeleaf** backend. All page structure, shared chrome, lists, forms and modals live in Thymeleaf templates. JavaScript is limited to browser interactions and contains **no HTML markup, no UI copy and no data**.

## What is in the repository

```text
src/main/resources/templates/     Thymeleaf templates (source of truth)
  fragments/
    head.html                     <head>, title, theme bootstrap, CSS links
    icons.html                    SVG icon sprite
    sidebar.html                  Admin / Teacher / Student sidebars
    topbar.html                   Topbar, breadcrumbs, search, profile/quick menus
    footer.html                   App footer + login footer
    overlays.html                 Confirm dialog, toast region + scripts fragments
  login.html                      Server sign-in page (also copied to index.html)
  index.html                      Root alias of login.html
  admin/
    index.html                    Dashboard
    teachers.html                 Teacher list + Add/Edit teacher modal
    students.html                 Student list + Add/Edit student modal
    batchandcourses.html          Batch list + Course list + both modals
    timetable.html
    attendance.html
    attendance-summary.html
    leave.html
    notifications.html
    reports.html
  teacher/
    index.html                    Dashboard
    students.html                 Student list + Add/Edit student modal
    position.html, today.html, upcoming.html, manage-attendance.html,
    attendance.html, courses.html, timetable.html, requests.html,
    leave.html, leave-types.html, notifications.html
  student/
    index.html                    Dashboard
    profile.html, today.html, attendance.html, timetable.html,
    leave.html, notifications.html
src/main/resources/static/        Spring Boot static assets (served at /)
  styles.css, login.css
  js/ui.js, js/tables.js, js/forms.js

js/                               Interactions only (no HTML / no data) — used by Thymeleaf templates
  ui.js                           Theme, sidebar, dropdowns, modals, confirm, toasts
  tables.js                       Live table search, filters, result counts
  forms.js                        Password reveal + client-side validation gate

legacy/                           Original browser-demo runtime — loaded only by the static preview pages
  data.js, components.js, forms.js, actions.js, login.js, app.js,
  nav-admin.js, nav-teacher.js, nav-student.js, views-*.js

styles.css                        Design tokens, layout and components
login.css                         Login screen design
serve.js                          Static server used to preview the legacy pages
admin/, teacher/, student/,
index.html                        Static preview snapshots (see below)
```

There is **no Spring Boot application scaffold** (`pom.xml` / build file) in the repository yet; `src/main/java` is empty. `src/main/resources` is self-contained for Spring Boot: put your controllers under `src/main/java`, and `templates/` + `static/` are already in the default locations. The root `styles.css` and `login.css` are copies kept for the static preview pages; keep the root files and `src/main/resources/static/` in sync if you change CSS. The Thymeleaf templates use the clean `src/main/resources/static/js/*` files, while static preview pages use `legacy/*`.

## Domain model (Java)

The forms and list templates are built around these fields:

```java
class Student {
    int id;
    String name;
    String code;
    String phone;
    String address;
    String guardian;
    Course course;      // id, name, status, room, capacity
    Batch batch;        // id, name, academicYear, startDate, endDate, status, description
    String status;      // ACTIVE, INACTIVE, GRADUATED
    Date admissionDate;
}

class Course {          // replaces the old "Class" concept
    int id;
    String name;
    String status;      // ACTIVE, INACTIVE
    String room;
    int capacity;
}

class Batch {
    int id;
    String name;
    String academicYear;
    Date startDate;
    Date endDate;
    String status;      // ACTIVE, INACTIVE
    String description;
}
```

Teacher fields currently used by the template: `id`, `name`, `code`, `email`, `phone`, `address`, `department`, `position`, `employmentType` (`PERMANENT`, `PART_TIME`), `status` (`ACTIVE`, `ON_LEAVE`, `INACTIVE`).

## Thymeleaf conventions

### Fragments

```html
<head th:replace="~{fragments/head :: head('Teachers')}"></head>
<div th:replace="~{fragments/icons :: sprite}"></div>
<aside th:replace="~{fragments/sidebar :: admin(active='teachers')}"></aside>
<header th:replace="~{fragments/topbar :: topbar(title='Teachers', group='People', role='ADMIN')}"></header>
<footer th:replace="~{fragments/footer :: footer}"></footer>
<div th:replace="~{fragments/overlays :: confirm}"></div>
<div th:replace="~{fragments/overlays :: toast}"></div>
<th:block th:replace="~{fragments/overlays :: scripts}"></th:block>
```

Sidebar fragments: `admin(active)`, `teacher(active)`, `student(active)`. Active values follow the page's template folder/name (e.g. `dashboard`, `teachers`, `students`, `batches`, `timetable`, `attendance`, `attendance-summary`, `leave`, `notifications`, `reports`, `position`, `today`, `upcoming`, `manage-attendance`, `courses`, `requests`, `leave-types`, `profile`).

### Model attributes expected by templates

- Lists: `teachers`, `students`, `courses`, `batches`
- Form backing objects (always add them to the model, even when empty):
  - `teacherForm` on `admin/teachers.html`
  - `studentForm` on `admin/students.html` and `teacher/students.html` (plus `courses`, `batches` for the selects)
  - `batchForm` and `courseForm` on `admin/batchandcourses.html`
- Shared chrome: `currentUser` (name/email), `initials`, `avatarTone`, `unreadCount`, `pendingCount`, `today`
- Login: `username`, `loginError`, `signupName`, `signupEmail`, `signupUsername`, `signupError`
- Stat cards: `totalTeachers`, `activeTeachers`, `partTimeTeachers`, `onLeaveTeachers`, `totalStudents`, `activeStudents`, `courseCount`, `batchCount`, `totalCourses`, `activeCourses`, `totalBatches`, `totalCapacity`

### Modal open/close contract

Modals are static `.modal-backdrop` elements in the page. They stay hidden unless:

1. The user clicks any element with `data-modal-open="teacherModal"` (or `studentModal`, `batchModal`, `courseModal`), or
2. The controller renders the page with a form object whose `id` is non-zero (edit mode). Edit links navigate to the same page with `?edit={id}`; the controller loads that record into `teacherForm` / `studentForm` / `batchForm` / `courseForm` and returns the view. The template condition is `form != null and form.id != null and form.id != 0` (primitive `int` ids default to `0`, so new records keep the modal closed).

Because `th:object="${...Form}"` is evaluated whenever the page renders, controllers must add an empty form object (`id = 0`) for add mode.

### Routes used by templates

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/login` | Sign in (`username`, `password`) |
| POST | `/register` | Create account (`name`, `email`, `username`, `password`, `role`) and sign in |
| POST | `/logout` | Sign out |
| GET | `/search?q=...` | Topbar search |
| GET | `/notifications` | Topbar bell link |
| POST | `/admin/teachers`, `/admin/teachers/{id}` | Create / update teacher |
| POST | `/admin/teachers/{id}/delete` | Delete teacher |
| GET | `/admin/teachers/export` | Export teachers |
| POST | `/admin/students`, `/admin/students/{id}` | Create / update student |
| POST | `/admin/students/{id}/delete` | Delete student |
| GET | `/admin/students/export` | Export students |
| POST | `/admin/batches`, `/admin/batches/{id}` | Create / update batch |
| POST | `/admin/batches/{id}/delete` | Delete batch |
| POST | `/admin/courses`, `/admin/courses/{id}` | Create / update course |
| POST | `/admin/courses/{id}/delete` | Delete course |
| POST | `/teacher/students`, `/teacher/students/{id}` | Create / update student (teacher view) |

Student forms bind `course.id` and `batch.id` (`name="course.id"`, `name="batch.id"`); dates post as ISO `yyyy-MM-dd` strings. The templates format `java.util.Date` with `#dates` and ISO values with `#dates.format(date, 'yyyy-MM-dd')`; bind dates in the controller with `@DateTimeFormat(pattern = "yyyy-MM-dd")` or an `@InitBinder`.

Client-side validation is handled by `forms.js` using native HTML5 constraints. Server-side field errors can be added with `th:errors` as needed.

### Page routes the sidebar/navigation links expect

Admin: `/admin/`, `/admin/teachers`, `/admin/students`, `/admin/batchandcourses`, `/admin/timetable`, `/admin/attendance`, `/admin/attendance-summary`, `/admin/leave`, `/admin/notifications`, `/admin/reports`, `/admin/profile` (sidebar profile link; no template is included for it yet).

Teacher: `/teacher/`, `/teacher/position`, `/teacher/today`, `/teacher/upcoming`, `/teacher/manage-attendance`, `/teacher/attendance`, `/teacher/courses`, `/teacher/students`, `/teacher/timetable`, `/teacher/requests`, `/teacher/leave`, `/teacher/leave-types`, `/teacher/notifications`.

Student: `/student/`, `/student/profile`, `/student/today`, `/student/attendance`, `/student/timetable`, `/student/leave`, `/student/notifications`.

Each template file maps to the route with the same name minus `.html` (e.g. `admin/batchandcourses.html` → `/admin/batchandcourses`).

## JavaScript contract

The three JS files are deliberately data-agnostic and can stay untouched when you edit templates:

- `js/ui.js`
  - `[data-modal-open="id"]` opens the matching `.modal-backdrop`
  - `[data-close-modal]` closes it; clicking the backdrop closes it; `Escape` closes the top layer
  - `form[data-confirm]` intercepts submit and shows `#confirmModal`; message from `data-confirm`, title from `data-confirm-label`, danger styling from `data-confirm-tone="danger"`. Confirming calls `form.submit()`.
  - Dropdown toggles `#profileButton`/`#profileMenu` and `#quickAdd`/`#quickMenu`
  - Theme toggle `#themeToggle` / `#loginThemeToggle` stores `orbit.theme`
  - `#openSignup` / `#openSignin` switch the login card between sign-in (`.signin-only`) and create-account (`.signup-only`) modes
  - Toasts clone `#toastTemplate` into `#toastRegion`; call `window.OrbitUI.toast(message, type, title)`
  - `[data-demo]` forms are prevented from submitting and show their `data-demo-message` as a toast
- `js/tables.js`
  - `table[data-table="name"]`, search input `[data-table-search="name"]`, filters `[data-table-filter="name"]` (optional `data-filter-key`, `ALL` or empty means no filter), count `[data-table-count="name"]` (optional `data-count-template` with `{shown}` / `{total}`)
  - Rows are matched through `data-search` / `data-<filter-key>` or their text; empty-state rows use `data-empty-row` (or a `colspan` cell)
- `js/forms.js`
  - Password reveal via `#loginPasswordToggle` / `#loginPassword` and `#signupPasswordToggle` / `#signupPassword`
  - Native validation messages shown in `.field-error` next to `.field.invalid`
  - Forms with `novalidate` still run `form.checkValidity()`; invalid submits are blocked and the first invalid field focused

## Static preview pages (working browser demo)

The root `index.html` and the `admin/`, `teacher/`, `student/` folders contain the original static pages and now load the restored browser-demo runtime from `legacy/`. Login, new-user sign-up, role dashboards, CRUD modals, navigation, search, attendance, leave, notifications and reports work in the browser exactly as before (demo data persists in `localStorage`). New user sign-up validates the form, creates the account, links a starter teacher or student profile (with a course seat where available) and opens the workspace. Course naming replaces the old Class concept, leave is the only request workflow (no resignation feature is present), and older stored demo data is migrated to the course model automatically.

This legacy runtime is kept **only** for the static preview pages because there is no Java backend yet. It is not loaded by the Thymeleaf templates; `js/` and `src/main/resources/static/js/` stay free of HTML and list data for the Java/Thymeleaf version. When you run the Spring Boot backend, the Thymeleaf templates use `fragments/` + `js/ui.js`, `js/tables.js`, `js/forms.js` and server-side controllers instead.

Preview locally with:

```text
node serve.js 8081
```

Then open `http://127.0.0.1:8081/` and sign in with any demo account, or open a page directly such as `http://127.0.0.1:8081/admin/teachers.html`. The preview pages also open directly from disk (`file://`). Port `8081` is used because `8080` is reserved for the Spring Boot backend.

## Demo accounts

| Role | Username | Password |
| --- | --- | --- |
| Admin | `admin` | `admin123` |
| Teacher | `teacher` | `teacher123` |
| Student | `student` | `student123` |

Seed these accounts (or equivalent) in the Java backend. The login template detects the role from the authenticated account; there is no role picker. The login page also has a **Create account** mode (`#openSignup` / `#signupForm`) that posts `name`, `email`, `username`, `password` and `role` to `/register`; new accounts can sign in immediately after creation.
