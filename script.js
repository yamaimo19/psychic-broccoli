
// ToDoの追加・完了・削除・期限設定・重要設定
// 保存先は、このブラウザ内のlocalStorageです。

const STORAGE_KEY = 'class-todo-items-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const dueDateInput = document.getElementById('due-date');
const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');

const dateDisplay = document.getElementById('today-date');
const weatherSelect = document.getElementById('weather-select');
const weatherDisplay = document.getElementById('weather-display');

const fortuneButton = document.getElementById('fortune-button');
const fortuneResult = document.getElementById('fortune-result');

const notificationButton =
  document.getElementById('notification-button');
const notificationStatus =
  document.getElementById('notification-status');

let todos = loadTodos();

render();
showTodayDate();
loadWeather();
showNotificationStatus();


// -------------------------
// ToDoの追加
// -------------------------

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) return;

  todos.push({
    id: crypto.randomUUID(),
    text,
    dueDate: dueDateInput.value,
    completed: false,
    important: false
  });

  input.value = '';
  dueDateInput.value = '';

  saveAndRender();
  input.focus();
});


// -------------------------
// ToDoの読み込み・保存
// -------------------------

function loadTodos() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    return Array.isArray(stored) ? stored : [];

  } catch {
    return [];
  }
}

function saveAndRender() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(todos)
  );

  render();
}


// -------------------------
// ToDoの表示
// -------------------------

function render() {
  list.replaceChildren();

  for (const todo of todos) {

    const item = document.createElement('li');

    item.className = 'todo-item';

    if (todo.completed) {
      item.classList.add('completed');
    }

    if (todo.important) {
      item.classList.add('important');
    }

    // 完了チェック
    const check = document.createElement('input');

    check.type = 'checkbox';
    check.checked = Boolean(todo.completed);

    check.setAttribute(
      'aria-label',
      todo.text + 'を完了にする'
    );

    check.addEventListener('change', () => {
      todo.completed = check.checked;
      saveAndRender();
    });

    // タスクの文字
    const text = document.createElement('span');

    text.className = 'todo-text';
    text.textContent = todo.text;

    // 重要設定ボタン
    const importantButton =
      document.createElement('button');

    importantButton.type = 'button';
    importantButton.className = 'important-button';

    importantButton.textContent =
      todo.important ? '★重要' : '☆重要';

    if (todo.important) {
      importantButton.classList.add('is-important');
    }

    importantButton.addEventListener('click', () => {
      todo.important = !todo.important;
      saveAndRender();
    });

    importantButton.setAttribute(
      'aria-label',
      todo.text + 'の重要設定を切り替える'
    );

    // 期限
    const dueDate = document.createElement('span');

    dueDate.className = 'due-date';

    if (todo.dueDate) {
      dueDate.textContent = '期限：' + todo.dueDate;
    }

    // 削除ボタン
    const deleteButton = document.createElement('button');

    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '削除';

    deleteButton.setAttribute(
      'aria-label',
      todo.text + 'を削除'
    );

    deleteButton.addEventListener('click', () => {
      todos = todos.filter(
        item => item.id !== todo.id
      );

      saveAndRender();
    });

    item.append(
      check,
      text,
      importantButton,
      dueDate,
      deleteButton
    );

    list.append(item);
  }

  emptyMessage.hidden = todos.length > 0;
}


// -------------------------
// 今日の日付
// -------------------------

function showTodayDate() {
  const today = new Date();

  const options = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  };

  dateDisplay.textContent =
    today.toLocaleDateString('ja-JP', options);
}


// -------------------------
// 今日の天気
// -------------------------

const WEATHER_KEY = 'class-todo-weather-v1';

function loadWeather() {
  const savedWeather = localStorage.getItem(WEATHER_KEY);

  if (savedWeather) {
    weatherSelect.value = savedWeather;
    weatherDisplay.textContent =
      '今日の天気：' + savedWeather;
  }
}

weatherSelect.addEventListener('change', () => {
  const weather = weatherSelect.value;

  localStorage.setItem(WEATHER_KEY, weather);

  weatherDisplay.textContent = weather
    ? '今日の天気：' + weather
    : '今日の天気は？';
});


// -------------------------
// 今日のおみくじ
// -------------------------

fortuneButton.addEventListener('click', () => {

  const fortunes = [
    '大吉',
    '吉',
    '凶'
  ];

  const randomIndex = Math.floor(
    Math.random() * fortunes.length
  );

  fortuneResult.textContent =
    '今日の運勢は「' + fortunes[randomIndex] + '」！';
});


// -------------------------
// 朝7時の通知
// -------------------------

const NOTIFICATION_KEY = 'class-todo-last-notification';

notificationButton.addEventListener('click', async () => {

  if (!('Notification' in window)) {
    notificationStatus.textContent =
      'このブラウザは通知に対応していません。';
    return;
  }

  const permission = await Notification.requestPermission();

  showNotificationStatus();

  if (permission === 'granted') {
    checkMorningNotification();
  }
});

function showNotificationStatus() {

  if (!('Notification' in window)) {
    notificationStatus.textContent =
      'このブラウザは通知に対応していません。';
    return;
  }

  if (Notification.permission === 'granted') {
    notificationStatus.textContent =
      '通知が許可されています。毎朝7時に確認します。';

    notificationButton.textContent = '通知は許可済み';

  } else if (Notification.permission === 'denied') {
    notificationStatus.textContent =
      '通知がブロックされています。ブラウザの設定を確認してください。';

  } else {
    notificationStatus.textContent =
      '通知を受け取るには許可が必要です。';
  }
}

function checkMorningNotification() {

  if (
    !('Notification' in window) ||
    Notification.permission !== 'granted'
  ) {
    return;
  }

  const now = new Date();

  const todayKey =
    now.getFullYear() + '-' +
    (now.getMonth() + 1) + '-' +
    now.getDate();

  const lastNotification =
    localStorage.getItem(NOTIFICATION_KEY);

  // 朝7時以降で、今日まだ通知していない場合
  if (
    now.getHours() >= 7 &&
    lastNotification !== todayKey
  ) {

    const unfinishedTodos = todos.filter(
      todo => !todo.completed
    );

    new Notification('今日のToDoを確認しよう！', {
      body: unfinishedTodos.length > 0
        ? '今日の残りのタスクは' +
          unfinishedTodos.length +
          '件です。忘れずに確認しよう！'
        : '今日のタスクを確認して、素敵な一日にしよう！',
      icon: 'image/todo.svg'
    });

    localStorage.setItem(
      NOTIFICATION_KEY,
      todayKey
    );
  }
}

// アプリを開いている間、30秒ごとに通知時刻を確認
checkMorningNotification();

setInterval(() => {
  checkMorningNotification();
}, 30000);
