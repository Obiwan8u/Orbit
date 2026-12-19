/* ORBIT — application shell, routing, access control and interactions. */
const ROUTES = {
  dashboard: { title: 'Dashboard', group: 'Overview', roles: ['ADMIN', 'TEACHER', 'STUDENT'] },
  'admin-teachers': { title: 'Teachers', group: 'People', roles: ['ADMIN'] },
  'admin-students': { title: 'Students', group: 'People', roles: ['ADMIN'] },
  'admin-batches': { title: 'Batches & courses', group: 'Academics', roles: ['ADMIN'] },
  'admin-timetable': { title: 'Timetable & meetings', group: 'Academics', roles: ['ADMIN'] },
  'admin-attendance': { title: 'Attendance details', group: 'Operations', roles: ['ADMIN'] },
  'admin-attendance-summary': { title: 'Attendance summary', group: 'Operations', roles: ['ADMIN'] },
  'admin-leave': { title: 'Leave', group: 'Operations', roles: ['ADMIN'] },
  'admin-notifications': { title: 'Notifications', group: 'Operations', roles: ['ADMIN'] },
  'admin-reports': { title: 'Reports & exports', group: 'Insights', roles: ['ADMIN'] },
  'teacher-position': { title: 'Position status', group: 'Account', roles: ['TEACHER'] },
  'teacher-today': { title: 'Today’s schedule', group: 'Teaching', roles: ['TEACHER'] },
  'teacher-upcoming': { title: 'Upcoming courses', group: 'Teaching', roles: ['TEACHER'] },
  'teacher-manage-attendance': { title: 'Manage attendance', group: 'Teaching', roles: ['TEACHER'] },
  'teacher-attendance': { title: 'Attendance history', group: 'Teaching', roles: ['TEACHER'] },
  'teacher-courses': { title: 'Courses & batches', group: 'Teaching', roles: ['TEACHER'] },
  'teacher-students': { title: 'My students', group: 'Teaching', roles: ['TEACHER'] },
  'teacher-timetable': { title: 'Timetable & meetings', group: 'Schedule', roles: ['TEACHER'] },
  'teacher-requests': { title: 'Request history', group: 'Requests', roles: ['TEACHER'] },
  'teacher-leave': { title: 'Leave', group: 'Requests', roles: ['TEACHER'] },
  'teacher-leave-types': { title: 'Leave types', group: 'Requests', roles: ['TEACHER'] },
  'teacher-notifications': { title: 'Notifications', group: 'Account', roles: ['TEACHER'] },
  'student-profile': { title: 'My profile', group: 'Learning', roles: ['STUDENT'] },
  'student-today': { title: 'Today’s courses', group: 'Learning', roles: ['STUDENT'] },
  'student-attendance': { title: 'My attendance', group: 'Learning', roles: ['STUDENT'] },
  'student-timetable': { title: 'My timetable', group: 'Learning', roles: ['STUDENT'] },
  'student-leave': { title: 'Manage leave', group: 'Workspace', roles: ['STUDENT'] },
  'student-notifications': { title: 'Notifications', group: 'Workspace', roles: ['STUDENT'] }
};
const VIEW_RENDERERS = {
  dashboard: () => isAdmin() ? adminDashboardView() : isTeacher() ? teacherDashboardView() : studentDashboardView(),
  'admin-teachers': adminTeachersView, 'admin-students': adminStudentsView, 'admin-batches': adminBatchesView,
  'admin-timetable': adminTimetableView, 'admin-attendance': adminAttendanceView, 'admin-attendance-summary': adminAttendanceSummaryView,
  'admin-leave': adminLeaveView, 'admin-notifications': adminNotificationsView, 'admin-reports': adminReportsView,
  'teacher-position': teacherPositionView, 'teacher-today': teacherTodayView, 'teacher-upcoming': teacherUpcomingView,
  'teacher-manage-attendance': teacherManageAttendanceView, 'teacher-attendance': teacherAttendanceView, 'teacher-courses': teacherCoursesView,
  'teacher-students': teacherStudentsView, 'teacher-requests': teacherRequestHistoryView, 'teacher-leave': teacherLeaveView,
  'teacher-leave-types': teacherLeaveTypesView, 'teacher-timetable': teacherTimetableView,
  'teacher-notifications': notificationsPage,
  'student-profile': studentProfileView, 'student-today': studentTodayView, 'student-attendance': studentAttendanceView,
  'student-timetable': studentTimetableView, 'student-leave': studentLeaveView, 'student-notifications': notificationsPage
};
let currentUser = null;
const TIMETABLE_ROUTES = ['admin-timetable', 'teacher-timetable', 'student-timetable'];
function roleTimetableRoute() {
  if (isAdmin()) return 'admin-timetable';
  if (isTeacher()) return 'teacher-timetable';
  return 'student-timetable';
}
function routeFromLocation() {
  const hashView = location.hash.replace(/^#\/?/, '');
  if (hashView) return hashView;
  if (location.protocol === 'file:') return '';
  const pathView = decodeURIComponent(location.pathname).replace(/^\/+|\/+$/g, '').replace(/\.html?$/i, '');
  return pathView === 'index' ? '' : pathView;
}
function resolveView(view) {
  const raw = String(view || '').trim().replace(/^#\/?/, '').replace(/\/+$/, '');
  if (!raw) return 'dashboard';
  if (['timetable', 'meetings', 'schedule'].includes(raw)) return roleTimetableRoute();
  if (TIMETABLE_ROUTES.includes(raw) && !ROUTES[raw]?.roles.includes(currentUser?.role)) return roleTimetableRoute();
  return raw;
}
let currentView = 'dashboard';
let lastFocusedElement = null;
const ui = {
  view: 'dashboard', noticeFilter: 'all',
  studentAttendanceRange: 'month', studentTimetableMode: 'week',
  teacherAttendanceTab: 'self', teacherCourseFilter: '', teacherAttendanceDate: '', teacherTimetableMode: 'week',
  manageCourseId: '', manageDate: dateOffset(0),
  adminLeaveTab: 'leave', adminAttDate: dateOffset(0), adminAttRole: 'ALL', adminAttBatch: 'ALL', adminAttCourse: 'ALL', adminAttStatus: 'ALL',
  adminNoticeFilter: 'ALL', adminTimetableCourse: '',
  sidebarCollapsed: safeLocal.get('orbit.sidebar') === 'collapsed'
};
const state = { formConfig: null, customSubmit: null, confirmResolver: null, onModalClose: null, modalOpen: false };

function isAdmin() { return currentUser?.role === 'ADMIN'; }
function isTeacher() { return currentUser?.role === 'TEACHER'; }
function isStudent() { return currentUser?.role === 'STUDENT'; }
function iconForRole(role) { return role === 'ADMIN' ? 'shield' : role === 'TEACHER' ? 'briefcase' : 'graduation-cap'; }
function roleHome(role = currentUser?.role) { return role === 'STUDENT' ? 'student-profile' : role === 'TEACHER' ? 'teacher-position' : 'dashboard'; }
function dashboardTitle() { return isAdmin() ? 'Overview' : isTeacher() ? 'Teacher dashboard' : 'Student dashboard'; }

/* Role page files: each sidebar item opens its own HTML entry point. */
const PAGE_FILES = {
  ...(typeof ADMIN_PAGE_FILES !== 'undefined' ? ADMIN_PAGE_FILES : {}),
  ...(typeof TEACHER_PAGE_FILES !== 'undefined' ? TEACHER_PAGE_FILES : {}),
  ...(typeof STUDENT_PAGE_FILES !== 'undefined' ? STUDENT_PAGE_FILES : {})
};
function roleFolder(role = currentUser?.role) { return role === 'TEACHER' ? 'teacher' : role === 'STUDENT' ? 'student' : 'admin'; }
function appRoot() { return /(?:^|\/)(?:admin|teacher|student)\/[^/]*$/.test(location.pathname) ? '../' : ''; }
function pageHref(view) {
  if (view === 'dashboard') return `${appRoot()}${roleFolder()}/index.html`;
  const page = PAGE_FILES[view];
  return page ? `${appRoot()}${page}` : `#/${view}`;
}

function navGroups() {
  if (!currentUser) return [];
  const unread = unreadFor(currentUser);
  if (isAdmin()) return adminNavGroups({ unread, pending: pendingApprovals() });
  if (isTeacher()) {
    const teacher = currentTeacher();
    const ownPending = teacher ? requestHistoryFor(teacher.id).filter(item => item.status === 'PENDING').length : 0;
    return teacherNavGroups({ unread, ownPending });
  }
  const student = currentStudent();
  const studentPending = student ? data.leaves.filter(item => item.personId === student.id && item.status === 'PENDING').length : 0;
  return studentNavGroups({ unread, studentPending });
}

function renderNavigation() {
  const groups = navGroups();
  $('#mainNav').innerHTML = groups.map(group => `<div class="nav-section">${group.label ? `<p class="nav-label">${escapeHtml(group.label)}</p>` : ''}${group.items.map(item => `<a class="nav-item ${currentView === item.view ? 'active' : ''}" href="${escapeHtml(pageHref(item.view))}" title="${escapeHtml(item.label)}" ${currentView === item.view ? 'aria-current="page"' : ''}><span class="nav-icon">${icon(item.icon)}</span><span class="nav-text">${escapeHtml(item.label)}</span>${item.badge ? `<span class="nav-badge">${item.badge > 99 ? '99+' : item.badge}</span>` : ''}</a>`).join('')}</div>`).join('');
}
function updateShell() {
  const route = ROUTES[currentView] || ROUTES.dashboard; const title = currentView === 'dashboard' ? dashboardTitle() : route.title;
  const unread = unreadFor(currentUser);
  $('#pageTitle').textContent = title;
  $('#breadcrumbs').innerHTML = `<span>${escapeHtml(route.group)}</span>${icon('chevron-right')}<span class="current">${escapeHtml(title)}</span>`;
  $('#topbarDate').textContent = new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date());
  $('#topNotificationBadge').textContent = unread > 99 ? '99+' : unread;
  $('#topNotificationBadge').style.display = unread ? '' : 'none';
  $('#sidebarUser').innerHTML = `<a class="sidebar-user-link" href="#/${roleHome()}" title="Open my profile"><span class="avatar tone-${avatarTone(currentUser.name)}">${initials(currentUser.name)}</span><span class="user-copy"><b>${escapeHtml(currentUser.name)}</b><small>${formatRole(currentUser.role)}</small></span></a><button class="icon-btn sidebar-logout" data-action="logout" title="Sign out" aria-label="Sign out">${icon('log-out')}</button>`;
  $('#profileButton').innerHTML = `<span class="avatar tone-${avatarTone(currentUser.name)}">${initials(currentUser.name)}</span><span class="profile-button-copy"><b>${escapeHtml(currentUser.name)}</b><small>${formatRole(currentUser.role)}</small></span>${icon('chevron-down')}`;
  $('#profileMenu').innerHTML = `<div class="menu-profile"><span class="avatar tone-${avatarTone(currentUser.name)}">${initials(currentUser.name)}</span><div><b>${escapeHtml(currentUser.name)}</b><small>${escapeHtml(currentUser.email)}</small></div></div><div class="menu-divider"></div><button class="menu-item" data-action="open-account">${icon('user')}Account details</button><a class="menu-item" href="#/${roleHome()}">${icon(iconForRole(currentUser.role))}My ${isAdmin() ? 'dashboard' : isTeacher() ? 'position' : 'profile'}</a>${isAdmin() ? `<button class="menu-item" data-action="reset-demo">${icon('refresh')}Reset demo data</button>` : ''}<div class="menu-divider"></div><button class="menu-item danger" data-action="logout">${icon('log-out')}Sign out</button>`;
  $('#quickMenu').innerHTML = quickMenuMarkup();
  renderNavigation(); updateThemeButton(); applySidebarState(); document.title = `${title} · Orbit`;
}
function quickMenuMarkup() {
  if (isAdmin()) return `<p class="menu-label">Quick actions</p><button class="menu-item" data-action="add-teacher">${icon('user-plus')}Add teacher</button><button class="menu-item" data-action="add-student">${icon('graduation-cap')}Register student</button><button class="menu-item" data-action="add-course">${icon('layers')}Create course</button><button class="menu-item" data-action="compose-notification">${icon('send')}Publish announcement</button>`;
  if (isTeacher()) return `<p class="menu-label">Teaching actions</p><button class="menu-item" data-action="add-student">${icon('user-plus')}Add student</button><button class="menu-item" data-action="request-leave">${icon('calendar')}Request leave</button><a class="menu-item" href="#/teacher-manage-attendance">${icon('check-square')}Manage attendance</a><a class="menu-item" href="#/teacher-timetable">${icon('calendar')}View timetable</a>`;
  return `<p class="menu-label">Shortcuts</p><button class="menu-item" data-action="request-leave">${icon('calendar')}Request leave</button><a class="menu-item" href="#/student-timetable">${icon('calendar')}View timetable</a><a class="menu-item" href="#/student-attendance">${icon('check-square')}My attendance</a><a class="menu-item" href="#/student-profile">${icon('user')}My profile</a>`;
}

function render() {
  if (!currentUser) return;
  const route = ROUTES[ui.view];
  if (!route || !route.roles.includes(currentUser.role)) { ui.view = 'dashboard'; currentView = 'dashboard'; }
  currentView = ui.view;
  if (currentView === 'admin-timetable' && !ui.adminTimetableCourse) ui.adminTimetableCourse = data.courses[0]?.id || '';
  if (currentView === 'teacher-manage-attendance' && isTeacher() && !ui.manageCourseId) ui.manageCourseId = assignedCourses(currentTeacher())[0]?.id || '';
  if (currentView === 'teacher-attendance' && isTeacher() && !ui.teacherCourseFilter) ui.teacherCourseFilter = assignedCourses(currentTeacher())[0]?.id || '';
  const renderer = VIEW_RENDERERS[currentView] || VIEW_RENDERERS.dashboard;
  content.innerHTML = renderer();
  applyAllTableFilters();
  updateShell();
}
function navigate(view, options = {}) {
  if (!currentUser) return;
  if (!ROUTES[view] || !ROUTES[view].roles.includes(currentUser.role)) { showToast('You do not have permission to open that page.', 'error'); view = 'dashboard'; }
  ui.view = view; closeAllMenus();
  if (location.hash !== `#/${view}`) {
    if (options.replace) { history.replaceState(null, '', `#/${view}`); currentView = view; render(); }
    else { location.hash = `#/${view}`; return; }
  } else { currentView = view; render(); }
  if (options.scroll !== false) { window.scrollTo({ top: 0, behavior: 'smooth' }); content.focus({ preventScroll: true }); }
  closeMobileSidebar();
}
function handleRoute() {
  if (!currentUser) return;
  const view = resolveView(routeFromLocation());
  if (!ROUTES[view] || !ROUTES[view].roles.includes(currentUser.role)) {
    history.replaceState(null, '', '#/dashboard'); ui.view = 'dashboard'; currentView = 'dashboard'; render(); window.scrollTo(0, 0); return;
  }
  if (location.hash !== `#/${view}`) history.replaceState(null, '', `#/${view}`);
  ui.view = view; currentView = view; render(); closeMobileSidebar(); closeAllMenus(); window.scrollTo(0, 0); content.focus({ preventScroll: true });
}

function showToast(message, type = 'success', title = '') {
  const toast = document.createElement('div'); toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icon(type === 'error' ? 'alert-circle' : type === 'info' ? 'info' : 'check-circle')}</span><div>${title ? `<b>${escapeHtml(title)}</b>` : ''}<p>${escapeHtml(message)}</p></div><button class="toast-close" aria-label="Dismiss">${icon('x')}</button>`;
  toast.querySelector('.toast-close').addEventListener('click', () => toast.remove());
  $('#toastRegion').append(toast); setTimeout(() => toast.classList.add('show'), 20); setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 250); }, 3800);
}

/* ---------- Modal helpers ---------- */
function showModal({ title, subtitle = '', body, footer = '', size = '', dismissible = true }) {
  lastFocusedElement = document.activeElement;
  $('#modal').className = `modal ${size}`;
  $('#modal').innerHTML = `<div class="modal-header"><div><h2 id="modalTitle">${escapeHtml(title)}</h2>${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ''}</div>${dismissible ? `<button class="modal-close" data-close-modal aria-label="Close dialog">${icon('x')}</button>` : ''}</div><div class="modal-content">${body}</div>${footer ? `<div class="modal-footer">${footer}</div>` : ''}`;
  $('#modalBackdrop').classList.remove('hidden'); document.body.classList.add('modal-open'); state.modalOpen = true;
  setTimeout(() => { const first = $('#modal').querySelector('input:not([type="hidden"]), select, textarea, button:not(.modal-close)'); first?.focus(); }, 30);
}
function closeModal() {
  const resolver = state.confirmResolver; state.confirmResolver = null;
  $('#modalBackdrop').classList.add('hidden'); $('#modal').innerHTML = ''; document.body.classList.remove('modal-open');
  state.modalOpen = false; state.formConfig = null; state.customSubmit = null;
  if (resolver) resolver(false);
  if (lastFocusedElement?.focus) setTimeout(() => lastFocusedElement.focus(), 20);
}
function openFormModal(config) { state.confirmResolver = null; state.formConfig = config; state.customSubmit = null; showModal({ title: config.title, subtitle: config.subtitle, body: formMarkup(config), size: config.size || '', dismissible: true }); }
function askConfirm({ title, message, confirmLabel = 'Confirm', tone = 'primary', details = '' }) {
  return new Promise(resolve => {
    state.confirmResolver = resolve; state.formConfig = null; state.customSubmit = null;
    showModal({
      title, subtitle: '', body: `<div class="confirm-body"><span class="confirm-icon ${tone}">${icon(tone === 'danger' ? 'alert-circle' : 'info')}</span><div><p>${escapeHtml(message)}</p>${details ? `<div class="confirm-details">${details}</div>` : ''}</div></div>`,
      footer: `<button class="btn btn-secondary" data-close-modal>Cancel</button><button class="btn btn-${tone === 'danger' ? 'danger' : 'primary'}" data-confirm-choice="yes">${escapeHtml(confirmLabel)}</button>`
    });
  });
}
function settleConfirm(value) { const resolver = state.confirmResolver; state.confirmResolver = null; closeModal(); resolver?.(value); }
function openCustomFormModal({ title, subtitle = '', body, onSubmit, size = '' }) {
  state.formConfig = null; state.confirmResolver = null; state.customSubmit = onSubmit;
  showModal({ title, subtitle, body, size, dismissible: true });
}

/* ---------- Global search ---------- */
function flattenNav() { return navGroups().flatMap(group => group.items.map(item => ({ ...item, group: group.label }))); }
function searchResults(query) {
  const q = query.trim().toLowerCase(); const results = { pages: [], records: [], schedule: [] };
  flattenNav().forEach(item => { if (!q || item.label.toLowerCase().includes(q)) results.pages.push({ type: 'page', view: item.view, label: item.label, meta: item.group || 'Workspace', icon: item.icon }); });
  if (q) {
    if (isAdmin()) {
      data.teachers.filter(item => `${item.name} ${item.id} ${item.email} ${item.department}`.toLowerCase().includes(q)).slice(0, 4).forEach(item => results.records.push({ type: 'teacher', id: item.id, label: item.name, meta: `${item.title} · ${item.department}`, icon: 'users' }));
      data.students.filter(item => `${item.name} ${item.id} ${item.email} ${item.courseName}`.toLowerCase().includes(q)).slice(0, 4).forEach(item => results.records.push({ type: 'student', id: item.id, label: item.name, meta: `${item.id} · ${item.courseName}`, icon: 'graduation-cap' }));
      data.courses.filter(item => `${item.name} ${item.teacher} ${item.room}`.toLowerCase().includes(q)).slice(0, 3).forEach(item => results.records.push({ type: 'course', id: item.id, label: item.name, meta: `${item.teacher} · ${studentsInCourse(item.id).length} students`, icon: 'layers' }));
    } else if (isTeacher()) {
      const teacher = currentTeacher();
      assignedStudents(teacher).filter(item => `${item.name} ${item.id} ${item.email} ${item.courseName}`.toLowerCase().includes(q)).slice(0, 5).forEach(item => results.records.push({ type: 'student', id: item.id, label: item.name, meta: `${item.id} · ${item.courseName}`, icon: 'graduation-cap' }));
      assignedCourses(teacher).filter(item => `${item.name} ${item.room}`.toLowerCase().includes(q)).slice(0, 3).forEach(item => results.records.push({ type: 'course', id: item.id, label: item.name, meta: `${studentsInCourse(item.id).length} students · Room ${item.room}`, icon: 'layers' }));
      sessionsFor({ teacherId: teacher?.id }).filter(item => `${item.subject} ${item.courseName} ${item.room}`.toLowerCase().includes(q)).slice(0, 4).forEach(item => results.schedule.push({ type: 'session', label: item.subject, meta: `${DAY_LABELS[item.day]} ${timeLabel(item.start)} · ${item.courseName}`, icon: 'clock' }));
    } else {
      const student = currentStudent(); const cls = courseOfStudent(student);
      sessionsFor({ courseId: cls?.id }).filter(item => `${item.subject} ${item.teacher} ${item.room}`.toLowerCase().includes(q)).slice(0, 5).forEach(item => results.schedule.push({ type: 'session', label: item.subject, meta: `${DAY_LABELS[item.day]} ${timeLabel(item.start)} · ${item.teacher}`, icon: 'clock' }));
    }
  }
  return results;
}
function renderSearchResults(query) {
  const box = $('#searchResults'); const results = searchResults(query); const total = results.pages.length + results.records.length + results.schedule.length;
  if (!total) { box.innerHTML = `<div class="search-empty">${icon('search')}<div><b>No matches for “${escapeHtml(query)}”</b><span>Try a name, course, subject or page title.</span></div></div>`; box.classList.remove('hidden'); return; }
  const group = (label, items) => items.length ? `<div class="search-group"><p>${label}</p>${items.map(item => `<button class="search-result" data-search-type="${item.type}" data-view="${item.view || ''}" data-id="${item.id || ''}"><span class="search-result-icon">${icon(item.icon)}</span><span class="search-result-copy"><b>${escapeHtml(item.label)}</b><small>${escapeHtml(item.meta)}</small></span>${icon('arrow-up-right')}</button>`).join('')}</div>` : '';
  box.innerHTML = group('Pages', results.pages) + group('People & courses', results.records) + group('Schedule', results.schedule);
  box.classList.remove('hidden');
}
function clearSearch() { $('#globalSearch').value = ''; $('#searchResults').classList.add('hidden'); $('.topbar')?.classList.remove('search-open'); }
function closeAllMenus() { $('#profileMenu').classList.add('hidden'); $('#quickMenu').classList.add('hidden'); $('#searchResults').classList.add('hidden'); }
function toggleSidebar() {
  if (window.innerWidth <= 1024) { const open = $('#sidebar').classList.toggle('open'); $('#sidebarScrim').classList.toggle('show', open); document.body.classList.toggle('drawer-open', open); }
  else { ui.sidebarCollapsed = !ui.sidebarCollapsed; safeLocal.set('orbit.sidebar', ui.sidebarCollapsed ? 'collapsed' : 'expanded'); applySidebarState(); }
}
function applySidebarState() { $('#appShell').classList.toggle('sidebar-collapsed', ui.sidebarCollapsed); }
function closeMobileSidebar() { $('#sidebar').classList.remove('open'); $('#sidebarScrim').classList.remove('show'); document.body.classList.remove('drawer-open'); }
function updateThemeButton() { $('#themeToggle').innerHTML = icon(document.documentElement.classList.contains('dark') ? 'sun' : 'moon'); }

/* ---------- Auth ---------- */
let selectedRole = 'ADMIN';
function enterApp(user, options = {}) {
  currentUser = user; safeSession.set(SESSION_KEY, user.id);
  document.documentElement.classList.add('orbit-authed');
  if (window.ORBIT_PAGE_ROLE && user.role !== window.ORBIT_PAGE_ROLE) {
    location.href = `${appRoot()}${roleFolder(user.role)}/index.html`;
    return;
  }
  $('#loginScreen').classList.add('hidden'); $('#appShell').classList.remove('hidden');
  if (isAdmin() && !ui.adminTimetableCourse) ui.adminTimetableCourse = data.courses[0]?.id || '';
  if (isTeacher() && !ui.manageCourseId) ui.manageCourseId = assignedCourses(currentTeacher())[0]?.id || '';
  if (isTeacher() && !ui.teacherCourseFilter) ui.teacherCourseFilter = assignedCourses(currentTeacher())[0]?.id || '';
  const hashView = resolveView(routeFromLocation());
  if (!ROUTES[hashView] || !ROUTES[hashView].roles.includes(user.role)) history.replaceState(null, '', '#/dashboard');
  else history.replaceState(null, '', `#/${hashView}`);
  // A pre-rendered page file already contains this view's HTML, so keep it on boot
  // and only refresh the small dynamic slots. Interactions still call render().
  const staticView = document.body.dataset.orbitStatic;
  const staticUser = document.body.dataset.orbitUserId;
  const canHydrate = options.hydrate && staticView && staticView === hashView && staticUser === user.id && content.children.length > 0;
  if (canHydrate) {
    ui.view = hashView; currentView = hashView;
    $('#topbarDate').textContent = new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date());
    const unread = unreadFor(user);
    $('#topNotificationBadge').textContent = unread > 99 ? '99+' : unread;
    $('#topNotificationBadge').style.display = unread ? '' : 'none';
    applySidebarState(); updateThemeButton();
  } else {
    updateShell(); handleRoute();
  }
}
function logout() {
  safeSession.remove(SESSION_KEY); currentUser = null; closeModal(); closeMobileSidebar(); closeAllMenus();
  document.documentElement.classList.remove('orbit-authed');
  $('#appShell').classList.add('hidden'); $('#loginScreen').classList.remove('hidden'); $('#loginForm').reset(); $('#loginError').textContent = '';
  if ($('#signupForm')) $('#signupForm').reset();
  if (window.setAuthMode) window.setAuthMode('signin');
  history.replaceState(null, '', location.pathname);
}
function resetDemoData() {
  data = buildSeed(); save();
  currentUser = data.users.find(user => user.id === currentUser?.id) || data.users.find(user => user.role === currentUser?.role) || data.users[0];
  safeSession.set(SESSION_KEY, currentUser.id);
  ui.view = 'dashboard'; history.replaceState(null, '', '#/dashboard'); currentView = 'dashboard'; closeAllMenus(); render(); showToast('Demo data has been restored.', 'success');
}

/* ---------- Event wiring ---------- */
function handleActionClick(element, event) {
  const viewElement = element.closest('[data-view]');
  if (viewElement) { event.preventDefault(); navigate(viewElement.dataset.view); return true; }
  const actionElement = element.closest('[data-action]'); if (!actionElement) return false;
  event.preventDefault(); const { action, id, decision, type, audience } = actionElement.dataset;
  if (action === 'set-ui') { ui[actionElement.dataset.key] = actionElement.dataset.value; render(); return true; }
  if (action === 'mark-status') {
    const row = actionElement.closest('[data-attendance-row]'); if (!row) return true;
    row.querySelectorAll('.status-choice').forEach(button => button.classList.remove('active')); actionElement.classList.add('active'); return true;
  }
  const fn = ACTIONS[action]; if (fn) fn({ id, decision, type, audience, element: actionElement, event }); else showToast('That action is not available yet.', 'info');
  closeAllMenus(); return true;
}
document.addEventListener('DOMContentLoaded', () => {
  const bootRoute = location.hash ? routeFromLocation() : (window.ORBIT_INITIAL_VIEW || routeFromLocation());
  if (bootRoute && !location.hash) history.replaceState(null, '', `#/${bootRoute}`);
  if (safeLocal.get('orbit.theme') === 'dark') document.documentElement.classList.add('dark');
  updateThemeButton(); applySidebarState();
  $('#topbarDate').textContent = new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date());

  $('#rolePicker').addEventListener('click', event => { const button = event.target.closest('[data-role]'); if (!button) return; selectedRole = button.dataset.role; $$('.role-choice').forEach(item => item.classList.toggle('active', item === button)); $('#loginError').textContent = ''; });
  $('#loginForm').addEventListener('submit', event => {
    event.preventDefault(); const usernameInput = $('#loginUsername').value.trim().toLowerCase(); const password = $('#loginPassword').value;
    const username = usernameInput === 'employee' ? 'teacher' : usernameInput;
    if (!username || !password) { $('#loginError').textContent = 'Enter your username and password to continue.'; return; }
    const user = data.users.find(item => item.username.toLowerCase() === username && item.password === password && item.role === selectedRole);
    if (!user) { $('#loginError').textContent = 'Those details do not match the selected account type.'; return; }
    enterApp(user);
  });
  const signupForm = $('#signupForm');
  signupForm?.addEventListener('submit', event => {
    event.preventDefault();
    const name = $('#signupName').value.trim();
    const email = $('#signupEmail').value.trim().toLowerCase();
    const username = $('#signupUsername').value.trim().toLowerCase();
    const passwordInput = $('#signupPassword').value;
    const role = $('#signupRole').value;
    const errorNode = $('#signupError');
    const fail = message => { if (errorNode) errorNode.textContent = message; return false; };
    if (errorNode) errorNode.textContent = '';
    if (!name || !email || !username || !passwordInput) return fail('Complete all fields to create your account.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Enter a valid email address.');
    if (!/^[a-z0-9._-]{3,}$/.test(username)) return fail('Username must be at least 3 characters using letters, numbers, dots, dashes or underscores.');
    if (passwordInput.length < 6) return fail('Password must be at least 6 characters.');
    if (!['ADMIN', 'TEACHER', 'STUDENT'].includes(role)) return fail('Choose a valid account type.');
    if (data.users.some(item => String(item.username || '').toLowerCase() === username)) return fail('That username is already taken.');
    if (data.users.some(item => String(item.email || '').toLowerCase() === email) || data.teachers.some(item => String(item.email || '').toLowerCase() === email) || data.students.some(item => String(item.email || '').toLowerCase() === email)) return fail('That email address is already registered.');
    const userId = `u-${role.toLowerCase()}-${Date.now()}`;
    const user = { id: userId, username, password: passwordInput, role, name, email };
    data.users.push(user);
    const today = dateOffset(0);
    if (role === 'TEACHER') {
      data.teachers.push({ id: nextRecordId('TCH', data.teachers), userId, name, email, phone: '', address: 'Not provided', department: 'General', title: 'Instructor', specialization: 'General', type: 'PERMANENT', status: 'ACTIVE', start: today, end: '', personType: 'TEACHER', teacher: true, createdAt: new Date().toISOString() });
    } else if (role === 'STUDENT') {
      const cls = data.courses.find(item => item.status !== 'INACTIVE' && studentsInCourse(item.id).length < Number(item.capacity || 0)) || data.courses[0] || null;
      data.students.push({ id: nextRecordId('STU', data.students), userId, name, email, phone: '', address: 'Not provided', guardian: 'Not provided', courseId: cls?.id || '', courseName: cls?.name || 'Unassigned', batchId: cls?.batchId || '', admission: today, status: 'ACTIVE', personType: 'STUDENT', createdAt: new Date().toISOString() });
    }
    save();
    signupForm.reset();
    if (errorNode) errorNode.textContent = '';
    enterApp(user);
    showToast(`Welcome to Orbit, ${name.split(' ')[0]}! Your account is ready.`, 'success');
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('#profileMenu, #quickMenu, #sidebarUser')) return;
    handleActionClick(event.target, event);
  });
  $('#menuButton').addEventListener('click', toggleSidebar);
  $('#mainNav').addEventListener('click', event => { if (event.target.closest('a.nav-item')) closeMobileSidebar(); });
  $('#sidebarClose').addEventListener('click', closeMobileSidebar);
  $('#sidebarScrim').addEventListener('click', closeMobileSidebar);
  $('#themeToggle').addEventListener('click', () => { document.documentElement.classList.toggle('dark'); safeLocal.set('orbit.theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light'); updateThemeButton(); });
  $('#notificationButton').addEventListener('click', () => navigate(isAdmin() ? 'admin-notifications' : isTeacher() ? 'teacher-notifications' : 'student-notifications'));
  $('#quickAdd').addEventListener('click', event => { event.stopPropagation(); $('#quickMenu').classList.toggle('hidden'); $('#profileMenu').classList.add('hidden'); });
  $('#profileButton').addEventListener('click', event => { event.stopPropagation(); $('#profileMenu').classList.toggle('hidden'); $('#quickMenu').classList.add('hidden'); });
  $('#mobileSearchToggle').addEventListener('click', () => { $('.topbar').classList.add('search-open'); $('#globalSearch').focus(); renderSearchResults(''); });
  $('#globalSearch').addEventListener('input', event => renderSearchResults(event.target.value));
  $('#globalSearch').addEventListener('focus', event => renderSearchResults(event.target.value));
  $('#globalSearch').addEventListener('keydown', event => { if (event.key === 'Escape') { clearSearch(); event.target.blur(); } if (event.key === 'Enter') { const first = $('#searchResults .search-result'); if (first) { event.preventDefault(); first.click(); } } });
  $('#searchResults').addEventListener('click', event => {
    const result = event.target.closest('[data-search-type]'); if (!result) return;
    const { searchType, id, view } = result.dataset;
    if (searchType === 'page') navigate(view); else if (searchType === 'teacher') { clearSearch(); openTeacherDetail(id); } else if (searchType === 'student') { clearSearch(); openStudentDetail(id); } else if (searchType === 'course') { clearSearch(); navigate(isAdmin() ? 'admin-batches' : 'teacher-courses'); } else if (searchType === 'session') { clearSearch(); navigate(isAdmin() ? 'admin-timetable' : isTeacher() ? 'teacher-timetable' : 'student-timetable'); }
    clearSearch();
  });
  document.addEventListener('click', event => { if (!event.target.closest('.profile-wrap')) $('#profileMenu').classList.add('hidden'); if (!event.target.closest('#quickAdd') && !event.target.closest('#quickMenu')) $('#quickMenu').classList.add('hidden'); if (!event.target.closest('.topbar-search') && !event.target.closest('#mobileSearchToggle')) closeSearchBox(); });
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); $('#globalSearch').focus(); $('#globalSearch').select(); }
    if (event.key === 'Escape') { if (state.modalOpen) closeModal(); else { closeAllMenus(); closeSearchBox(); closeMobileSidebar(); } }
  });
  content.addEventListener('click', event => { handleActionClick(event.target, event); });
  content.addEventListener('change', event => {
    const uiControl = event.target.closest('[data-ui-key]'); if (uiControl) { ui[uiControl.dataset.uiKey] = uiControl.value; render(); return; }
    const filter = event.target.closest('[data-table-filter]'); if (filter) applyTableFilter(filter.closest('table') || $(`[data-table="${filter.dataset.tableFilter}"]`));
  });
  content.addEventListener('input', event => { const search = event.target.closest('[data-table-search]'); if (search) applyTableFilter($(`[data-table="${search.dataset.tableSearch}"]`)); });
  $('#modal').addEventListener('click', event => {
    if (event.target.closest('[data-close-modal]')) { closeModal(); return; }
    const confirmChoice = event.target.closest('[data-confirm-choice]'); if (confirmChoice) { settleConfirm(confirmChoice.dataset.confirmChoice === 'yes'); return; }
    const viewElement = event.target.closest('[data-view]'); if (viewElement) { closeModal(); navigate(viewElement.dataset.view); return; }
    const actionElement = event.target.closest('[data-action]'); if (actionElement) { event.preventDefault(); const { action, id, decision, type, audience } = actionElement.dataset; if (action === 'set-ui') { ui[actionElement.dataset.key] = actionElement.dataset.value; render(); return; } const fn = ACTIONS[action]; if (fn) fn({ id, decision, type, audience, element: actionElement, event }); }
  });
  $('#modal').addEventListener('submit', async event => {
    const form = event.target; const formId = form.getAttribute('id'); if (formId !== 'orbitForm' && !state.customSubmit) return; event.preventDefault();
    if (formId === 'orbitForm' && state.formConfig) {
      const config = state.formConfig; const values = validateFields(form, config.fields); if (!values) return;
      let result; try { result = await config.onSubmit(values, form); } catch (error) { console.error(error); showToast('Something went wrong while saving.', 'error'); return; }
      if (result && result.error) { if (result.field) setFieldError(form, result.field, result.error); showToast(result.error, 'error'); return; }
      if (result === false) return;
      closeModal(); showToast(result?.message || config.success || 'Changes saved.', 'success'); render(); return;
    }
    if (state.customSubmit) { try { await state.customSubmit(form); } catch (error) { console.error(error); showToast('Something went wrong while saving.', 'error'); } }
  });
  $('#modalBackdrop').addEventListener('click', event => { if (event.target === $('#modalBackdrop')) closeModal(); });
  window.addEventListener('hashchange', handleRoute);
  window.addEventListener('resize', () => { if (window.innerWidth > 1024) closeMobileSidebar(); });
  $('#sidebarScrim').addEventListener('click', closeMobileSidebar);
  const savedUserId = safeSession.get(SESSION_KEY);
  if (savedUserId) {
    const user = data.users.find(item => item.id === savedUserId);
    if (user) enterApp(user, { hydrate: true });
    else document.documentElement.classList.remove('orbit-authed');
  } else {
    document.documentElement.classList.remove('orbit-authed');
  }
});
function closeSearchBox() { $('#searchResults').classList.add('hidden'); $('.topbar')?.classList.remove('search-open'); }
