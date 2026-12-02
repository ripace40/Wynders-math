const games = [
  { id: 'quick-math', title: 'Quick Math', description: 'Fast sums. Faster fingers.', category: 'quick', label: 'QUICK PLAY', emoji: '⚡', art: 'art-lime', symbol: '+', difficulty: 'Easy to learn' },
  { id: 'number-rush', title: 'Number Rush', description: 'How many can you solve?', category: 'quick', label: '30 SECOND RUSH', emoji: '🚀', art: 'art-purple', symbol: '×', difficulty: 'Beat the clock' },
  { id: 'times-tables', title: 'Times Tables', description: 'Multiply your way up.', category: 'practice', label: 'PRACTICE', emoji: '✳', art: 'art-orange', symbol: '×', difficulty: 'Multiplication' },
  { id: 'missing-number', title: 'Missing Number', description: 'Spot the number that fits.', category: 'puzzles', label: 'BRAIN TEASER', emoji: '🧩', art: 'art-blue', symbol: '?', difficulty: 'Number puzzle' }
];

const grid = document.querySelector('#game-grid');
const searchInput = document.querySelector('#game-search');
const emptyState = document.querySelector('#empty-state');
const filterButtons = [...document.querySelectorAll('.filter-chip')];
const root = document.documentElement;
const themeToggle = document.querySelector('#theme-toggle');
const dialog = document.querySelector('#game-dialog');
let activeFilter = 'all';
let activeGame;
let score = 0;
let questionNumber = 1;
let secondsLeft = 30;
let timerId;
let currentAnswer = 0;

function renderGames() {
  const query = searchInput.value.trim().toLowerCase();
  const visible = games.filter(game => {
    const matchesCategory = activeFilter === 'all' || game.category === activeFilter;
    const matchesSearch = `${game.title} ${game.description} ${game.category} ${game.difficulty}`.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  grid.innerHTML = visible.map(game => `
    <article class="game-card" data-game="${game.id}" tabindex="0" role="button" aria-label="Play ${game.title}">
      <div class="game-art ${game.art}">
        <span class="game-badge">${game.label}</span>
        <span class="game-icon-bubble bubble-one" aria-hidden="true">${game.emoji}</span>
        <span class="game-visual">${game.id === 'missing-number' ? '3 _ 9' : game.id === 'times-tables' ? '6×7' : game.id === 'number-rush' ? '24' : '8+4'}<span class="visual-symbol">${game.symbol}</span></span>
        <span class="game-icon-bubble bubble-two" aria-hidden="true">✦</span>
      </div>
      <div class="game-info"><div><h3>${game.title}</h3><p>${game.description}</p></div><span class="game-arrow" aria-hidden="true">↗</span></div>
    </article>`).join('');
  emptyState.hidden = visible.length > 0;

  grid.querySelectorAll('.game-card').forEach(card => {
    card.addEventListener('click', () => openGame(card.dataset.game));
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openGame(card.dataset.game);
      }
    });
  });
}

filterButtons.forEach(button => button.addEventListener('click', () => {
  activeFilter = button.dataset.filter;
  filterButtons.forEach(item => item.classList.toggle('selected', item === button));
  renderGames();
}));
searchInput.addEventListener('input', renderGames);
document.addEventListener('keydown', event => {
  if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName) && !dialog.open) {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === 'Escape' && dialog.open) closeGame();
});

themeToggle.addEventListener('click', () => {
  const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = nextTheme;
  localStorage.setItem('wynders-theme', nextTheme);
  updateThemeButton();
});
function updateThemeButton() {
  const isDark = root.dataset.theme === 'dark';
  themeToggle.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} mode`);
  themeToggle.querySelector('.theme-label').textContent = `${isDark ? 'Light' : 'Dark'} mode`;
  themeToggle.querySelector('.theme-icon').textContent = isDark ? '☼' : '☾';
}
const savedTheme = localStorage.getItem('wynders-theme');
if (savedTheme === 'light' || savedTheme === 'dark') root.dataset.theme = savedTheme;
updateThemeButton();

document.querySelector('#year').textContent = new Date().getFullYear();
function openGame(id) {
  activeGame = games.find(game => game.id === id);
  document.querySelector('#modal-category').textContent = activeGame.label;
  document.querySelector('#modal-title').textContent = activeGame.title;
  document.querySelector('#modal-emoji').textContent = activeGame.emoji;
  document.querySelector('#modal-description').textContent = activeGame.id === 'times-tables'
    ? 'Practice your multiplication skills for 30 seconds.'
    : activeGame.id === 'missing-number'
      ? 'Find the missing number in each equation.'
      : 'Solve as many as you can before time runs out.';
  document.querySelector('#game-intro').hidden = false;
  document.querySelector('#game-play').hidden = true;
  document.querySelector('#game-over').hidden = true;
  dialog.showModal();
}
function closeGame() {
  clearInterval(timerId);
  if (dialog.open) dialog.close();
}
document.querySelector('#close-game').addEventListener('click', closeGame);
dialog.addEventListener('click', event => { if (event.target === dialog) closeGame(); });
document.querySelector('#start-game').addEventListener('click', startGame);
document.querySelector('#play-again').addEventListener('click', startGame);

function startGame() {
  clearInterval(timerId);
  score = 0;
  questionNumber = 1;
  secondsLeft = 30;
  document.querySelector('#score').textContent = score;
  document.querySelector('#timer').textContent = secondsLeft;
  document.querySelector('#question-count').textContent = questionNumber;
  document.querySelector('#game-intro').hidden = true;
  document.querySelector('#game-over').hidden = true;
  document.querySelector('#game-play').hidden = false;
  document.querySelector('#answer-feedback').textContent = '';
  nextQuestion();
  document.querySelector('#answer-input').focus();
  timerId = setInterval(() => {
    secondsLeft -= 1;
    document.querySelector('#timer').textContent = secondsLeft;
    if (secondsLeft <= 0) endGame();
  }, 1000);
}
function nextQuestion() {
  const max = activeGame.id === 'times-tables' ? 12 : activeGame.id === 'missing-number' ? 15 : 20;
  const a = Math.floor(Math.random() * max) + 2;
  const b = Math.floor(Math.random() * max) + 2;
  const operation = activeGame.id === 'times-tables' ? '×' : activeGame.id === 'missing-number' ? 'missing' : ['+', '−', '×'][Math.floor(Math.random() * (questionNumber > 5 ? 3 : 2))];
  let question;
  if (operation === '+') { currentAnswer = a + b; question = `${a} + ${b} = ?`; }
  else if (operation === '−') { currentAnswer = Math.max(a, b) - Math.min(a, b); question = `${Math.max(a, b)} − ${Math.min(a, b)} = ?`; }
  else if (operation === 'missing') { currentAnswer = b; question = `${a} + ? = ${a + b}`; }
  else { currentAnswer = a * b; question = `${a} × ${b} = ?`; }
  document.querySelector('#question').textContent = question;
  document.querySelector('#question-count').textContent = questionNumber;
  document.querySelector('#answer-input').value = '';
  document.querySelector('#answer-feedback').textContent = '';
}
document.querySelector('#answer-form').addEventListener('submit', event => {
  event.preventDefault();
  const input = document.querySelector('#answer-input');
  if (input.value.trim() === '') return;
  const feedback = document.querySelector('#answer-feedback');
  if (Number(input.value) === currentAnswer) {
    score += 10;
    questionNumber += 1;
    document.querySelector('#score').textContent = score;
    feedback.textContent = 'Correct! Keep it up ✦';
    feedback.classList.remove('wrong');
    window.setTimeout(() => { if (dialog.open && !document.querySelector('#game-play').hidden) nextQuestion(); }, 350);
  } else {
    feedback.textContent = 'Not quite — give it another go!';
    feedback.classList.add('wrong');
    input.select();
  }
});
function endGame() {
  clearInterval(timerId);
  document.querySelector('#final-score').textContent = score;
  document.querySelector('#game-play').hidden = true;
  document.querySelector('#game-over').hidden = false;
}
renderGames();
