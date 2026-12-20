/* View: Split Login Screen with 1-Click Role Selection & Real Credential Auth */
(function (g) {
  function renderLogin(root, onSuccess) {
    const U = g.GTUI;
    const R = g.GTAuth.ROLES;
    let selectedRole = 'student';

    document.body.setAttribute('data-role', selectedRole);

    root.innerHTML = `
      <div class="login">
        <div class="login-art">
          <img src="${U.prefix()}assets/img/hero.jpg" alt="Game Theory Arena">
          <div class="login-art-inner">
            <div class="logo-lg">SL</div>
            <h1>Learn strategy<br>by <span>playing first</span>.</h1>
            <p>Short interactive games, clear lessons and instant feedback across 8 weekly topics.</p>
            <div class="feat-row">
              <span class="feat">🎮 10 Playable Games</span>
              <span class="feat">🧪 8 Strategy Labs</span>
              <span class="feat">📄 10 Study PDFs</span>
            </div>
          </div>
        </div>

        <div class="login-panel">
          <form class="login-box" id="loginForm" novalidate>
            <h2>Welcome back</h2>
            <p class="lead">Pick a role to preview, or sign in with any account.</p>

            <div class="role-cards" id="roleCards">
              ${['student', 'instructor', 'admin'].map(k => {
                const role = R[k];
                return `<button type="button" class="role-card ${k === selectedRole ? 'sel' : ''}" data-r="${k}" style="--rc:${role.color};--rcs:${role.soft}">
                  <span class="ri">${role.emoji}</span>
                  <b>${role.label}</b>
                  <small>${role.desc}</small>
                </button>`;
              }).join('')}
            </div>

            <label class="field-label" for="loginUser">Username</label>
            <input class="input input-lg" id="loginUser" value="student" autocomplete="username" required>

            <label class="field-label" for="loginPass">Password</label>
            <input class="input input-lg" id="loginPass" type="password" value="demo123" autocomplete="current-password" required>

            <div class="form-error hidden" id="loginErr"></div>

            <button type="submit" class="btn btn-lg btn-block" id="loginBtn">
              Sign in as Student ${U.icon('arrow', 20)}
            </button>

            <p class="hint">Demo accounts: <b>student</b>, <b>kavindi</b>, <b>instructor</b>, <b>admin</b> · Password: <b>demo123</b></p>
          </form>
        </div>
      </div>`;

    const userInp = root.querySelector('#loginUser');
    const passInp = root.querySelector('#loginPass');
    const errBox = root.querySelector('#loginErr');
    const btn = root.querySelector('#loginBtn');

    root.querySelectorAll('[data-r]').forEach(card => {
      card.addEventListener('click', () => {
        selectedRole = card.getAttribute('data-r');
        document.body.setAttribute('data-role', selectedRole);
        root.querySelectorAll('[data-r]').forEach(c => c.classList.toggle('sel', c === card));
        userInp.value = selectedRole;
        passInp.value = 'demo123';
        errBox.classList.add('hidden');
        btn.innerHTML = 'Sign in as ' + R[selectedRole].label + ' ' + U.icon('arrow', 20);
      });
    });

    root.querySelector('#loginForm').addEventListener('submit', e => {
      e.preventDefault();
      const res = g.GTStore.login(userInp.value, passInp.value);
      if (!res.ok) {
        errBox.textContent = res.error;
        errBox.classList.remove('hidden');
        if (g.GTSfx) g.GTSfx.err();
        return;
      }
      if (g.GTSfx) g.GTSfx.ok();
      g.GTStore.toast('Welcome, ' + res.user.name + '!');
      onSuccess(res.user);
    });
  }

  g.GTViews = g.GTViews || {};
  g.GTViews.login = renderLogin;
})(window);
