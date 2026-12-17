/* ORBIT — teacher sidebar and page files. */

const TEACHER_PAGE_FILES = {
  'teacher-position': 'teacher/position.html',
  'teacher-today': 'teacher/today.html',
  'teacher-upcoming': 'teacher/upcoming.html',
  'teacher-manage-attendance': 'teacher/manage-attendance.html',
  'teacher-attendance': 'teacher/attendance.html',
  'teacher-classes': 'teacher/classes.html',
  'teacher-students': 'teacher/students.html',
  'teacher-timetable': 'teacher/timetable.html',
  'teacher-requests': 'teacher/requests.html',
  'teacher-leave': 'teacher/leave.html',
  'teacher-leave-types': 'teacher/leave-types.html',
  'teacher-notifications': 'teacher/notifications.html'
};

function teacherNavGroups({ unread = 0, ownPending = 0 } = {}) {
  return [
    { label: '', items: [{ view: 'dashboard', label: 'Dashboard', icon: 'grid' }] },
    { label: 'Teaching', items: [{ view: 'teacher-today', label: 'Today’s schedule', icon: 'clock' }, { view: 'teacher-upcoming', label: 'Upcoming classes', icon: 'calendar' }, { view: 'teacher-manage-attendance', label: 'Manage attendance', icon: 'check-square' }, { view: 'teacher-attendance', label: 'Attendance history', icon: 'bar-chart' }, { view: 'teacher-classes', label: 'Classes & batches', icon: 'layers' }, { view: 'teacher-students', label: 'My students', icon: 'users' }] },
    { label: 'Schedule', items: [{ view: 'teacher-timetable', label: 'Timetable & meetings', icon: 'calendar' }] },
    { label: 'Requests', items: [{ view: 'teacher-leave', label: 'Leave & resignation', icon: 'inbox', badge: ownPending }, { view: 'teacher-requests', label: 'Request history', icon: 'file-text' }, { view: 'teacher-leave-types', label: 'Leave types', icon: 'info' }] },
    { label: 'Account', items: [{ view: 'teacher-position', label: 'Position status', icon: 'briefcase' }, { view: 'teacher-notifications', label: 'Notifications', icon: 'bell', badge: unread }] }
  ];
}
