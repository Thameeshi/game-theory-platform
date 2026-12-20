/* Views: Admin Screens (Dashboard, Users & Roles, Course Settings, Permissions) */
(function (g) {
  function adminHome(root, user) {
    const U = g.GTUI, S = g.GTStore, R = g.GTAuth.ROLES;
    const s = S.load();
    const pubCount = g.GT_COURSE.weeks.filter(w => s.publishedWeeks[w.id] !== false).length;
    const pending = S.submissions().filter(x => x.score === null).length;

    root.innerHTML = `
      <div class="hello">
        <h1>Admin Console 🛡️</h1>
        <p class="lead">Manage accounts, roles, course visibility and activity.</p>
      </div>

      <div class="stat-grid">
        ${U.stat(s.users.length, 'Total Users', 'users', '#e11d48', '#fff1f2', '/users')}
        ${U.stat(pubCount + ' / 8', 'Published Weeks', 'book', '#4f46e5', '#eef2ff', '/course')}
        ${U.stat(pending, 'Pending Grades', 'check', '#f59e0b', '#fef3c7', '/gradebook')}
        ${U.stat(s.audit.length, 'Audit Events', 'shield', '#059669', '#ecfdf5', '/permissions')}
      </div>

      <div class="two-col">
        <div class="card">
          <div class="card-head">
            <h3>Users by Role</h3>
            <button class="link-btn" data-go="/users">Manage Users →</button>
          </div>
          ${['student', 'instructor', 'admin'].map(k => {
            const role = R[k];
            const cnt = s.users.filter(u => u.role === k).length;
            return `<div class="li">
              <div class="kpi-icon" style="width:48px;height:48px;border-radius:14px;font-size:1.3rem;background:${role.soft};color:${role.color}">${role.emoji}</div>
              <div class="li-main"><b>${role.label}s</b><span>${role.desc}</span></div>
              <span class="chip" style="background:${role.soft};color:${role.color}">${cnt}</span>
            </div>`;
          }).join('')}
        </div>

        <div class="card">
          <div class="card-head">
            <h3>Recent Audit Log</h3>
            <button class="link-btn" data-go="/permissions">Permissions →</button>
          </div>
          ${s.audit.slice(0, 6).map(ev => `
            <div class="li">
              <div class="li-main"><b>${U.esc(ev.action)}</b><span>by @${U.esc(ev.actor)}</span></div>
              <span class="muted" style="font-size:.88rem;white-space:nowrap">${U.esc(ev.ts)}</span>
            </div>`).join('')}
        </div>
      </div>`;
  }

  function usersView(root, user) {
    const U = g.GTUI, S = g.GTStore, R = g.GTAuth.ROLES;
    const users = S.load().users;

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Users &amp; Roles</h1>
          <p class="lead">Add accounts, change roles or disable access immediately.</p>
        </div>
        <span class="chip chip-red">${users.length} Accounts</span>
      </div>

      <form class="card" id="addUserForm" novalidate>
        <div class="card-head"><h3>Add New User</h3></div>
        <div class="form-grid">
          <div><label for="nuName">Full Name</label><input class="input" id="nuName" placeholder="e.g., Dinithi Perera"></div>
          <div><label for="nuUser">Username</label><input class="input" id="nuUser" placeholder="e.g., dinithi"></div>
          <div><label for="nuPass">Password</label><input class="input" id="nuPass" value="demo123"></div>
          <div><label for="nuRole">Role</label>
            <select class="input" id="nuRole">
              <option value="student">Student</option>
              <option value="instructor">Instructor</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button type="submit" class="btn">${U.icon('plus', 18)} Add</button>
        </div>
        <div class="form-error hidden" id="nuErr"></div>
      </form>

      <div class="table-card mt"><div class="tbl-scroll">
        <table class="tbl">
          <thead>
            <tr><th>User</th><th>Role</th><th>Status</th><th style="text-align:right">Remove</th></tr>
          </thead>
          <tbody>
            ${users.map(u => {
              const role = R[u.role] || R.student;
              const isMe = u.username === user.username;
              return `<tr>
                <td><div class="person">${U.avatar(u.name, role.color, 42)}<div><b>${U.esc(u.name)}${isMe ? ' (You)' : ''}</b><span>@${U.esc(u.username)}</span></div></div></td>
                <td>
                  <select class="role-sel" data-role-of="${U.esc(u.username)}" style="--rc:${role.color};--rcs:${role.soft}" ${isMe ? 'disabled' : ''}>
                    ${['student', 'instructor', 'admin'].map(k => `<option value="${k}" ${u.role === k ? 'selected' : ''}>${R[k].label}</option>`).join('')}
                  </select>
                </td>
                <td>
                  <button type="button" class="switch ${u.active ? 'on' : ''}" data-active-of="${U.esc(u.username)}" ${isMe ? 'disabled' : ''} title="${u.active ? 'Active' : 'Disabled'}"></button>
                </td>
                <td style="text-align:right">
                  ${isMe ? '<span class="muted">—</span>' : `<button type="button" class="icon-btn" data-del-user="${U.esc(u.username)}" title="Delete">${U.icon('trash', 18)}</button>`}
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div></div>`;

    root.querySelector('#addUserForm').addEventListener('submit', e => {
      e.preventDefault();
      const err = root.querySelector('#nuErr');
      const res = S.addUser({
        name: root.querySelector('#nuName').value,
        username: root.querySelector('#nuUser').value,
        password: root.querySelector('#nuPass').value,
        role: root.querySelector('#nuRole').value
      });
      if (!res.ok) { err.textContent = res.error; err.classList.remove('hidden'); return; }
      S.toast('User added!');
      usersView(root, user);
    });

    root.querySelectorAll('[data-role-of]').forEach(sel => sel.addEventListener('change', () => {
      const res = S.updateUser(sel.getAttribute('data-role-of'), { role: sel.value });
      if (!res.ok) S.toast(res.error); else S.toast('Role updated.');
      usersView(root, user);
    }));

    root.querySelectorAll('[data-active-of]').forEach(btn => btn.addEventListener('click', () => {
      const uname = btn.getAttribute('data-active-of');
      const cur = S.load().users.find(x => x.username === uname);
      const res = S.updateUser(uname, { active: !cur.active });
      if (!res.ok) S.toast(res.error); else S.toast(cur.active ? 'Account disabled.' : 'Account enabled.');
      usersView(root, user);
    }));

    root.querySelectorAll('[data-del-user]').forEach(btn => btn.addEventListener('click', () => {
      const uname = btn.getAttribute('data-del-user');
      if (!confirm('Delete @' + uname + '?')) return;
      const res = S.deleteUser(uname);
      if (!res.ok) S.toast(res.error); else S.toast('User deleted.');
      usersView(root, user);
    }));
  }

  function courseView(root, user) {
    const U = g.GTUI, S = g.GTStore;
    const pub = S.load().publishedWeeks;

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Course Settings</h1>
          <p class="lead">Choose which weeks are visible to students.</p>
        </div>
      </div>

      <div class="ws-grid">
        ${g.GT_COURSE.weeks.map(w => {
          const on = pub[w.id] !== false;
          return `<div class="ws">
            <img src="${U.prefix()}${S.topicArt(w.num)}" alt="Week ${w.num}">
            <div class="ws-main">
              <b>Week ${w.num}: ${U.esc(w.title)}</b>
              <span class="chip ${on ? 'chip-green' : 'chip-amber'}" style="margin-top:.35rem">${on ? 'Visible to students' : 'Hidden'}</span>
            </div>
            <button type="button" class="switch ${on ? 'on' : ''}" data-pub="${w.id}" aria-label="Toggle Week ${w.num}"></button>
          </div>`;
        }).join('')}
      </div>

      <div class="card danger mt" style="display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap">
        <div>
          <h3 style="color:#991b1b">Reset Demo Data</h3>
          <p class="muted" style="margin:.25rem 0 0">Restore default demo users, sample submissions and week visibility.</p>
        </div>
        <button class="btn btn-danger" id="resetBtn">Reset Everything</button>
      </div>`;

    root.querySelectorAll('[data-pub]').forEach(btn => btn.addEventListener('click', () => {
      const wid = btn.getAttribute('data-pub');
      const cur = S.load().publishedWeeks[wid] !== false;
      S.setWeekPublished(wid, !cur);
      S.toast(cur ? 'Week hidden from students.' : 'Week published!');
      courseView(root, user);
    }));

    root.querySelector('#resetBtn').addEventListener('click', () => {
      if (!confirm('Reset all users, grades and progress back to the demo defaults?')) return;
      S.resetAll();
      S.toast('Demo data restored.');
      courseView(root, user);
    });
  }

  function permissionsView(root) {
    const U = g.GTUI, A = g.GTAuth;
    const roleKeys = ['student', 'instructor', 'admin'];

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Role Permissions</h1>
          <p class="lead">Every screen and action checks these rules automatically.</p>
        </div>
      </div>

      <div class="table-card"><div class="tbl-scroll">
        <table class="tbl matrix">
          <thead>
            <tr>
              <th>Capability</th>
              ${roleKeys.map(k => `<th><div class="role-head"><span>${A.ROLES[k].emoji}</span><b>${A.ROLES[k].label}</b></div></th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${A.CAPABILITIES.map(([label, perm]) => `<tr>
              <td><b>${U.esc(label)}</b></td>
              ${roleKeys.map(k => {
                const ok = A.ROLES[k].can.includes(perm);
                return `<td><span class="mx ${ok ? 'yes' : 'no'}" style="--mc:${A.ROLES[k].color}">${ok ? '✓' : '—'}</span></td>`;
              }).join('')}
            </tr>`).join('')}
          </tbody>
        </table>
      </div></div>`;
  }

  g.GTViews = g.GTViews || {};
  g.GTViews.adminHome = adminHome;
  g.GTViews.users = usersView;
  g.GTViews.course = courseView;
  g.GTViews.permissions = permissionsView;
})(window);
