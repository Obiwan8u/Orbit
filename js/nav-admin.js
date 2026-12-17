/* ORBIT — administrator sidebar and page files. */

const ADMIN_PAGE_FILES = {
  'admin-teachers': 'admin/teachers.html',
  'admin-students': 'admin/students.html',
  'admin-batches': 'admin/batchandcourses.html',
  'admin-timetable': 'admin/timetable.html',
  'admin-attendance': 'admin/attendance.html',
  'admin-attendance-summary': 'admin/attendance-summary.html',
  'admin-leave': 'admin/leave.html',
  'admin-notifications': 'admin/notifications.html',
  'admin-reports': 'admin/reports.html'
};

function adminNavGroups({ unread = 0, pending = 0 } = {}) {
  return [
    { label: '', items: [{ view: 'dashboard', label: 'Overview', icon: 'grid' }] },
    { label: 'People', items: [{ view: 'admin-teachers', label: 'Teachers', icon: 'users' }, { view: 'admin-students', label: 'Students', icon: 'graduation-cap' }] },
    { label: 'Academics', items: [{ view: 'admin-batches', label: 'Batches & classes', icon: 'layers' }, { view: 'admin-timetable', label: 'Timetable & meetings', icon: 'calendar' }] },
    { label: 'Operations', items: [{ view: 'admin-attendance', label: 'Attendance details', icon: 'check-square' }, { view: 'admin-attendance-summary', label: 'Attendance summary', icon: 'pie-chart' }, { view: 'admin-leave', label: 'Leave & resignation', icon: 'inbox', badge: pending }, { view: 'admin-notifications', label: 'Notifications', icon: 'bell', badge: unread }] },
    { label: 'Insights', items: [{ view: 'admin-reports', label: 'Reports & exports', icon: 'file-text' }] }
  ];
}
