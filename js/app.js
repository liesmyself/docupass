/**
 * app.js — Главный контроллер приложения v2.0
 */

const App = {
  user: null,
  inst: null,
  goal: null,

  /* ---- УТИЛИТЫ ---- */
  $(id)          { return document.getElementById(id); },
  setText(id, v) { const e = this.$(id); if (e) e.textContent = v; },
  showErr(id, m) { const e = this.$(id); if (e) { e.textContent = m; e.style.display = 'block'; } },

  // Показать тост-уведомление
  toast(msg, icon = '✓') {
    let container = this.$('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<span>${icon}</span> ${msg}`;
    container.appendChild(t);
    setTimeout(() => {
      t.classList.add('removing');
      setTimeout(() => t.remove(), 300);
    }, 2800);
  },

  // Тёмная тема
  initTheme() {
    const dark = localStorage.getItem('dp_theme') === 'dark';
    if (dark) document.documentElement.setAttribute('data-theme', 'dark');
  },

  toggleTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('dp_theme', 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('dp_theme', 'dark');
    }
    // Обновить кнопку в шапке
    const btn = document.querySelector('.btn-theme');
    if (btn) btn.textContent = isDark ? '🌙' : '☀️';
  },

  // Шапка
  header(showSearch = false) {
    const initial = this.user.name[0].toUpperCase();
    const isDark  = document.documentElement.getAttribute('data-theme') === 'dark';
    return `
      <div class="app-header">
        <div class="header-logo">Docu<span class="brand-dot">Pass</span></div>
        <div class="header-right">
          <button class="btn-theme" onclick="App.toggleTheme()" title="Сменить тему">${isDark ? '☀️' : '🌙'}</button>
          <div class="user-chip" onclick="App.showProfile()">
            <div class="user-avatar">${initial}</div>
            <span>${this.user.name}</span>
          </div>
          <button class="btn-logout" onclick="App.doLogout()">Выйти</button>
        </div>
      </div>`;
  },

  render(html) {
    document.getElementById('app').innerHTML = `<div class="page-enter">${html}</div>`;
  },

  /* ---- СТРАНИЦЫ ---- */

  showLogin() {
    this.render(`
      <div class="auth-wrap">
        <div class="auth-brand">
          <div class="brand-logo">Docu<span class="brand-dot">Pass</span></div>
          <div class="brand-sub">Навигатор по документам</div>
          <div class="brand-tagline">Знайте, что нужно,<br>прежде чем идти</div>
          <div class="brand-desc">Помогаем разобраться, какие документы собрать и что сделать для получения любой услуги или справки.</div>
        </div>
        <div class="auth-form-side">
          <div class="auth-title">Добро пожаловать</div>
          <div class="auth-sub">Нет аккаунта? <a onclick="App.showRegister()">Зарегистрироваться</a></div>
          <div class="form-group"><label>Email</label><input type="email" id="login-email" placeholder="you@example.com" autocomplete="email"></div>
          <div class="form-group"><label>Пароль</label><input type="password" id="login-password" placeholder="Введите пароль" autocomplete="current-password"></div>
          <button class="btn btn-primary" onclick="App.doLogin()">Войти</button>
          <div class="error-msg" id="login-error"></div>
        </div>
      </div>`);
  },

  showRegister() {
    this.render(`
      <div class="auth-wrap">
        <div class="auth-brand">
          <div class="brand-logo">Docu<span class="brand-dot">Pass</span></div>
          <div class="brand-sub">Навигатор по документам</div>
          <div class="brand-tagline">Начните с правильного<br>первого шага</div>
          <div class="brand-desc">Создайте аккаунт, чтобы сохранять прогресс по сбору документов и возвращаться к нему в любой момент.</div>
        </div>
        <div class="auth-form-side">
          <div class="auth-title">Регистрация</div>
          <div class="auth-sub">Уже есть аккаунт? <a onclick="App.showLogin()">Войти</a></div>
          <div class="form-group"><label>Имя</label><input type="text" id="reg-name" placeholder="Ваше имя" autocomplete="name"></div>
          <div class="form-group"><label>Email</label><input type="email" id="reg-email" placeholder="you@example.com" autocomplete="email"></div>
          <div class="form-group"><label>Пароль</label><input type="password" id="reg-password" placeholder="Минимум 6 символов" autocomplete="new-password"></div>
          <button class="btn btn-primary" onclick="App.doRegister()">Создать аккаунт</button>
          <div class="error-msg" id="reg-error"></div>
        </div>
      </div>`);
  },

  showDashboard() {
    const stats = Auth.getStats(this.user.email);
    const cards = DATA.institutions.map(i => `
      <div class="card card-enter" onclick="App.showGoals('${i.id}')">
        <span class="card-icon">${i.icon}</span>
        <div class="card-badge">${i.goals.length} цел${i.goals.length === 1 ? 'ь' : 'и'}</div>
        <div class="card-title">${i.name}</div>
        <div class="card-desc">${i.desc}</div>
      </div>`).join('');

    this.render(`
      <div style="display:flex;flex-direction:column;min-height:100vh">
        ${this.header()}
        <div class="main-content">
          <div class="dashboard-hero">
            <div class="hero-greeting">Личный кабинет</div>
            <div class="hero-name">Привет, ${this.user.name}! 👋</div>
            <div class="hero-sub">Выберите учреждение или воспользуйтесь поиском</div>
            <div class="hero-stats">
              <div class="hero-stat">
                <div class="hero-stat-num">${DATA.institutions.length}</div>
                <div class="hero-stat-label">Учреждений</div>
              </div>
              <div class="hero-stat">
                <div class="hero-stat-num">${stats.activeGoals}</div>
                <div class="hero-stat-label">Активных целей</div>
              </div>
              <div class="hero-stat">
                <div class="hero-stat-num">${stats.doneDocs}</div>
                <div class="hero-stat-label">Документов готово</div>
              </div>
            </div>
          </div>

          <div class="search-wrap">
            <span class="search-icon">🔍</span>
            <input class="search-input" type="text" placeholder="Поиск по документам, учреждениям, целям..."
              oninput="App.doSearch(this.value)" id="search-input">
          </div>

          <div id="search-results" style="display:none">
            <div class="section-title">Результаты поиска</div>
            <div class="section-sub" id="search-count"></div>
            <div class="cards-grid" id="search-grid"></div>
          </div>

          <div id="institutions-section">
            <div class="section-title">Выберите учреждение</div>
            <div class="section-sub">Мы подскажем нужные документы и шаги</div>
            <div class="cards-grid">${cards}</div>
          </div>
        </div>
      </div>`);
  },

  // Поиск
  doSearch(query) {
    const q = query.trim().toLowerCase();
    const instSection   = this.$('institutions-section');
    const searchResults = this.$('search-results');

    if (!q) {
      if (instSection)   instSection.style.display   = '';
      if (searchResults) searchResults.style.display = 'none';
      return;
    }

    if (instSection)   instSection.style.display   = 'none';
    if (searchResults) searchResults.style.display = '';

    const results = [];
    DATA.institutions.forEach(inst => {
      inst.goals.forEach(goal => {
        const matchInst = inst.name.toLowerCase().includes(q);
        const matchGoal = goal.name.toLowerCase().includes(q) || goal.desc.toLowerCase().includes(q);
        const matchDoc  = goal.docs.some(d => d.name.toLowerCase().includes(q) || d.hint.toLowerCase().includes(q));
        const matchStep = goal.steps.some(s => s.name.toLowerCase().includes(q));
        if (matchInst || matchGoal || matchDoc || matchStep) {
          results.push({ inst, goal });
        }
      });
    });

    const countEl = this.$('search-count');
    if (countEl) countEl.textContent = results.length
      ? `Найдено: ${results.length} результат${results.length === 1 ? '' : results.length < 5 ? 'а' : 'ов'}`
      : '';

    const grid = this.$('search-grid');
    if (!grid) return;

    if (!results.length) {
      grid.innerHTML = '';
      const empty = this.$('search-results');
      if (empty) empty.innerHTML = `
        <div class="section-title">Результаты поиска</div>
        <div class="search-empty"><span>🔍</span>Ничего не найдено по запросу «${query}»</div>`;
      return;
    }

    grid.innerHTML = results.map(({ inst, goal }) => {
      const checked = Auth.getChecked(this.user.email, inst.id, goal.id);
      const pct     = goal.docs.length ? Math.round(checked.length / goal.docs.length * 100) : 0;
      const badge   = pct > 0
        ? `<div class="card-badge done">${pct}% готово</div>`
        : `<div class="card-badge">${inst.name}</div>`;
      return `
        <div class="card card-enter" onclick="App.showDetail('${inst.id}','${goal.id}')">
          <span class="card-icon">${goal.icon}</span>
          ${badge}
          <div class="card-title">${goal.name}</div>
          <div class="card-desc">${goal.desc}</div>
        </div>`;
    }).join('');
  },

  showGoals(instId) {
    this.inst = instId;
    const inst  = DATA.institutions.find(i => i.id === instId);

    const cards = inst.goals.map(g => {
      const checked = Auth.getChecked(this.user.email, instId, g.id);
      const pct     = g.docs.length ? Math.round(checked.length / g.docs.length * 100) : 0;
      const badge   = pct > 0
        ? `<div class="card-badge done">${pct}% готово</div>`
        : `<div class="card-badge">${g.docs.length} документов</div>`;
      return `
        <div class="card card-enter" onclick="App.showDetail('${instId}','${g.id}')">
          <span class="card-icon">${g.icon}</span>
          ${badge}
          <div class="card-title">${g.name}</div>
          <div class="card-desc">${g.desc}</div>
        </div>`;
    }).join('');

    this.render(`
      <div style="display:flex;flex-direction:column;min-height:100vh">
        ${this.header()}
        <div class="main-content">
          <div class="breadcrumb">
            <span onclick="App.showDashboard()">Учреждения</span>
            <span class="sep">›</span>
            <span class="current">${inst.name}</span>
          </div>
          <div class="section-title">${inst.icon} ${inst.name}</div>
          <div class="section-sub">Что вы хотите сделать?</div>
          <div class="cards-grid">${cards}</div>
        </div>
      </div>`);
  },

  showDetail(instId, goalId) {
    this.inst = instId;
    this.goal = goalId;
    const inst    = DATA.institutions.find(i => i.id === instId);
    const goal    = inst.goals.find(g => g.id === goalId);
    const checked = Auth.getChecked(this.user.email, instId, goalId);
    const total   = goal.docs.length;
    const pct     = total ? Math.round(checked.length / total * 100) : 0;

    const checkItems = goal.docs.map(doc => {
      const isDone = checked.includes(doc.id);
      return `
        <div class="checklist-item ${isDone ? 'done' : ''}" id="ci-${doc.id}" onclick="App.toggleDoc('${doc.id}')">
          <div class="check-box">${isDone ? '✓' : ''}</div>
          <div class="check-text">${doc.name}<div class="check-hint">${doc.hint}</div></div>
        </div>`;
    }).join('');

    const stepItems = goal.steps.map((s, i) => `
      <li class="step-item">
        <div class="step-num">${i + 1}</div>
        <div class="step-body"><div class="step-name">${s.name}</div><div class="step-desc">${s.desc}</div></div>
      </li>`).join('');

    const timelineItems = goal.timeline.map(t => `
      <div class="timeline-item">
        <div class="timeline-dot"></div>
        <div><div class="timeline-label">${t.label}</div><div class="timeline-value">${t.value}</div></div>
      </div>`).join('');

    this.render(`
      <div style="display:flex;flex-direction:column;min-height:100vh">
        ${this.header()}
        <div class="main-content">
          <div class="breadcrumb">
            <span onclick="App.showDashboard()">Учреждения</span>
            <span class="sep">›</span>
            <span onclick="App.showGoals('${instId}')">${inst.name}</span>
            <span class="sep">›</span>
            <span class="current">${goal.name}</span>
          </div>
          <div class="detail-layout">
            <div class="detail-main">
              <div class="detail-header">
                <div class="detail-badge">${inst.icon} ${inst.name}</div>
                <div class="detail-title">${goal.name}</div>
                <div class="detail-meta">
                  <div class="meta-item"><strong>${goal.deadline}</strong>Срок оформления</div>
                  <div class="meta-item"><strong>${total}</strong>Документов</div>
                  <div class="meta-item"><strong>${goal.steps.length}</strong>Этапов</div>
                </div>
              </div>
              <div class="checklist-section">
                <div class="section-label">Необходимые документы</div>
                <div class="progress-wrap">
                  <div class="progress-label">
                    <span>Готово документов</span>
                    <span id="progress-text">${checked.length} / ${total}</span>
                  </div>
                  <div class="progress-bar">
                    <div class="progress-fill" id="progress-fill" style="width:${pct}%"></div>
                  </div>
                </div>
                <br>${checkItems}
              </div>
              <div class="checklist-section">
                <div class="section-label">Этапы получения</div>
                <ul class="steps-list">${stepItems}</ul>
              </div>
            </div>
            <div class="sidebar">
              <div class="sidebar-card">
                <div class="sidebar-title">Сроки и детали</div>
                ${timelineItems}
              </div>
              <div class="sidebar-card">
                <div class="sidebar-title">Полезный совет</div>
                <div class="tip-box"><span class="tip-icon">💡</span>${goal.tip}</div>
              </div>
            </div>
          </div>
        </div>
      </div>`);
  },

  showProfile() {
    const stats   = Auth.getStats(this.user.email);
    const isDark  = document.documentElement.getAttribute('data-theme') === 'dark';
    const initial = this.user.name[0].toUpperCase();

    // Прогресс по каждому учреждению
    const instProgress = DATA.institutions.map(inst => {
      let done = 0, total = 0;
      inst.goals.forEach(g => {
        const checked = Auth.getChecked(this.user.email, inst.id, g.id);
        done  += checked.length;
        total += g.docs.length;
      });
      const pct = total ? Math.round(done / total * 100) : 0;
      return `
        <div style="margin-bottom:16px">
          <div style="display:flex;justify-content:space-between;font-size:.88rem;margin-bottom:6px">
            <span>${inst.icon} ${inst.name}</span>
            <span style="color:var(--muted)">${done}/${total} документов</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </div>`;
    }).join('');

    this.render(`
      <div style="display:flex;flex-direction:column;min-height:100vh">
        ${this.header()}
        <div class="main-content">
          <div class="breadcrumb">
            <span onclick="App.showDashboard()">Главная</span>
            <span class="sep">›</span>
            <span class="current">Профиль</span>
          </div>

          <div class="profile-card">
            <div class="profile-avatar-big">${initial}</div>
            <div class="profile-info">
              <h2>${this.user.name}</h2>
              <p>${this.user.email}</p>
            </div>
          </div>

          <div class="profile-stats">
            <div class="profile-stat">
              <div class="profile-stat-num">${stats.activeGoals}</div>
              <div class="profile-stat-label">Активных целей</div>
            </div>
            <div class="profile-stat">
              <div class="profile-stat-num">${stats.doneDocs}</div>
              <div class="profile-stat-label">Документов готово</div>
            </div>
            <div class="profile-stat">
              <div class="profile-stat-num">${DATA.institutions.length}</div>
              <div class="profile-stat-label">Учреждений</div>
            </div>
          </div>

          <div class="profile-section">
            <div class="profile-section-title">Прогресс по учреждениям</div>
            ${instProgress}
          </div>

          <div class="profile-section">
            <div class="profile-section-title">Настройки</div>
            <div class="theme-toggle-row">
              <div>
                <div class="toggle-label">Тёмная тема</div>
                <div class="toggle-desc">Комфортно для глаз в темноте</div>
              </div>
              <label class="toggle-switch">
                <input type="checkbox" ${isDark ? 'checked' : ''} onchange="App.toggleTheme()">
                <span class="toggle-slider"></span>
              </label>
            </div>
          </div>

          <div class="profile-section">
            <div class="profile-section-title">Опасная зона</div>
            <p style="font-size:.88rem;color:var(--muted);margin-bottom:16px">
              Сбросить весь прогресс — все отметки о готовых документах будут удалены. Это действие нельзя отменить.
            </p>
            <button class="reset-btn" onclick="App.confirmReset()">🗑️ Сбросить весь прогресс</button>
          </div>

        </div>
      </div>`);
  },

  confirmReset() {
    if (confirm('Сбросить весь прогресс? Это действие нельзя отменить.')) {
      Auth.resetProgress(this.user.email);
      this.toast('Прогресс сброшен', '🗑️');
      this.showProfile();
    }
  },

  /* ---- ДЕЙСТВИЯ ---- */

  doLogin() {
    const email    = (this.$('login-email')?.value    || '').trim().toLowerCase();
    const password =  this.$('login-password')?.value || '';
    const result   = Auth.login(email, password);
    if (!result.ok) { this.showErr('login-error', result.error); return; }
    this.user = result.user;
    this.showDashboard();
    this.toast(`Добро пожаловать, ${this.user.name}!`, '👋');
  },

  doRegister() {
    const name     =  this.$('reg-name')?.value.trim()                || '';
    const email    = (this.$('reg-email')?.value    || '').trim().toLowerCase();
    const password =  this.$('reg-password')?.value || '';
    const result   = Auth.register(name, email, password);
    if (!result.ok) { this.showErr('reg-error', result.error); return; }
    this.user = result.user;
    this.showDashboard();
    this.toast('Аккаунт создан!', '🎉');
  },

  doLogout() {
    Auth.logout();
    this.user = null;
    this.showLogin();
  },

  toggleDoc(docId) {
    const checked = Auth.toggleDoc(this.user.email, this.inst, this.goal, docId);
    const isDone  = checked.includes(docId);
    const item    = this.$('ci-' + docId);
    if (item) {
      item.classList.toggle('done', isDone);
      item.querySelector('.check-box').textContent = isDone ? '✓' : '';
    }
    const inst  = DATA.institutions.find(i => i.id === this.inst);
    const goal  = inst.goals.find(g => g.id === this.goal);
    const total = goal.docs.length;
    const pct   = total ? Math.round(checked.length / total * 100) : 0;
    const pt    = this.$('progress-text');
    const pf    = this.$('progress-fill');
    if (pt) pt.textContent = `${checked.length} / ${total}`;
    if (pf) pf.style.width = pct + '%';

    if (isDone) this.toast(`«${goal.docs.find(d => d.id === docId)?.name}» отмечен`, '✓');
    if (checked.length === total) {
      setTimeout(() => this.toast('Все документы готовы! 🎉', '🎉'), 400);
    }
  },

  init() {
    this.initTheme();
    const session = Auth.getSession();
    if (session) { this.user = session; this.showDashboard(); }
    else { this.showLogin(); }

    document.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      if (this.$('login-email'))  this.doLogin();
      if (this.$('reg-name'))     this.doRegister();
    });
  }
};

App.init();
