const SESSION_KEY = 'moodDiary_session';
const USERS_KEY = 'moodDiary_users';

class AuthService {
  constructor() {
    this.currentUser = null;
  }

  async init() {
    this.restoreSession();

    this.updateUIForLoggedInUser();

    if (!document.getElementById('local-storage-warning')) {
      this.createLocalStorageWarning();
    }

    setTimeout(() => this.updateLocalStorageWarning(), 100);

    console.log('AuthService инициализирован');
  }

  restoreSession() {
    try {
      const sessionData = localStorage.getItem(SESSION_KEY);
      if (sessionData) {
        const user = JSON.parse(sessionData);

        const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
        const userExists = users.some(u => u.id === user.id);

        if (userExists) {
          this.currentUser = user;
          console.log('Сессия восстановлена:', user.email);
        } else {
          console.log('Пользователь сессии больше не существует');
          localStorage.removeItem(SESSION_KEY);
          this.currentUser = null;
        }
      }
    } catch (error) {
      console.error('Ошибка восстановления сессии:', error);
      localStorage.removeItem(SESSION_KEY);
      this.currentUser = null;
    }
  }

  // Сохранение сессии
  saveSession(user) {
    this.currentUser = user;
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));

    this.updateLocalStorageWarning();

    this.updateUIForLoggedInUser();

    window.dispatchEvent(new CustomEvent('authStateChanged', {
      detail: { user }
    }));
  }

  // Выход
  logout() {
    this.currentUser = null;
    localStorage.removeItem(SESSION_KEY);

    this.updateLocalStorageWarning();

    this.updateUIForLoggedInUser();

    this.showToast('Вы вышли из системы', 'success');

    window.dispatchEvent(new CustomEvent('authStateChanged', {
      detail: { user: null }
    }));

    setTimeout(() => {
      window.location.reload();
    }, 1000);
  }

  // Регистрация
  async register(userData) {
    if (!userData.email || !userData.password || !userData.username) {
      throw new Error('Все поля обязательны');
    }

    if (userData.password.length < 6) {
      throw new Error('Пароль должен быть минимум 6 символов');
    }

    if (!userData.email.includes('@')) {
      throw new Error('Некорректный email');
    }

    const hashedPassword = btoa(userData.password + 'moodDiarySalt');

    const user = {
      id: 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      email: userData.email,
      password: hashedPassword,
      username: userData.username,
      name: userData.name || userData.username,
      role: 'user',
      createdAt: Date.now(),
      lastLogin: Date.now()
    };

    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');

    if (users.some(u => u.email === userData.email)) {
      throw new Error('Пользователь с таким email уже существует');
    }

    users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    this.saveSession(user);

    setTimeout(() => this.migrateAnonymousData(), 500);

    this.showToast('Регистрация успешна! Добро пожаловать!', 'success');

    return user;
  }

  // Вход
  async login(email, password) {
    if (!email || !password) {
      throw new Error('Введите email и пароль');
    }

    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const user = users.find(u => u.email === email);

    if (!user) {
      throw new Error('Пользователь не найден');
    }

    const hashedPassword = btoa(password + 'moodDiarySalt');
    if (user.password !== hashedPassword) {
      throw new Error('Неверный пароль');
    }

    user.lastLogin = Date.now();

    const updatedUsers = users.map(u =>
      u.id === user.id ? { ...u, lastLogin: Date.now() } : u
    );
    localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));

    this.saveSession(user);

    setTimeout(() => this.migrateAnonymousData(), 500);

    this.showToast('Успешный вход!', 'success');

    return user;
  }

  isAuthenticated() {
    return !!this.currentUser;
  }

  isAdmin() {
    return this.currentUser?.role === 'admin';
  }

  async getUserData() {
    if (!this.currentUser) {
      const allEntries = JSON.parse(localStorage.getItem('moodEntries') || '[]');
      const allCapsules = JSON.parse(localStorage.getItem('moodCapsules') || '[]');

      const anonymousEntries = allEntries.filter(entry =>
        !entry.userId || entry.userId === 'anonymous'
      );

      const anonymousCapsules = allCapsules.filter(capsule =>
        !capsule.userId || capsule.userId === 'anonymous'
      );

      return {
        user: null,
        stats: {
          entriesCount: anonymousEntries.length,
          capsulesCount: anonymousCapsules.length,
          lastEntry: anonymousEntries[0]?.timestamp || null,
          moodDistribution: this.calculateMoodDistribution(anonymousEntries)
        },
        entries: anonymousEntries,
        capsules: anonymousCapsules
      };
    }

    const allEntries = JSON.parse(localStorage.getItem('moodEntries') || '[]');
    const allCapsules = JSON.parse(localStorage.getItem('moodCapsules') || '[]');

    const userEntries = allEntries.filter(entry =>
      entry.userId === this.currentUser.id
    );

    const userCapsules = allCapsules.filter(capsule =>
      capsule.userId === this.currentUser.id
    );

    return {
      user: this.currentUser,
      stats: {
        entriesCount: userEntries.length,
        capsulesCount: userCapsules.length,
        lastEntry: userEntries[0]?.timestamp || null,
        moodDistribution: this.calculateMoodDistribution(userEntries)
      },
      entries: userEntries,
      capsules: userCapsules
    };
  }

  calculateMoodDistribution(entries) {
    const distribution = {};
    entries.forEach(entry => {
      distribution[entry.emotion] = (distribution[entry.emotion] || 0) + 1;
    });
    return distribution;
  }

  async migrateAnonymousData() {
    if (!this.currentUser) return;

    const allEntries = JSON.parse(localStorage.getItem('moodEntries') || '[]');
    const allCapsules = JSON.parse(localStorage.getItem('moodCapsules') || '[]');

    let migratedEntries = 0;
    let migratedCapsules = 0;

    const updatedEntries = allEntries.map(entry => {
      if (!entry.userId || entry.userId === 'anonymous') {
        migratedEntries++;
        return {
          ...entry,
          userId: this.currentUser.id,
          migratedAt: Date.now()
        };
      }
      return entry;
    });

    const updatedCapsules = allCapsules.map(capsule => {
      if (!capsule.userId || capsule.userId === 'anonymous') {
        migratedCapsules++;
        return {
          ...capsule,
          userId: this.currentUser.id,
          migratedAt: Date.now()
        };
      }
      return capsule;
    });

    localStorage.setItem('moodEntries', JSON.stringify(updatedEntries));
    localStorage.setItem('moodCapsules', JSON.stringify(updatedCapsules));

    if (migratedEntries > 0 || migratedCapsules > 0) {
      this.showToast(
        `Перенесено ${migratedEntries} записей и ${migratedCapsules} капсул в ваш аккаунт`,
        'success'
      );
    }
  }



  // Создание HTML предупреждения
  createLocalStorageWarning() {
    const warningHTML = `
      <div class="local-storage-warning" id="local-storage-warning">
        <div class="warning-content">
          <span class="warning-icon">⚠️</span>
          <div class="warning-text">
            <strong>Ваши данные сохраняются только в этом браузере</strong>
            <p>Для синхронизации между устройствами и безопасного хранения
            <a href="#" id="show-auth-modal">войдите или зарегистрируйтесь</a></p>
          </div>
          <button class="close-warning" id="close-warning" aria-label="Закрыть">×</button>
        </div>
      </div>
    `;

    const ambientGlow = document.querySelector('.ambient-glow');
    if (ambientGlow) {
      ambientGlow.insertAdjacentHTML('afterend', warningHTML);
    }

    this.setupWarningEventListeners();
  }

  setupWarningEventListeners() {
    document.getElementById('show-auth-modal')?.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('auth-modal').showModal();
    });

    document.getElementById('close-warning')?.addEventListener('click', () => {
      this.hideLocalStorageWarning();
      localStorage.setItem('hideLocalStorageWarning', 'true');
    });
  }

  updateLocalStorageWarning() {
    const warningElement = document.getElementById('local-storage-warning');
    if (!warningElement) return;

    const isAuthenticated = this.isAuthenticated();
    const hasLocalData = localStorage.getItem("moodEntries") &&
                        JSON.parse(localStorage.getItem("moodEntries") || "[]").length > 0;
    const hideWarning = localStorage.getItem('hideLocalStorageWarning') === 'true';

    if (!isAuthenticated && hasLocalData && !hideWarning) {
      this.showLocalStorageWarning();
    } else {
      this.hideLocalStorageWarning();
    }
  }

  showLocalStorageWarning() {
    const warning = document.getElementById('local-storage-warning');
    if (warning) {
      warning.classList.add('show');
    }
  }

  hideLocalStorageWarning() {
    const warning = document.getElementById('local-storage-warning');
    if (warning) {
      warning.classList.remove('show');
    }
  }

  updateUIForLoggedInUser() {
    const authButtons = document.getElementById('auth-buttons');
    const userHeader = document.getElementById('user-header');
    const loginBtn = document.getElementById('open-login-modal');
    const registerBtn = document.getElementById('open-register-modal');

    if (this.isAuthenticated()) {
      if (authButtons) authButtons.style.display = 'none';
      if (loginBtn) loginBtn.style.display = 'none';
      if (registerBtn) registerBtn.style.display = 'none';

      if (userHeader && this.currentUser) {
        userHeader.style.display = 'flex';

        const userName = document.getElementById('user-name');
        const userEmail = document.getElementById('user-email');
        const userAvatar = document.getElementById('user-avatar');

        if (userName) userName.textContent = this.currentUser.username || this.currentUser.name;
        if (userEmail) userEmail.textContent = this.currentUser.email;

        if (userAvatar) {
          userAvatar.src = this.currentUser.avatar;
          userAvatar.alt = `Аватар ${this.currentUser.username}`;
        }
      }
    } else {
      if (authButtons) authButtons.style.display = 'flex';
      if (loginBtn) loginBtn.style.display = 'inline-block';
      if (registerBtn) registerBtn.style.display = 'inline-block';
      if (userHeader) userHeader.style.display = 'none';
    }
  }

  showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = message;
    toast.className = 'toast';
    toast.classList.add('visible');

    if (type === 'error') {
      toast.style.background = 'rgba(255, 107, 107, 0.9)';
    } else if (type === 'warning') {
      toast.style.background = 'rgba(255, 193, 7, 0.9)';
    } else {
      toast.style.background = 'rgba(98, 210, 162, 0.9)';
    }

    setTimeout(() => {
      toast.classList.remove('visible');
    }, 3000);
  }
}


const auth = new AuthService();

document.addEventListener('DOMContentLoaded', () => {
  auth.init().then(() => {
    if (window.initMoodDiary) {
      window.initMoodDiary();
    }
  });

  document.getElementById('logout-btn')?.addEventListener('click', () => {
    auth.logout();
  });

  document.getElementById('admin-btn')?.addEventListener('click', () => {
    if (auth.isAdmin()) {
      console.log('Открытие админ-панели');
      auth.showToast('Админ-панель', 'info');
    } else {
      auth.showToast('Недостаточно прав', 'error');
    }
  });

  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;

      try {
        await auth.login(email, password);
        document.getElementById('auth-modal').close();
        auth.updateUIForLoggedInUser();
      } catch (error) {
        auth.showToast(error.message, 'error');
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('register-username').value;
      const email = document.getElementById('register-email').value;
      const password = document.getElementById('register-password').value;
      const name = document.getElementById('register-name').value;

      try {
        await auth.register({ username, email, password, name });
        document.getElementById('auth-modal').close();
        auth.updateUIForLoggedInUser();
      } catch (error) {
        auth.showToast(error.message, 'error');
      }
    });
  }

  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const tabName = tab.dataset.tab;

      document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      document.querySelectorAll('.auth-form').forEach(form => {
        form.classList.remove('active');
      });
      document.getElementById(`${tabName}-form`).classList.add('active');
    });
  });

  document.querySelector('.switch-to-register')?.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelector('[data-tab="register"]').click();
  });

  document.querySelector('.switch-to-login')?.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelector('[data-tab="login"]').click();
  });

  document.getElementById('close-auth-modal')?.addEventListener('click', () => {
    document.getElementById('auth-modal').close();
  });

  document.getElementById('open-login-modal')?.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('auth-modal').showModal();
    document.querySelector('[data-tab="login"]').click();
  });

  document.getElementById('open-register-modal')?.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('auth-modal').showModal();
    document.querySelector('[data-tab="register"]').click();
  });

  document.getElementById('auth-modal')?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.getElementById('auth-modal').close();
    }
  });

  document.getElementById('auth-modal')?.addEventListener('click', (e) => {
    if (e.target === document.getElementById('auth-modal')) {
      document.getElementById('auth-modal').close();
    }
  });

  document.getElementById('auth-modal')?.addEventListener('close', () => {
    const forms = document.querySelectorAll('.auth-form');
    forms.forEach(form => {
      if (form.classList.contains('active')) {
        form.reset();
      }
    });
  });
});

window.addEventListener('authStateChanged', () => {
  if (window.initMoodDiary) {
    window.initMoodDiary();
  }
});

window.auth = auth;
export default auth;