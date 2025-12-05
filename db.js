const DB_VERSION = 1;
const DB_NAME = 'moodDiaryDB';

class DatabaseService {
  constructor() {
    this.db = null;
  }

  async init() {
    console.log('Инициализация базы данных (localStorage)');

    if (!localStorage.getItem('moodDiary_users')) {
      localStorage.setItem('moodDiary_users', JSON.stringify([]));
    }

    if (!localStorage.getItem('moodEntries')) {
      localStorage.setItem('moodEntries', JSON.stringify([]));
    }

    if (!localStorage.getItem('moodCapsules')) {
      localStorage.setItem('moodCapsules', JSON.stringify([]));
    }

    return this;
  }

  async createUser(userData) {
    const users = JSON.parse(localStorage.getItem('moodDiary_users') || '[]');
    const user = {
      id: 'user_' + Date.now(),
      ...userData,
      createdAt: Date.now(),
      role: 'user'
    };

    users.push(user);
    localStorage.setItem('moodDiary_users', JSON.stringify(users));
    return user;
  }

  async getUserByEmail(email) {
    const users = JSON.parse(localStorage.getItem('moodDiary_users') || '[]');
    return users.find(u => u.email === email);
  }

  async getUserById(id) {
    const users = JSON.parse(localStorage.getItem('moodDiary_users') || '[]');
    return users.find(u => u.id === id);
  }

  async updateUser(id, updates) {
    const users = JSON.parse(localStorage.getItem('moodDiary_users') || '[]');
    const index = users.findIndex(u => u.id === id);

    if (index !== -1) {
      users[index] = { ...users[index], ...updates };
      localStorage.setItem('moodDiary_users', JSON.stringify(users));
      return users[index];
    }

    return null;
  }

  async getAllUsers() {
    return JSON.parse(localStorage.getItem('moodDiary_users') || '[]');
  }

  async deleteUser(userId) {
    const users = JSON.parse(localStorage.getItem('moodDiary_users') || '[]');
    const filteredUsers = users.filter(u => u.id !== userId);
    localStorage.setItem('moodDiary_users', JSON.stringify(filteredUsers));

    const entries = JSON.parse(localStorage.getItem('moodEntries') || '[]');
    const filteredEntries = entries.filter(e => e.userId !== userId);
    localStorage.setItem('moodEntries', JSON.stringify(filteredEntries));

    const capsules = JSON.parse(localStorage.getItem('moodCapsules') || '[]');
    const filteredCapsules = capsules.filter(c => c.userId !== userId);
    localStorage.setItem('moodCapsules', JSON.stringify(filteredCapsules));

    return true;
  }

  // Работа с записями настроения
  async addEntry(userId, entry) {
    const entries = JSON.parse(localStorage.getItem('moodEntries') || '[]');
    const newEntry = {
      id: 'entry_' + Date.now(),
      userId,
      ...entry,
      timestamp: entry.timestamp || Date.now()
    };

    entries.unshift(newEntry); // Добавляем в начало
    localStorage.setItem('moodEntries', JSON.stringify(entries));
    return newEntry;
  }

  async getUserEntries(userId, limit = null) {
    const entries = JSON.parse(localStorage.getItem('moodEntries') || '[]')
      .filter(entry => entry.userId === userId)
      .sort((a, b) => b.timestamp - a.timestamp);

    return limit ? entries.slice(0, limit) : entries;
  }

  async getAllEntries() {
    return JSON.parse(localStorage.getItem('moodEntries') || '[]');
  }

  async getLastUserEntry(userId) {
    const entries = JSON.parse(localStorage.getItem('moodEntries') || '[]')
      .filter(entry => entry.userId === userId)
      .sort((a, b) => b.timestamp - a.timestamp);

    return entries[0] || null;
  }

  // Работа с капсулами
  async addCapsule(userId, capsule) {
    const capsules = JSON.parse(localStorage.getItem('moodCapsules') || '[]');
    const newCapsule = {
      id: 'capsule_' + Date.now(),
      userId,
      ...capsule,
      createdAt: Date.now()
    };

    capsules.push(newCapsule);
    localStorage.setItem('moodCapsules', JSON.stringify(capsules));
    return newCapsule;
  }

  async getUserCapsules(userId) {
    return JSON.parse(localStorage.getItem('moodCapsules') || '[]')
      .filter(capsule => capsule.userId === userId)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  async updateCapsule(capsuleId, updates) {
    const capsules = JSON.parse(localStorage.getItem('moodCapsules') || '[]');
    const index = capsules.findIndex(c => c.id === capsuleId);

    if (index !== -1) {
      capsules[index] = { ...capsules[index], ...updates };
      localStorage.setItem('moodCapsules', JSON.stringify(capsules));
      return capsules[index];
    }

    return null;
  }

  async deleteCapsule(capsuleId) {
    const capsules = JSON.parse(localStorage.getItem('moodCapsules') || '[]');
    const filteredCapsules = capsules.filter(c => c.id !== capsuleId);
    localStorage.setItem('moodCapsules', JSON.stringify(filteredCapsules));
    return true;
  }
}

const db = new DatabaseService();
export default db;
window.db = db;