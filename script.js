const emotionPalette = [
  { id: "joy", label: "Радость", icon: "😊", color: "#ffd166" },
  { id: "calm", label: "Спокойствие", icon: "😐", color: "#7bdff2" },
  { id: "sad", label: "Грусть", icon: "😔", color: "#9d65c9" },
  { id: "anger", label: "Злость", icon: "😠", color: "#ff6b6b" },
  { id: "anxiety", label: "Тревога", icon: "😰", color: "#ff9cd6" }
];

const emotionForecastMessages = {
  joy: "Позволь этой лёгкости вести тебя сегодня.",
  calm: "Замедлись и насладись мягкой ясностью.",
  sad: "Будь нежнее с собой — ты не один.",
  anger: "Направь эту силу в честный диалог и защиту границ.",
  anxiety: "Дыши глубже, опирайся на тело и заботу о себе."
};

const forecastFallback = {
  icon: "🌫️",
  title: "Сегодня переменная облачность чувств.",
  message: "Будь к себе внимательнее."
};

const seasonData = {
  winter: {
    icon: "❄️",
    name: "Зима",
    color: "#7bdff2",
    advice: "Зима — время интроверсии и сохранения энергии. Отдыхай больше, практикуй осознанность.",
    months: [11, 0, 1]
  },
  spring: {
    icon: "🌸",
    name: "Весна",
    color: "#62d2a2",
    advice: "Весна — пробуждение и новые начинания. Планируй, сади намерения, будь открыт переменам.",
    months: [2, 3, 4]
  },
  summer: {
    icon: "☀️",
    name: "Лето",
    color: "#ffd166",
    advice: "Лето — экспрессия и активность. Больше движения, творчества, смелости в выражении чувств.",
    months: [5, 6, 7]
  },
  autumn: {
    icon: "🍂",
    name: "Осень",
    color: "#9d65c9",
    advice: "Осень — подведение итогов и отпускание. Анализируй, благодари, освобождайся от лишнего.",
    months: [8, 9, 10]
  }
};

const affirmations = [
  "Ты в безопасности",
  "Ты справишься",
  "Это пройдёт",
  "Ты не один",
  "Всё будет хорошо",
  "Ты сильнее, чем думаешь",
  "Позволь себе чувствовать",
  "Ты на своём пути",
  "Каждый день — новый шанс",
  "Ты достоин любви",
  "Твои чувства важны",
  "Ты заслуживаешь заботы",
  "Всё временно",
  "Ты становишься лучше",
  "Будь добрее к себе",
  "Ты достаточно хорош"
];

const entryForm = document.getElementById("entry-form");
const emotionPicker = document.getElementById("emotion-picker");
const intensitySlider = document.getElementById("intensity-slider");
const intensityValue = document.getElementById("intensity-value");
const entryNotes = document.getElementById("entry-notes");
const toast = document.getElementById("toast");
const bubbleCanvas = document.getElementById("bubble-canvas");
const analyzeWeekBtn = document.getElementById("analyze-week");
const analysisBanner = document.getElementById("analysis-banner");
const capsuleForm = document.getElementById("capsule-form");
const capsulesGrid = document.getElementById("capsules-grid");
const conditionType = document.getElementById("condition-type");
const timeConditionBlock = document.getElementById("time-condition-block");
const streakConditionBlock = document.getElementById("streak-condition-block");
const timeDelayInput = document.getElementById("time-delay");
const streakEmotionSelect = document.getElementById("streak-emotion");
const streakDaysInput = document.getElementById("streak-days");
const capsuleModal = document.getElementById("capsule-modal");
const closeModalButton = document.getElementById("close-modal");
const markOpenedButton = document.getElementById("mark-opened");
const modalTitle = document.getElementById("modal-title");
const modalText = document.getElementById("modal-text");
const tabButtons = document.querySelectorAll(".tab-button");
const tabPanels = document.querySelectorAll(".tab-panel");
const forecastCard = document.getElementById("forecast-card");
const forecastIcon = document.getElementById("forecast-icon");
const forecastTitle = document.getElementById("forecast-title");
const forecastMessage = document.getElementById("forecast-message");
const updateSeasonStatsBtn = document.getElementById("update-season-stats");
const currentSeasonElement = document.getElementById("current-season");
const seasonStatsElement = document.getElementById("season-stats");
const weeklySummaryModal = document.getElementById("weekly-summary-modal");
const closeWeeklySummaryBtn = document.getElementById("close-weekly-summary");
const closeWeeklyBtn = document.getElementById("close-weekly-btn");
const weeklySummaryContent = document.getElementById("weekly-summary-content");
const firefliesContainer = document.getElementById("fireflies-container");
const headerFirefliesBtn = document.getElementById("header-fireflies-btn");
const libraryFirefliesBtn = document.getElementById("library-fireflies-btn");
const libraryTabs = document.querySelectorAll(".library-tab");
const librarySections = document.querySelectorAll(".library-sections");

const starNote = document.createElement("div");
starNote.className = "star-note";
const constellationNote = document.createElement("div");
constellationNote.className = "constellation-note";

let entries = [];
let capsules = [];
let selectedEmotion = "joy";
let activeCapsuleId = null;
let noteTimeout = null;
let constellationTimeout = null;
let entrySound;
let capsuleSound;
let fireflySound;
let capsuleCheckInterval;
let isRenderingStars = false;
let isRenderingCapsules = false;
let isInitialized = false;


// Функция для загрузки данных
function loadData() {
  console.log('Загрузка данных из localStorage');

  const allEntries = JSON.parse(localStorage.getItem('moodEntries') || '[]');
  const allCapsules = JSON.parse(localStorage.getItem('moodCapsules') || '[]');
  const userId = window.auth?.currentUser?.id || 'anonymous';

  entries = allEntries.filter(entry =>
    !entry.userId || entry.userId === userId
  );

  capsules = allCapsules.filter(capsule =>
    !capsule.userId || capsule.userId === userId
  );

  console.log(`Загружено ${entries.length} записей и ${capsules.length} капсул`);

  if (entries.length > 0) {
    selectedEmotion = entries[entries.length - 1].emotion;
  }
}

// Функция для сохранения данных
function saveData() {
  console.log('Сохранение данных в localStorage');

  const userId = window.auth?.currentUser?.id || 'anonymous';
  const allEntries = JSON.parse(localStorage.getItem('moodEntries') || '[]');
  const allCapsules = JSON.parse(localStorage.getItem('moodCapsules') || '[]');
  const filteredEntries = allEntries.filter(entry =>
    entry.userId !== userId && entry.userId !== 'anonymous'
  );
  const filteredCapsules = allCapsules.filter(capsule =>
    capsule.userId !== userId && capsule.userId !== 'anonymous'
  );

  const entriesToSave = entries.map(entry => ({
    ...entry,
    userId: userId
  }));

  const capsulesToSave = capsules.map(capsule => ({
    ...capsule,
    userId: userId
  }));

  localStorage.setItem('moodEntries', JSON.stringify([
    ...filteredEntries,
    ...entriesToSave
  ]));

  localStorage.setItem('moodCapsules', JSON.stringify([
    ...filteredCapsules,
    ...capsulesToSave
  ]));

  console.log(`Сохранено ${entries.length} записей и ${capsules.length} капсул`);
}

// Функция для установки данных пользователя
window.setUserData = function(userData) {
  console.log('setUserData вызван');

  entries = userData?.entries || [];
  capsules = userData?.capsules || [];

  console.log('Загружено записей:', entries.length, 'капсул:', capsules.length);

  if (entries.length > 0) {
    selectedEmotion = entries[entries.length - 1].emotion;
  }

  renderEmotionPicker();
  renderStars();
  renderCapsules();
  updateForecast();
  updateSeasonStatistics();
  updateSeasonVisual();

  if (userData?.stats) {
    updateUserStats(userData.stats);
  }

  checkCapsuleConditions();
};

// Функция для инициализации
window.initMoodDiary = function() {
  console.log('initMoodDiary вызван');

  if (isInitialized) {
    console.log('Приложение уже инициализировано');
    return;
  }

  loadData();

  initEmotionPicker();
  initIntensitySlider();
  initForms();
  initTabs();
  initLibrary();
  initFireflies();
  loadForecast();
  initNewFeatures();

  isInitialized = true;
  console.log('Приложение настроения инициализировано');
};

// Обновление статистики пользователя
function updateUserStats(stats) {
  const existingStats = document.querySelector('.user-stats');
  if (existingStats) {
    existingStats.remove();
  }

  const statsElement = document.createElement('div');
  statsElement.className = 'user-stats';
  statsElement.innerHTML = `
    <div class="user-stat">
      <span class="stat-value">${stats.entriesCount}</span>
      <span class="stat-label">записей</span>
    </div>
    <div class="user-stat">
      <span class="stat-value">${stats.capsulesCount}</span>
      <span class="stat-label">капсул</span>
    </div>
  `;

  const userInfo = document.querySelector('.user-info');
  if (userInfo) {
    userInfo.appendChild(statsElement);
  }
}

async function saveEntry(entry) {
  console.log('Сохранение записи');

  const userId = window.auth?.currentUser?.id || 'anonymous';
  const newEntry = {
    ...entry,
    userId: userId,
    timestamp: Date.now()
  };


  entries.unshift(newEntry);

  saveData();

  console.log('Запись сохранена, всего записей:', entries.length);
  return newEntry;
}

async function saveCapsule(capsule) {
  console.log('Сохранение капсулы');

  const userId = window.auth?.currentUser?.id || 'anonymous';
  const newCapsule = {
    ...capsule,
    userId: userId
  };

  capsules.push(newCapsule);

  saveData();

  console.log('Капсула сохранена, всего капсул:', capsules.length);
  return newCapsule;
}

async function updateCapsule(capsuleId, updates) {
  const capsuleIndex = capsules.findIndex(c => c.id === capsuleId);
  if (capsuleIndex === -1) return;

  capsules[capsuleIndex] = { ...capsules[capsuleIndex], ...updates };

  saveData();
}

// ОСНОВНЫЕ ФУНКЦИИ
function init() {
  console.log('init() вызван');

  renderEmotionPicker();
  updateIntensityBadge(intensitySlider.value);
  entryNotes.value = "";
  renderStars();
  populateStreakEmotionSelect();
  renderCapsules();
  bindTabNavigation();
  bindCapsuleModalControls();
  checkCapsuleConditions();
  prepareSounds();
  bubbleCanvas.appendChild(starNote);
  bubbleCanvas.appendChild(constellationNote);
  conditionType.dispatchEvent(new Event("change"));

  if (capsuleCheckInterval) clearInterval(capsuleCheckInterval);
  capsuleCheckInterval = setInterval(checkCapsuleConditions, 60_000);

  updateForecast();
  initNewFeatures();
}

function prepareSounds() {
  entrySound = generateBellSound();
  capsuleSound = generateMagicSound();
  fireflySound = generateSparkleSound();
}

function generateBellSound() {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.setValueAtTime(784, audioContext.currentTime);
    oscillator.frequency.setValueAtTime(1046, audioContext.currentTime + 0.1);

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);

    return null;
  } catch (error) {
    console.log("Не удалось сгенерировать звук колокольчика:", error);
    return createFallbackAudio();
  }
}

function generateMagicSound() {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = 'sine';
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.setValueAtTime(523, audioContext.currentTime);
    oscillator.frequency.linearRampToValueAtTime(1046, audioContext.currentTime + 0.3);

    gainNode.gain.setValueAtTime(0.25, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.4);

    return null;
  } catch (error) {
    console.log("Не удалось сгенерировать магический звук:", error);
    return createFallbackAudio();
  }
}

function generateSparkleSound() {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = 'triangle';
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.setValueAtTime(1318, audioContext.currentTime);
    oscillator.frequency.setValueAtTime(1568, audioContext.currentTime + 0.05);
    oscillator.frequency.setValueAtTime(1760, audioContext.currentTime + 0.1);
    oscillator.frequency.setValueAtTime(2093, audioContext.currentTime + 0.15);

    gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);

    return null;
  } catch (error) {
    console.log("Не удалось сгенерировать звёздный звук:", error);
    return createFallbackAudio();
  }
}

function createFallbackAudio() {
  const audio = new Audio();
  audio.volume = 0.32;
  return audio;
}

function playEntrySound() {
  try {
    if (entrySound) {
      entrySound.currentTime = 0;
      const playPromise = entrySound.play();
      if (playPromise !== undefined) {
        playPromise.catch(e => console.log("Не удалось воспроизвести звук записи:", e));
      }
    }
  } catch (error) {
    console.log("Ошибка воспроизведения звука записи:", error);
  }
}

function playCapsuleSound() {
  try {
    if (capsuleSound) {
      capsuleSound.currentTime = 0;
      const playPromise = capsuleSound.play();
      if (playPromise !== undefined) {
        playPromise.catch(e => console.log("Не удалось воспроизвести звук капсулы:", e));
      }
    }
  } catch (error) {
    console.log("Ошибка воспроизведения звука капсулы:", error);
  }
}

function playFireflySound() {
  try {
    if (fireflySound) {
      fireflySound.currentTime = 0;
      const playPromise = fireflySound.play();
      if (playPromise !== undefined) {
        playPromise.catch(e => console.log("Не удалось воспроизвести звук светлячка:", e));
      }
    }
  } catch (error) {
    console.log("Ошибка воспроизведения звука светлячка:", error);
  }
}

document.addEventListener('DOMContentLoaded', function() {
  prepareSounds();

  const soundEnabled = localStorage.getItem('soundEnabled') !== 'false';
  if (!soundEnabled) {
    [entrySound, capsuleSound, fireflySound].forEach(sound => {
      if (sound) sound.volume = 0;
    });
  }
});

document.getElementById('sound-toggle')?.addEventListener('click', function() {
  const sounds = [entrySound, capsuleSound, fireflySound];
  const isMuted = sounds[0]?.volume === 0;

  sounds.forEach(sound => {
    if (sound) sound.volume = isMuted ? 0.32 : 0;
  });

  this.textContent = isMuted ? '🔊' : '🔇';
  localStorage.setItem('soundEnabled', isMuted);
  showToast(isMuted ? 'Звук включен' : 'Звук выключен');
});

function renderEmotionPicker() {
  emotionPicker.innerHTML = "";
  emotionPalette.forEach((emotion) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `emotion-option${selectedEmotion === emotion.id ? " active" : ""}`;
    button.style.color = emotion.color;
    button.innerHTML = `<span>${emotion.icon}</span><strong>${emotion.label}</strong><small>${emotion.id}</small>`;
    button.addEventListener("click", () => {
      selectedEmotion = emotion.id;
      renderEmotionPicker();
    });
    emotionPicker.appendChild(button);
  });
}

function initEmotionPicker() {
  renderEmotionPicker();
}

function initIntensitySlider() {
  intensitySlider.addEventListener("input", (event) => {
    updateIntensityBadge(event.target.value);
  });
}

function updateIntensityBadge(value) {
  intensityValue.textContent = value;
}

function initForms() {
  entryForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    console.log('=== ОТПРАВКА ФОРМЫ ЗАПИСИ ===');

    const newEntry = {
      id: crypto.randomUUID(),
      emotion: selectedEmotion,
      intensity: Number(intensitySlider.value),
      notes: entryNotes.value.trim(),
      timestamp: Date.now()
    };

    const savedEntry = await saveEntry(newEntry);
    if (savedEntry) {
      if (entries.length > 0) {
        selectedEmotion = entries[entries.length - 1].emotion;
      }

      entryNotes.value = "";
      playEntrySound();
      showToast("Запись сохранена. Спасибо за честность с собой.");

      renderStars();

      checkCapsuleConditions();
      updateForecast();
      updateSeasonStatistics();

      renderEmotionPicker();

      updateUserStats({
        entriesCount: entries.length,
        capsulesCount: capsules.length
      });
    }
  });

  capsuleForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const message = document.getElementById("capsule-message").value.trim();

    function safeBtoa(str) {
      try {
        const encoder = new TextEncoder();
        const data = encoder.encode(str);
        let binary = '';
        const bytes = new Uint8Array(data);
        for (let i = 0; i < bytes.byteLength; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        return btoa(binary);
      } catch (error) {
        try {
          return btoa(unescape(encodeURIComponent(str)));
        } catch (e) {
          return 'capsule_' + Date.now().toString(36);
        }
      }
    }

    const capsule = {
      id: crypto.randomUUID(),
      message: message,
      type: conditionType.value,
      createdAt: Date.now(),
      opened: false,
      ready: false,
      condition: {},
      messageHash: safeBtoa(message).slice(0, 20)
    };

    if (capsule.type === "time") {
      const days = Math.max(1, Number(timeDelayInput.value));
      capsule.condition = {
        days,
        targetDate: Date.now() + days * 24 * 60 * 60 * 1_000
      };
    } else {
      capsule.condition = {
        emotion: streakEmotionSelect.value,
        days: Math.max(2, Number(streakDaysInput.value))
      };
    }

    const savedCapsule = await saveCapsule(capsule);
    if (savedCapsule) {
      capsuleForm.reset();
      conditionType.dispatchEvent(new Event("change"));
      playCapsuleSound();
      showToast("Капсула запечатана! Содержимое будет скрыто до дня открытия 🔒");

      renderCapsules();

      updateUserStats({
        entriesCount: entries.length,
        capsulesCount: capsules.length
      });
    }
  });

  conditionType.addEventListener("change", () => {
    const selected = conditionType.value;
    timeConditionBlock.classList.toggle("hidden", selected !== "time");
    streakConditionBlock.classList.toggle("hidden", selected !== "streak");
  });
}

function initTabs() {
  bindTabNavigation();
}

function initLibrary() {
  bindLibraryTabs();
}

function initFireflies() {
  bindFirefliesButtons();
}

function loadForecast() {
  updateForecast();
}

function playSound(audio) {
  if (!audio) return;
  audio.currentTime = 0;
  audio.play().catch(() => {});
}

function renderStars() {
  console.log('renderStars вызван. Всего записей:', entries.length);

  if (isRenderingStars) {
    console.log('Пропускаем, уже выполняется');
    return;
  }

  isRenderingStars = true;

  try {
    bubbleCanvas.innerHTML = "";
    const { width, height } = bubbleCanvas.getBoundingClientRect();
    const canvasWidth = width || bubbleCanvas.offsetWidth || 360;
    const canvasHeight = height || 360;
    const limitedEntries = entries.slice(0, 50);
    console.log('Рендерим звезд:', limitedEntries.length);

    const starPositions = new Map();
    const fragment = document.createDocumentFragment();

    if (window.resizeTimeout) clearTimeout(window.resizeTimeout);

    window.addEventListener("resize", () => {
      if (window.resizeTimeout) clearTimeout(window.resizeTimeout);
      window.resizeTimeout = setTimeout(() => {
        console.log('Ресайз окна, перерисовываем звезды');
        renderStars();
      }, 250);
    });

    limitedEntries.forEach((entry, index) => {
      const emotionData = emotionPalette.find((emo) => emo.id === entry.emotion);
      if (!emotionData) return;

      const star = document.createElement("button");
      star.type = "button";
      star.className = "star";
      star.dataset.entryId = entry.id;

      let size;
      if (entry.intensity <= 3) {
        size = 10;
      } else if (entry.intensity <= 7) {
        size = 16;
      } else {
        size = 22;
      }

      const x = Math.random() * (canvasWidth - size);
      const y = Math.random() * (canvasHeight - size);
      const duration = 6 + Math.random() * 10;
      const delay = Math.random() * 4;
      const entryDate = new Date(entry.timestamp).toLocaleDateString("ru-RU", {
        day: "2-digit",
        month: "long"
      });

      star.style.setProperty("--star-size", `${size}px`);
      star.style.left = `${x}px`;
      star.style.top = `${y}px`;
      star.style.color = emotionData.color;
      star.style.setProperty("--twinkle-duration", `${duration}s`);
      star.style.setProperty("--twinkle-delay", `${delay}s`);
      star.dataset.date = entryDate;
      star.title = entryDate;

      starPositions.set(entry.id, {
        x: x + size / 2,
        y: y + size / 2,
        color: emotionData.color
      });

      star.addEventListener("mouseenter", () => {
        showStarNote(entry, x + size / 2, y);
      });

      star.addEventListener("focus", () => {
        showStarNote(entry, x + size / 2, y);
      });

      star.addEventListener("mouseleave", hideStarNote);
      star.addEventListener("blur", hideStarNote);

      star.addEventListener("click", () => {
        star.classList.add("flash");
        showStarNote(entry, x + size / 2, y, true);
        setTimeout(() => star.classList.remove("flash"), 800);
      });

      fragment.appendChild(star);
    });

    const constellationLayer = drawConstellations(limitedEntries, starPositions, canvasWidth, canvasHeight);
    if (constellationLayer) {
      fragment.appendChild(constellationLayer);
    }

    bubbleCanvas.innerHTML = "";
    bubbleCanvas.appendChild(fragment);

    bubbleCanvas.appendChild(starNote);
    bubbleCanvas.appendChild(constellationNote);

    console.log('Рендеринг завершен. Создано звезд:', limitedEntries.length);

  } catch (error) {
    console.error('Ошибка в renderStars:', error);
  } finally {
    setTimeout(() => {
      isRenderingStars = false;
    }, 50);
  }
}

function drawConstellations(entriesSubset, positionsMap, width, height) {
  if (!entriesSubset.length) return null;

  const sortedEntries = [...entriesSubset].sort((a, b) => a.timestamp - b.timestamp);
  const streaks = [];
  let currentStreak = [];

  sortedEntries.forEach((entry, index) => {
    if (!currentStreak.length) {
      currentStreak = [entry];
      return;
    }

    const prev = currentStreak[currentStreak.length - 1];
    if (entry.emotion === prev.emotion) {
      currentStreak.push(entry);
    } else {
      if (currentStreak.length >= 3) streaks.push([...currentStreak]);
      currentStreak = [entry];
    }

    if (index === sortedEntries.length - 1 && currentStreak.length >= 3) {
      streaks.push([...currentStreak]);
    }
  });

  if (!streaks.length) return null;

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "constellation-layer");
  svg.setAttribute("width", width);
  svg.setAttribute("height", height);
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

  streaks.forEach((streak) => {
    const points = streak
      .map((entry) => positionsMap.get(entry.id))
      .filter(Boolean);
    if (points.length < 3) return;

    const color = points[0].color;
    const pointString = points.map((point) => `${point.x},${point.y}`).join(" ");

    const line = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
    line.setAttribute("points", pointString);
    line.setAttribute("stroke", color);
    line.setAttribute("stroke-width", 1.6);
    line.setAttribute("stroke-linecap", "round");
    line.classList.add("constellation-line");
    svg.appendChild(line);

    const hotspot = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
    hotspot.setAttribute("points", pointString);
    hotspot.setAttribute("stroke", "transparent");
    hotspot.setAttribute("stroke-width", 14);
    hotspot.setAttribute("stroke-linecap", "round");
    hotspot.classList.add("constellation-hotspot");

    const emojiLabel = getEmotionLabel(streak[0].emotion) ?? streak[0].emotion;
    const tooltip = `Созвездие ${emojiLabel}, длилось ${streak.length} ${getDaysLabel(streak.length)}`;
    const avgX = points.reduce((sum, point) => sum + point.x, 0) / points.length;
    const avgY = points.reduce((sum, point) => sum + point.y, 0) / points.length;

    hotspot.addEventListener("mouseenter", () => showConstellationNote(tooltip, avgX, avgY));
    hotspot.addEventListener("mouseleave", hideConstellationNote);

    svg.appendChild(hotspot);
  });

  return svg;
}

function showStarNote(entry, x, y, persist = false) {
  clearTimeout(noteTimeout);
  starNote.textContent = entry.notes || "Без заметок";
  starNote.style.left = `${x}px`;
  starNote.style.top = `${y}px`;
  starNote.classList.add("visible");

  const timeout = persist ? 4_000 : 2_600;
  noteTimeout = setTimeout(() => {
    starNote.classList.remove("visible");
  }, timeout);
}

function hideStarNote() {
  noteTimeout = setTimeout(() => {
    starNote.classList.remove("visible");
  }, 1_200);
}

function showConstellationNote(text, x, y) {
  clearTimeout(constellationTimeout);
  constellationNote.textContent = text;
  constellationNote.style.left = `${x}px`;
  constellationNote.style.top = `${y}px`;
  constellationNote.classList.add("visible");
}

function hideConstellationNote() {
  constellationTimeout = setTimeout(() => {
    constellationNote.classList.remove("visible");
  }, 1_500);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  setTimeout(() => toast.classList.remove("visible"), 3_200);
}

function bindTabNavigation() {
  tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const targetId = button.dataset.target;
      tabButtons.forEach((btn) => btn.classList.toggle("active", btn === button));
      tabPanels.forEach((panel) => panel.classList.toggle("active", panel.id === targetId));
    });
  });
}

function analyzeWeek() {
  const now = Date.now();
  const weekAgo = now - 7 * 24 * 60 * 60 * 1_000;
  const recentEntries = entries.filter((entry) => entry.timestamp >= weekAgo);

  if (!recentEntries.length) {
    showToast("У тебя пока нет записей за эту неделю.");
    return;
  }

  const emotionFrequency = recentEntries.reduce((acc, entry) => {
    acc[entry.emotion] = (acc[entry.emotion] || 0) + 1;
    return acc;
  }, {});

  const dominantEmotionId = Object.keys(emotionFrequency).sort(
    (a, b) => emotionFrequency[b] - emotionFrequency[a]
  )[0];
  const dominantEmotion = emotionPalette.find((emo) => emo.id === dominantEmotionId);

  analysisBanner.textContent = `На этой неделе чаще всего ты чувствовал ${
    dominantEmotion?.label ?? "сбалансированный спектр чувств"
  }.`;
  analysisBanner.hidden = false;
  analysisBanner.classList.remove("hide");
  analysisBanner.classList.add("show");

  setTimeout(() => {
    analysisBanner.classList.add("hide");
    setTimeout(() => {
      analysisBanner.hidden = true;
      analysisBanner.classList.remove("hide");
    }, 300);
  }, 4_500);
}

analyzeWeekBtn.addEventListener("click", analyzeWeek);

function populateStreakEmotionSelect() {
  streakEmotionSelect.innerHTML = emotionPalette
    .map((emo) => `<option value="${emo.id}">${emo.label}</option>`)
    .join("");
}

function renderCapsules() {
  console.log('renderCapsules вызван. Всего капсул:', capsules.length);

  if (isRenderingCapsules) {
    console.log('Пропускаем, уже выполняется');
    return;
  }

  isRenderingCapsules = true;

  try {
    capsulesGrid.innerHTML = "";

    if (!capsules.length) {
      const hint = document.createElement("p");
      hint.className = "section-hint";
      hint.textContent = "Пока нет капсул. Попробуй написать себе письмо поддержки.";
      capsulesGrid.appendChild(hint);
      return;
    }

    capsules.forEach((capsule) => {
      const card = document.createElement("article");
      card.className = "capsule-card";
      if (capsule.ready && !capsule.opened) card.classList.add("unlocked", "pulsing");
      if (capsule.opened) card.classList.add("opened");
      card.tabIndex = 0;
      card.setAttribute("role", "button");

      const icon = document.createElement("div");
      icon.className = "capsule-icon";

      if (capsule.opened) {
        icon.textContent = "📜";
      } else if (capsule.ready) {
        icon.textContent = "✨";
      } else {
        icon.textContent = "🔒";
      }

      const title = document.createElement("strong");
      title.textContent = capsule.type === "time" ? "Капсула времени" : "Эмоциональная капсула";

      const status = document.createElement("p");
      status.className = "capsule-status";
      status.textContent = getCapsuleStatus(capsule);

      const description = document.createElement("p");

      if (capsule.opened) {
        description.textContent = capsule.message || "Без сообщения";
        description.style.color = "var(--text)";
      } else if (capsule.ready) {
        const messageLength = capsule.message.length;
        const words = capsule.message.split(/\s+/).length;
        description.innerHTML = `
          <span style="opacity: 0.7">🔒 Сообщение запечатано</span><br>
          <small style="opacity: 0.5">${messageLength} символов • ${words} слов</small>
        `;
        description.style.color = "var(--muted)";
      } else {
        description.innerHTML = `
          <span style="opacity: 0.7">⏳ Содержимое скрыто</span><br>
          <small style="opacity: 0.5">Откроется при выполнении условия</small>
        `;
        description.style.color = "var(--muted)";
      }

      card.append(icon, title, status, description);
      card.addEventListener("click", () => openCapsuleModal(capsule));
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openCapsuleModal(capsule);
        }
      });

      capsulesGrid.appendChild(card);
    });

    console.log('Рендеринг капсул завершен');

  } catch (error) {
    console.error('Ошибка в renderCapsules:', error);
  } finally {
    setTimeout(() => {
      isRenderingCapsules = false;
    }, 50);
  }
}

function getCapsuleStatus(capsule) {
  if (capsule.opened) return "📖 Открыта";
  if (capsule.ready) return "✨ Можно открыть";
  if (capsule.type === "time") {
    const msLeft = capsule.condition.targetDate - Date.now();
    const daysLeft = Math.max(1, Math.ceil(msLeft / (24 * 60 * 60 * 1_000)));
    return `🔒 Откроется через ${daysLeft} ${getDaysLabel(daysLeft)}`;
  }
  const emotionLabel = getEmotionLabel(capsule.condition.emotion);
  return `🔒 Ждёт ${capsule.condition.days} ${getDaysLabel(capsule.condition.days)} ${emotionLabel || capsule.condition.emotion}`;
}

function getEmotionLabel(id) {
  return emotionPalette.find((emo) => emo.id === id)?.label ?? null;
}

function getDaysLabel(value) {
  const mod10 = value % 10;
  const mod100 = value % 100;
  if (mod10 === 1 && mod100 !== 11) return "день";
  if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) return "дня";
  return "дней";
}

function openCapsuleModal(capsule) {
  if (!capsule.ready && !capsule.opened) {
    showToast("Эта капсула ещё не готова. Подожди немного ⏳");
    return;
  }

  activeCapsuleId = capsule.id;
  modalTitle.textContent = capsule.opened ? "Прочитанное послание" : "Твоя капсула";

  if (capsule.opened) {
    modalText.textContent = capsule.message || "Без сообщения";
    modalText.style.color = "var(--text)";
  } else {
    modalText.innerHTML = `
      <div style="text-align: center; padding: 20px;">
        <div style="font-size: 48px; margin-bottom: 16px;">🔒</div>
        <p style="opacity: 0.8">Ты готов открыть эту капсулу?</p>
        <p style="opacity: 0.6; font-size: 14px;">
          Содержание скрыто до момента открытия<br>
          ${capsule.message.length} символов
        </p>
      </div>
    `;
    modalText.style.color = "var(--muted)";
  }

  markOpenedButton.classList.toggle("hidden", capsule.opened);

  if (capsule.opened) {
    markOpenedButton.textContent = "Закрыть";
  } else {
    markOpenedButton.textContent = "📖 Прочитать послание";
  }

  playCapsuleSound();
  capsuleModal.showModal();
}

function bindCapsuleModalControls() {
  closeModalButton.addEventListener("click", closeCapsuleModal);
  capsuleModal.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeCapsuleModal();
  });
  markOpenedButton.addEventListener("click", markCapsuleOpened);
}

function closeCapsuleModal() {
  if (capsuleModal.open) {
    capsuleModal.close();
  }
  activeCapsuleId = null;
}

async function markCapsuleOpened() {
  if (!activeCapsuleId) return;
  const capsule = capsules.find((item) => item.id === activeCapsuleId);
  if (!capsule) return;

  if (capsule.opened) {
    closeCapsuleModal();
    return;
  }

  modalText.innerHTML = `
    <div style="text-align: center; padding: 20px;" id="unlocking-animation">
      <div style="font-size: 48px; margin-bottom: 16px; animation: pulse 1s infinite">✨</div>
      <p style="opacity: 0.8">Открываем капсулу...</p>
    </div>
  `;

  setTimeout(async () => {
    capsule.opened = true;
    await updateCapsule(capsule.id, { opened: true });

    modalText.textContent = capsule.message || "Без сообщения";
    modalText.style.color = "var(--text)";
    modalTitle.textContent = "Прочитанное послание";
    markOpenedButton.textContent = "Закрыть";

    showToast("Капсула открыта! 🔓");
    renderCapsules();

    updateUserStats({
      entriesCount: entries.length,
      capsulesCount: capsules.length
    });
  }, 1500);
}

function checkCapsuleConditions() {
  let updated = false;
  capsules.forEach((capsule) => {
    if (capsule.opened || capsule.ready) return;

    if (capsule.type === "time") {
      if (Date.now() >= capsule.condition.targetDate) {
        capsule.ready = true;
        updated = true;
      }
    } else {
      if (hasEmotionStreak(capsule.condition.emotion, capsule.condition.days)) {
        capsule.ready = true;
        updated = true;
      }
    }
  });

  if (updated) {
    capsules.forEach(capsule => {
      if (capsule.ready) {
        updateCapsule(capsule.id, { ready: true });
      }
    });

    renderCapsules();
    showToast("Одна из капсул готова открыться.");
  }
}

function hasEmotionStreak(emotionId, daysRequired) {
  if (!entries.length) return false;
  const sortedEntries = [...entries].sort((a, b) => a.timestamp - b.timestamp);
  let streak = 0;
  for (const entry of sortedEntries) {
    if (entry.emotion === emotionId) {
      streak += 1;
      if (streak >= daysRequired) return true;
    } else {
      streak = 0;
    }
  }
  return false;
}

function updateForecast() {
  if (!forecastCard) return;
  const now = Date.now();
  const periodStart = now - 3 * 24 * 60 * 60 * 1_000;
  const recentEntries = entries.filter((entry) => entry.timestamp >= periodStart);

  if (!recentEntries.length) {
    setForecastFallback();
    return;
  }

  const frequency = recentEntries.reduce((acc, entry) => {
    acc[entry.emotion] = (acc[entry.emotion] || 0) + 1;
    return acc;
  }, {});

  const sorted = Object.entries(frequency).sort((a, b) => b[1] - a[1]);
  if (!sorted.length) {
    setForecastFallback();
    return;
  }

  const [topEmotionId, topCount] = sorted[0];
  const secondCount = sorted[1]?.[1] ?? 0;
  if (topCount === secondCount) {
    setForecastFallback();
    return;
  }

  const emotionData = emotionPalette.find((emo) => emo.id === topEmotionId);
  if (!emotionData) {
    setForecastFallback();
    return;
  }

  forecastIcon.textContent = emotionData.icon;
  forecastTitle.textContent = `Сегодня ожидается ${emotionData.label}.`;
  forecastMessage.textContent = emotionForecastMessages[topEmotionId] || forecastFallback.message;
  forecastCard.style.setProperty("--forecast-color", emotionData.color);
}

function setForecastFallback() {
  forecastIcon.textContent = forecastFallback.icon;
  forecastTitle.textContent = forecastFallback.title;
  forecastMessage.textContent = forecastFallback.message;
  forecastCard?.style.setProperty("--forecast-color", "#9a7bff");
}


// Колесо года
function getSeasonByDate(date) {
  const month = date.getMonth();
  for (const [seasonName, season] of Object.entries(seasonData)) {
    if (season.months.includes(month)) {
      return seasonName;
    }
  }
  return "winter";
}

function updateCurrentSeason() {
  const now = new Date();
  const currentSeason = getSeasonByDate(now);
  const season = seasonData[currentSeason];
  if (currentSeasonElement) {
    currentSeasonElement.textContent = season.icon;
    currentSeasonElement.style.color = season.color;
  }
}

function updateSeasonStatistics() {
  if (!seasonStatsElement) return;
  const seasonStats = {};
  entries.forEach(entry => {
    const date = new Date(entry.timestamp);
    const season = getSeasonByDate(date);
    if (!seasonStats[season]) {
      seasonStats[season] = {
        count: 0,
        totalIntensity: 0,
        emotions: {}
      };
    }
    seasonStats[season].count++;
    seasonStats[season].totalIntensity += entry.intensity;
    if (!seasonStats[season].emotions[entry.emotion]) {
      seasonStats[season].emotions[entry.emotion] = 0;
    }
    seasonStats[season].emotions[entry.emotion]++;
  });

  let html = '';
  Object.entries(seasonData).forEach(([seasonKey, season]) => {
    const stats = seasonStats[seasonKey] || { count: 0, totalIntensity: 0, emotions: {} };
    const avgIntensity = stats.count > 0 ? (stats.totalIntensity / stats.count).toFixed(1) : 0;
    let dominantEmotion = "—";
    if (stats.count > 0) {
      const emotions = Object.entries(stats.emotions);
      if (emotions.length > 0) {
        const sorted = emotions.sort((a, b) => b[1] - a[1]);
        const emotionData = emotionPalette.find(e => e.id === sorted[0][0]);
        dominantEmotion = emotionData ? `${emotionData.icon} ${emotionData.label}` : sorted[0][0];
      }
    }
    html += `
      <div class="season-stat ${seasonKey}">
        <h4>${season.icon} ${season.name}</h4>
        <p><strong>${stats.count} записей</strong> • Средняя интенсивность: ${avgIntensity}/10</p>
        <p>Преобладающая эмоция: ${dominantEmotion}</p>
        <p><small>${season.advice}</small></p>
      </div>
    `;
  });
  seasonStatsElement.innerHTML = html;
}

// SVG генерация
function generateSeasonSVG(season) {
  const svgSize = 200;
  const seasonThemes = {
    winter: {
      lightColor: '#bbdefb',
      darkColor: '#90caf9',
      elements: ['❄️', '🌨️', '⛄'],
      icon: '❄️'
    },
    spring: {
      lightColor: '#ce93d8',
      darkColor: '#ba68c8',
      elements: ['🌸', '🌱', '🐦'],
      icon: '🌸'
    },
    summer: {
      lightColor: '#c8e6c9',
      darkColor: '#a5d6a7',
      elements: ['☀️', '🌊', '🌴'],
      icon: '☀️'
    },
    autumn: {
      lightColor: '#ffcc80',
      darkColor: '#ffb74d',
      elements: ['🍂', '🌰', '🌧️'],
      icon: '🍂'
    }
  };
  const theme = seasonThemes[season] || seasonThemes.winter;
  const elements = Array.from({length: 6}, (_, i) => {
    const angle = (i * 60 + Math.random() * 30) * Math.PI / 180;
    const radius = 60 + Math.random() * 25;
    const x = 100 + radius * Math.cos(angle);
    const y = 100 + radius * Math.sin(angle);
    const size = 12 + Math.random() * 8;
    const element = theme.elements[Math.floor(Math.random() * theme.elements.length)];
    const rotation = Math.random() * 360;
    return { x, y, size, element, rotation };
  });

  return `
  <svg width="${svgSize}" height="${svgSize}" viewBox="0 0 200 200" class="season-svg">
    <defs>
      <radialGradient id="seasonBg">
        <stop offset="0%" stop-color="${theme.lightColor}" />
        <stop offset="100%" stop-color="${theme.darkColor}" />
      </radialGradient>
    </defs>

    <circle cx="100" cy="100" r="100" fill="url(#seasonBg)" />

    ${elements.map(el => `
      <g transform="translate(${el.x}, ${el.y}) rotate(${el.rotation})">
        <circle r="${el.size}" fill="${theme.lightColor}" opacity="0.15" />
        <text x="0" y="5" text-anchor="middle" font-size="${el.size * 1.5}"
              fill="white" opacity="0.9" text-shadow="0 2px 4px rgba(0,0,0,0.3)">
          ${el.element}
        </text>
      </g>
    `).join('')}

    <!-- Только пустой круг в центре, без иконки -->
    <circle cx="100" cy="100" r="35" fill="rgba(255,255,255,0.05)"
            stroke="rgba(255,255,255,0.1)" stroke-width="2" />
  </svg>
`;
}

function updateSeasonVisual() {
  const now = new Date();
  const currentSeason = getSeasonByDate(now);
  const wheelVisual = document.querySelector('.year-wheel-visual');
  if (!wheelVisual) return;

  wheelVisual.innerHTML = '';

  const svgContainer = document.createElement('div');
  svgContainer.className = 'season-svg-container';
  svgContainer.innerHTML = generateSeasonSVG(currentSeason);

  const center = document.createElement('div');
  center.className = 'year-wheel-center';
  center.id = 'current-season';
  center.textContent = seasonData[currentSeason]?.icon || '🌍';

  wheelVisual.appendChild(svgContainer);
  wheelVisual.appendChild(center);
}

// сводка
function calculateWeeklySummary() {
  const now = Date.now();
  const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
  const twoWeeksAgo = now - 14 * 24 * 60 * 60 * 1000;
  const currentWeekEntries = entries.filter(e => e.timestamp >= weekAgo);
  const previousWeekEntries = entries.filter(e => e.timestamp >= twoWeeksAgo && e.timestamp < weekAgo);
  if (currentWeekEntries.length === 0) return null;
  const currentAvgIntensity = currentWeekEntries.reduce((sum, e) => sum + e.intensity, 0) / currentWeekEntries.length;
  const previousAvgIntensity = previousWeekEntries.length > 0
    ? previousWeekEntries.reduce((sum, e) => sum + e.intensity, 0) / previousWeekEntries.length
    : currentAvgIntensity;
  const intensityChange = ((currentAvgIntensity - previousAvgIntensity) / previousAvgIntensity * 100).toFixed(0);
  const emotionCounts = {};
  currentWeekEntries.forEach(entry => {
    emotionCounts[entry.emotion] = (emotionCounts[entry.emotion] || 0) + 1;
  });
  const mostFrequentEmotion = Object.keys(emotionCounts).reduce((a, b) =>
    emotionCounts[a] > emotionCounts[b] ? a : b
  );
  const strongestEntry = currentWeekEntries.reduce((a, b) =>
    a.intensity > b.intensity ? a : b
  );
  const strongestDate = new Date(strongestEntry.timestamp).toLocaleDateString('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });
  const emotionData = emotionPalette.find(e => e.id === strongestEntry.emotion);
  const seasonCounts = {};
  currentWeekEntries.forEach(entry => {
    const season = getSeasonByDate(new Date(entry.timestamp));
    seasonCounts[season] = (seasonCounts[season] || 0) + 1;
  });
  const dominantSeason = Object.keys(seasonCounts).reduce((a, b) =>
    seasonCounts[a] > seasonCounts[b] ? a : b
  );
  return {
    intensityChange: parseInt(intensityChange),
    mostFrequentEmotion: emotionPalette.find(e => e.id === mostFrequentEmotion)?.label || mostFrequentEmotion,
    strongestEmotion: emotionData?.label || strongestEntry.emotion,
    strongestEmotionIcon: emotionData?.icon || "💫",
    strongestDate,
    strongestIntensity: strongestEntry.intensity,
    totalEntries: currentWeekEntries.length,
    dominantSeason: seasonData[dominantSeason]?.name || "—",
    seasonIcon: seasonData[dominantSeason]?.icon || "🌍"
  };
}

function showWeeklySummary() {
  const summary = calculateWeeklySummary();
  if (!summary) {
    showToast('Пока недостаточно данных для анализа недели');
    return;
  }
  const intensityText = summary.intensityChange > 0 ? 'интенсивнее' : 'спокойнее';
  weeklySummaryContent.innerHTML = `
    <div class="summary-metric">
      <strong>${Math.abs(summary.intensityChange)}% ${intensityText}</strong>
      <span>На этой неделе ты был на ${Math.abs(summary.intensityChange)}% ${intensityText}, чем на предыдущей</span>
    </div>
    <div class="summary-metric">
      <strong>${summary.mostFrequentEmotion}</strong>
      <span>Чаще всего ты чувствовал ${summary.mostFrequentEmotion.toLowerCase()}</span>
    </div>
    <div class="summary-metric">
      <strong>${summary.strongestEmotionIcon} ${summary.strongestEmotion} (${summary.strongestIntensity}/10)</strong>
      <span>Самая яркая звезда — ${summary.strongestDate}</span>
    </div>
    <div class="summary-metric">
      <strong>${summary.seasonIcon} ${summary.dominantSeason}</strong>
      <span>Большинство записей пришлось на ${summary.dominantSeason.toLowerCase()}</span>
    </div>
    <div class="summary-metric">
      <strong>${summary.totalEntries} ${getDaysLabel(summary.totalEntries)}</strong>
      <span>За неделю ты сделал ${summary.totalEntries} запис${summary.totalEntries === 1 ? 'ь' : 'ей'}</span>
    </div>
  `;
  weeklySummaryModal.showModal();
}

function checkAndShowWeeklySummary() {
  const lastShown = localStorage.getItem('lastWeeklySummary');
  const now = new Date();
  const today = now.toDateString();
  if (!lastShown || lastShown !== today) {
    const dayOfWeek = now.getDay();
    const hour = now.getHours();
    if (dayOfWeek === 0 && hour >= 20) {
      showWeeklySummary();
      localStorage.setItem('lastWeeklySummary', today);
    }
  }
}

function bindWeeklySummaryModal() {
  closeWeeklySummaryBtn.addEventListener('click', () => {
    weeklySummaryModal.close();
  });
  closeWeeklyBtn.addEventListener('click', () => {
    weeklySummaryModal.close();
  });
  weeklySummaryModal.addEventListener('cancel', (e) => {
    e.preventDefault();
    weeklySummaryModal.close();
  });
  if (analyzeWeekBtn) {
    analyzeWeekBtn.addEventListener('click', showWeeklySummary);
  }
}

// светлячки
function spawnFireflies(count = 7) {
  firefliesContainer.innerHTML = '';
  const usedAffirmations = new Set();
  for (let i = 0; i < count; i++) {
    const firefly = document.createElement('div');
    firefly.className = 'firefly';
    let affirmation;
    do {
      affirmation = affirmations[Math.floor(Math.random() * affirmations.length)];
    } while (usedAffirmations.has(affirmation) && usedAffirmations.size < affirmations.length);
    usedAffirmations.add(affirmation);
    const text = document.createElement('div');
    text.className = 'firefly-text';
    text.textContent = affirmation;
    const startX = 50;
    const startY = 50;
    const angle = Math.random() * Math.PI * 2;
    const distance = 150 + Math.random() * 100;
    const endX = startX + Math.cos(angle) * distance;
    const endY = startY + Math.sin(angle) * distance;
    firefly.style.left = `${startX}%`;
    firefly.style.top = `${startY}%`;
    text.style.left = `${startX}%`;
    text.style.top = `${startY}%`;
    const hue = Math.random() * 60 + 30;
    firefly.style.background = `linear-gradient(120deg, hsl(${hue}, 100%, 70%), hsl(${hue + 30}, 100%, 70%))`;
    text.style.color = `hsl(${hue}, 100%, 85%)`;
    firefliesContainer.appendChild(firefly);
    firefliesContainer.appendChild(text);
    const duration = 10 + Math.random() * 3;
    firefly.animate([
      { opacity: 0, transform: 'scale(0) rotate(0deg)' },
      { opacity: 1, transform: 'scale(1) rotate(180deg)' },
      { opacity: 0.8, transform: 'scale(0.8) rotate(360deg)' },
      { opacity: 0, transform: 'scale(0.5) rotate(540deg)' }
    ], {
      duration: duration * 1000,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
    });
    text.animate([
      { opacity: 0, transform: 'translateY(0) scale(0.8)' },
      { opacity: 1, transform: 'translateY(-30px) scale(1.1)' },
      { opacity: 0.9, transform: 'translateY(-60px) scale(1)' },
      { opacity: 0, transform: 'translateY(-90px) scale(0.8)' }
    ], {
      duration: duration * 1000,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
    });
    firefly.animate([
      { left: `${startX}%`, top: `${startY}%` },
      { left: `${endX}%`, top: `${endY}%` }
    ], {
      duration: duration * 1000,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
    });
    text.animate([
      { left: `${startX}%`, top: `${startY}%` },
      { left: `${endX}%`, top: `${endY - 30}%` }
    ], {
      duration: duration * 1000,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
    });
    setTimeout(() => {
      firefly.remove();
      text.remove();
    }, duration * 1000);
  }
}

function bindFirefliesButtons() {
  headerFirefliesBtn.addEventListener('click', () => {
    spawnFireflies(8);
    showToast('Светлячки зажглись вокруг тебя 🌟');
  });
  if (libraryFirefliesBtn) {
    libraryFirefliesBtn.addEventListener('click', () => {
      spawnFireflies(8);
      showToast('Светлячки зажглись вокруг тебя 🌟');
    });
  }
}

// разделы библиотеки
function bindLibraryTabs() {
  libraryTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.dataset.target;
      libraryTabs.forEach((btn) => btn.classList.toggle('active', btn === tab));
      librarySections.forEach((section) => section.classList.toggle('active', section.id === targetId));
    });
  });
}

// инициалка
function initNewFeatures() {
  updateCurrentSeason();
  updateSeasonVisual();
  updateSeasonStatistics();
  bindLibraryTabs();
  bindFirefliesButtons();
  bindWeeklySummaryModal();

  if (updateSeasonStatsBtn) {
    updateSeasonStatsBtn.addEventListener("click", () => {
      updateSeasonStatistics();
      updateSeasonVisual();
    });
  }

  checkAndShowWeeklySummary();
  setInterval(checkAndShowWeeklySummary, 60 * 60 * 1000);
  setInterval(updateSeasonVisual, 24 * 60 * 60 * 1000);
}


window.renderStars = renderStars;
window.renderCapsules = renderCapsules;
window.updateStats = updateUserStats;

document.addEventListener("DOMContentLoaded", function() {
  console.log('=== DOMContentLoaded ===');

  loadData();

  if (!window.moodDiaryInitialized) {
    console.log('Запускаем init()');
    init();
    window.moodDiaryInitialized = true;
  } else {
    console.log('Приложение уже инициализировано');
  }
});

window.addEventListener("resize", () => {
  if (window.renderStars) {
    renderStars();
  }
});