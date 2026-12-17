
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
