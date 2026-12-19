// ToDoの追加・完了・削除
// 保存先は、このブラウザ内のlocalStorageです。
const STORAGE_KEY = 'class-todo-items-v1';
const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');

let todos = loadTodos();
render();
showFortuneDate();
showTodayDate();
getWeather();

// 通知の設定
const NOTIFICATION_STORAGE_KEY = 'class-todo-notification-time';
const NOTIFICATION_DATE_KEY = 'class-todo-notification-date';

const notificationTime = document.getElementById('notification-time');
const notificationButton = document.getElementById('notification-setting-button');
const notificationStatus = document.getElementById('notification-status');

// 保存されている通知時間を読み込む
const savedNotificationTime =
  localStorage.getItem(NOTIFICATION_STORAGE_KEY);

if (savedNotificationTime) {
  notificationTime.value = savedNotificationTime;
  showNotificationStatus();
}

// 通知時間を設定するボタン
notificationButton.addEventListener('click', async () => {
  const selectedTime = notificationTime.value;

  if (!selectedTime) {
    notificationStatus.textContent =
      '朝・昼・夜から通知する時間を選んでください。';
    return;
  }

  // ブラウザが通知機能に対応しているか確認
  if (!('Notification' in window)) {
    notificationStatus.textContent =
      'このブラウザでは通知機能を利用できません。';
    return;
  }

  // 通知の許可を確認する
  let permission = Notification.permission;

  if (permission === 'default') {
    permission = await Notification.requestPermission();
  }

  if (permission !== 'granted') {
    notificationStatus.textContent =
      '通知が許可されていません。ブラウザの設定を確認してください。';
    return;
  }

  // 選択した時間を保存する
  localStorage.setItem(
    NOTIFICATION_STORAGE_KEY,
    selectedTime
  );

  // 新しい時間に設定したら通知済みの日付をリセットする
  localStorage.removeItem(NOTIFICATION_DATE_KEY);

  showNotificationStatus();
  checkNotificationTime();
});

// 通知設定の状態を画面に表示する
function showNotificationStatus() {
  const savedTime = localStorage.getItem(NOTIFICATION_STORAGE_KEY);

  if (!savedTime) {
    notificationStatus.textContent =
      '通知する時間を選んでください。';
    return;
  }

  if ('Notification' in window &&
      Notification.permission === 'granted') {
    notificationStatus.textContent =
      '毎日 ' + savedTime + ' に通知します！';
  } else {
    notificationStatus.textContent =
      savedTime + ' に通知する設定が保存されています。通知の許可が必要です。';
  }
}

// 現在時刻が設定した通知時間か確認する
function checkNotificationTime() {
  if (!('Notification' in window)) {
    return;
  }

  if (Notification.permission !== 'granted') {
    return;
  }

  const savedTime = localStorage.getItem(NOTIFICATION_STORAGE_KEY);

  if (!savedTime) {
    return;
  }

  const now = new Date();

  const currentHour = String(now.getHours()).padStart(2, '0');
  const currentMinute = String(now.getMinutes()).padStart(2, '0');
  const currentTime = currentHour + ':' + currentMinute;

  const today =
    now.getFullYear() + '-' +
    String(now.getMonth() + 1).padStart(2, '0') + '-' +
    String(now.getDate()).padStart(2, '0');

  // 設定した時間と現在の時間が一致しているか確認
  if (currentTime !== savedTime) {
    return;
  }

  // 今日すでに通知していたら何もしない
  if (localStorage.getItem(NOTIFICATION_DATE_KEY) === today) {
    return;
  }

  // 通知を表示する
  const notification = new Notification('今日のToDo！', {
    body: '今日やることを確認してみよう！',
    icon: 'image/notebook.svg'
  });

  // 通知を押したらアプリの画面に戻る
  notification.onclick = () => {
    window.focus();
    notification.close();
  };

  // 今日通知したことを保存する
  localStorage.setItem(NOTIFICATION_DATE_KEY, today);

  notificationStatus.textContent =
    '通知を送信しました！次回は明日の ' + savedTime + ' です。';
}

// 15秒ごとに通知時間を確認する
setInterval(checkNotificationTime, 15000);


// ToDoの追加
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  todos.push({
    id: crypto.randomUUID(),
    text,
    completed: false,
    important: false
  });

  input.value = '';
  saveAndRender();
  input.focus();
});

function loadTodos() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  render();
}

function render() {
  list.replaceChildren();

  for (const todo of todos) {
    const item = document.createElement('li');
    item.className = 'todo-item' + (todo.completed ? ' completed' : '');

    if (todo.important) {
      item.classList.add('important');
    }

    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = Boolean(todo.completed);
    check.setAttribute('aria-label', todo.text + 'を完了にする');
    check.addEventListener('change', () => {
      todo.completed = check.checked;
      saveAndRender();
    });

    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;

    const importantButton = document.createElement('button');
    importantButton.type = 'button';
    importantButton.className = 'important-button';
    importantButton.textContent = todo.important ? '重要★' : '重要';
    importantButton.setAttribute(
      'aria-label',
      todo.text + (todo.important ? 'の重要設定を解除' : 'を重要にする')
    );

    importantButton.addEventListener('click', () => {
      todo.important = !todo.important;
      saveAndRender();
    });

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '削除';
    deleteButton.setAttribute('aria-label', todo.text + 'を削除');
    deleteButton.addEventListener('click', () => {
      todos = todos.filter(item => item.id !== todo.id);
      saveAndRender();
    });

    item.append(check, text, importantButton, deleteButton);
    list.append(item);
  }

  emptyMessage.hidden = todos.length > 0;
}

// ToDo画面の右上に日付を表示する
function showTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = today.getMonth() + 1;
  const day = today.getDate();

  document.getElementById('today-date').textContent =
    year + '/' + month + '/' + day;
}

// 今日の日付を表示する（運勢画面）
function showFortuneDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = today.getMonth() + 1;
  const day = today.getDate();

  document.getElementById('fortune-date').textContent =
    year + '年' + month + '月' + day + '日';
}

// 天気情報を取得する
function getWeather() {
  const status = document.getElementById('weather-status');
  const locationText = document.getElementById('weather-location');
  const result = document.getElementById('weather-result');

  status.textContent = '天気情報を取得しています...';
  locationText.textContent = '現在地を確認しています...';
  result.hidden = true;

  if (!navigator.geolocation) {
    status.textContent = 'このブラウザでは位置情報を利用できません。';
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      locationText.textContent = '現在地の天気';

      fetchWeather(latitude, longitude);
    },
    (error) => {
      if (error.code === 1) {
        status.textContent =
          '位置情報の利用が許可されていません。ブラウザの設定を確認してください。';
      } else if (error.code === 2) {
        status.textContent =
          '現在地を取得できませんでした。位置情報を確認してください。';
      } else {
        status.textContent =
          '位置情報の取得に時間がかかっています。もう一度お試しください。';
      }
    },
    {
      enableHighAccuracy: false,
      timeout: 15000,
      maximumAge: 600000
    }
  );
}

// Open-Meteoから天気データを取得する
async function fetchWeather(latitude, longitude) {
  const status = document.getElementById('weather-status');

  const parameters = new URLSearchParams({
    latitude: latitude,
    longitude: longitude,
    current: 'temperature_2m,weather_code',
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: 'auto',
    forecast_days: '1'
  });

  const url =
    'https://api.open-meteo.com/v1/forecast?' + parameters.toString();

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('天気情報を取得できませんでした。');
    }

    const data = await response.json();

    showWeather(data);

  } catch (error) {
    status.textContent =
      '天気情報を取得できませんでした。通信環境を確認してください。';
  }
}

// 天気コードを日本語とアイコンに変換する
function getWeatherDescription(code) {
  if (code === 0) {
    return { text: '快晴', icon: '☀️' };
  }

  if (code === 1) {
    return { text: 'おおむね晴れ', icon: '🌤️' };
  }

  if (code === 2) {
    return { text: '一部くもり', icon: '⛅' };
  }

  if (code === 3) {
    return { text: 'くもり', icon: '☁️' };
  }

  if (code === 45 || code === 48) {
    return { text: '霧', icon: '🌫️' };
  }

  if (code >= 51 && code <= 67) {
    return { text: '雨', icon: '🌧️' };
  }

  if (code >= 71 && code <= 77) {
    return { text: '雪', icon: '❄️' };
  }

  if (code >= 80 && code <= 82) {
    return { text: 'にわか雨', icon: '🌦️' };
  }

  if (code >= 85 && code <= 86) {
    return { text: '雪のにわか降り', icon: '🌨️' };
  }

  if (code >= 95) {
    return { text: '雷雨', icon: '⛈️' };
  }

  return { text: '天気情報なし', icon: '🌤️' };
}

// 取得した天気情報を画面に表示する
function showWeather(data) {
  const current = data.current;
  const daily = data.daily;

  const weather = getWeatherDescription(current.weather_code);

  document.getElementById('weather-icon').textContent =
    weather.icon;

  document.getElementById('weather-description').textContent =
    weather.text;

  document.getElementById('weather-temperature').textContent =
    Math.round(current.temperature_2m) + '℃';

  document.getElementById('weather-max').textContent =
    Math.round(daily.temperature_2m_max[0]) + '℃';

  document.getElementById('weather-min').textContent =
    Math.round(daily.temperature_2m_min[0]) + '℃';

  const rainProbability = daily.precipitation_probability_max[0];

  document.getElementById('weather-rain').textContent =
    rainProbability === null ? '--' : rainProbability + '%';

  document.getElementById('weather-status').textContent = '';

  document.getElementById('weather-result').hidden = false;
}

// 天気を再取得するボタン
document.getElementById('weather-retry-button')
  .addEventListener('click', getWeather);


// おみくじの結果
function drawFortune() {
  const fortunes = [
    {
      rank: '★★★★★ 大吉',
      message: '今日は何事もうまくいきそう！新しいことにも挑戦してみよう。',
      color: '赤',
      item: 'お気に入りのペン'
    },
    {
      rank: '★★★★☆ 中吉',
      message: '努力が実を結ぶ日。コツコツ取り組むことが大切！',
      color: '青',
      item: '音楽プレーヤー'
    },
    {
      rank: '★★★☆☆ 小吉',
      message: '落ち着いて行動すると良いことがありそう。',
      color: '黄色',
      item: 'ハンカチ'
    },
    {
      rank: '★★☆☆☆ 末吉',
      message: '焦らず自分のペースで進もう。小さな発見があるかも！',
      color: '緑',
      item: 'ノート'
    },
    {
      rank: '★☆☆☆☆ 吉',
      message: '無理をせず、できることから始めてみよう。',
      color: 'ピンク',
      item: 'お気に入りの飲み物'
    }
  ];

  const fortuneIndex = Math.floor(Math.random() * fortunes.length);
  const fortune = fortunes[fortuneIndex];

  document.getElementById('fortune-rank').textContent = fortune.rank;
  document.getElementById('fortune-message').textContent = fortune.message;
  document.getElementById('lucky-color').textContent = fortune.color;
  document.getElementById('lucky-item').textContent = fortune.item;

  document.getElementById('fortune-result').hidden = false;
}

// ボタンを押したときにおみくじを引く
document.getElementById('fortune-button').addEventListener('click', drawFortune);