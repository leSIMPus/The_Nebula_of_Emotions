let libraryContent = {};
let libraryModal = null;

async function loadLibraryContent() {
  try {
    const response = await fetch('library-content.json');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    libraryContent = await response.json();
    console.log('✅ Контент библиотеки загружен:',
      Object.keys(libraryContent.practices || {}).length + ' практик, ' +
      Object.keys(libraryContent.articles || {}).length + ' статей');
    return libraryContent;
  } catch (error) {
    console.error('❌ Ошибка загрузки контента библиотеки:', error);
    libraryContent = await loadFallbackContent();
    return libraryContent;
  }
}

async function loadFallbackContent() {
  console.log('🔄 Загружаем базовый контент...');
  return {
    practices: {
      'square-breath': {
        title: 'Дыхание квадратом',
        type: 'practice',
        duration: '5-10 минут',
        steps: ['Сядьте удобно', 'Дышите по квадрату'],
        benefits: ['Успокаивает', 'Концентрирует']
      }
    },
    articles: {
      'gratitude': {
        title: 'Сила благодарности',
        type: 'article',
        readTime: '3 минуты',
        content: '<p>Практикуйте благодарность каждый день</p>'
      }
    }
  };
}

function loadFromLocalStorage() {
  const saved = localStorage.getItem('moodDiary_libraryContent');
  if (saved) {
    try {
      libraryContent = JSON.parse(saved);
      console.log('📚 Контент загружен из localStorage');
    } catch (e) {
      console.error('Ошибка парсинга localStorage:', e);
    }
  }
}

function saveToLocalStorage() {
  try {
    localStorage.setItem('moodDiary_libraryContent', JSON.stringify(libraryContent));
  } catch (e) {
    console.error('Ошибка сохранения в localStorage:', e);
  }
}

function createLibraryModal() {
  if (document.getElementById('library-modal')) {
    libraryModal = document.getElementById('library-modal');
    return;
  }

  const modalHTML = `
    <dialog id="library-modal" class="library-modal">
      <div class="library-modal-content">
        <button class="close-modal" id="close-library-modal" aria-label="Закрыть">×</button>

        <div class="library-modal-header">
          <p class="modal-eyebrow" id="library-modal-type">Практика</p>
          <h3 id="library-modal-title">Название</h3>
          <div class="library-modal-meta">
            <span class="meta-item" id="library-modal-duration"></span>
            <span class="meta-item" id="library-modal-readtime"></span>
            <span class="meta-item" id="library-modal-difficulty"></span>
          </div>
        </div>

        <div class="library-modal-body" id="library-modal-content">
          <!-- Контент будет загружен динамически -->
        </div>

        <div class="library-modal-footer">
          <button class="primary-button" id="start-timer-btn">Запустить таймер</button>
          <button class="ghost-button" id="close-library-btn">Закрыть</button>
        </div>
      </div>
    </dialog>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHTML);
  libraryModal = document.getElementById('library-modal');
  setupModalEventListeners();
}

function setupModalEventListeners() {
  document.getElementById('close-library-modal').addEventListener('click', () => {
    libraryModal.close();
  });

  document.getElementById('close-library-btn').addEventListener('click', () => {
    libraryModal.close();
  });

  libraryModal.addEventListener('click', (e) => {
    if (e.target === libraryModal) {
      libraryModal.close();
    }
  });

  document.getElementById('start-timer-btn').addEventListener('click', startPracticeTimer);
}

function showPractice(practiceId) {
  const practice = libraryContent.practices?.[practiceId];
  if (!practice) {
    showToast('Практика не найдена', 'error');
    return;
  }

  if (!libraryModal) {
    createLibraryModal();
  }

  document.getElementById('library-modal-type').textContent = 'Практика';
  document.getElementById('library-modal-title').textContent = practice.title;

  const durationEl = document.getElementById('library-modal-duration');
  const readtimeEl = document.getElementById('library-modal-readtime');
  const difficultyEl = document.getElementById('library-modal-difficulty');

  durationEl.textContent = practice.duration ? `⏱️ ${practice.duration}` : '';
  readtimeEl.textContent = '';
  difficultyEl.textContent = practice.difficulty ? `📊 ${practice.difficulty}` : '';

  let contentHTML = `
    <div class="practice-info">
      ${practice.whenToUse ? `<div class="when-to-use"><strong>Когда использовать:</strong> ${practice.whenToUse}</div>` : ''}
    </div>

    <div class="practice-steps">
      <h4>📝 Шаги:</h4>
      <ol>
        ${practice.steps?.map(step => `<li>${step}</li>`).join('') || '<li>Информация о шагах пока недоступна</li>'}
      </ol>
    </div>

    <div class="practice-benefits">
      <h4>✨ Польза:</h4>
      <ul>
        ${practice.benefits?.map(benefit => `<li>${benefit}</li>`).join('') || '<li>Информация о пользе пока недоступна</li>'}
      </ul>
    </div>
  `;

  document.getElementById('library-modal-content').innerHTML = contentHTML;

  const timerBtn = document.getElementById('start-timer-btn');
  timerBtn.style.display = 'block';
  timerBtn.textContent = `Запустить таймер (${practice.duration || '10 мин'})`;
  timerBtn.dataset.duration = practice.duration;

  libraryModal.showModal();
}

function showArticle(articleId) {
  const article = libraryContent.articles?.[articleId];
  if (!article) {
    showToast('Статья не найдена', 'error');
    return;
  }

  if (!libraryModal) {
    createLibraryModal();
  }

  document.getElementById('library-modal-type').textContent = 'Статья';
  document.getElementById('library-modal-title').textContent = article.title;

  const durationEl = document.getElementById('library-modal-duration');
  const readtimeEl = document.getElementById('library-modal-readtime');
  const difficultyEl = document.getElementById('library-modal-difficulty');

  durationEl.textContent = '';
  readtimeEl.textContent = article.readTime ? `📖 ${article.readTime}` : '';
  difficultyEl.textContent = article.category ? `🏷️ ${article.category}` : '';

  document.getElementById('library-modal-content').innerHTML = article.content || '<p>Содержимое статьи пока недоступно</p>';

  const timerBtn = document.getElementById('start-timer-btn');
  timerBtn.style.display = 'none';

  libraryModal.showModal();
}

function startPracticeTimer() {
  const durationText = document.getElementById('start-timer-btn').dataset.duration || '10 минут';

  const minutesMatch = durationText.match(/(\d+)/);
  const minutes = minutesMatch ? parseInt(minutesMatch[1]) : 5;

  showToast(`Таймер запущен на ${minutes} минут ⏱️`, 'success');
  setTimeout(() => {
    showToast('Практика завершена! Отличная работа! ✨', 'success');
    if (typeof playSound === 'function' && typeof entrySound !== 'undefined') {
      playSound(entrySound);
    }
  }, minutes * 60 * 1000);
}


function setupLibraryEventListeners() {
  document.querySelectorAll('[data-action="start-practice"]').forEach(button => {
    button.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = button.closest('[data-practice]');
      const practiceId = card.dataset.practice;
      showPractice(practiceId);
    });
  });

  document.querySelectorAll('[data-action="read-article"]').forEach(button => {
    button.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = button.closest('[data-article]');
      const articleId = card.dataset.article;
      showArticle(articleId);
    });
  });

  document.querySelectorAll('.library-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.tagName === 'BUTTON' || e.target.closest('button')) {
        return;
      }

      if (card.classList.contains('practice')) {
        const practiceId = card.dataset.practice;
        showPractice(practiceId);
      } else if (card.classList.contains('article')) {
        const articleId = card.dataset.article;
        showArticle(articleId);
      }
    });
  });
}

function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  if (!toast) {
    console.log('Toast:', message);
    return;
  }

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

async function initLibrary() {
  console.log('🚀 Инициализация библиотеки...');

  await loadLibraryContent();

  loadFromLocalStorage();

  createLibraryModal();

  setupLibraryEventListeners();

  console.log('✅ Библиотека готова к использованию');
}

//на потом

function addNewPractice(practiceData) {
  if (!practiceData.id || !practiceData.title) {
    console.error('Неверные данные практики');
    return false;
  }

  if (!libraryContent.practices) {
    libraryContent.practices = {};
  }

  libraryContent.practices[practiceData.id] = {
    title: practiceData.title,
    type: 'practice',
    duration: practiceData.duration || '10 минут',
    difficulty: practiceData.difficulty || 'начальный',
    steps: practiceData.steps || [],
    benefits: practiceData.benefits || [],
    whenToUse: practiceData.whenToUse || ''
  };

  saveToLocalStorage();
  console.log(`✅ Добавлена новая практика: ${practiceData.title}`);
  return true;
}

function addNewArticle(articleData) {
  if (!articleData.id || !articleData.title || !articleData.content) {
    console.error('Неверные данные статьи');
    return false;
  }

  if (!libraryContent.articles) {
    libraryContent.articles = {};
  }

  libraryContent.articles[articleData.id] = {
    title: articleData.title,
    type: 'article',
    readTime: articleData.readTime || '3 минуты',
    category: articleData.category || 'общее',
    content: articleData.content,
    keyTakeaways: articleData.keyTakeaways || []
  };

  saveToLocalStorage();
  console.log(`✅ Добавлена новая статья: ${articleData.title}`);
  return true;
}

function searchLibrary(query) {
  const results = {
    practices: [],
    articles: []
  };

  if (!query || query.trim() === '') {
    return results;
  }

  const searchTerm = query.toLowerCase().trim();

  if (libraryContent.practices) {
    Object.entries(libraryContent.practices).forEach(([id, practice]) => {
      if (
        practice.title.toLowerCase().includes(searchTerm) ||
        practice.steps?.some(step => step.toLowerCase().includes(searchTerm)) ||
        practice.benefits?.some(benefit => benefit.toLowerCase().includes(searchTerm))
      ) {
        results.practices.push({ id, ...practice });
      }
    });
  }

  if (libraryContent.articles) {
    Object.entries(libraryContent.articles).forEach(([id, article]) => {
      if (
        article.title.toLowerCase().includes(searchTerm) ||
        article.content.toLowerCase().includes(searchTerm)
      ) {
        results.articles.push({ id, ...article });
      }
    });
  }

  return results;
}


window.library = {
  init: initLibrary,
  showPractice,
  showArticle,
  addNewPractice,
  addNewArticle,
  search: searchLibrary,
  getContent: () => libraryContent
};

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    initLibrary();
  }, 500);
});