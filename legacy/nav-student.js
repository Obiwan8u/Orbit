/* ORBIT — student sidebar and page files. */

const STUDENT_PAGE_FILES = {
  'student-profile': 'student/profile.html',
  'student-today': 'student/today.html',
  'student-attendance': 'student/attendance.html',
  'student-timetable': 'student/timetable.html',
  'student-leave': 'student/leave.html',
  'student-notifications': 'student/notifications.html'
};

function studentNavGroups({ unread = 0, studentPending = 0 } = {}) {
  return [
    { label: '', items: [{ view: 'dashboard', label: 'Dashboard', icon: 'grid' }] },
    { label: 'Learning', items: [{ view: 'student-profile', label: 'My profile', icon: 'user' }, { view: 'student-today', label: 'Today’s courses', icon: 'book-open' }, { view: 'student-attendance', label: 'My attendance', icon: 'check-square' }, { view: 'student-timetable', label: 'My timetable', icon: 'calendar' }] },
    { label: 'Workspace', items: [{ view: 'student-leave', label: 'Manage leave', icon: 'inbox', badge: studentPending }, { view: 'student-notifications', label: 'Notifications', icon: 'bell', badge: unread }] }
  ];
}
