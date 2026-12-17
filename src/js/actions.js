/* ORBIT — actions, approvals, attendance persistence and exports. */
function requireAdmin() { if (!isAdmin()) { showToast('Administrator access is required for this action.', 'error'); return false; } return true; }
function filteredAttendanceByState() {
  let records = data.attendance.slice();
  if (ui.adminAttDate) records = records.filter(item => item.date === ui.adminAttDate);
  if (ui.adminAttRole && ui.adminAttRole !== 'ALL') records = records.filter(item => item.personType === ui.adminAttRole);
  if (ui.adminAttBatch && ui.adminAttBatch !== 'ALL') { const ids = classesForBatch(ui.adminAttBatch).map(cls => cls.id); records = records.filter(item => item.personType === 'TEACHER' || ids.includes(item.classId)); }
  if (ui.adminAttClass && ui.adminAttClass !== 'ALL') records = records.filter(item => item.classId === ui.adminAttClass);
  if (ui.adminAttStatus && ui.adminAttStatus !== 'ALL') records = records.filter(item => item.status === ui.adminAttStatus);
  return records;
}
function downloadCsv(filename, rows) {
  if (!rows.length) { showToast('There are no records to export.', 'info'); return; }
  const keys = Object.keys(rows[0]); const escape = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const csv = '\uFEFF' + [keys.join(','), ...rows.map(row => keys.map(key => escape(row[key])).join(','))].join('\r\n');
  const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' })); link.download = filename; document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(link.href); showToast('CSV export downloaded.', 'success');
}
function exportRecords(type) {
  const stamp = dateOffset(0);
  if (type === 'teachers' || type === 'employees') return downloadCsv(`orbit-teachers-${stamp}.csv`, data.teachers.map(item => ({ id: item.id, name: item.name, email: item.email, phone: item.phone, department: item.department, title: item.title, specialization: item.specialization, employment_type: item.type, status: item.status, start_date: item.start, end_date: item.end })));
  if (type === 'students') return downloadCsv(`orbit-students-${stamp}.csv`, data.students.map(item => ({ id: item.id, name: item.name, email: item.email, phone: item.phone, class: item.className, batch: getBatch(item.batchId)?.name || '', guardian: item.guardian, admission: item.admission, status: item.status })));
  if (type === 'attendance') { const rows = data.attendance.filter(item => item.date === dateOffset(0)).map(item => { const person = getPerson(item.personId); const cls = getClass(item.classId); return { date: item.date, person_id: item.personId, name: person?.name || '', role: item.personType, class: cls?.name || '', status: item.status, check_in: item.time || '' }; }); return downloadCsv(`orbit-attendance-${stamp}.csv`, rows); }
  if (type === 'leaves') return downloadCsv(`orbit-leave-requests-${stamp}.csv`, data.leaves.map(item => ({ id: item.id, requester: getPerson(item.personId)?.name || '', requester_type: item.personType, leave_type: item.type, from: item.from, to: item.to, days: inclusiveDays(item.from, item.to), reason: item.reason, status: item.status, submitted: item.submittedAt, decided: item.decidedAt || '' })));
  if (type === 'resignations') return downloadCsv(`orbit-resignations-${stamp}.csv`, data.resignations.map(item => ({ id: item.id, teacher: getTeacher(item.teacherId)?.name || '', resignation_date: item.date, last_working_day: item.lastDay, reason: item.reason, status: item.status, submitted: item.submittedAt, decided: item.decidedAt || '' })));
  showToast('Unknown export type.', 'error');
}

const ACTIONS = {
  'add-teacher': () => { if (requireAdmin()) openTeacherForm(); },
  'edit-teacher': ({ id }) => { if (requireAdmin()) openTeacherForm(getTeacher(id)); },
  'view-teacher': ({ id }) => openTeacherDetail(id),
  'delete-teacher': async ({ id }) => {
    if (!requireAdmin()) return; const teacher = getTeacher(id); if (!teacher) return;
    const classes = assignedClasses(teacher); const ok = await askConfirm({ title: 'Delete teacher?', message: `Delete ${teacher.name}? Their profile, sign-in account and attendance history will be removed.`, confirmLabel: 'Delete teacher', tone: 'danger', details: classes.length ? `<span class="badge warning">${classes.length} class assignment${classes.length === 1 ? '' : 's'} will be unassigned</span>` : '' });
    if (!ok) return;
    data.teachers = data.teachers.filter(item => item.id !== id); data.users = data.users.filter(user => user.id !== teacher.userId); data.attendance = data.attendance.filter(item => item.personId !== id); data.leaves = data.leaves.filter(item => item.personId !== id); data.resignations = data.resignations.filter(item => item.teacherId !== id); data.timetable = data.timetable.filter(item => item.teacherId !== id);
    data.classes.forEach(cls => { if (cls.teacherId === id) { cls.teacherId = ''; cls.teacher = ''; } });
    save(); showToast('Teacher removed and related records cleaned up.', 'success'); render();
  },
  'add-student': () => { if (isAdmin()) openStudentForm(); else if (isTeacher()) openStudentForm(null, { teacherMode: true }); else showToast('Only administrators and teachers can add students.', 'error'); },
  'edit-student': ({ id }) => { if (requireAdmin()) openStudentForm(getStudent(id)); },
  'view-student': ({ id }) => openStudentDetail(id),
  'assign-student': ({ id }) => { if (requireAdmin()) openAssignClassForm(getStudent(id)); },
  'delete-student': async ({ id }) => {
    if (!requireAdmin()) return; const student = getStudent(id); if (!student) return;
    const ok = await askConfirm({ title: 'Delete student?', message: `Delete ${student.name}? Their sign-in account, attendance and leave records will also be removed.`, confirmLabel: 'Delete student', tone: 'danger' });
    if (!ok) return;
    data.students = data.students.filter(item => item.id !== id); data.users = data.users.filter(user => user.id !== student.userId); data.attendance = data.attendance.filter(item => item.personId !== id); data.leaves = data.leaves.filter(item => item.personId !== id); save(); showToast('Student removed.', 'success'); render();
  },
  'add-batch': () => { if (requireAdmin()) openBatchForm(); },
  'edit-batch': ({ id }) => { if (requireAdmin()) openBatchForm(getBatch(id)); },
  'delete-batch': async ({ id }) => {
    if (!requireAdmin()) return; const batch = getBatch(id); if (!batch) return; const classes = classesForBatch(id);
    if (classes.length) { showToast('Move or delete this batch’s classes before deleting the batch.', 'error'); return; }
    const ok = await askConfirm({ title: 'Delete batch?', message: `Delete the ${batch.name} batch? This cannot be undone.`, confirmLabel: 'Delete batch', tone: 'danger' }); if (!ok) return;
    data.batches = data.batches.filter(item => item.id !== id); save(); showToast('Batch deleted.', 'success'); render();
  },
  'add-class': () => { if (requireAdmin()) openClassForm(); },
  'edit-class': ({ id }) => { if (requireAdmin()) openClassForm(getClass(id)); },
  'assign-students': ({ id }) => { if (requireAdmin()) openAssignStudentsModal(getClass(id)); },
  'delete-class': async ({ id }) => {
    if (!requireAdmin()) return; const cls = getClass(id); if (!cls) return; const count = studentsInClass(id).length;
    const ok = await askConfirm({ title: 'Delete class?', message: `Delete ${cls.name}? ${count ? `${count} enrolled student${count === 1 ? '' : 's'} will be marked as unassigned.` : 'This class has no enrolled students.'}`, confirmLabel: 'Delete class', tone: 'danger' }); if (!ok) return;
    data.students.forEach(student => { if (student.classId === id) { student.classId = ''; student.className = 'Unassigned'; student.batchId = ''; } }); data.classes = data.classes.filter(item => item.id !== id); data.timetable = data.timetable.filter(item => item.classId !== id); save(); showToast('Class deleted.', 'success'); render();
  },
  'add-session': () => { if (requireAdmin()) openSessionForm(); },
  'edit-session': ({ id }) => { if (requireAdmin()) openSessionForm(data.timetable.find(item => item.id === id)); },
  'delete-session': async ({ id }) => { if (!requireAdmin()) return; const session = data.timetable.find(item => item.id === id); if (!session) return; const ok = await askConfirm({ title: 'Delete class session?', message: `Remove ${session.subject} for ${session.className} on ${DAY_LABELS[session.day]} at ${timeLabel(session.start)}?`, confirmLabel: 'Delete session', tone: 'danger' }); if (!ok) return; data.timetable = data.timetable.filter(item => item.id !== id); save(); showToast('Class session removed.', 'success'); render(); },
  'add-meeting': () => { if (requireAdmin()) openMeetingForm(); },
  'edit-meeting': ({ id }) => { if (requireAdmin()) openMeetingForm(data.meetings.find(item => item.id === id)); },
  'delete-meeting': async ({ id }) => { if (!requireAdmin()) return; const meeting = data.meetings.find(item => item.id === id); if (!meeting) return; const ok = await askConfirm({ title: 'Delete meeting?', message: `Delete “${meeting.title}” scheduled for ${prettyDate(meeting.date)}?`, confirmLabel: 'Delete meeting', tone: 'danger' }); if (!ok) return; data.meetings = data.meetings.filter(item => item.id !== id); save(); showToast('Meeting deleted.', 'success'); render(); },

  'request-leave': ({ type }) => { if (!isTeacher() && !isStudent()) { showToast('Only students and teachers can request leave.', 'error'); return; } openLeaveForm(type); },
  'submit-resignation': () => { if (isTeacher()) openResignationForm(); else showToast('Only teachers can submit a resignation request.', 'error'); },
  'review-leave': async ({ id, decision }) => {
    if (!requireAdmin()) return; const item = data.leaves.find(leave => leave.id === id); if (!item || item.status !== 'PENDING') return;
    const person = getPerson(item.personId); const ok = await askConfirm({ title: `${decision === 'APPROVED' ? 'Approve' : 'Reject'} leave request?`, message: `${decision === 'APPROVED' ? 'Approve' : 'Reject'} ${person?.name || 'this person'}’s ${item.type.toLowerCase()} request for ${prettyDate(item.from)} – ${prettyDate(item.to)}?`, confirmLabel: decision === 'APPROVED' ? 'Approve request' : 'Reject request', tone: decision === 'APPROVED' ? 'primary' : 'danger' }); if (!ok) return;
    item.status = decision; item.decidedAt = new Date().toISOString(); item.decidedBy = currentUser.id;
    pushNotification({ title: `Leave request ${decision.toLowerCase()}`, message: `Your ${item.type.toLowerCase()} request for ${prettyDate(item.from)} – ${prettyDate(item.to)} was ${decision.toLowerCase()} by the administration.`, audience: item.personType, userId: (person?.userId || ''), important: decision === 'REJECTED' }); save(); showToast(`Leave request ${decision.toLowerCase()}.`, 'success'); render();
  },
  'review-resignation': async ({ id, decision }) => {
    if (!requireAdmin()) return; const item = data.resignations.find(res => res.id === id); if (!item || item.status !== 'PENDING') return; const teacher = getTeacher(item.teacherId);
    const ok = await askConfirm({ title: `${decision === 'APPROVED' ? 'Approve' : 'Reject'} resignation?`, message: `${decision === 'APPROVED' ? 'Approve' : 'Reject'} ${teacher?.name || 'this teacher'}’s resignation with a last working day of ${prettyDate(item.lastDay)}?`, confirmLabel: decision === 'APPROVED' ? 'Approve resignation' : 'Reject resignation', tone: decision === 'APPROVED' ? 'danger' : 'primary', details: decision === 'APPROVED' ? '<span class="badge warning">Teacher status will change to Resigned</span>' : '' }); if (!ok) return;
    item.status = decision; item.decidedAt = new Date().toISOString(); item.decidedBy = currentUser.id;
    if (decision === 'APPROVED' && teacher) { teacher.status = 'RESIGNED'; teacher.end = item.lastDay; }
    pushNotification({ title: `Resignation ${decision.toLowerCase()}`, message: `Your resignation request was ${decision.toLowerCase()} by the administration.${decision === 'APPROVED' ? ` Your last working day is ${prettyDate(item.lastDay)}.` : ''}`, audience: 'TEACHER', userId: teacher?.userId || '', important: true }); save(); showToast(`Resignation ${decision.toLowerCase()}.`, 'success'); render();
  },

  'mark-all-read': () => { notificationsFor(currentUser).forEach(note => note.unread = false); save(); showToast('All notifications marked as read.', 'success'); render(); },
  'open-notification': ({ id }) => openNotificationDetail(id),
  'view-notification': ({ id }) => openNotificationDetail(id),
  'compose-notification': ({ audience }) => { if (requireAdmin()) openNotificationForm(audience || 'ALL'); },
  'delete-notification': async ({ id }) => { if (!requireAdmin()) return; const note = data.notifications.find(item => item.id === id); if (!note) return; const ok = await askConfirm({ title: 'Delete notification?', message: `Delete “${note.title}”? It will disappear from every recipient’s inbox.`, confirmLabel: 'Delete notification', tone: 'danger' }); if (!ok) return; data.notifications = data.notifications.filter(item => item.id !== id); save(); showToast('Notification deleted.', 'success'); render(); },

  'save-class-attendance': () => {
    if (!isTeacher()) { showToast('Only teachers can manage class attendance.', 'error'); return; }
    const teacher = currentTeacher(); const classes = assignedClasses(teacher); const cls = classes.find(item => item.id === ui.manageClassId) || classes[0]; if (!cls) { showToast('Select an assigned class first.', 'error'); return; }
    const date = ui.manageDate || dateOffset(0); const rows = $$('[data-attendance-row]'); if (!rows.length) { showToast('There are no students to mark in this class.', 'info'); return; }
    rows.forEach(row => { const personId = row.dataset.attendanceRow; const selected = row.querySelector('.status-choice.active'); const status = selected?.dataset.status || 'PRESENT'; const existing = data.attendance.find(item => item.personId === personId && item.date === date); const time = status === 'PRESENT' ? '08:45' : status === 'LATE' ? '09:12' : ''; if (existing) { existing.status = status; existing.time = time; existing.classId = cls.id; } else { data.attendance.push({ id: `att-${Date.now()}-${personId}`, personId, personType: 'STUDENT', classId: cls.id, date, status, time }); } });
    save(); showToast(`Attendance saved for ${cls.name} · ${prettyDate(date)}.`, 'success'); render();
  },
  'clear-teacher-date': () => { ui.teacherAttendanceDate = ''; render(); },
  'reset-attendance-filters': () => { ui.adminAttDate = dateOffset(0); ui.adminAttRole = 'ALL'; ui.adminAttBatch = 'ALL'; ui.adminAttClass = 'ALL'; ui.adminAttStatus = 'ALL'; render(); showToast('Attendance filters reset.', 'info'); },

  'export': ({ type }) => { if (!requireAdmin()) return; exportRecords(type); },
  'export-filtered-attendance': () => { if (!requireAdmin()) return; const records = filteredAttendanceByState(); const rows = records.map(item => { const person = getPerson(item.personId); const cls = getClass(item.classId); return { date: item.date, person_id: item.personId, name: person?.name || '', role: item.personType, class: cls?.name || '', batch: getBatch(cls?.batchId)?.name || '', status: item.status, check_in: item.time || '' }; }); downloadCsv(`orbit-attendance-filtered-${dateOffset(0)}.csv`, rows); },
  'refresh': () => { render(); showToast('View refreshed.', 'info'); },
  'print': () => window.print(),
  'open-account': () => openAccountModal(),
  'logout': () => logout(),
  'reset-demo': async () => { if (!isAdmin()) { showToast('Only administrators can reset demo data.', 'error'); return; } const ok = await askConfirm({ title: 'Reset demo data?', message: 'Restore the original Orbit demo records? Any changes you have made in this browser will be replaced.', confirmLabel: 'Reset demo data', tone: 'danger' }); if (ok) resetDemoData(); }
};
