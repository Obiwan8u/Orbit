/* ORBIT — reusable UI components, charts, tables and form helpers. */
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const CHART_COLORS = { indigo: '#4f5ce8', teal: '#0f9d8a', amber: '#e0982e', rose: '#d9536a', slate: '#94a3b8' };
let chartUid = 0;

function escapeHtml(value = '') { return String(value ?? '').replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char]); }
function icon(name, className = '') { return `<svg class="icon ${className}" aria-hidden="true"><use href="#i-${name}"></use></svg>`; }
function initials(name = '') { return String(name).split(/\s+/).filter(Boolean).map(part => part[0]).join('').slice(0, 2).toUpperCase() || '?'; }
function avatarTone(name = '') { const tones = ['indigo', 'teal', 'amber', 'rose', 'violet', 'sky']; let hash = 0; for (const char of String(name)) hash = (hash + char.charCodeAt(0)) % 997; return tones[hash % tones.length]; }
function avatar(name, size = '') { return `<span class="avatar tone-${avatarTone(name)} ${size}">${escapeHtml(initials(name))}</span>`; }
function formatRole(role) { return ({ ADMIN: 'Administrator', TEACHER: 'Teacher', STUDENT: 'Student' })[role] || role; }
function statusLabel(status = '') { return String(status).replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase()); }
function employmentLabel(type = '') { return type === 'PART_TIME' ? 'Part time' : 'Permanent'; }
function statusClass(status = '') {
  const value = String(status).toUpperCase();
  if (['PRESENT', 'ACTIVE', 'APPROVED', 'PERMANENT', 'SENT', 'SUCCESS'].includes(value)) return 'success';
  if (['LATE', 'PENDING', 'ON_LEAVE', 'SCHEDULED'].includes(value)) return 'warning';
  if (['ABSENT', 'REJECTED', 'INACTIVE', 'WITHDRAWN', 'DANGER'].includes(value)) return 'danger';
  if (['LEAVE', 'ADMIN', 'TEACHER', 'STUDENT', 'INFO', 'PART_TIME'].includes(value)) return 'info';
  return 'neutral';
}
function statusBadge(status) { return `<span class="badge ${statusClass(status)}"><i></i>${escapeHtml(statusLabel(status))}</span>`; }
function toneBadge(label, tone) { return `<span class="badge ${tone}">${escapeHtml(label)}</span>`; }
function personCell(person, subtitle = '', extra = '') {
  if (!person) return `<span class="muted">Unknown record</span>`;
  return `<div class="person-cell">${avatar(person.name)}<div class="person-copy"><b>${escapeHtml(person.name)}</b><small>${escapeHtml(subtitle || person.email || '')}</small>${extra}</div></div>`;
}
function pageHeader(title, description, actions = '') {
  return `<div class="page-header"><div class="page-header-copy"><h1>${title}</h1><p>${description}</p></div>${actions ? `<div class="page-actions">${actions}</div>` : ''}</div>`;
}
function statCard({ label, value, iconName = 'activity', tone = 'indigo', trend = '', trendTone = 'up', foot = '' }) {
  return `<article class="stat-card"><div class="stat-top"><span class="stat-icon ${tone}">${icon(iconName)}</span>${trend ? `<span class="stat-trend ${trendTone}">${icon(trendTone === 'down' ? 'trending-down' : 'trending-up')}${escapeHtml(trend)}</span>` : ''}</div><p class="stat-label">${escapeHtml(label)}</p><div class="stat-value">${value}</div>${foot ? `<p class="stat-foot">${foot}</p>` : ''}</article>`;
}
function panel(title, body, options = {}) {
  const { subtitle = '', actions = '', className = '', iconName = '', pad = true } = options;
  return `<article class="panel ${className}"><div class="panel-head"><div class="panel-title">${iconName ? `<span class="panel-icon">${icon(iconName)}</span>` : ''}<div><h2>${title}</h2>${subtitle ? `<p>${subtitle}</p>` : ''}</div></div>${actions ? `<div class="panel-actions">${actions}</div>` : ''}</div><div class="panel-body ${pad ? '' : 'flush'}">${body}</div></article>`;
}
function emptyState(iconName, title, description, action = '') {
  return `<div class="empty-state"><span class="empty-icon">${icon(iconName)}</span><h3>${escapeHtml(title)}</h3><p>${escapeHtml(description)}</p>${action}</div>`;
}
function inlineEmpty(text) { return `<div class="inline-empty">${icon('info')}<span>${escapeHtml(text)}</span></div>`; }
function tableFilter(id, key, options, label = '') {
  return `<label class="compact-control">${label ? `<span>${escapeHtml(label)}</span>` : ''}<select data-table-filter="${id}" data-filter-key="${key}">${options.map(option => { const value = typeof option === 'string' ? option : option.value; const text = typeof option === 'string' ? option : option.label; return `<option value="${escapeHtml(value)}">${escapeHtml(text)}</option>`; }).join('')}</select></label>`;
}
function tableRow(html, search = '', filters = {}) {
  const attrs = Object.entries(filters).map(([key, value]) => ` data-filter-${key}="${escapeHtml(value)}"`).join('');
  return `<tr data-search="${escapeHtml(String(search).toLowerCase())}"${attrs}>${html}</tr>`;
}
function tablePanel({ id, title, subtitle = '', actions = '', searchPlaceholder = 'Search records…', filters = '', head, rows, colspan = 6, empty = 'No matching records found.', footer = '' }) {
  return `<section class="panel table-panel">
    <div class="table-head"><div class="table-title"><h2>${title}</h2>${subtitle ? `<p>${subtitle}</p>` : ''}</div>${actions ? `<div class="table-actions">${actions}</div>` : ''}</div>
    <div class="table-controls"><label class="search-control">${icon('search')}<input data-table-search="${id}" placeholder="${escapeHtml(searchPlaceholder)}" autocomplete="off"></label>${filters}<span class="table-count" data-table-count="${id}"></span></div>
    <div class="table-wrap"><table data-table="${id}"><thead><tr>${head}</tr></thead><tbody>${rows || ''}<tr data-empty-row class="hidden"><td colspan="${colspan}">${inlineEmpty(empty)}</td></tr></tbody></table></div>
    ${footer ? `<div class="table-foot">${footer}</div>` : ''}
  </section>`;
}
function applyTableFilter(table) {
  if (!table) return;
  const id = table.dataset.table; const search = ($(`[data-table-search="${id}"]`)?.value || '').toLowerCase().trim();
  const filters = $$(`[data-table-filter="${id}"]`).map(select => ({ key: select.dataset.filterKey, value: select.value }));
  const rows = $$('tbody tr[data-search]', table); let visible = 0;
  rows.forEach(row => {
    const matchesSearch = !search || row.dataset.search.includes(search);
    const matchesFilters = filters.every(filter => filter.value === 'ALL' || filter.value === '' || row.dataset[`filter${filter.key[0].toUpperCase()}${filter.key.slice(1)}`] === filter.value);
    const show = matchesSearch && matchesFilters; row.classList.toggle('hidden', !show); if (show) visible += 1;
  });
  const emptyRow = $('[data-empty-row]', table); if (emptyRow) emptyRow.classList.toggle('hidden', visible > 0);
  $$(`[data-table-count="${id}"]`).forEach(node => { node.textContent = `${visible} of ${rows.length} records`; });
}
function applyAllTableFilters() { $$('table[data-table]').forEach(applyTableFilter); }

function lineChart(points, options = {}) {
  const { suffix = '%', tone = 'indigo' } = options; const uid = `chart-${++chartUid}`; const width = 620, height = 190, left = 34, right = 12, top = 14, bottom = 30;
  const innerW = width - left - right, innerH = height - top - bottom; const max = 100;
  const coords = points.map((point, index) => ({ x: left + (points.length === 1 ? innerW / 2 : index * (innerW / (points.length - 1))), y: top + innerH - (Math.max(0, Math.min(max, point.value)) / max) * innerH, ...point }));
  const line = coords.map(point => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ');
  const area = coords.length ? `M ${coords[0].x.toFixed(1)} ${top + innerH} L ${line.replaceAll(' ', ' L ')} L ${coords[coords.length - 1].x.toFixed(1)} ${top + innerH} Z` : '';
  const grid = [0, 25, 50, 75, 100].map(value => { const y = top + innerH - (value / max) * innerH; return `<line class="chart-grid" x1="${left}" x2="${width - right}" y1="${y}" y2="${y}"></line><text class="chart-axis" x="${left - 8}" y="${y + 4}" text-anchor="end">${value}</text>`; }).join('');
  const dots = coords.map(point => `<circle class="chart-dot" cx="${point.x}" cy="${point.y}" r="4.5"><title>${escapeHtml(point.label)}: ${point.value}${suffix}</title></circle>`).join('');
  return `<div class="line-chart"><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Attendance trend">${grid}<defs><linearGradient id="${uid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="${CHART_COLORS[tone]}" stop-opacity=".24"/><stop offset="100%" stop-color="${CHART_COLORS[tone]}" stop-opacity="0"/></linearGradient></defs>${area ? `<path d="${area}" fill="url(#${uid})"></path>` : ''}${coords.length ? `<polyline points="${line}" fill="none" stroke="${CHART_COLORS[tone]}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"></polyline>` : ''}${dots}</svg><div class="chart-labels">${points.map(point => `<span>${escapeHtml(point.label)}</span>`).join('')}</div></div>`;
}
function donutChart(segments, options = {}) {
  const { centerValue = '', centerLabel = '', size = 150 } = options; const total = segments.reduce((sum, segment) => sum + segment.value, 0) || 1;
  const radius = 54, circumference = 2 * Math.PI * radius; let offset = 0;
  const rings = segments.map(segment => {
    const length = (segment.value / total) * circumference; const ring = `<circle cx="75" cy="75" r="${radius}" fill="none" stroke="${segment.color}" stroke-width="15" stroke-linecap="round" stroke-dasharray="${Math.max(0, length - 4)} ${circumference - Math.max(0, length - 4)}" stroke-dashoffset="${-offset}" transform="rotate(-90 75 75)"><title>${escapeHtml(segment.label)}: ${segment.value}</title></circle>`; offset += length; return ring;
  }).join('');
  return `<div class="donut-chart"><svg viewBox="0 0 150 150" width="${size}" height="${size}" role="img" aria-label="${escapeHtml(centerLabel)}"><circle cx="75" cy="75" r="${radius}" fill="none" stroke="var(--surface-3)" stroke-width="15"></circle>${rings}<text x="75" y="72" text-anchor="middle" class="donut-value">${escapeHtml(centerValue)}</text><text x="75" y="91" text-anchor="middle" class="donut-label">${escapeHtml(centerLabel)}</text></svg><div class="donut-legend">${segments.map(segment => `<div><span class="legend-dot" style="background:${segment.color}"></span><span>${escapeHtml(segment.label)}</span><b>${segment.value}</b></div>`).join('')}</div></div>`;
}
function barChart(points, options = {}) {
  const { height = 150, suffix = '' } = options; const max = Math.max(...points.map(point => point.value), 1);
  return `<div class="bar-chart" style="--chart-height:${height}px">${points.map(point => `<div class="bar-column"><div class="bar-track"><span style="height:${Math.max(2, Math.round(point.value / max * 100))}%" title="${escapeHtml(point.label)}: ${point.value}${suffix}"></span></div><small>${escapeHtml(point.label)}</small></div>`).join('')}</div>`;
}
function progressBar(percent, tone = 'indigo') { return `<div class="progress ${tone}"><span style="width:${Math.max(0, Math.min(100, percent))}%"></span></div>`; }
function tabs(items, active, key) { return `<div class="tabs">${items.map(item => `<button class="tab ${item.value === active ? 'active' : ''}" data-action="set-ui" data-key="${key}" data-value="${item.value}">${item.icon ? icon(item.icon) : ''}<span>${escapeHtml(item.label)}</span>${item.count !== undefined ? `<em>${item.count}</em>` : ''}</button>`).join('')}</div>`; }
function iconButton(iconName, action, options = {}) { const { label = '', id = '', extra = '', tone = '', attrs = '' } = options; return `<button class="icon-btn ${tone}" data-action="${action}"${id ? ` data-id="${escapeHtml(id)}"` : ''}${extra} title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}" ${attrs}>${icon(iconName)}</button>`; }
function sessionTone(subject = '') { const tones = ['indigo', 'teal', 'amber', 'rose', 'violet', 'sky']; let hash = 0; for (const char of subject) hash += char.charCodeAt(0); return tones[hash % tones.length]; }
function sessionCard(session, options = {}) {
  const { compact = false, showDate = false } = options; const tone = sessionTone(session.subject);
  return `<div class="session-card ${compact ? 'compact' : ''}"><div class="session-time"><b>${timeLabel(session.start)}</b><span>${timeLabel(session.end)}</span></div><div class="session-main"><div class="session-subject"><span class="subject-dot ${tone}"></span><b>${escapeHtml(session.subject)}</b><span class="badge neutral">${escapeHtml(session.courseName)}</span></div><p>${session.teacher ? `${icon('user')} ${escapeHtml(session.teacher)}` : ''}${session.room ? `${icon('map-pin')} ${escapeHtml(session.room)}` : ''}${showDate ? `${icon('calendar')} ${DAY_LABELS[session.day] || session.day}` : ''}</p></div></div>`;
}
function timetableGrid(sessions, options = {}) {
  const { title = '' } = options;
  return `<div class="timetable-scroll"><div class="timetable-grid"><div class="tt-corner">${icon('clock')}<span>Time</span></div>${SCHOOL_DAYS.map(day => `<div class="tt-day">${DAY_LABELS[day]}</div>`).join('')}${PERIODS.map(period => `<div class="tt-time"><b>${timeLabel(period.start)}</b><span>${timeLabel(period.end)}</span></div>${SCHOOL_DAYS.map(day => { const matches = sessions.filter(item => item.day === day && item.start === period.start); return `<div class="tt-cell">${matches.map(session => `<div class="tt-session tone-${sessionTone(session.subject)}"><b>${escapeHtml(session.subject)}</b><span>${escapeHtml(session.courseName)}</span><small>${escapeHtml(session.room || '')}${session.teacher ? ` · ${escapeHtml(session.teacher.split(' ')[0])}` : ''}</small></div>`).join('')}</div>`; }).join('')}`).join('')}</div></div>${title ? `<div class="timetable-legend">${title}</div>` : ''}`;
}
function infoRow(label, value, iconName = '') { return `<div class="info-row">${iconName ? `<span class="info-icon">${icon(iconName)}</span>` : ''}<div><small>${escapeHtml(label)}</small><b>${value || '—'}</b></div></div>`; }
function activityItem(item) { return `<div class="activity-item"><span class="activity-icon ${item.tone || 'indigo'}">${icon(item.icon || 'activity')}</span><div class="activity-copy"><b>${escapeHtml(item.title)}</b><small>${escapeHtml(item.detail)} · ${relativeTime(item.at)}</small></div></div>`; }

/* ---------- Forms ---------- */
function formField(field) {
  const { name, label, type = 'text', value = '', placeholder = '', required = false, options = null, full = false, hint = '', rows = 4, min = '', max = '', step = '', disabled = false } = field;
  const attrs = `name="${escapeHtml(name)}" id="field-${escapeHtml(name)}" ${required ? 'required' : ''} ${min ? `min="${min}"` : ''} ${max ? `max="${max}"` : ''} ${step ? `step="${step}"` : ''} ${disabled ? 'disabled' : ''}`;
  let control = '';
  if (type === 'select') control = `<select ${attrs}>${(options || []).map(option => { const optionValue = typeof option === 'string' ? option : option.value; const optionLabel = typeof option === 'string' ? option : option.label; return `<option value="${escapeHtml(optionValue)}" ${String(value) === String(optionValue) ? 'selected' : ''}>${escapeHtml(optionLabel)}</option>`; }).join('')}</select>`;
  else if (type === 'textarea') control = `<textarea ${attrs} rows="${rows}" placeholder="${escapeHtml(placeholder)}">${escapeHtml(value)}</textarea>`;
  else if (type === 'checkbox') control = `<label class="checkbox-control"><input type="checkbox" ${attrs} ${value ? 'checked' : ''}><span>${escapeHtml(placeholder || label)}</span></label>`;
  else control = `<input type="${type}" ${attrs} value="${escapeHtml(value)}" placeholder="${escapeHtml(placeholder)}" ${type === 'number' ? `step="${step || '1'}"` : ''}>`;
  return `<div class="field ${full ? 'full' : ''} ${type === 'checkbox' ? 'checkbox-field' : ''}">${type !== 'checkbox' ? `<label for="field-${escapeHtml(name)}">${escapeHtml(label)}${required ? '<em>*</em>' : ''}</label>` : ''}${control}${hint ? `<small class="field-hint">${escapeHtml(hint)}</small>` : ''}<small class="field-error" data-error-for="${escapeHtml(name)}"></small></div>`;
}
function formMarkup(config) { return `<form id="orbitForm" class="orbit-form" novalidate><div class="form-grid">${config.fields.map(formField).join('')}</div><div class="modal-actions"><button type="button" class="btn btn-secondary" data-close-modal>Cancel</button><button type="submit" class="btn btn-primary">${escapeHtml(config.submitLabel || 'Save changes')}</button></div></form>`; }
function formValues(form) { const values = {}; new FormData(form).forEach((value, key) => { values[key] = typeof value === 'string' ? value.trim() : value; }); return values; }
function setFieldError(form, name, message) {
  const input = form.elements[name]; if (input) { input.classList.add('invalid'); input.closest('.field')?.classList.add('has-error'); }
  const messageNode = form.querySelector(`[data-error-for="${name}"]`); if (messageNode) messageNode.textContent = message;
}
function clearFormErrors(form) { $$('.invalid', form).forEach(node => node.classList.remove('invalid')); $$('.has-error', form).forEach(node => node.classList.remove('has-error')); $$('.field-error', form).forEach(node => node.textContent = ''); }
function validateFields(form, fields) {
  clearFormErrors(form); const values = formValues(form); let firstInvalid = null;
  const fail = (name, message) => { setFieldError(form, name, message); if (!firstInvalid) firstInvalid = form.elements[name]; };
  fields.forEach(field => {
    if (field.disabled) return; const value = values[field.name] ?? '';
    if (field.required && !String(value).trim()) return fail(field.name, 'This field is required.');
    if (value && field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return fail(field.name, 'Enter a valid email address.');
    if (value && field.type === 'tel' && value.replace(/\D/g, '').length < 7) return fail(field.name, 'Enter a valid phone number.');
    if (value && field.minLength && String(value).trim().length < field.minLength) return fail(field.name, `Use at least ${field.minLength} characters.`);
    if (value && field.type === 'date' && field.min && value < field.min) return fail(field.name, `Date cannot be before ${prettyDate(field.min)}.`);
    if (value && field.type === 'date' && field.max && value > field.max) return fail(field.name, `Date cannot be after ${prettyDate(field.max)}.`);
    if (field.validate) { const message = field.validate(value, values); if (message) fail(field.name, message); }
  });
  if (firstInvalid) { firstInvalid.focus(); return null; }
  return values;
}
