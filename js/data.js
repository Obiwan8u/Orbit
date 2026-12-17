/* ORBIT — shared data model, demo seed, migrations and derived helpers.
   Frontend-only prototype. All persistence stays in localStorage. */
const STORAGE_KEY = 'orbit.frontend.v1';
const SESSION_KEY = 'orbit.session.v1';
const SCHEMA_VERSION = 3;
const safeLocal = {
  get(key, fallback = null) { try { const value = localStorage.getItem(key); return value === null ? fallback : value; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, value); return true; } catch { return false; } },
  remove(key) { try { localStorage.removeItem(key); } catch {} }
};
const safeSession = {
  get(key, fallback = null) { try { const value = sessionStorage.getItem(key); return value === null ? fallback : value; } catch { return fallback; } },
  set(key, value) { try { sessionStorage.setItem(key, value); return true; } catch { return false; } },
  remove(key) { try { sessionStorage.removeItem(key); } catch {} }
};
const SCHOOL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const DAY_LABELS = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
const PERIODS = [
  { start: '09:00', end: '09:45' },
  { start: '10:00', end: '10:45' },
  { start: '11:00', end: '11:45' },
  { start: '12:30', end: '13:15' },
  { start: '14:00', end: '14:45' }
];
const LEAVE_TYPES = [
  { id: 'ANNUAL', name: 'Annual leave', days: 12, icon: 'calendar', tone: 'indigo', description: 'Planned time away for rest, travel or personal commitments.', policy: 'Submit at least three working days in advance where possible.' },
  { id: 'MEDICAL', name: 'Medical leave', days: 10, icon: 'heart', tone: 'teal', description: 'Time off for illness, recovery or medical appointments.', policy: 'A medical certificate may be requested for absences longer than two days.' },
  { id: 'PERSONAL', name: 'Personal leave', days: 5, icon: 'user', tone: 'amber', description: 'Short notice leave for urgent personal matters.', policy: 'Approval depends on cover availability and the academic calendar.' }
];
const CLASS_ID_MIGRATION = { 'CLS-10A': 'CLS-FE-A', 'CLS-9B': 'CLS-FE-B', 'CLS-8A': 'CLS-IP-A' };
const BATCH_ID_MIGRATION = { 'BAT-10': 'BAT-FE', 'BAT-9': 'BAT-FE', 'BAT-8': 'BAT-IP' };
function remapTrackName(value) {
  return String(value || '')
    .replace(/^Grade\s*10\b/i, 'FE')
    .replace(/^Grade\s*9\b/i, 'FE')
    .replace(/^Grade\s*8\b/i, 'IP')
    .replace(/^Grade\s*11\b/i, 'IP');
}

function pad2(value) { return String(value).padStart(2, '0'); }
function toISODate(date) { return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`; }
function dateOffset(days) { const date = new Date(); date.setDate(date.getDate() + days); return toISODate(date); }
function isoOffset(days, hour = 9, minute = 0) { const date = new Date(); date.setDate(date.getDate() + days); date.setHours(hour, minute, 0, 0); return date.toISOString(); }
function parseISODate(value) { return new Date(`${value}T00:00:00`); }
function prettyDate(value) { if (!value) return '—'; const date = new Date(`${String(value).slice(0, 10)}T00:00:00`); return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric' }).format(date); }
function shortDate(value) { if (!value) return '—'; const date = new Date(`${String(value).slice(0, 10)}T00:00:00`); return new Intl.DateTimeFormat('en', { day: '2-digit', month: 'short' }).format(date); }
function dayName(value) { const date = new Date(`${String(value).slice(0, 10)}T00:00:00`); return new Intl.DateTimeFormat('en', { weekday: 'long' }).format(date); }
function currentDayShort() { return new Intl.DateTimeFormat('en', { weekday: 'short' }).format(new Date()).slice(0, 3); }
function timeLabel(value) { if (!value) return '—'; const [h, m] = value.split(':').map(Number); const d = new Date(); d.setHours(h, m, 0, 0); return new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(d); }
function addMinutes(value, minutes) { const [h, m] = value.split(':').map(Number); const total = h * 60 + m + minutes; return `${pad2(Math.floor(total / 60) % 24)}:${pad2(total % 60)}`; }
function timeToMinutes(value) { if (!value) return 0; const [h, m] = value.split(':').map(Number); return h * 60 + m; }
function inclusiveDays(from, to) { if (!from || !to) return 1; return Math.max(1, Math.round((parseISODate(to) - parseISODate(from)) / 86400000) + 1); }
function relativeTime(value) {
  if (!value) return 'Recently';
  const date = new Date(value); const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 2) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return prettyDate(value);
}
function clone(value) { return JSON.parse(JSON.stringify(value)); }
function normalizeName(value) { return String(value || '').replace(/[·\s]/g, '').toLowerCase(); }
function recentSchoolDays(count) {
  const result = []; const cursor = new Date();
  while (result.length < count) {
    const day = cursor.getDay();
    if (day !== 0 && day !== 6) result.push(toISODate(cursor));
    cursor.setDate(cursor.getDate() - 1);
  }
  return result.reverse();
}
function nextSchoolDates(count) {
  const result = []; const cursor = new Date();
  while (result.length < count) {
    const day = cursor.getDay();
    if (day !== 0 && day !== 6 && toISODate(cursor) !== dateOffset(0)) result.push(toISODate(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return result;
}

/* ---------- Demo seed ---------- */
function buildSeed() {
  const teachers = [
    { id: 'TCH-101', userId: 'u-teacher', name: 'Maya Singh', email: 'maya.singh@orbit.edu', phone: '+95 9 773 410 803', department: 'IT Fundamentals', title: 'FE Instructor', type: 'PROBATION', status: 'ACTIVE', start: '2026-08-02', end: '', specialization: 'Fundamental Technology', createdAt: isoOffset(-240) },
    { id: 'TCH-102', userId: '', name: 'David Chen', email: 'david.chen@orbit.edu', phone: '+95 9 765 555 912', department: 'Information Processing', title: 'IP Instructor', type: 'PERMANENT', status: 'ACTIVE', start: '2024-05-13', end: '', specialization: 'Algorithms & Databases', createdAt: isoOffset(-620) },
    { id: 'TCH-104', userId: '', name: 'Noah Thompson', email: 'noah.thompson@orbit.edu', phone: '+95 9 781 662 410', department: 'Languages', title: 'Technical English Instructor', type: 'PERMANENT', status: 'ACTIVE', start: '2022-09-01', end: '', specialization: 'Technical English', createdAt: isoOffset(-1200) },
    { id: 'TCH-105', userId: '', name: 'Emma Brooks', email: 'emma.brooks@orbit.edu', phone: '+95 9 402 118 776', department: 'IT Fundamentals', title: 'FE Instructor', type: 'PERMANENT', status: 'ACTIVE', start: '2023-01-09', end: '', specialization: 'Networks & Security', createdAt: isoOffset(-900) },
    { id: 'TCH-106', userId: '', name: 'Liam Carter', email: 'liam.carter@orbit.edu', phone: '+95 9 455 209 114', department: 'Information Processing', title: 'IP Instructor', type: 'PERMANENT', status: 'ACTIVE', start: '2025-03-17', end: '', specialization: 'Software Design & Ethics', createdAt: isoOffset(-410) }
  ];
  const classMap = {
    'FE · A': { id: 'CLS-FE-A', batchId: 'BAT-FE', teacherId: 'TCH-101', teacher: 'Maya Singh', subject: 'Fundamental Technology', room: 'B-203', capacity: 28 },
    'FE · B': { id: 'CLS-FE-B', batchId: 'BAT-FE', teacherId: 'TCH-104', teacher: 'Noah Thompson', subject: 'Technical English', room: 'A-104', capacity: 24 },
    'IP · A': { id: 'CLS-IP-A', batchId: 'BAT-IP', teacherId: 'TCH-102', teacher: 'David Chen', subject: 'Information Processing', room: 'B-108', capacity: 27 }
  };
  const students = [
    { id: 'STU-201', userId: 'u-student', name: 'Nora Ali', email: 'nora.ali@orbit.edu', className: 'FE · A', guardian: 'Amina Ali', phone: '+95 9 444 122 880', admission: '2025-06-01', status: 'ACTIVE' },
    { id: 'STU-202', name: 'Ethan Park', email: 'ethan.park@orbit.edu', className: 'FE · A', guardian: 'Min Park', phone: '+95 9 431 500 710', admission: '2025-06-01', status: 'ACTIVE' },
    { id: 'STU-203', name: 'Sofia Martin', email: 'sofia.martin@orbit.edu', className: 'FE · B', guardian: 'Luc Martin', phone: '+95 9 450 550 129', admission: '2025-06-01', status: 'ACTIVE' },
    { id: 'STU-204', name: 'Lucas Gray', email: 'lucas.gray@orbit.edu', className: 'FE · B', guardian: 'Helen Gray', phone: '+95 9 468 119 020', admission: '2025-06-01', status: 'INACTIVE' },
    { id: 'STU-205', name: 'Amara Okafor', email: 'amara.okafor@orbit.edu', className: 'FE · A', guardian: 'Chidi Okafor', phone: '+95 9 771 300 221', admission: '2025-06-01', status: 'ACTIVE' },
    { id: 'STU-206', name: 'Leo Fischer', email: 'leo.fischer@orbit.edu', className: 'FE · A', guardian: 'Anna Fischer', phone: '+95 9 771 300 222', admission: '2025-06-01', status: 'ACTIVE' },
    { id: 'STU-207', name: 'Priya Kapoor', email: 'priya.kapoor@orbit.edu', className: 'FE · B', guardian: 'Ravi Kapoor', phone: '+95 9 771 300 223', admission: '2025-06-01', status: 'ACTIVE' },
    { id: 'STU-208', name: 'Omar Haddad', email: 'omar.haddad@orbit.edu', className: 'FE · B', guardian: 'Lina Haddad', phone: '+95 9 771 300 224', admission: '2025-06-01', status: 'ACTIVE' },
    { id: 'STU-209', name: 'Chloe Dubois', email: 'chloe.dubois@orbit.edu', className: 'IP · A', guardian: 'Marc Dubois', phone: '+95 9 771 300 225', admission: '2025-06-01', status: 'ACTIVE' },
    { id: 'STU-210', name: 'Mateo Silva', email: 'mateo.silva@orbit.edu', className: 'IP · A', guardian: 'Elena Silva', phone: '+95 9 771 300 226', admission: '2025-06-01', status: 'ACTIVE' },
    { id: 'STU-211', name: 'Grace Kim', email: 'grace.kim@orbit.edu', className: 'IP · A', guardian: 'Daniel Kim', phone: '+95 9 771 300 227', admission: '2025-06-01', status: 'ACTIVE' },
    { id: 'STU-212', name: 'Hana Suzuki', email: 'hana.suzuki@orbit.edu', className: 'FE · A', guardian: 'Kenji Suzuki', phone: '+95 9 771 300 228', admission: '2025-06-01', status: 'ACTIVE' }
  ].map(student => ({ ...student, classId: classMap[student.className]?.id || '', batchId: classMap[student.className]?.batchId || '', createdAt: isoOffset(-200) }));
  const batches = [
    { id: 'BAT-FE', name: 'FE', academicYear: '2026–2027', description: 'Fundamental Information Technology Engineer examination track.', status: 'ACTIVE', createdAt: isoOffset(-500) },
    { id: 'BAT-IP', name: 'IP', academicYear: '2026–2027', description: 'Information Technology Passport examination track.', status: 'ACTIVE', createdAt: isoOffset(-500) }
  ];
  const classes = Object.entries(classMap).map(([name, meta]) => ({ id: meta.id, name, batchId: meta.batchId, teacherId: meta.teacherId, teacher: meta.teacher, subject: meta.subject, room: meta.room, capacity: meta.capacity, status: 'ACTIVE', createdAt: isoOffset(-500) }));
  const users = [
    { id: 'u-admin', username: 'admin', password: 'admin123', role: 'ADMIN', name: 'Avery Wilson', email: 'admin@orbit.edu' },
    { id: 'u-teacher', username: 'teacher', password: 'teacher123', role: 'TEACHER', name: 'Maya Singh', email: 'maya.singh@orbit.edu' },
    { id: 'u-student', username: 'student', password: 'student123', role: 'STUDENT', name: 'Nora Ali', email: 'nora.ali@orbit.edu' }
  ];
  const layout = [
    ['Mon', [[0, 'CLS-FE-A', 'Fundamental Technology', 'TCH-101'], [1, 'CLS-FE-B', 'Technical English', 'TCH-104'], [2, 'CLS-IP-A', 'Information Processing', 'TCH-102'], [3, 'CLS-FE-A', 'Mathematics for IT', 'TCH-102'], [4, 'CLS-FE-B', 'Fundamental Technology', 'TCH-101']]],
    ['Tue', [[0, 'CLS-FE-B', 'Mathematics for IT', 'TCH-102'], [1, 'CLS-FE-A', 'Technical English', 'TCH-104'], [2, 'CLS-IP-A', 'Programming Fundamentals', 'TCH-101'], [3, 'CLS-IP-A', 'Technical English', 'TCH-104'], [4, 'CLS-FE-A', 'Database Basics', 'TCH-105']]],
    ['Wed', [[0, 'CLS-IP-A', 'Technical English', 'TCH-104'], [1, 'CLS-FE-B', 'Fundamental Technology', 'TCH-101'], [2, 'CLS-FE-A', 'Mathematics for IT', 'TCH-102'], [3, 'CLS-FE-B', 'Database Basics', 'TCH-105'], [4, 'CLS-IP-A', 'IT Law & Ethics', 'TCH-106']]],
    ['Thu', [[0, 'CLS-FE-A', 'Fundamental Technology', 'TCH-101'], [1, 'CLS-IP-A', 'Mathematics for IT', 'TCH-102'], [2, 'CLS-FE-B', 'Technical English', 'TCH-104'], [3, 'CLS-FE-A', 'IT Law & Ethics', 'TCH-106'], [4, 'CLS-IP-A', 'Database Basics', 'TCH-105']]],
    ['Fri', [[0, 'CLS-FE-A', 'Fundamental Technology', 'TCH-101'], [1, 'CLS-FE-A', 'Technical English', 'TCH-104'], [2, 'CLS-FE-B', 'Mathematics for IT', 'TCH-102'], [3, 'CLS-IP-A', 'Programming Fundamentals', 'TCH-101'], [4, 'CLS-FE-B', 'IT Law & Ethics', 'TCH-106']]]
  ];
  const timetable = [];
  layout.forEach(([day, entries]) => entries.forEach(([period, classId, subject, teacherId]) => {
    const cls = classes.find(item => item.id === classId); const teacher = teachers.find(item => item.id === teacherId);
    timetable.push({ id: `S-${timetable.length + 1}`, day, start: PERIODS[period].start, end: PERIODS[period].end, subject, classId, className: cls?.name || '', batchId: cls?.batchId || '', teacherId, teacher: teacher?.name || '', room: cls?.room || '', createdAt: isoOffset(-300) });
  }));
  const attendance = buildSeedAttendance(teachers, students);
  const leaves = [
    { id: 'leave-1', personId: 'TCH-101', personType: 'TEACHER', type: 'Annual leave', from: dateOffset(4), to: dateOffset(5), reason: 'Family commitment', status: 'PENDING', submittedAt: isoOffset(-1, 14, 20) },
    { id: 'leave-2', personId: 'TCH-102', personType: 'TEACHER', type: 'Medical leave', from: dateOffset(-8), to: dateOffset(-7), reason: 'Medical appointment and recovery', status: 'APPROVED', submittedAt: isoOffset(-12), decidedAt: isoOffset(-11), decidedBy: 'u-admin' },
    { id: 'leave-3', personId: 'STU-201', personType: 'STUDENT', type: 'Annual leave', from: dateOffset(6), to: dateOffset(6), reason: 'Family event out of town', status: 'PENDING', submittedAt: isoOffset(-2, 10, 5) },
    { id: 'leave-4', personId: 'TCH-104', personType: 'TEACHER', type: 'Annual leave', from: dateOffset(-20), to: dateOffset(-18), reason: 'Short break with family', status: 'APPROVED', submittedAt: isoOffset(-30), decidedAt: isoOffset(-27), decidedBy: 'u-admin' },
    { id: 'leave-5', personId: 'STU-203', personType: 'STUDENT', type: 'Personal leave', from: dateOffset(-10), to: dateOffset(-10), reason: 'Family appointment', status: 'APPROVED', submittedAt: isoOffset(-14), decidedAt: isoOffset(-13), decidedBy: 'u-admin' },
    { id: 'leave-6', personId: 'TCH-105', personType: 'TEACHER', type: 'Personal leave', from: dateOffset(-3), to: dateOffset(-1), reason: 'Personal matter', status: 'REJECTED', submittedAt: isoOffset(-7), decidedAt: isoOffset(-6), decidedBy: 'u-admin' }
  ];
  const resignations = [
    { id: 'res-1', teacherId: 'TCH-105', personType: 'TEACHER', date: dateOffset(35), lastDay: dateOffset(65), reason: 'Relocating to another city at the end of the term.', status: 'PENDING', submittedAt: isoOffset(-4, 11, 40) }
  ];
  const notifications = [
    { id: 'n-1', title: 'Staff meeting tomorrow', message: 'The monthly academic review starts at 10:00 AM in the main hall. Please bring your class progress notes.', audience: 'TEACHER', unread: true, important: false, createdAt: isoOffset(0, 8, 30), createdBy: 'u-admin' },
    { id: 'n-2', title: 'Complete attendance before 4:00 PM', message: 'A reminder to finalise today’s class attendance before the end of the school day.', audience: 'TEACHER', unread: true, important: true, createdAt: isoOffset(0, 7, 45), createdBy: 'u-admin' },
    { id: 'n-3', title: 'Your revised timetable is ready', message: 'A revised weekly timetable has been published. Please review your class times and rooms.', audience: 'STUDENT', unread: true, important: false, createdAt: isoOffset(-1, 15, 10), createdBy: 'u-admin' },
    { id: 'n-4', title: 'Leave request approved', message: 'Your annual leave request for next week has been approved by the administration.', audience: 'TEACHER', userId: 'u-teacher', unread: false, important: false, createdAt: isoOffset(-1, 9, 20), createdBy: 'u-admin' },
    { id: 'n-5', title: 'Parent consultation week', message: 'Parent consultation sessions begin next week. Teachers can view the meeting schedule in Timetable & meetings.', audience: 'ALL', unread: true, important: false, createdAt: isoOffset(-2, 13, 0), createdBy: 'u-admin' },
    { id: 'n-6', title: 'System maintenance window', message: 'Orbit will be unavailable for scheduled maintenance on Sunday between 01:00 and 03:00.', audience: 'ADMIN', unread: true, important: true, createdAt: isoOffset(-3, 17, 15), createdBy: 'u-admin' },
    { id: 'n-7', title: 'Welcome back to the new term', message: 'We are glad to have you back. Check your timetable and today’s classes to start the term smoothly.', audience: 'STUDENT', unread: true, important: true, createdAt: isoOffset(-3, 8, 0), createdBy: 'u-admin' }
  ];
  const meetings = [
    { id: 'M-1', title: 'Academic review', date: dateOffset(1), time: '10:00', location: 'Main Hall', audience: 'TEACHERS', description: 'Monthly review of class progress, attendance and learner support.' },
    { id: 'M-2', title: 'Parent consultation', date: dateOffset(3), time: '14:30', location: 'Room B-203', audience: 'TEACHERS', description: 'Parent-teacher consultations for FE families.' },
    { id: 'M-3', title: 'Curriculum planning', date: dateOffset(6), time: '11:00', location: 'Conference Room', audience: 'TEACHERS', description: 'Planning session for the next academic unit.' }
  ];
  return { schema: SCHEMA_VERSION, users, teachers, students, batches, classes, timetable, attendance, leaves, resignations, notifications, meetings };
}

function buildSeedAttendance(teachers, students) {
  const records = []; const days = recentSchoolDays(20);
  const pattern = ['PRESENT', 'PRESENT', 'PRESENT', 'PRESENT', 'LATE', 'PRESENT', 'PRESENT', 'ABSENT', 'PRESENT', 'PRESENT', 'PRESENT', 'LATE'];
  const today = dateOffset(0);
  const overrides = { 'TCH-101': 'PRESENT', 'TCH-102': 'PRESENT', 'TCH-104': 'LATE', 'STU-201': 'PRESENT', 'STU-202': 'PRESENT', 'STU-203': 'ABSENT', 'STU-204': 'PRESENT' };
  const people = [...teachers.map(t => ({ ...t, personType: 'TEACHER' })), ...students.map(s => ({ ...s, personType: 'STUDENT' }))];
  people.forEach((person, personIndex) => {
    days.forEach((date, dayIndex) => {
      if (person.personType === 'STUDENT' && person.status === 'INACTIVE' && date !== today) return;
      const status = date === today && overrides[person.id] ? overrides[person.id] : pattern[(personIndex * 3 + dayIndex) % pattern.length];
      const minute = 40 + ((personIndex + dayIndex) % 15);
      records.push({
        id: `att-${person.id}-${date}`, personId: person.id, personType: person.personType,
        classId: person.personType === 'STUDENT' ? person.classId : '',
        date, status, time: status === 'PRESENT' ? `08:${minute}` : status === 'LATE' ? '09:12' : ''
      });
    });
  });
  return records;
}

/* ---------- Migration of older localStorage data ---------- */
function normalizeData(raw) {
  const d = clone(raw || {});
  d.schema = SCHEMA_VERSION;
  d.users = Array.isArray(d.users) ? d.users.map(user => {
    const role = user.role === 'EMPLOYEE' ? 'TEACHER' : user.role;
    return { ...user, role, username: user.username === 'employee' ? 'teacher' : user.username, password: user.password === 'employee123' ? 'teacher123' : user.password };
  }) : [];
  if (!d.users.length) d.users = [
    { id: 'u-admin', username: 'admin', password: 'admin123', role: 'ADMIN', name: 'Avery Wilson', email: 'admin@orbit.edu' },
    { id: 'u-teacher', username: 'teacher', password: 'teacher123', role: 'TEACHER', name: 'Maya Singh', email: 'maya.singh@orbit.edu' },
    { id: 'u-student', username: 'student', password: 'student123', role: 'STUDENT', name: 'Nora Ali', email: 'nora.ali@orbit.edu' }
  ];

  if (!Array.isArray(d.teachers)) d.teachers = Array.isArray(d.employees) ? d.employees : [];
  delete d.employees;
  d.teachers = d.teachers.map(teacher => ({ ...teacher, personType: 'TEACHER', teacher: true, department: teacher.department || 'General', type: teacher.type || 'PERMANENT', status: teacher.status || 'ACTIVE', specialization: teacher.specialization || teacher.title || '', start: teacher.start || dateOffset(0) }));

  d.students = Array.isArray(d.students) ? d.students.map(student => ({ ...student, status: student.status || 'ACTIVE', admission: student.admission || dateOffset(0) })) : [];
  d.batches = (Array.isArray(d.batches) ? d.batches : []).map(batch => ({ ...batch, id: BATCH_ID_MIGRATION[batch.id] || batch.id, name: remapTrackName(batch.name) }));
  const seenBatches = new Set();
  d.batches = d.batches.filter(batch => { if (seenBatches.has(batch.id)) return false; seenBatches.add(batch.id); return true; });
  const oldClasses = (Array.isArray(d.classes) ? d.classes : []).map(cls => ({ ...cls, id: CLASS_ID_MIGRATION[cls.id] || cls.id, name: remapTrackName(cls.name), batchId: BATCH_ID_MIGRATION[cls.batchId] || cls.batchId }));
  oldClasses.forEach(cls => {
    const name = cls.name || 'Unassigned class';
    const track = name.split('·')[0].trim() || name;
    const batchId = cls.batchId || `BAT-${track.replace(/\D/g, '') || d.batches.length + 1}`;
    if (!d.batches.some(batch => batch.id === batchId)) d.batches.push({ id: batchId, name: track, academicYear: '2026–2027', description: '', status: 'ACTIVE', createdAt: new Date().toISOString() });
  });
  const knownClassIds = { 'FE · A': 'CLS-FE-A', 'FE · B': 'CLS-FE-B', 'IP · A': 'CLS-IP-A', 'Grade 10 · A': 'CLS-FE-A', 'Grade 9 · B': 'CLS-FE-B', 'Grade 8 · A': 'CLS-IP-A' };
  d.classes = oldClasses.map((cls, index) => {
    const name = cls.name || `Class ${index + 1}`;
    const teacher = cls.teacher || '';
    const teacherRecord = d.teachers.find(item => item.name === teacher || item.id === cls.teacherId);
    const track = name.split('·')[0].trim() || name;
    const batchId = cls.batchId || (d.batches.find(batch => batch.name === track)?.id || `BAT-${track.replace(/\D/g, '')}`);
    return { ...cls, id: cls.id || knownClassIds[name] || `CLS-${String(index + 1).padStart(2, '0')}`, name, batchId, teacherId: cls.teacherId || teacherRecord?.id || '', teacher: teacherRecord?.name || teacher, subject: cls.subject || '', room: cls.room || '', capacity: cls.capacity ?? cls.students ?? 0, status: cls.status || 'ACTIVE' };
  });
  d.students = d.students.map(student => {
    const classId = CLASS_ID_MIGRATION[student.classId] || student.classId;
    const className = remapTrackName(student.className);
    const cls = d.classes.find(item => item.id === classId || normalizeName(item.name) === normalizeName(className));
    return { ...student, classId: cls?.id || classId || '', className: cls?.name || className || 'Unassigned', batchId: cls?.batchId || BATCH_ID_MIGRATION[student.batchId] || student.batchId || '' };
  });
  d.timetable = (Array.isArray(d.timetable) ? d.timetable : []).map((item, index) => {
    const classId = CLASS_ID_MIGRATION[item.classId] || item.classId;
    const className = remapTrackName(item.className);
    const cls = d.classes.find(c => c.id === classId || normalizeName(c.name) === normalizeName(className));
    const teacher = d.teachers.find(t => t.id === item.teacherId || t.name === item.teacher);
    const start = item.start || item.time || '09:00';
    return { ...item, id: item.id || `S-${index + 1}`, start, end: item.end || addMinutes(start, 45), classId: cls?.id || classId || '', className: cls?.name || className || 'Unassigned', batchId: cls?.batchId || BATCH_ID_MIGRATION[item.batchId] || '', teacherId: teacher?.id || item.teacherId || '', teacher: teacher?.name || item.teacher || '', subject: item.subject || 'Class', room: item.room || cls?.room || '', createdAt: item.createdAt || new Date().toISOString() };
  });
  d.attendance = (Array.isArray(d.attendance) ? d.attendance : []).map((item, index) => {
    const personId = item.personId;
    const student = d.students.find(s => s.id === personId);
    return { ...item, id: item.id || `att-${index + 1}`, personType: item.personType || (String(personId).startsWith('STU') ? 'STUDENT' : 'TEACHER'), classId: CLASS_ID_MIGRATION[item.classId] || item.classId || student?.classId || '', date: item.date || dateOffset(0), status: item.status || 'PRESENT', time: item.time || '' };
  });
  d.leaves = (Array.isArray(d.leaves) ? d.leaves : []).map((item, index) => {
    const personId = item.personId || item.employeeId || '';
    return { ...item, id: item.id || `leave-${index + 1}`, personId, personType: item.personType || (String(personId).startsWith('STU') ? 'STUDENT' : 'TEACHER'), status: item.status || 'PENDING', submittedAt: item.submittedAt || new Date().toISOString() };
  });
  d.resignations = (Array.isArray(d.resignations) ? d.resignations : []).map((item, index) => ({ ...item, id: item.id || `res-${index + 1}`, teacherId: item.teacherId || item.employeeId || '', status: item.status || 'PENDING', submittedAt: item.submittedAt || new Date().toISOString() }));
  d.notifications = (Array.isArray(d.notifications) ? d.notifications : []).map((item, index) => {
    const audience = item.audience || item.role || 'ALL';
    return { ...item, id: item.id || `n-${index + 1}`, audience, unread: typeof item.unread === 'boolean' ? item.unread : true, important: Boolean(item.important), createdAt: item.createdAt || new Date().toISOString(), createdBy: item.createdBy || 'u-admin' };
  });
  d.meetings = (Array.isArray(d.meetings) ? d.meetings : []).map((item, index) => ({ ...item, id: item.id || `M-${index + 1}`, time: item.time?.includes('AM') || item.time?.includes('PM') ? item.time : (item.time || '10:00'), audience: item.audience || 'TEACHERS', description: item.description || '' }));
  return d;
}

function loadData() {
  try {
    const raw = JSON.parse(safeLocal.get(STORAGE_KEY));
    if (!raw) return buildSeed();
    const normalized = normalizeData(raw);
    if (raw.schema !== SCHEMA_VERSION) safeLocal.set(STORAGE_KEY, JSON.stringify(normalized));
    return normalized;
  } catch { return buildSeed(); }
}
let data = loadData();
function save() { safeLocal.set(STORAGE_KEY, JSON.stringify(data)); }

/* ---------- Derived data helpers ---------- */
function getTeacher(id) { return data.teachers.find(item => item.id === id || item.userId === id); }
function getStudent(id) { return data.students.find(item => item.id === id || item.userId === id); }
function getPerson(id) { return getTeacher(id) || getStudent(id); }
function getClass(id) { return data.classes.find(item => item.id === id || normalizeName(item.name) === normalizeName(id)); }
function getBatch(id) { return data.batches.find(item => item.id === id || normalizeName(item.name) === normalizeName(id)); }
function currentTeacher() { return currentUser ? data.teachers.find(item => item.userId === currentUser.id) : null; }
function currentStudent() { return currentUser ? data.students.find(item => item.userId === currentUser.id) : null; }
function currentProfile() { return currentTeacher() || currentStudent(); }
function classOfStudent(student) { return getClass(student?.classId) || getClass(student?.className); }
function teacherOfClass(cls) { return getTeacher(cls?.teacherId); }
function studentsInClass(classId) { return data.students.filter(student => student.classId === classId); }
function assignedClasses(teacher) { if (!teacher) return []; return data.classes.filter(cls => cls.teacherId === teacher.id); }
function assignedStudents(teacher) { const ids = assignedClasses(teacher).map(cls => cls.id); return data.students.filter(student => ids.includes(student.classId)); }
function classesForBatch(batchId) { return data.classes.filter(cls => cls.batchId === batchId); }
function sessionsFor(options = {}) {
  return data.timetable.filter(item => (!options.day || item.day === options.day) && (!options.teacherId || item.teacherId === options.teacherId) && (!options.classId || item.classId === options.classId) && (!options.subject || item.subject === options.subject)).sort((a, b) => SCHOOL_DAYS.indexOf(a.day) - SCHOOL_DAYS.indexOf(b.day) || timeToMinutes(a.start) - timeToMinutes(b.start));
}
function todaySessions(options = {}) { return sessionsFor({ ...options, day: currentDayShort() }); }
function upcomingSessions(options = {}) {
  const order = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']; const today = currentDayShort(); const now = new Date(); const nowMinutes = now.getHours() * 60 + now.getMinutes();
  return sessionsFor(options).filter(item => order.indexOf(item.day) > order.indexOf(today) || (item.day === today && timeToMinutes(item.end) >= nowMinutes)).slice(0, options.limit || 8);
}
function attendanceFor(personId) { return data.attendance.filter(item => item.personId === personId).sort((a, b) => b.date.localeCompare(a.date)); }
function attendanceOn(date, options = {}) { return data.attendance.filter(item => item.date === date && (!options.personType || item.personType === options.personType) && (!options.classId || item.classId === options.classId)); }
function attendanceRate(records) { const eligible = records.filter(item => item.status !== 'LEAVE'); if (!eligible.length) return 0; return Math.round(eligible.filter(item => item.status === 'PRESENT' || item.status === 'LATE').length / eligible.length * 100); }
function statusCounts(records) { return records.reduce((acc, item) => { acc[item.status] = (acc[item.status] || 0) + 1; return acc; }, { PRESENT: 0, LATE: 0, ABSENT: 0, LEAVE: 0 }); }
function recordsForPeriod(records, period = 'month') {
  if (period === 'all') return records;
  const days = period === 'week' ? 7 : 30;
  const cutoff = dateOffset(-days);
  return records.filter(item => item.date >= cutoff);
}
function classAttendance(classId, days = 20) {
  const since = dateOffset(-days); const ids = studentsInClass(classId).map(student => student.id);
  return data.attendance.filter(item => ids.includes(item.personId) && item.date >= since);
}
function weekTrend(classIds = [], days = 5) {
  const dates = recentSchoolDays(days);
  return dates.map(date => {
    const records = attendanceOn(date).filter(item => item.personType === 'STUDENT' && (!classIds.length || classIds.includes(item.classId)));
    return { label: DAY_LABELS[new Intl.DateTimeFormat('en', { weekday: 'short' }).format(parseISODate(date))]?.slice(0, 3) || shortDate(date), date, value: attendanceRate(records) };
  });
}
function notificationsFor(user) {
  if (!user) return [];
  return data.notifications.filter(note => (!note.userId || note.userId === user.id) && (note.audience === 'ALL' || note.audience === user.role || note.userId === user.id)).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}
function unreadFor(user) { return notificationsFor(user).filter(note => note.unread).length; }
function pendingLeaves() { return data.leaves.filter(item => item.status === 'PENDING'); }
function pendingResignations() { return data.resignations.filter(item => item.status === 'PENDING'); }
function pendingApprovals() { return pendingLeaves().length + pendingResignations().length; }
function leaveTypeByName(name) { return LEAVE_TYPES.find(item => item.name === name || item.id === name) || LEAVE_TYPES[0]; }
function usedLeave(personId, typeName) {
  return data.leaves.filter(item => item.personId === personId && item.status === 'APPROVED' && item.type === typeName).reduce((total, item) => total + inclusiveDays(item.from, item.to), 0);
}
function availableLeave(personId, typeName) { const type = leaveTypeByName(typeName); return Math.max(0, type.days - usedLeave(personId, typeName)); }
function requestHistoryFor(personId) {
  const leaves = data.leaves.filter(item => item.personId === personId).map(item => ({ ...item, kind: 'LEAVE' }));
  const resignations = data.resignations.filter(item => item.teacherId === personId).map(item => ({ ...item, kind: 'RESIGNATION' }));
  return [...leaves, ...resignations].sort((a, b) => String(b.submittedAt).localeCompare(String(a.submittedAt)));
}
function nextLeaveDecision() { return pendingApprovals(); }
function pushNotification(payload) {
  data.notifications.push({ id: `n-${Date.now()}-${Math.floor(Math.random() * 900)}`, title: payload.title, message: payload.message, audience: payload.audience || 'ALL', userId: payload.userId || '', unread: true, important: Boolean(payload.important), createdAt: new Date().toISOString(), createdBy: currentUser?.id || 'u-admin' });
}
function recentActivity(limit = 8) {
  const items = [];
  data.leaves.forEach(item => items.push({ icon: 'calendar', tone: 'amber', title: `${getPerson(item.personId)?.name || 'A user'} submitted ${item.type.toLowerCase()}`, detail: `${prettyDate(item.from)} – ${prettyDate(item.to)}`, at: item.submittedAt, kind: 'leave' }));
  data.resignations.forEach(item => items.push({ icon: 'file-text', tone: 'rose', title: `${getTeacher(item.teacherId)?.name || 'A teacher'} submitted a resignation`, detail: `Last working day ${prettyDate(item.lastDay)}`, at: item.submittedAt, kind: 'resignation' }));
  data.students.slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 3).forEach(item => items.push({ icon: 'graduation-cap', tone: 'indigo', title: `${item.name} joined ${item.className}`, detail: `Admission ${prettyDate(item.admission)}`, at: item.createdAt, kind: 'student' }));
  data.attendance.filter(item => item.date === dateOffset(0)).slice(0, 2).forEach(item => items.push({ icon: 'check-circle', tone: 'teal', title: `Attendance recorded for ${getPerson(item.personId)?.name || 'a learner'}`, detail: item.status, at: isoOffset(0, 9, 0), kind: 'attendance' }));
  return items.sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, limit);
}
