/* ORBIT — shared views used by more than one role. */
function greetingWord() { const hour = new Date().getHours(); return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'; }
function attendanceTrendFor(personId, days = 5) {
  return recentSchoolDays(days).map(date => ({ label: shortDate(date), date, value: attendanceRate(data.attendance.filter(item => item.personId === personId && item.date === date)) })).map(item => ({ ...item, label: new Intl.DateTimeFormat('en', { weekday: 'short' }).format(parseISODate(item.date)) }));
}
function notificationsPage() {
  const notes = notificationsFor(currentUser);
  const filter = ui.noticeFilter || 'all';
  const visible = notes.filter(note => filter === 'unread' ? note.unread : filter === 'important' ? note.important : true);
  const unread = notes.filter(note => note.unread).length;
  const important = notes.filter(note => note.important).length;
  return `${pageHeader('Notifications', 'Announcements, updates and important messages from the Orbit administration.', unread ? '<button class="btn btn-secondary" data-action="mark-all-read">' + icon('check-circle') + 'Mark all as read</button>' : '')}
    <section class="stat-grid stat-grid-3">${statCard({ label: 'Total messages', value: notes.length, iconName: 'bell', tone: 'indigo', foot: 'In your inbox' })}${statCard({ label: 'Unread', value: unread, iconName: 'mail', tone: unread ? 'amber' : 'teal', foot: unread ? 'Waiting for your attention' : 'You are all caught up' })}${statCard({ label: 'Important', value: important, iconName: 'alert-circle', tone: 'rose', foot: 'Marked as priority' })}</section>
    <section class="panel notifications-panel"><div class="panel-head"><div class="panel-title"><span class="panel-icon">${icon('bell')}</span><div><h2>Message centre</h2><p>${unread ? `${unread} unread message${unread === 1 ? '' : 's'}` : 'Everything has been read'}</p></div></div>${tabs([{ label: 'All', value: 'all', count: notes.length }, { label: 'Unread', value: 'unread', count: unread }, { label: 'Important', value: 'important', count: important }], filter, 'noticeFilter')}</div><div class="panel-body notification-list">${visible.length ? visible.map(note => `<article class="notification-card ${note.unread ? 'unread' : ''}" data-action="open-notification" data-id="${note.id}" tabindex="0" role="button"><span class="notification-mark ${note.important ? 'important' : ''}">${icon(note.important ? 'alert-circle' : note.unread ? 'mail' : 'check-circle')}</span><div class="notification-copy"><div class="notification-title"><h3>${escapeHtml(note.title)}</h3>${note.unread ? '<span class="unread-dot"></span>' : ''}${note.important ? '<span class="badge danger">Important</span>' : ''}</div><p>${escapeHtml(note.message)}</p><div class="notification-meta"><span>${icon('clock')}${relativeTime(note.createdAt)}</span><span>${icon('users')}${note.audience === 'ALL' ? 'Everyone' : formatRole(note.audience)}</span></div></div><span class="notification-arrow">${icon('chevron-right')}</span></article>`).join('') : emptyState('bell', 'No notifications here', filter === 'all' ? 'New announcements from Orbit will appear here.' : 'There are no messages in this filter.', filter === 'all' ? '' : '<button class="btn btn-secondary" data-action="set-ui" data-key="noticeFilter" data-value="all">View all messages</button>')}</div></section>`;
}

function notificationDetail(note) {
  return `<div class="notice-detail"><div class="notice-detail-head"><span class="notification-mark ${note.important ? 'important' : ''}">${icon(note.important ? 'alert-circle' : 'bell')}</span><div><div class="notice-tags">${note.important ? '<span class="badge danger">Important</span>' : ''}<span class="badge neutral">${note.audience === 'ALL' ? 'Everyone' : formatRole(note.audience)}</span></div><h2>${escapeHtml(note.title)}</h2><p class="muted">Sent ${relativeTime(note.createdAt)} · ${prettyDate(note.createdAt)}</p></div></div><div class="notice-body"><p>${escapeHtml(note.message)}</p></div><div class="notice-detail-foot"><span>${icon('shield')} Orbit administration</span><span>${icon('calendar')} ${prettyDate(note.createdAt)}</span></div></div>`;
}

function leaveTypeCards(personId) {
  return `<div class="leave-type-grid">${LEAVE_TYPES.map(type => { const available = availableLeave(personId, type.name); const used = usedLeave(personId, type.name); return `<article class="leave-type-card"><div class="leave-type-icon ${type.tone}">${icon(type.icon)}</div><div class="leave-type-copy"><div class="leave-type-title"><h3>${escapeHtml(type.name)}</h3><span class="badge ${available > 2 ? 'success' : available ? 'warning' : 'danger'}">${available} days left</span></div><p>${escapeHtml(type.description)}</p><div class="leave-type-policy">${icon('info')}<span>${escapeHtml(type.policy)}</span></div><div class="leave-type-meta"><span>${icon('calendar')}${type.days} days / year</span><span>${icon('check-circle')}${used} used</span></div><button class="btn btn-secondary btn-sm" data-action="request-leave" data-type="${escapeHtml(type.name)}">${icon('plus')}Request leave</button></div></article>`; }).join('')}</div>`;
}

function requestStatusTimeline(item) {
  const submitted = `<div class="timeline-step done"><span></span><div><b>Submitted</b><small>${relativeTime(item.submittedAt)}</small></div></div>`;
  const review = `<div class="timeline-step ${item.status !== 'PENDING' ? 'done' : 'current'}"><span></span><div><b>${item.status === 'PENDING' ? 'Awaiting review' : 'Reviewed'}</b><small>${item.status === 'PENDING' ? 'With the administration' : relativeTime(item.decidedAt)}</small></div></div>`;
  const outcome = `<div class="timeline-step ${item.status === 'APPROVED' ? 'approved' : item.status === 'REJECTED' ? 'rejected' : ''}"><span></span><div><b>${statusLabel(item.status)}</b><small>${item.status === 'PENDING' ? 'Decision pending' : 'Final decision'}</small></div></div>`;
  return `<div class="timeline-horizontal">${submitted}${review}${outcome}</div>`;
}

