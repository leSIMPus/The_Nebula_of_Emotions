let auth, db;

// Инициализация
async function initApp() {
  try {
    console.log('Начало инициализации приложения...');

    console.log('Проверяем наличие модулей в window...');
    console.log('window.auth:', window.auth);
    console.log('window.db:', window.db);

    if (!window.auth || !window.db) {
      console.log('Модули не найдены, ждем 500мс...');
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    auth = window.auth;
    db = window.db;

    console.log('После ожидания:');
    console.log('auth:', auth);
    console.log('db:', db);

    if (!auth) {
      console.error('Модуль auth не найден в window!');
      showToast('Ошибка загрузки модуля аутентификации');
      auth = createDemoAuth();
    }

    if (!db) {
      console.error('Модуль db не найден в window!');
      showToast('Ошибка загрузки базы данных');
      db = createDemoDB();
    }

    if (auth && typeof auth.init === 'function') {
      console.log('Вызываем auth.init()...');
      await auth.init();
      console.log('Аутентификация инициализирована:', auth.isAuthenticated ? auth.isAuthenticated() : 'функция не найдена');
    } else {
      console.error('Функция init не найдена в auth!');
      auth = createDemoAuth();
      await auth.init();
    }

    // Проверка авторизации
    if (auth.isAuthenticated && auth.isAuthenticated()) {
      console.log('Пользователь авторизован:', auth.currentUser?.email || 'нет email');
      showUserInterface();
      await loadUserData();

      if (auth.migrateLocalData && typeof auth.migrateLocalData === 'function') {
        await auth.migrateLocalData();
      }

      if (typeof checkCapsules === 'function') {
        await checkCapsules();
      }
    } else {
      console.log('Пользователь не авторизован');
    }

    initAuthButtons();
    await loadMainApp();
    initLogoutButton();
    initAdminButton();

    console.log('Приложение успешно инициализировано');

  } catch (error) {
    console.error('Ошибка инициализации:', error);
    console.error('Стек ошибки:', error.stack);
    showToast('Ошибка загрузки приложения. Проверьте консоль.');
  }
}

// Демо-версия аутентификации на случай ошибок
function createDemoAuth() {
  console.log('Создаем демо-версию аутентификации...');

  return {
    currentUser: null,

    async init() {
      console.log('Демо auth init');
      const session = localStorage.getItem('moodDiary_session');
      if (session) {
        try {
          this.currentUser = JSON.parse(session);
          console.log('Демо: восстановлена сессия', this.currentUser.email);
        } catch (e) {
          console.error('Демо: ошибка парсинга сессии', e);
        }
      }
    },

    isAuthenticated() {
      return !!this.currentUser;
    },

    isAdmin() {
      return this.currentUser?.role === 'admin';
    },

    async login(email, password) {
      console.log('Демо login:', email);
      this.currentUser = {
        id: 'demo_' + Date.now(),
        username: email.split('@')[0],
        email: email,
        avatar: 'https://ui-avatars.com/api/?name=' + encodeURIComponent(email.split('@')[0]),
        role: email.includes('admin') ? 'admin' : 'user',
        createdAt: Date.now()
      };
      localStorage.setItem('moodDiary_session', JSON.stringify(this.currentUser));
      return this.currentUser;
    },

    async register(userData) {
      console.log('Демо register:', userData.email);
      this.currentUser = {
        id: 'demo_' + Date.now(),
        username: userData.username,
        email: userData.email,
        name: userData.name || '',
        avatar: 'https://ui-avatars.com/api/?name=' + encodeURIComponent(userData.username),
        role: 'user',
        createdAt: Date.now()
      };
      localStorage.setItem('moodDiary_session', JSON.stringify(this.currentUser));
      return this.currentUser;
    },

    logout() {
      this.currentUser = null;
      localStorage.removeItem('moodDiary_session');
    },

    async getUserData() {
      console.log('Демо getUserData');
      const entries = JSON.parse(localStorage.getItem('moodEntries') || '[]');
      const capsules = JSON.parse(localStorage.getItem('moodCapsules') || '[]');

      return {
        entries: entries,
        capsules: capsules,
        stats: {
          entriesCount: entries.length,
          capsulesCount: capsules.length
        }
      };
    },

    async migrateLocalData() {
      console.log('Демо migrateLocalData - ничего не делаем');
    }
  };
}

// Демо-версия базы данных
function createDemoDB() {
  console.log('Создаем демо-версию базы данных...');

  return {
    async addEntry(userId, entry) {
      console.log('Демо addEntry для пользователя:', userId);
      const entries = JSON.parse(localStorage.getItem('moodEntries') || '[]');
      entry.id = 'entry_' + Date.now();
      entries.push(entry);
      localStorage.setItem('moodEntries', JSON.stringify(entries));
      return entry;
    },

    async addCapsule(userId, capsule) {
      console.log('Демо addCapsule для пользователя:', userId);
      const capsules = JSON.parse(localStorage.getItem('moodCapsules') || '[]');
      capsule.id = 'capsule_' + Date.now();
      capsules.push(capsule);
      localStorage.setItem('moodCapsules', JSON.stringify(capsules));
      return capsule;
    },

    async updateCapsule(capsuleId, updates) {
      console.log('Демо updateCapsule:', capsuleId);
      const capsules = JSON.parse(localStorage.getItem('moodCapsules') || '[]');
      const index = capsules.findIndex(c => c.id === capsuleId);
      if (index !== -1) {
        capsules[index] = { ...capsules[index], ...updates };
        localStorage.setItem('moodCapsules', JSON.stringify(capsules));
      }
    },

    async getUserEntries(userId) {
      console.log('Демо getUserEntries для пользователя:', userId);
      const entries = JSON.parse(localStorage.getItem('moodEntries') || '[]');
      return entries;
    },

    async getUserCapsules(userId) {
      console.log('Демо getUserCapsules для пользователя:', userId);
      const capsules = JSON.parse(localStorage.getItem('moodCapsules') || '[]');
      return capsules;
    },

    async getAllUsers() {
      console.log('Демо getAllUsers');
      return [];
    },

    async getAllEntries() {
      console.log('Демо getAllEntries');
      return JSON.parse(localStorage.getItem('moodEntries') || '[]');
    },

    async deleteUser(userId) {
      console.log('Демо deleteUser:', userId);
      return true;
    }
  };
}

// Загрузка приложения
async function loadMainApp() {
  try {
    console.log('Загрузка основного приложения...');

    if (typeof window.initMoodDiary === 'function') {
      console.log('script.js уже загружен, вызываем initMoodDiary');
      window.initMoodDiary();
      return;
    }

    console.log('script.js не найден, ищем другие функции...');

    await new Promise(resolve => setTimeout(resolve, 300));

    if (typeof window.initMoodDiary === 'function') {
      console.log('script.js загрузился после ожидания');
      window.initMoodDiary();
    } else {
      console.log('Функции script.js не найдены, используем базовый функционал');
      initBasicMoodDiary();
    }

  } catch (error) {
    console.error('Ошибка загрузки основного приложения:', error);
    showToast('Ошибка загрузки функций дневника');
  }
}

function initBasicMoodDiary() {
  console.log('Базовая инициализация дневника...');

  const emotionPicker = document.getElementById('emotion-picker');
  if (emotionPicker) {
    const emotions = [
      { id: "joy", label: "Радость", icon: "😊", color: "#ffd166" },
      { id: "calm", label: "Спокойствие", icon: "😐", color: "#7bdff2" },
      { id: "sad", label: "Грусть", icon: "😔", color: "#9d65c9" },
      { id: "anger", label: "Злость", icon: "😠", color: "#ff6b6b" },
      { id: "anxiety", label: "Тревога", icon: "😰", color: "#ff9cd6" }
    ];

    emotionPicker.innerHTML = '';
    emotions.forEach(emotion => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'emotion-option';
      button.innerHTML = `${emotion.icon} ${emotion.label}`;
      button.addEventListener('click', () => {
        document.querySelectorAll('.emotion-option').forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
      });
      emotionPicker.appendChild(button);
    });

    const firstBtn = emotionPicker.querySelector('.emotion-option');
    if (firstBtn) firstBtn.classList.add('active');
  }

  const intensitySlider = document.getElementById('intensity-slider');
  const intensityValue = document.getElementById('intensity-value');
  if (intensitySlider && intensityValue) {
    intensitySlider.addEventListener('input', (e) => {
      intensityValue.textContent = e.target.value;
    });
  }

  const entryForm = document.getElementById('entry-form');
  if (entryForm) {
    entryForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const selectedEmotion = document.querySelector('.emotion-option.active')?.textContent || 'Неизвестно';
      const intensity = intensitySlider?.value || '5';
      const notes = document.getElementById('entry-notes')?.value || '';

      console.log('Сохранение записи:', { selectedEmotion, intensity, notes });
      showToast('Запись сохранена!');

      entryForm.reset();
      if (intensitySlider) intensitySlider.value = 5;
      if (intensityValue) intensityValue.textContent = '5';
    });
  }

  const analyzeWeekBtn = document.getElementById('analyze-week');
  if (analyzeWeekBtn) {
    analyzeWeekBtn.addEventListener('click', () => {
      showToast('Анализ недели - функция в разработке');
    });
  }

  const headerFirefliesBtn = document.getElementById('header-fireflies-btn');
  if (headerFirefliesBtn) {
    headerFirefliesBtn.addEventListener('click', () => {
      showToast('Светлячки зажглись! ✨');
    });
  }

  const libraryFirefliesBtn = document.getElementById('library-fireflies-btn');
  if (libraryFirefliesBtn) {
    libraryFirefliesBtn.addEventListener('click', () => {
      showToast('Светлячки зажглись в библиотеке! ✨');
    });
  }
}

function initAuthButtons() {
  console.log('Инициализация кнопок авторизации...');

  const openLoginBtn = document.getElementById('open-login-modal');
  if (openLoginBtn) {
    console.log('Найдена кнопка "Войти"');
    openLoginBtn.addEventListener('click', () => {
      console.log('Клик по кнопке "Войти"');
      showAuthModal();
      document.querySelector('[data-tab="login"]')?.click();
    });
  } else {
    console.error('Кнопка "open-login-modal" не найдена!');
  }

  const openRegisterBtn = document.getElementById('open-register-modal');
  if (openRegisterBtn) {
    console.log('Найдена кнопка "Регистрация"');
    openRegisterBtn.addEventListener('click', () => {
      console.log('Клик по кнопке "Регистрация"');
      showAuthModal();
      document.querySelector('[data-tab="register"]')?.click();
    });
  } else {
    console.error('Кнопка "open-register-modal" не найдена!');
  }

  if (auth.isAuthenticated()) {
    const authButtons = document.getElementById('auth-buttons');
    if (authButtons) {
      authButtons.style.display = 'none';
    }
  }
}

function showUserInterface() {
  console.log('Показ интерфейса пользователя...');

  const userHeader = document.getElementById('user-header');
  const authButtons = document.getElementById('auth-buttons');

  if (userHeader && auth.currentUser) {
    userHeader.style.display = 'block';
    document.getElementById('user-name').textContent = auth.currentUser.username;
    document.getElementById('user-email').textContent = auth.currentUser.email;
    document.getElementById('user-avatar').src = auth.currentUser.avatar;

    if (auth.isAdmin()) {
      document.getElementById('admin-btn').style.display = 'block';
    }
  }

  if (authButtons && auth.currentUser) {
    authButtons.style.display = 'none';
  }
}

function showAuthModal() {
  const modal = document.getElementById('auth-modal');
  if (!modal) {
    console.error('Модалка auth-modal не найдена!');
    return;
  }

  if (!modal.dataset.initialized) {
    initAuthModal();
    modal.dataset.initialized = 'true';
  }

  modal.showModal();
  console.log('Модалка авторизации показана');
}

function initAuthModal() {
  const modal = document.getElementById('auth-modal');
  if (!modal) return;

  console.log('Инициализация модалки авторизации...');

  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const tabId = tab.dataset.tab;

      document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
      const form = document.getElementById(`${tabId}-form`);
      if (form) {
        form.classList.add('active');
      }
    });
  });

  document.querySelectorAll('.switch-to-login').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelector('[data-tab="login"]')?.click();
    });
  });

  document.querySelectorAll('.switch-to-register').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelector('[data-tab="register"]')?.click();
    });
  });

  const closeBtn = document.getElementById('close-auth-modal');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      modal.close();
    });
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.close();
    }
  });

  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email = document.getElementById('login-email')?.value;
      const password = document.getElementById('login-password')?.value;

      if (!email || !password) {
        showToast('Введите email и пароль');
        return;
      }

      try {
        await auth.login(email, password);
        modal.close();
        showUserInterface();
        await loadUserData();
        showToast(`Добро пожаловать, ${auth.currentUser.username}!`);
        window.location.reload();

      } catch (error) {
        showToast(error.message);
      }
    });
  }

  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const userData = {
        username: document.getElementById('register-username')?.value,
        email: document.getElementById('register-email')?.value,
        password: document.getElementById('register-password')?.value,
        name: document.getElementById('register-name')?.value
      };

      try {
        await auth.register(userData);
        modal.close();
        showUserInterface();
        await loadUserData();
        showToast(`Аккаунт создан! Добро пожаловать, ${userData.username}!`);

        window.location.reload();

      } catch (error) {
        showToast(error.message);
      }
    });
  }
}

// Загрузка данных пользователя
async function loadUserData() {
  try {
    const userData = await auth.getUserData();

    console.log('Данные пользователя загружены:', {
      entries: userData?.entries?.length || 0,
      capsules: userData?.capsules?.length || 0
    });

    if (window.setUserData) {
      window.setUserData(userData);
    }

    return userData;
  } catch (error) {
    console.error('Ошибка загрузки данных пользователя:', error);
    return null;
  }
}

// Выход
function initLogoutButton() {
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      if (confirm('Вы уверены, что хотите выйти?')) {
        auth.logout();
      }
    });
  }
}

// Админка
function initAdminButton() {
  const adminBtn = document.getElementById('admin-btn');
  if (adminBtn) {
    adminBtn.addEventListener('click', () => {
      showAdminPanel();
    });
  }
}

async function showAdminPanel() {
  if (!auth.isAdmin()) return;

  const adminPanel = document.createElement('div');
  adminPanel.className = 'admin-panel active';
  adminPanel.innerHTML = `
    <h2>👑 Панель администратора</h2>
    <div class="admin-stats" id="admin-stats">
      <!-- Статистика загрузится через JS -->
    </div>
    <h3>Пользователи</h3>
    <div class="users-table-container">
      <table class="users-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Имя</th>
            <th>Email</th>
            <th>Роль</th>
            <th>Записей</th>
            <th>Дата регистрации</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody id="users-table-body">
          <!-- Список пользователей -->
        </tbody>
      </table>
    </div>
    <button class="ghost-button" id="close-admin-btn">Закрыть админку</button>
  `;

  const appShell = document.querySelector('.app-shell');
  if (appShell) {
    appShell.appendChild(adminPanel);
  } else {
    document.body.appendChild(adminPanel);
  }

  await loadAdminData();

  document.getElementById('close-admin-btn').addEventListener('click', () => {
    adminPanel.remove();
  });
}

async function loadAdminData() {
  try {
    const [allUsers, allEntries] = await Promise.all([
      db.getAllUsers(),
      db.getAllEntries()
    ]);

    const statsElement = document.getElementById('admin-stats');
    if (statsElement) {
      statsElement.innerHTML = `
        <div class="admin-stat-card">
          <h4>Всего пользователей</h4>
          <div class="stat-value">${allUsers.length}</div>
        </div>
        <div class="admin-stat-card">
          <h4>Всего записей</h4>
          <div class="stat-value">${allEntries.length}</div>
        </div>
        <div class="admin-stat-card">
          <h4>Администраторов</h4>
          <div class="stat-value">${allUsers.filter(u => u.role === 'admin').length}</div>
        </div>
      `;
    }

    const tableBody = document.getElementById('users-table-body');
    if (tableBody) {
      tableBody.innerHTML = '';

      for (const user of allUsers) {
        const userEntries = allEntries.filter(e => e.userId === user.id);
        const row = document.createElement('tr');

        row.innerHTML = `
          <td>${user.id.slice(0, 8)}...</td>
          <td>
            <div style="display: flex; align-items: center; gap: 8px;">
              <img src="${user.avatar}" alt="${user.username}" style="width: 24px; height: 24px; border-radius: 50%;">
              ${user.username}
            </div>
          </td>
          <td>${user.email}</td>
          <td><span class="user-role-badge ${user.role}">${user.role}</span></td>
          <td>${userEntries.length}</td>
          <td>${new Date(user.createdAt).toLocaleDateString()}</td>
          <td>
            <button class="ghost-button small delete-user-btn" data-user-id="${user.id}">Удалить</button>
          </td>
        `;

        tableBody.appendChild(row);
      }

      document.querySelectorAll('.delete-user-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const userId = btn.dataset.userId;
          if (confirm('Удалить этого пользователя и все его данные?')) {
            try {
              await db.deleteUser(userId);
              showToast('Пользователь удалён');
              await loadAdminData(); // Перезагружаем таблицу
            } catch (error) {
              showToast('Ошибка при удалении');
            }
          }
        });
      });
    }
  } catch (error) {
    console.error('Ошибка загрузки админки:', error);
    showToast('Ошибка загрузки админки');
  }
}

async function checkCapsules() {
  if (!auth.isAuthenticated()) return;

  try {
    const capsules = await db.getUserCapsules(auth.currentUser.id);
    const now = Date.now();

    for (const capsule of capsules) {
      if (capsule.opened) continue;

      let ready = false;

      if (capsule.condition?.type === 'time') {
        ready = now >= capsule.targetDate;
      } else if (capsule.condition?.type === 'streak') {
        const entries = await db.getUserEntries(auth.currentUser.id, capsule.condition.days);
        if (entries.length >= capsule.condition.days) {
          const recentEntries = entries.slice(0, capsule.condition.days);
          ready = recentEntries.every(entry => entry.emotion === capsule.condition.emotion);
        }
      }

      if (ready && !capsule.ready) {
        await db.updateCapsule(capsule.id, { ready: true });
        showToast('У тебя есть готовая капсула!');
      }
    }
  } catch (error) {
    console.error('Ошибка проверки капсул:', error);
  }
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (toast) {
    toast.textContent = message;
    toast.classList.add('visible');
    setTimeout(() => toast.classList.remove('visible'), 3000);
  }
}


window.authService = auth;
window.dbService = db;

// Запуск приложения
document.addEventListener('DOMContentLoaded', initApp);