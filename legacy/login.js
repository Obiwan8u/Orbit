/* ORBIT — sign-in experience: role-aware story, clock, demo fill, password reveal. */
(function () {
  const screen = document.querySelector('#loginScreen');
  if (!screen) return;

  const $ = selector => document.querySelector(selector);
  const rolePicker = $('#rolePicker');
  const headline = $('#loginHeadline');
  const subline = $('#loginSubline');
  const kicker = $('#loginKicker');
  const points = $('#loginRolePoints');
  const metrics = $('#loginMetrics');
  const accessRole = $('#loginAccessRole');
  const accessIcon = $('#loginAccessIcon');
  const studentCount = typeof data !== 'undefined' && Array.isArray(data.students) ? data.students.length : 12;

  const ROLES = {
    ADMIN: {
      kicker: 'Administrator access',
      headline: 'Run the whole campus from one orbit.',
      subline: 'Every attendance mark, timetable change and approval request — connected in a single calm workspace.',
      icon: 'shield',
      access: 'Administrator',
      points: [
        { icon: 'users', title: 'People & courses', text: 'Teachers, students and FE/IP courses in one directory.' },
        { icon: 'calendar', title: 'Live operations', text: 'Timetables, attendance and leave approvals stay in sync.' },
        { icon: 'bar-chart', title: 'Clear reporting', text: 'Export-ready insight without the spreadsheet scramble.' }
      ],
      metrics: [
        { value: '3', label: 'Role portals' },
        { value: 'FE + IP', label: 'ITPEC tracks' },
        { value: '100%', label: 'Browser-local' }
      ]
    },
    TEACHER: {
      kicker: 'Teaching staff access',
      headline: 'Your classroom, always in view.',
      subline: 'Start the day with your timetable, take attendance in a tap, and keep every learner in your orbit.',
      icon: 'briefcase',
      access: 'Teacher',
      points: [
        { icon: 'clock', title: 'Today at a glance', text: 'Your schedule, rooms and next course — ready before the bell.' },
        { icon: 'check-square', title: 'Attendance, simplified', text: 'Mark a register in seconds and review course history.' },
        { icon: 'user-plus', title: 'Your students', text: 'Add learners to your own courses and follow their progress.' }
      ],
      metrics: [
        { value: String(studentCount), label: 'Demo learners' },
        { value: 'FE + IP', label: 'ITPEC tracks' },
        { value: '1 tap', label: 'Attendance' }
      ]
    },
    STUDENT: {
      kicker: 'Learner access',
      headline: 'Your learning universe, in one place.',
      subline: 'See today’s courses, keep track of attendance and stay close to every deadline — all from your own orbit.',
      icon: 'graduation-cap',
      access: 'Student',
      points: [
        { icon: 'calendar', title: 'Your timetable', text: 'Courses, rooms and teachers laid out for the week.' },
        { icon: 'check-circle', title: 'Attendance you can trust', text: 'See your record and stay ahead of every absence.' },
        { icon: 'message-square', title: 'Stay in the loop', text: 'Notifications and leave requests without the group-chat noise.' }
      ],
      metrics: [
        { value: 'FE + IP', label: 'ITPEC tracks' },
        { value: '7', label: 'Learner views' },
        { value: '24/7', label: 'Always available' }
      ]
    }
  };

  function applyRole(role) {
    const info = ROLES[role] || ROLES.ADMIN;
    screen.dataset.roleTheme = role;
    if (headline) headline.textContent = info.headline;
    if (subline) subline.textContent = info.subline;
    if (kicker) kicker.textContent = info.kicker;
    if (accessRole) accessRole.textContent = info.access;
    if (accessIcon) accessIcon.innerHTML = icon(info.icon);
    if (points) points.innerHTML = info.points.map(point => `<li><span class="point-icon">${icon(point.icon)}</span><div><b>${point.title}</b><small>${point.text}</small></div></li>`).join('');
    if (metrics) metrics.innerHTML = info.metrics.map(metric => `<div class="login-metric"><span>${metric.value}</span><small>${metric.label}</small></div>`).join('');
    rolePicker?.querySelectorAll('.role-choice').forEach(button => {
      const active = button.dataset.role === role;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
    });
  }

  rolePicker?.addEventListener('click', event => {
    const button = event.target.closest('[data-role]');
    if (button) applyRole(button.dataset.role);
  });
  applyRole('ADMIN');

  const password = $('#loginPassword');
  const reveal = $('#loginPasswordToggle');
  const syncReveal = (input, button, show) => {
    if (!input || !button) return;
    input.type = show ? 'text' : 'password';
    button.innerHTML = icon(show ? 'eye-off' : 'eye');
    button.classList.toggle('active', show);
    button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  };
  reveal?.addEventListener('click', () => {
    if (!password) return;
    syncReveal(password, reveal, password.type === 'password');
    password.focus();
  });

  const signupPassword = $('#signupPassword');
  const signupReveal = $('#signupPasswordToggle');
  signupReveal?.addEventListener('click', () => {
    if (!signupPassword) return;
    syncReveal(signupPassword, signupReveal, signupPassword.type === 'password');
    signupPassword.focus();
  });

  function setAuthMode(mode) {
    const signup = mode === 'signup';
    screen.querySelectorAll('.signin-only').forEach(node => node.classList.toggle('hidden', signup));
    screen.querySelectorAll('.signup-only').forEach(node => node.classList.toggle('hidden', !signup));
    const loginError = $('#loginError'); if (loginError) loginError.textContent = '';
    const signupError = $('#signupError'); if (signupError) signupError.textContent = '';
    if (signup && signupPassword) syncReveal(signupPassword, signupReveal, false);
    if (!signup && password) syncReveal(password, reveal, false);
    const focusTarget = signup ? $('#signupName') : $('#loginUsername');
    if (focusTarget) focusTarget.focus();
  }
  window.setAuthMode = setAuthMode;
  $('#openSignup')?.addEventListener('click', () => setAuthMode('signup'));
  $('#openSignin')?.addEventListener('click', () => setAuthMode('signin'));

  const caps = $('#loginCaps');
  const syncCaps = event => {
    if (!caps) return;
    const on = Boolean(event.getModifierState && event.getModifierState('CapsLock'));
    caps.classList.toggle('show', on);
  };
  password?.addEventListener('keydown', syncCaps);
  password?.addEventListener('keyup', syncCaps);
  password?.addEventListener('blur', () => caps?.classList.remove('show'));

  document.querySelectorAll('[data-demo-role]').forEach(button => {
    button.addEventListener('click', () => {
      const role = button.dataset.demoRole;
      const roleButton = rolePicker?.querySelector(`[data-role="${role}"]`);
      if (roleButton) roleButton.click();
      applyRole(role);
      const username = $('#loginUsername');
      if (username) { username.value = button.dataset.demoUser || ''; username.dispatchEvent(new Event('input', { bubbles: true })); }
      if (password) { password.value = button.dataset.demoPass || ''; password.dispatchEvent(new Event('input', { bubbles: true })); }
      button.classList.add('used');
      setTimeout(() => button.classList.remove('used'), 900);
      const submit = $('.login-submit');
      if (submit) submit.focus();
    });
  });

  const clock = $('#loginClock');
  const tickClock = () => {
    if (!clock) return;
    const now = new Date();
    clock.textContent = new Intl.DateTimeFormat('en', { hour: '2-digit', minute: '2-digit' }).format(now);
    clock.title = new Intl.DateTimeFormat('en', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now);
  };
  tickClock();
  setInterval(tickClock, 30000);

  const themeButton = $('#loginThemeToggle');
  const syncTheme = () => { if (themeButton) themeButton.innerHTML = icon(document.documentElement.classList.contains('dark') ? 'sun' : 'moon'); };
  themeButton?.addEventListener('click', () => {
    const dark = document.documentElement.classList.toggle('dark');
    if (typeof safeLocal !== 'undefined') safeLocal.set('orbit.theme', dark ? 'dark' : 'light');
    syncTheme();
  });
  syncTheme();
})();
