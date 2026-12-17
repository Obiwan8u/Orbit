/* ORBIT — validated forms and record detail dialogs. */
const DEPARTMENTS = ['Science', 'Mathematics', 'Languages', 'Humanities', 'Arts', 'Administration', 'Physical Education'];
const TEACHER_STATUSES = ['ACTIVE', 'ON_LEAVE', 'RESIGNED'];
const STUDENT_STATUSES = ['ACTIVE', 'INACTIVE', 'GRADUATED', 'WITHDRAWN'];
function uniqueUsername(base) { let username = String(base || 'orbituser').toLowerCase().replace(/[^a-z0-9]/g, ''); if (!username) username = `user${Date.now()}`; let candidate = username; let index = 1; while (data.users.some(user => user.username === candidate)) candidate = `${username}${++index}`; return candidate; }
function emailTaken(email, ignoreTeacherId = '', ignoreStudentId = '') { const normalized = String(email || '').toLowerCase(); return data.teachers.some(item => item.email.toLowerCase() === normalized && item.id !== ignoreTeacherId) || data.students.some(item => item.email.toLowerCase() === normalized && item.id !== ignoreStudentId); }
function nextRecordId(prefix, existing) { let index = existing.length + 1; let id = `${prefix}-${String(index).padStart(3, '0')}`; while (data.teachers.concat(data.students).some(item => item.id === id)) id = `${prefix}-${String(++index).padStart(3, '0')}`; return id; }

function openTeacherForm(teacher = null) {
  const editing = Boolean(teacher);
  openFormModal({
    title: editing ? 'Edit teacher' : 'Add teacher', subtitle: editing ? 'Update this teaching profile and employment details.' : 'Create a teaching profile and sign-in account.', submitLabel: editing ? 'Save changes' : 'Create teacher', size: 'modal-lg',
    fields: [
      { name: 'name', label: 'Full name', value: teacher?.name || '', placeholder: 'e.g. Jane Doe', required: true, full: true },
      { name: 'id', label: 'Teacher ID', value: teacher?.id || `TCH-${100 + data.teachers.length + 1}`, required: true, disabled: editing, hint: editing ? 'Teacher IDs cannot be changed.' : 'Used as the sign-in username.' },
      { name: 'email', label: 'Email address', type: 'email', value: teacher?.email || '', placeholder: 'name@orbit.edu', required: true },
      { name: 'phone', label: 'Phone number', type: 'tel', value: teacher?.phone || '', placeholder: '+95 9 000 000 000' },
      { name: 'department', label: 'Department', type: 'select', value: teacher?.department || 'Science', options: DEPARTMENTS, required: true },
      { name: 'title', label: 'Position title', value: teacher?.title || '', placeholder: 'e.g. FE Instructor', required: true },
      { name: 'specialization', label: 'Specialization', value: teacher?.specialization || '', placeholder: 'e.g. Fundamental Technology', required: true },
      { name: 'type', label: 'Employment type', type: 'select', value: teacher?.type || 'PERMANENT', options: [{ value: 'PERMANENT', label: 'Permanent' }, { value: 'PROBATION', label: 'Probation / onboarding' }], required: true },
      { name: 'status', label: 'Status', type: 'select', value: teacher?.status || 'ACTIVE', options: TEACHER_STATUSES.map(value => ({ value, label: statusLabel(value) })), required: true },
      { name: 'start', label: 'Start date', type: 'date', value: teacher?.start || dateOffset(0), required: true },
      { name: 'end', label: 'End date (optional)', type: 'date', value: teacher?.end || '' }
    ],
    onSubmit(values) {
      const id = editing ? teacher.id : values.id.trim().toUpperCase();
      if (!editing && data.teachers.some(item => item.id === id)) return { error: 'That teacher ID is already in use.', field: 'id' };
      if (emailTaken(values.email, editing ? teacher.id : '')) return { error: 'That email address is already used by another person.', field: 'email' };
      if (values.end && values.end < values.start) return { error: 'End date cannot be before the start date.', field: 'end' };
      const record = { id, name: values.name, email: values.email, phone: values.phone, department: values.department, title: values.title, specialization: values.specialization, type: values.type, status: values.status, start: values.start, end: values.end || '', personType: 'TEACHER', teacher: true };
      if (editing) {
        const index = data.teachers.findIndex(item => item.id === teacher.id); data.teachers[index] = { ...data.teachers[index], ...record };
        const linkedUser = data.users.find(user => user.id === teacher.userId); if (linkedUser) { linkedUser.name = values.name; linkedUser.email = values.email; }
        data.classes.forEach(cls => { if (cls.teacherId === teacher.id) cls.teacher = values.name; });
      } else {
        const userId = `u-teacher-${Date.now()}`; record.userId = userId; record.createdAt = new Date().toISOString();
        data.teachers.push(record); data.users.push({ id: userId, username: uniqueUsername(id), password: 'orbit123', role: 'TEACHER', name: values.name, email: values.email });
      }
      save(); return { message: editing ? 'Teacher profile updated.' : 'Teacher created. Default password: orbit123.' };
    }
  });
}

function openStudentForm(student = null, options = {}) {
  const editing = Boolean(student); const teacherMode = Boolean(options.teacherMode) && isTeacher();
  const allowedClasses = teacherMode ? assignedClasses(currentTeacher()) : data.classes;
  if (teacherMode && !allowedClasses.length) { showToast('You need an assigned class before adding students.', 'error'); return; }
  const classOptions = teacherMode
    ? allowedClasses.map(cls => ({ value: cls.id, label: `${cls.name} · ${getBatch(cls.batchId)?.name || ''}` }))
    : [{ value: '', label: 'Unassigned' }, ...allowedClasses.map(cls => ({ value: cls.id, label: `${cls.name} · ${getBatch(cls.batchId)?.name || ''}` }))];
  openFormModal({
    title: editing ? 'Edit student' : teacherMode ? 'Add student' : 'Register student', subtitle: editing ? 'Update learner details and class assignment.' : teacherMode ? 'Register a learner in one of your assigned classes.' : 'Create a learner profile and sign-in account.', submitLabel: editing ? 'Save changes' : teacherMode ? 'Add student' : 'Register student', size: 'modal-lg',
    fields: [
      { name: 'name', label: 'Full name', value: student?.name || '', placeholder: 'e.g. Nora Ali', required: true, full: true },
      { name: 'id', label: 'Student ID', value: student?.id || `STU-${200 + data.students.length + 1}`, required: true, disabled: editing, hint: editing ? 'Student IDs cannot be changed.' : 'Used as the sign-in username.' },
      { name: 'email', label: 'Email address', type: 'email', value: student?.email || '', placeholder: 'name@orbit.edu', required: true },
      { name: 'phone', label: 'Phone number', type: 'tel', value: student?.phone || '', placeholder: '+95 9 000 000 000' },
      { name: 'guardian', label: 'Guardian name', value: student?.guardian || '', required: true },
      { name: 'classId', label: 'Class assignment', type: 'select', value: student?.classId || (teacherMode ? allowedClasses[0]?.id : ''), options: classOptions, required: teacherMode },
      { name: 'admission', label: 'Admission date', type: 'date', value: student?.admission || dateOffset(0), required: true },
      { name: 'status', label: 'Status', type: 'select', value: student?.status || 'ACTIVE', options: STUDENT_STATUSES.map(value => ({ value, label: statusLabel(value) })), required: true }
    ],
    onSubmit(values) {
      const id = editing ? student.id : values.id.trim().toUpperCase();
      if (!editing && data.students.some(item => item.id === id)) return { error: 'That student ID is already in use.', field: 'id' };
      if (emailTaken(values.email, '', editing ? student.id : '')) return { error: 'That email address is already used by another person.', field: 'email' };
      const cls = getClass(values.classId);
      if (teacherMode && !allowedClasses.some(item => item.id === values.classId)) return { error: 'Choose one of your assigned classes.', field: 'classId' };
      if (cls && studentsInClass(cls.id).filter(item => item.id !== student?.id).length >= Number(cls.capacity || 0)) return { error: 'That class is already at capacity.', field: 'classId' };
      const record = { id, name: values.name, email: values.email, phone: values.phone, guardian: values.guardian, classId: cls?.id || '', className: cls?.name || 'Unassigned', batchId: cls?.batchId || '', admission: values.admission, status: values.status, personType: 'STUDENT' };
      if (editing) {
        const index = data.students.findIndex(item => item.id === student.id); data.students[index] = { ...data.students[index], ...record };
        const linkedUser = data.users.find(user => user.id === student.userId); if (linkedUser) { linkedUser.name = values.name; linkedUser.email = values.email; }
      } else {
        const userId = `u-student-${Date.now()}`; record.userId = userId; record.createdAt = new Date().toISOString();
        data.students.push(record); data.users.push({ id: userId, username: uniqueUsername(id), password: 'orbit123', role: 'STUDENT', name: values.name, email: values.email });
      }
      save(); return { message: editing ? 'Student record updated.' : 'Student registered. Default password: orbit123.' };
    }
  });
}

function openAssignClassForm(student) {
  openFormModal({
    title: 'Assign student to a class', subtitle: `${student.name} · ${student.id}`, submitLabel: 'Assign class',
    fields: [{ name: 'classId', label: 'Class', type: 'select', value: student.classId || '', options: [{ value: '', label: 'Unassigned' }, ...data.classes.map(cls => ({ value: cls.id, label: `${cls.name} · ${getBatch(cls.batchId)?.name || ''}` }))], required: true }],
    onSubmit(values) {
      const cls = getClass(values.classId); if (!cls) return { error: 'Select a class to assign the student.', field: 'classId' };
      if (studentsInClass(cls.id).filter(item => item.id !== student.id).length >= Number(cls.capacity || 0)) return { error: 'That class is already at capacity.', field: 'classId' };
      student.classId = cls.id; student.className = cls.name; student.batchId = cls.batchId; save(); return { message: 'Student class assignment updated.' };
    }
  });
}

function openBatchForm(batch = null) {
  const editing = Boolean(batch);
  openFormModal({
    title: editing ? 'Edit batch' : 'Create batch', subtitle: 'Batches group classes within an academic year.', submitLabel: editing ? 'Save batch' : 'Create batch',
    fields: [
      { name: 'name', label: 'Batch name', value: batch?.name || '', placeholder: 'e.g. FE or IP', required: true },
      { name: 'academicYear', label: 'Academic year', value: batch?.academicYear || '2026–2027', placeholder: '2026–2027', required: true },
      { name: 'status', label: 'Status', type: 'select', value: batch?.status || 'ACTIVE', options: [{ value: 'ACTIVE', label: 'Active' }, { value: 'INACTIVE', label: 'Inactive' }], required: true },
      { name: 'description', label: 'Description', type: 'textarea', value: batch?.description || '', placeholder: 'Short description of this academic group', full: true, rows: 3 }
    ],
    onSubmit(values) {
      if (data.batches.some(item => normalizeName(item.name) === normalizeName(values.name) && item.id !== batch?.id)) return { error: 'A batch with that name already exists.', field: 'name' };
      if (editing) { Object.assign(batch, values); save(); return { message: 'Batch updated.' }; }
      const id = `BAT-${values.name.replace(/\D/g, '') || Date.now().toString().slice(-4)}`; let unique = id; let index = 1; while (data.batches.some(item => item.id === unique)) unique = `${id}-${++index}`;
      data.batches.push({ id: unique, ...values, createdAt: new Date().toISOString() }); save(); return { message: 'Batch created.' };
    }
  });
}

function openClassForm(cls = null) {
  const editing = Boolean(cls); const currentCount = cls ? studentsInClass(cls.id).length : 0;
  openFormModal({
    title: editing ? 'Edit class' : 'Create class', subtitle: 'Assign a batch, class teacher, room and capacity.', submitLabel: editing ? 'Save class' : 'Create class', size: 'modal-lg',
    fields: [
      { name: 'name', label: 'Class name', value: cls?.name || '', placeholder: 'e.g. FE · A or IP · A', required: true },
      { name: 'batchId', label: 'Batch', type: 'select', value: cls?.batchId || data.batches[0]?.id || '', options: data.batches.map(batch => ({ value: batch.id, label: batch.name })), required: true },
      { name: 'teacherId', label: 'Class teacher', type: 'select', value: cls?.teacherId || '', options: [{ value: '', label: 'Unassigned' }, ...data.teachers.filter(item => item.status === 'ACTIVE').map(teacher => ({ value: teacher.id, label: `${teacher.name} · ${teacher.department}` }))] },
      { name: 'subject', label: 'Primary subject', value: cls?.subject || '', placeholder: 'e.g. Fundamental Technology' },
      { name: 'room', label: 'Room', value: cls?.room || '', placeholder: 'e.g. B-203', required: true },
      { name: 'capacity', label: 'Capacity', type: 'number', value: cls?.capacity || 30, min: currentCount || 1, step: '1', required: true, hint: `${currentCount} students currently enrolled` },
      { name: 'status', label: 'Status', type: 'select', value: cls?.status || 'ACTIVE', options: [{ value: 'ACTIVE', label: 'Active' }, { value: 'INACTIVE', label: 'Inactive' }], required: true }
    ],
    onSubmit(values) {
      if (data.classes.some(item => normalizeName(item.name) === normalizeName(values.name) && item.id !== cls?.id)) return { error: 'A class with that name already exists.', field: 'name' };
      if (Number(values.capacity) < currentCount) return { error: `Capacity cannot be lower than the ${currentCount} enrolled students.`, field: 'capacity' };
      const teacher = getTeacher(values.teacherId); const batch = getBatch(values.batchId);
      if (editing) {
        const oldName = cls.name; Object.assign(cls, { name: values.name, batchId: values.batchId, teacherId: teacher?.id || '', teacher: teacher?.name || '', subject: values.subject, room: values.room, capacity: Number(values.capacity), status: values.status });
        data.students.forEach(student => { if (student.classId === cls.id) { student.className = cls.name; student.batchId = cls.batchId; } });
        data.timetable.forEach(session => { if (session.classId === cls.id) { session.className = cls.name; session.batchId = cls.batchId; if (!session.room || session.room === cls.room) session.room = values.room; } });
        save(); return { message: `Class updated${oldName !== cls.name ? ' and student records synchronised' : ''}.` };
      }
      const id = `CLS-${(batch?.name || values.name).replace(/\D/g, '')}${(values.name.split('·')[1] || 'A').trim().replace(/[^a-zA-Z0-9]/g, '')}`.toUpperCase(); let unique = id; let index = 1; while (data.classes.some(item => item.id === unique)) unique = `${id}-${++index}`;
      data.classes.push({ id: unique, name: values.name, batchId: values.batchId, teacherId: teacher?.id || '', teacher: teacher?.name || '', subject: values.subject, room: values.room, capacity: Number(values.capacity), status: values.status, createdAt: new Date().toISOString() });
      save(); return { message: 'Class created.' };
    }
  });
}

function openSessionForm(session = null) {
  const editing = Boolean(session);
  openFormModal({
    title: editing ? 'Edit class session' : 'Schedule class', subtitle: 'Timetable entries appear in class, teacher and student schedules.', submitLabel: editing ? 'Save session' : 'Schedule class', size: 'modal-lg',
    fields: [
      { name: 'classId', label: 'Class', type: 'select', value: session?.classId || data.classes[0]?.id || '', options: data.classes.map(cls => ({ value: cls.id, label: cls.name })), required: true },
      { name: 'subject', label: 'Subject', value: session?.subject || '', placeholder: 'e.g. Programming Fundamentals', required: true },
      { name: 'teacherId', label: 'Teacher', type: 'select', value: session?.teacherId || '', options: data.teachers.filter(item => item.status === 'ACTIVE').map(teacher => ({ value: teacher.id, label: `${teacher.name} · ${teacher.department}` })), required: true },
      { name: 'room', label: 'Room', value: session?.room || '', placeholder: 'e.g. B-203', required: true },
      { name: 'day', label: 'Day', type: 'select', value: session?.day || (SCHOOL_DAYS.includes(currentDayShort()) ? currentDayShort() : 'Mon'), options: SCHOOL_DAYS.map(day => ({ value: day, label: DAY_LABELS[day] })), required: true },
      { name: 'start', label: 'Start time', type: 'time', value: session?.start || '09:00', required: true },
      { name: 'end', label: 'End time', type: 'time', value: session?.end || '09:45', required: true }
    ],
    onSubmit(values) {
      if (values.end <= values.start) return { error: 'End time must be after the start time.', field: 'end' };
      const conflict = data.timetable.find(item => item.id !== session?.id && item.day === values.day && item.teacherId === values.teacherId && values.start < item.end && values.end > item.start);
      if (conflict) return { error: `That teacher is already teaching ${conflict.subject} at this time.`, field: 'start' };
      const classConflict = data.timetable.find(item => item.id !== session?.id && item.day === values.day && item.classId === values.classId && values.start < item.end && values.end > item.start);
      if (classConflict) return { error: `That class already has ${classConflict.subject} at this time.`, field: 'start' };
      const cls = getClass(values.classId); const teacher = getTeacher(values.teacherId);
      const record = { day: values.day, start: values.start, end: values.end, subject: values.subject, classId: cls?.id || '', className: cls?.name || '', batchId: cls?.batchId || '', teacherId: teacher?.id || '', teacher: teacher?.name || '', room: values.room };
      if (editing) { Object.assign(session, record); save(); return { message: 'Class session updated.' }; }
      data.timetable.push({ id: `S-${Date.now()}`, ...record, createdAt: new Date().toISOString() }); save(); return { message: 'Class scheduled.' };
    }
  });
}

function openMeetingForm(meeting = null) {
  const editing = Boolean(meeting);
  openFormModal({
    title: editing ? 'Edit meeting' : 'Schedule meeting', subtitle: 'Meetings are visible to teaching staff in their timetable workspace.', submitLabel: editing ? 'Save meeting' : 'Schedule meeting',
    fields: [
      { name: 'title', label: 'Meeting title', value: meeting?.title || '', placeholder: 'e.g. Academic review', required: true, full: true },
      { name: 'date', label: 'Date', type: 'date', value: meeting?.date || dateOffset(1), min: dateOffset(0), required: true },
      { name: 'time', label: 'Time', type: 'time', value: meeting?.time?.includes('AM') || meeting?.time?.includes('PM') ? '10:00' : (meeting?.time || '10:00'), required: true },
      { name: 'location', label: 'Location or link', value: meeting?.location || '', placeholder: 'Main Hall', required: true },
      { name: 'audience', label: 'Audience', type: 'select', value: meeting?.audience || 'TEACHERS', options: [{ value: 'TEACHERS', label: 'Teaching staff' }, { value: 'STAFF', label: 'All staff' }, { value: 'STUDENTS', label: 'Students' }, { value: 'ALL', label: 'Everyone' }], required: true },
      { name: 'description', label: 'Agenda / description', type: 'textarea', value: meeting?.description || '', placeholder: 'What will be discussed?', full: true, rows: 3 }
    ],
    onSubmit(values) {
      if (editing) { Object.assign(meeting, values); save(); return { message: 'Meeting updated.' }; }
      data.meetings.push({ id: `M-${Date.now()}`, ...values }); save(); return { message: 'Meeting scheduled.' };
    }
  });
}

function openLeaveForm(typeName = '') {
  const profile = currentProfile(); if (!profile || !(isTeacher() || isStudent())) { showToast('Only students and teachers can request leave.', 'error'); return; }
  const type = LEAVE_TYPES.find(item => item.name === typeName) || LEAVE_TYPES[0];
  openFormModal({
    title: 'Request leave', subtitle: 'Your request will be reviewed by the Orbit administration.', submitLabel: 'Submit request',
    fields: [
      { name: 'type', label: 'Leave type', type: 'select', value: type.name, options: LEAVE_TYPES.map(item => ({ value: item.name, label: `${item.name} · ${availableLeave(profile.id, item.name)} days available` })), required: true },
      { name: 'from', label: 'From', type: 'date', value: dateOffset(1), min: dateOffset(0), required: true },
      { name: 'to', label: 'To', type: 'date', value: dateOffset(1), min: dateOffset(0), required: true },
      { name: 'reason', label: 'Reason', type: 'textarea', value: '', placeholder: 'Give a short reason for this request', required: true, minLength: 5, full: true, rows: 3 }
    ],
    onSubmit(values) {
      if (values.to < values.from) return { error: 'The end date cannot be before the start date.', field: 'to' };
      const days = inclusiveDays(values.from, values.to); const available = availableLeave(profile.id, values.type);
      if (days > available) return { error: `This request needs ${days} days but only ${available} are available for ${values.type}.`, field: 'from' };
      data.leaves.push({ id: `leave-${Date.now()}`, personId: profile.id, personType: isTeacher() ? 'TEACHER' : 'STUDENT', type: values.type, from: values.from, to: values.to, reason: values.reason, status: 'PENDING', submittedAt: new Date().toISOString() });
      pushNotification({ title: 'New leave request', message: `${profile.name} requested ${values.type.toLowerCase()} from ${prettyDate(values.from)} to ${prettyDate(values.to)}.`, audience: 'ADMIN' });
      save(); return { message: 'Leave request submitted for review.' };
    }
  });
}

function openResignationForm() {
  if (!isTeacher()) { showToast('Only teachers can submit a resignation request.', 'error'); return; }
  const teacher = currentTeacher(); if (!teacher) return;
  if (data.resignations.some(item => item.teacherId === teacher.id && item.status === 'PENDING')) { showToast('You already have a resignation request awaiting review.', 'info'); return; }
  openFormModal({
    title: 'Submit resignation', subtitle: 'This request is sent to the administration for review.', submitLabel: 'Submit resignation',
    fields: [
      { name: 'date', label: 'Resignation date', type: 'date', value: dateOffset(30), min: dateOffset(0), required: true },
      { name: 'lastDay', label: 'Last working day', type: 'date', value: dateOffset(60), min: dateOffset(0), required: true },
      { name: 'reason', label: 'Reason', type: 'textarea', value: '', placeholder: 'Please provide a short reason for resigning', required: true, minLength: 10, full: true, rows: 3 }
    ],
    onSubmit(values) {
      if (values.lastDay < values.date) return { error: 'The last working day must be on or after the resignation date.', field: 'lastDay' };
      data.resignations.push({ id: `res-${Date.now()}`, teacherId: teacher.id, personType: 'TEACHER', date: values.date, lastDay: values.lastDay, reason: values.reason, status: 'PENDING', submittedAt: new Date().toISOString() });
      pushNotification({ title: 'Resignation submitted', message: `${teacher.name} submitted a resignation request. Last working day: ${prettyDate(values.lastDay)}.`, audience: 'ADMIN', important: true });
      save(); return { message: 'Resignation request submitted.' };
    }
  });
}

function openNotificationForm(audience = 'ALL') {
  if (!isAdmin()) { showToast('Only administrators can publish notifications.', 'error'); return; }
  openFormModal({
    title: 'Publish announcement', subtitle: 'Send an update to students, teachers or the whole Orbit community.', submitLabel: 'Send notification', size: 'modal-lg',
    fields: [
      { name: 'title', label: 'Title', value: '', placeholder: 'Announcement title', required: true, full: true },
      { name: 'audience', label: 'Audience', type: 'select', value: audience, options: [{ value: 'ALL', label: 'Everyone' }, { value: 'STUDENT', label: 'Students' }, { value: 'TEACHER', label: 'Teachers' }, { value: 'ADMIN', label: 'Administrators' }], required: true },
      { name: 'important', label: 'Mark as important', type: 'checkbox', value: '', placeholder: 'Show as an important update', full: false },
      { name: 'message', label: 'Message', type: 'textarea', value: '', placeholder: 'Write the announcement…', required: true, minLength: 10, full: true, rows: 5 }
    ],
    onSubmit(values) {
      pushNotification({ title: values.title, message: values.message, audience: values.audience, important: values.important === 'on' }); save(); return { message: 'Notification published.' };
    }
  });
}

function openAssignStudentsModal(cls) {
  const students = data.students.slice().sort((a, b) => a.name.localeCompare(b.name));
  const body = `<form id="assignStudentsForm" class="orbit-form"><div class="assign-class-summary"><span class="batch-badge">${icon('layers')}</span><div><b>${escapeHtml(cls.name)}</b><small>${studentsInClass(cls.id).length} enrolled · ${escapeHtml(getBatch(cls.batchId)?.name || '')}</small></div><span class="badge neutral">${cls.capacity} seats</span></div><div class="student-check-list">${students.map(student => { const checked = student.classId === cls.id; return `<label class="student-check ${checked ? 'selected' : ''}"><input type="checkbox" name="students" value="${student.id}" ${checked ? 'checked' : ''}><span class="check-box">${icon('check')}</span>${avatar(student.name)}<span class="check-copy"><b>${escapeHtml(student.name)}</b><small>${student.id} · ${escapeHtml(student.className || 'Unassigned')}</small></span></label>`; }).join('')}</div><div class="modal-actions"><button type="button" class="btn btn-secondary" data-close-modal>Cancel</button><button type="submit" class="btn btn-primary">Save enrolments</button></div></form>`;
  openCustomFormModal({
    title: 'Assign students', subtitle: `${cls.name} · select the learners to enrol in this class`, body, size: 'modal-lg',
    onSubmit(form) {
      const selected = new Set(new FormData(form).getAll('students')); let added = 0; let removed = 0;
      data.students.forEach(student => {
        if (selected.has(student.id) && student.classId !== cls.id) { student.classId = cls.id; student.className = cls.name; student.batchId = cls.batchId; added += 1; }
        if (!selected.has(student.id) && student.classId === cls.id) { student.classId = ''; student.className = 'Unassigned'; student.batchId = ''; removed += 1; }
      });
      save(); closeModal(); showToast(`${added} student${added === 1 ? '' : 's'} assigned${removed ? `, ${removed} unassigned` : ''}.`, 'success'); render();
    }
  });
}

function openTeacherDetail(id) {
  const teacher = getTeacher(id); if (!teacher) return;
  if (!isAdmin() && currentTeacher()?.id !== teacher.id) { showToast('You can only view your own teaching profile.', 'error'); return; }
  const classes = assignedClasses(teacher); const records = attendanceFor(teacher.id); const rate = attendanceRate(records);
  showModal({
    title: teacher.name, subtitle: `${teacher.title} · ${teacher.department}`, size: 'modal-lg',
    body: `<div class="detail-profile"><div class="detail-profile-head">${avatar(teacher.name, 'xl')}<div><h3>${escapeHtml(teacher.name)}</h3><p>${escapeHtml(teacher.email)} · ${escapeHtml(teacher.phone)}</p><div class="profile-tags">${statusBadge(teacher.status)}${statusBadge(teacher.type)}<span class="badge neutral">${escapeHtml(teacher.id)}</span></div></div></div><div class="detail-stats"><div><b>${rate}%</b><span>Attendance</span></div><div><b>${classes.length}</b><span>Classes</span></div><div><b>${classes.reduce((sum, cls) => sum + studentsInClass(cls.id).length, 0)}</b><span>Students</span></div></div></div><div class="detail-grid">${infoRow('Department', escapeHtml(teacher.department), 'layers')}${infoRow('Specialization', escapeHtml(teacher.specialization), 'award')}${infoRow('Start date', prettyDate(teacher.start), 'calendar')}${infoRow('Employment', teacher.type === 'PROBATION' ? 'Probation' : 'Permanent', 'file-text')}${infoRow('Email', escapeHtml(teacher.email), 'mail')}${infoRow('Phone', escapeHtml(teacher.phone), 'phone')}</div>${classes.length ? `<h3 class="subheading">Assigned classes</h3><div class="detail-list">${classes.map(cls => `<div><span class="batch-badge">${icon('book-open')}</span><div><b>${escapeHtml(cls.name)}</b><small>${studentsInClass(cls.id).length} students · Room ${escapeHtml(cls.room)}</small></div></div>`).join('')}</div>` : ''}`,
    footer: `${isAdmin() ? `<button class="btn btn-primary" data-action="edit-teacher" data-id="${teacher.id}">${icon('edit')}Edit teacher</button>` : ''}<button class="btn btn-secondary" data-close-modal>Close</button>`
  });
}

function openStudentDetail(id) {
  const student = getStudent(id); if (!student) return;
  if (isTeacher() && !assignedStudents(currentTeacher()).some(item => item.id === student.id)) { showToast('You can only view students in your assigned classes.', 'error'); return; }
  if (isStudent() && currentStudent()?.id !== student.id) { showToast('You can only view your own profile.', 'error'); return; }
  const cls = getClass(student.classId); const batch = getBatch(cls?.batchId); const records = attendanceFor(student.id); const counts = statusCounts(records); const rate = attendanceRate(records);
  showModal({
    title: student.name, subtitle: `${student.id} · ${cls?.name || 'Unassigned'}`, size: 'modal-lg',
    body: `<div class="detail-profile"><div class="detail-profile-head">${avatar(student.name, 'xl')}<div><h3>${escapeHtml(student.name)}</h3><p>${escapeHtml(student.email)} · ${escapeHtml(student.phone)}</p><div class="profile-tags">${statusBadge(student.status)}<span class="badge neutral">${escapeHtml(cls?.name || 'Unassigned')}</span><span class="badge neutral">${escapeHtml(batch?.name || 'No batch')}</span></div></div></div><div class="detail-stats"><div><b>${rate}%</b><span>Attendance</span></div><div><b>${counts.PRESENT}</b><span>Present</span></div><div><b>${counts.LATE}</b><span>Late</span></div></div></div><div class="detail-grid">${infoRow('Guardian', escapeHtml(student.guardian), 'users')}${infoRow('Admission date', prettyDate(student.admission), 'calendar')}${infoRow('Class', escapeHtml(cls?.name || 'Unassigned'), 'book-open')}${infoRow('Batch', escapeHtml(batch?.name || '—'), 'layers')}${infoRow('Email', escapeHtml(student.email), 'mail')}${infoRow('Phone', escapeHtml(student.phone), 'phone')}</div><div class="attendance-detail-summary">${progressBar(rate, rate >= 90 ? 'teal' : 'amber')}<span>${rate}% attendance · ${counts.ABSENT} absent sessions</span></div>`,
    footer: `${isAdmin() ? `<button class="btn btn-primary" data-action="edit-student" data-id="${student.id}">${icon('edit')}Edit student</button>` : ''}<button class="btn btn-secondary" data-close-modal>Close</button>`
  });
}

function openNotificationDetail(id) {
  const note = data.notifications.find(item => item.id === id); if (!note) return;
  if (!isAdmin() && note.audience !== 'ALL' && note.audience !== currentUser.role && note.userId !== currentUser.id) { showToast('You cannot open this notification.', 'error'); return; }
  if (note.unread) { note.unread = false; save(); updateShell(); }
  showModal({ title: 'Notification', body: notificationDetail(note), footer: `<button class="btn btn-secondary" data-close-modal>Close</button>` });
  render();
}

function openAccountModal() {
  const profile = currentProfile();
  showModal({
    title: 'Account details', subtitle: 'Your Orbit sign-in and linked record.',
    body: `<div class="account-card"><span class="avatar xl tone-${avatarTone(currentUser.name)}">${initials(currentUser.name)}</span><div><h3>${escapeHtml(currentUser.name)}</h3><p>${escapeHtml(currentUser.email)}</p><div class="profile-tags"><span class="badge info">${formatRole(currentUser.role)}</span>${profile ? `<span class="badge neutral">${escapeHtml(profile.id)}</span>` : ''}</div></div></div><div class="detail-grid">${infoRow('Username', escapeHtml(currentUser.username), 'key')}${infoRow('Role', formatRole(currentUser.role), 'shield')}${profile ? infoRow('Linked record', escapeHtml(profile.id), 'file-text') : ''}${profile?.name ? infoRow('Record name', escapeHtml(profile.name), 'user') : ''}</div><div class="help-strip"><span class="help-icon">${icon('info')}</span><div><h3>Prototype authentication</h3><p>Orbit is running as a frontend prototype. Authentication and role checks are demonstrated in the browser and should be enforced by a real backend before production use.</p></div></div>`,
    footer: `<button class="btn btn-secondary" data-close-modal>Close</button>`
  });
}
