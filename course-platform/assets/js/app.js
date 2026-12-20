/* Stratego Lab v4 — App Shell, Auth Gate & Enforced RBAC Router */
(function (g) {
  function openMenu() {
    document.getElementById('side').classList.add('open');
    document.getElementById('scrim').classList.remove('hidden');
  }
  function closeMenu() {
    const s = document.getElementById('side');
    const sc = document.getElementById('scrim');
    if (s) s.classList.remove('open');
    if (sc) sc.classList.add('hidden');
  }

  function renderAccessDenied(root, user) {
    const U = g.GTUI;
    root.innerHTML = `<div class="card" style="text-align:center;padding:3rem 1.5rem;max-width:560px;margin:2rem auto">
      ${U.empty('lock', 'Access Restricted', 'Your ' + g.GTAuth.ROLES[user.role].label + ' account cannot open this page.')}
      <button class="btn btn-orange mt" data-go="/">← Go to My Home</button>
    </div>`;
  }

  function mountApp() {
    const root = document.getElementById('root');
    const user = g.GTStore.currentUser();

    if (!user) {
      g.GTViews.login(root, () => {
        g.GTRouter.go('/');
        mountApp();
      });
      return;
    }

    const U = g.GTUI, A = g.GTAuth, S = g.GTStore;
    const role = A.ROLES[user.role];
    document.body.setAttribute('data-role', user.role);

    const pending = A.can(user, 'teach') ? S.submissions().filter(x => x.score === null).length : 0;
    const badges = user.role === 'student' ? Object.keys(S.progressOf(user.username).badges || {}).length : 0;
    const navGroups = A.NAV[user.role] || A.NAV.student;

    root.innerHTML = `
      <div class="scrim hidden" id="scrim"></div>
      <div class="shell">
        <aside class="side" id="side" aria-label="Main navigation">
          <div class="side-brand" data-go="/" style="cursor:pointer">
            <div class="logo">SL</div>
            <div>
              <b>Stratego Lab</b>
              <span class="role-tag">${role.label}</span>
            </div>
          </div>

          <nav id="sideNav">
            ${navGroups.map(grp => `
              <div class="nav-group">${grp.group}</div>
              ${grp.items.map(([path, ic, label]) => `
                <button class="nav-item" data-nav="${path}" data-go="/${path}">
                  ${U.icon(ic, 20)}
                  <span>${label}</span>
                  ${path === 'gradebook' && pending > 0 ? `<span class="nav-badge">${pending}</span>` : ''}
                </button>`).join('')}
            `).join('')}
          </nav>

          <div class="side-user">
            ${U.avatar(user.name, role.color, 42)}
            <div class="su-text">
              <b>${U.esc(user.name)}</b>
              <span>@${U.esc(user.username)}</span>
            </div>
            <button class="logout" id="logoutBtn" title="Sign out / Switch role">${U.icon('logout', 18)}</button>
          </div>
        </aside>

        <div class="main">
          <header class="topbar">
            <button class="menu-btn" id="menuBtn" aria-label="Open menu">${U.icon('menu', 22)}</button>
            <h2 id="pageTitle">Home</h2>
            <div class="top-right">
              ${user.role === 'student' ? `<button class="pill-btn" data-go="/progress" id="topBadgeBtn">${U.icon('trophy', 18)} <span>${badges}</span></button>` : ''}
              <span class="role-chip"><i></i>${role.label} <span class="rc-name">· ${U.esc(user.name.split(' ')[0])}</span></span>
            </div>
          </header>
          <main class="page" id="page"></main>
        </div>
      </div>`;

    document.getElementById('menuBtn').addEventListener('click', openMenu);
    document.getElementById('scrim').addEventListener('click', closeMenu);
    document.getElementById('logoutBtn').addEventListener('click', () => {
      S.logout();
      S.toast('Signed out.');
      mountApp();
    });

    renderPage();
  }

  function renderPage() {
    const user = g.GTStore.currentUser();
    if (!user) return mountApp();
    const page = document.getElementById('page');
    if (!page) return mountApp();

    const A = g.GTAuth, V = g.GTViews, S = g.GTStore;
    const r = g.GTRouter.parse();
    const top = r.parts[0] || '';
    const titleEl = document.getElementById('pageTitle');

    // Refresh dynamic counters (badges / pending grades)
    const tb = document.getElementById('topBadgeBtn');
    if (tb && user.role === 'student') {
      const sp = tb.querySelector('span');
      if (sp) sp.textContent = String(Object.keys(S.progressOf(user.username).badges || {}).length);
    }
    const gbBtn = document.querySelector('[data-nav="gradebook"]');
    if (gbBtn) {
      const pending = S.submissions().filter(x => x.score === null).length;
      const old = gbBtn.querySelector('.nav-badge');
      if (old) old.remove();
      if (pending > 0) gbBtn.insertAdjacentHTML('beforeend', `<span class="nav-badge">${pending}</span>`);
    }

    // Active sidebar highlight
    const activeKey = top === 'lessons' ? 'weeks' : top;
    document.querySelectorAll('[data-nav]').forEach(el => {
      el.classList.toggle('active', el.getAttribute('data-nav') === activeKey);
    });

    // Enforce RBAC route guard!
    const routeMeta = A.ROUTES[top];
    if (!routeMeta) {
      g.GTRouter.go('/');
      return;
    }
    if (!A.canRoute(user, top)) {
      titleEl.textContent = 'Access Restricted';
      renderAccessDenied(page, user);
      closeMenu();
      return;
    }

    // Re-trigger subtle page entrance animation
    page.style.animation = 'none';
    void page.offsetWidth;
    page.style.animation = '';

    if (top === '') {
      titleEl.textContent = user.role === 'student' ? 'Home' : 'Dashboard';
      if (user.role === 'admin') V.adminHome(page, user);
      else if (user.role === 'instructor') V.instructorHome(page, user);
      else V.studentHome(page, user);
    } else if (top === 'weeks') {
      titleEl.textContent = 'Weeks'; V.weeks(page, user);
    } else if (top === 'lessons') {
      const arg = r.parts[1] || '1';
      const w = g.GT_COURSE.weeks.find(x => x.id === arg || String(x.num) === String(arg)) || g.GT_COURSE.weeks[0];
      titleEl.textContent = 'Week ' + w.num + ': ' + w.title;
      V.lesson(page, user, w.num);
    } else if (top === 'games') {
      titleEl.textContent = 'Games'; V.games(page, user);
    } else if (top === 'labs') {
      titleEl.textContent = 'Labs'; V.labs(page, user);
    } else if (top === 'notes') {
      titleEl.textContent = 'Interactive Study Guides'; V.notes(page, user);
    } else if (top === 'progress') {
      titleEl.textContent = 'My Progress'; V.progress(page, user);
    } else if (top === 'materials') {
      titleEl.textContent = 'Upload Materials'; V.materials(page, user);
    } else if (top === 'students') {
      titleEl.textContent = 'Students'; V.students(page, user);
    } else if (top === 'gradebook') {
      titleEl.textContent = 'Gradebook'; V.gradebook(page, user);
    } else if (top === 'announcements') {
      titleEl.textContent = 'Announcements'; V.announcements(page, user);
    } else if (top === 'users') {
      titleEl.textContent = 'Users & Roles'; V.users(page, user);
    } else if (top === 'course') {
      titleEl.textContent = 'Course Settings'; V.course(page, user);
    } else if (top === 'permissions') {
      titleEl.textContent = 'Permissions'; V.permissions(page, user);
    }

    closeMenu();
    g.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-go]');
    if (el) { e.preventDefault(); g.GTRouter.go(el.getAttribute('data-go')); }
  });

  document.addEventListener('DOMContentLoaded', () => {
    g.onGTRoute = renderPage;
    g.onGTStateChange = renderPage;
    g.GTAppRefresh = renderPage;
    mountApp();
  });
})(window);
