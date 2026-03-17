/**
 * auth.js — Авторизация и хранение данных пользователя
 */

const Auth = {
  getUsers()             { return JSON.parse(localStorage.getItem('dp_users') || '{}'); },
  saveUsers(u)           { localStorage.setItem('dp_users', JSON.stringify(u)); },
  getUserData(email)     { return JSON.parse(localStorage.getItem('dp_data_' + email) || '{}'); },
  saveUserData(email, d) { localStorage.setItem('dp_data_' + email, JSON.stringify(d)); },

  getSession() {
    try { return JSON.parse(localStorage.getItem('dp_session') || 'null'); }
    catch { return null; }
  },

  register(name, email, password) {
    if (!name || !email || !password) return { ok: false, error: 'Заполните все поля' };
    if (password.length < 6)         return { ok: false, error: 'Пароль — минимум 6 символов' };
    const users = this.getUsers();
    if (users[email])                return { ok: false, error: 'Пользователь с таким email уже существует' };
    users[email] = { name, password };
    this.saveUsers(users);
    const user = { email, name };
    localStorage.setItem('dp_session', JSON.stringify(user));
    return { ok: true, user };
  },

  login(email, password) {
    if (!email || !password) return { ok: false, error: 'Введите email и пароль' };
    const users = this.getUsers();
    if (!users[email] || users[email].password !== password)
      return { ok: false, error: 'Неверный email или пароль' };
    const user = { email, name: users[email].name };
    localStorage.setItem('dp_session', JSON.stringify(user));
    return { ok: true, user };
  },

  logout() { localStorage.removeItem('dp_session'); },

  toggleDoc(email, instId, goalId, docId) {
    const key  = instId + '_' + goalId;
    const data = this.getUserData(email);
    const list = data[key] || [];
    data[key]  = list.includes(docId) ? list.filter(id => id !== docId) : [...list, docId];
    this.saveUserData(email, data);
    return data[key];
  },

  getChecked(email, instId, goalId) {
    return this.getUserData(email)[instId + '_' + goalId] || [];
  },

  // Сбросить весь прогресс пользователя
  resetProgress(email) {
    localStorage.removeItem('dp_data_' + email);
  },

  // Статистика пользователя
  getStats(email) {
    const data = this.getUserData(email);
    let totalDocs = 0, doneDocs = 0, activeGoals = 0;
    DATA.institutions.forEach(inst => {
      inst.goals.forEach(goal => {
        const checked = data[inst.id + '_' + goal.id] || [];
        if (checked.length > 0) activeGoals++;
        doneDocs  += checked.length;
        totalDocs += goal.docs.length;
      });
    });
    return { totalDocs, doneDocs, activeGoals };
  }
};
