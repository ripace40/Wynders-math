const games = [
  { id: 'quick-math', title: 'Quick Math', description: 'Fast sums. Faster fingers.', category: 'quick', label: 'QUICK PLAY', emoji: '⚡', art: 'art-lime', symbol: '+', type: 'mixed' },
  { id: 'number-rush', title: 'Number Rush', description: 'How many can you solve?', category: 'quick', label: '30 SECOND RUSH', emoji: '🚀', art: 'art-purple', symbol: '×', type: 'mixed' },
  { id: 'make-ten', title: 'Make Ten', description: 'Find the number that completes ten.', category: 'quick', label: 'QUICK PLAY', emoji: '🔟', art: 'art-orange', symbol: '+', type: 'make-ten' },
  { id: 'estimate-it', title: 'Estimate It', description: 'Quick estimates, no calculator.', category: 'quick', label: 'BRAIN SPRINT', emoji: '🎯', art: 'art-blue', symbol: '≈', type: 'estimate' },
  { id: 'decimal-dash', title: 'Decimal Dash', description: 'Add and subtract decimals.', category: 'quick', label: 'QUICK PLAY', emoji: '💨', art: 'art-purple', symbol: '.', type: 'decimal' },
  { id: 'percentage-pop', title: 'Percentage Pop', description: 'Find a percent of a number.', category: 'quick', label: 'QUICK PLAY', emoji: '💯', art: 'art-lime', symbol: '%', type: 'percent' },
  { id: 'equation-solver', title: 'Equation Solver', description: 'Solve for the missing value.', category: 'quick', label: 'QUICK PLAY', emoji: '🧠', art: 'art-orange', symbol: 'x', type: 'equation' },
  { id: 'missing-number', title: 'Missing Number', description: 'Spot the number that fits.', category: 'puzzles', label: 'BRAIN TEASER', emoji: '🧩', art: 'art-blue', symbol: '?', type: 'missing' },
  { id: 'fraction-match', title: 'Fraction Match', description: 'Find an equivalent fraction.', category: 'puzzles', label: 'PUZZLE', emoji: '🍕', art: 'art-orange', symbol: '½', type: 'fraction' },
  { id: 'number-sequence', title: 'Number Sequence', description: 'What number comes next?', category: 'puzzles', label: 'BRAIN TEASER', emoji: '🔢', art: 'art-purple', symbol: '…', type: 'sequence' },
  { id: 'square-numbers', title: 'Square Numbers', description: 'Crack the perfect squares.', category: 'puzzles', label: 'PUZZLE', emoji: '◻️', art: 'art-lime', symbol: '²', type: 'square' },
  { id: 'factor-finder', title: 'Factor Finder', description: 'Find the factors that multiply.', category: 'puzzles', label: 'PUZZLE', emoji: '🔎', art: 'art-blue', symbol: '×', type: 'factor' },
  { id: 'prime-or-composite', title: 'Prime or Composite', description: 'How many factors does it have?', category: 'puzzles', label: 'BRAIN TEASER', emoji: '💎', art: 'art-purple', symbol: '÷', type: 'prime' },
  { id: 'times-tables', title: 'Times Tables', description: 'Multiply your way up.', category: 'practice', label: 'PRACTICE', emoji: '✳', art: 'art-orange', symbol: '×', type: 'multiply' },
  { id: 'addition-flashcards', title: 'Addition Flashcards', description: 'Flip through fast addition facts.', category: 'practice', label: 'FLASHCARDS', emoji: '🃏', art: 'art-lime', symbol: '+', type: 'flash-add' },
  { id: 'subtraction-flashcards', title: 'Subtraction Flashcards', description: 'Sharpen your subtraction facts.', category: 'practice', label: 'FLASHCARDS', emoji: '🃏', art: 'art-purple', symbol: '−', type: 'flash-subtract' },
  { id: 'multiplication-flashcards', title: 'Multiplication Flashcards', description: 'Practice your times tables.', category: 'practice', label: 'FLASHCARDS', emoji: '🃏', art: 'art-orange', symbol: '×', type: 'flash-multiply' },
  { id: 'division-flashcards', title: 'Division Flashcards', description: 'Build confidence with division.', category: 'practice', label: 'FLASHCARDS', emoji: '🃏', art: 'art-blue', symbol: '÷', type: 'flash-divide' },
  { id: 'mixed-flashcards', title: 'Mixed Flashcards', description: 'A little bit of every operation.', category: 'practice', label: 'FLASHCARDS', emoji: '🃏', art: 'art-lime', symbol: '±', type: 'flash-mixed' },
  { id: 'even-or-odd', title: 'Even or Odd', description: 'Quickly sort the numbers.', category: 'practice', label: 'PRACTICE', emoji: '⚖️', art: 'art-purple', symbol: '∣', type: 'even-odd' }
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
let difficulty = 'medium';
let questionLocked = false;

function renderGames() {
  const query = searchInput.value.trim().toLowerCase();
  const visible = games.filter(game => {
    const matchesCategory = activeFilter === 'all' || game.category === activeFilter;
    const matchesSearch = `${game.title} ${game.description} ${game.category} ${game.label}`.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  grid.innerHTML = visible.map(game => `
    <article class="game-card" data-game="${game.id}" tabindex="0" role="button" aria-label="Play ${game.title}">
      <div class="game-art ${game.art}">
        <span class="game-badge">${game.label}</span>
        <span class="game-icon-bubble bubble-one" aria-hidden="true">${game.emoji}</span>
        <span class="game-visual">${game.type.startsWith('flash-') ? '2 + 7' : game.type === 'missing' ? '3 _ 9' : game.type === 'multiply' ? '6×7' : game.type === 'sequence' ? '2, 4, …' : game.type === 'fraction' ? '½ = ?' : game.symbol === '%' ? '25%' : game.type === 'equation' ? 'x + 3' : '8 + 4'}<span class="visual-symbol">${game.symbol}</span></span>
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
  if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName) && !dialog.open) {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === 'Escape' && dialog.open) closeGame();
});

themeToggle.addEventListener('click', () => {
  const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = nextTheme;
  try { localStorage.setItem('wynders-theme', nextTheme); } catch {}
  updateThemeButton();
});
function updateThemeButton() {
  const isDark = root.dataset.theme === 'dark';
  themeToggle.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} mode`);
  themeToggle.querySelector('.theme-label').textContent = `${isDark ? 'Light' : 'Dark'} mode`;
  themeToggle.querySelector('.theme-icon').textContent = isDark ? '☼' : '☾';
}
try {
  const savedTheme = localStorage.getItem('wynders-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') root.dataset.theme = savedTheme;
} catch {}
updateThemeButton();
document.querySelector('#year').textContent = new Date().getFullYear();

function isFlashcard(game = activeGame) { return game?.type.startsWith('flash-'); }
function openGame(id) {
  activeGame = games.find(game => game.id === id);
  if (!activeGame) return;
  document.querySelector('#modal-category').textContent = activeGame.label;
  document.querySelector('#modal-title').textContent = activeGame.title;
  document.querySelector('#modal-emoji').textContent = activeGame.emoji;
  document.querySelector('#modal-description').textContent = isFlashcard()
    ? 'Choose a level, then answer as many flashcards as you can in 30 seconds.'
    : 'Solve as many challenges as you can before time runs out.';
  let settings = document.querySelector('#flashcard-settings');
  if (!settings) {
    settings = document.createElement('label');
    settings.id = 'flashcard-settings';
    settings.className = 'flashcard-settings';
    settings.innerHTML = 'Difficulty <select id="flashcard-difficulty" aria-label="Flashcard difficulty"><option value="easy">Easy</option><option value="medium" selected>Medium</option><option value="hard">Hard</option></select>';
    document.querySelector('#modal-description').after(settings);
    settings.querySelector('select').addEventListener('change', event => { difficulty = event.target.value; });
  }
  settings.hidden = !isFlashcard();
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

function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function createQuestion() {
  const easy = difficulty === 'easy';
  const hard = difficulty === 'hard';
  const max = easy ? 10 : hard ? 30 : 20;
  let a = randomInt(2, max);
  let b = randomInt(2, max);
  let operation;
  switch (activeGame.type) {
    case 'flash-add': operation = '+'; break;
    case 'flash-subtract': operation = '−'; break;
    case 'flash-multiply': case 'multiply': operation = '×'; break;
    case 'flash-divide': operation = '÷'; break;
    case 'flash-mixed': operation = ['+', '−', '×', '÷'][randomInt(0, 3)]; break;
    case 'make-ten': currentAnswer = randomInt(1, 9); return `${10 - currentAnswer} + ? = 10`;
    case 'estimate': a = randomInt(10, 90); b = randomInt(10, 90); operation = '+'; break;
    case 'decimal': {
      a = randomInt(10, 99) / 10; b = randomInt(10, 99) / 10;
      operation = Math.random() > .5 ? '+' : '−';
      if (operation === '−' && b > a) [a, b] = [b, a];
      currentAnswer = Math.round((operation === '+' ? a + b : a - b) * 10) / 10;
      return `${a.toFixed(1)} ${operation} ${b.toFixed(1)} = ?`;
    }
    case 'percent': {
      const p = [10, 20, 25, 50, 75][randomInt(0, 4)];
      const n = randomInt(1, 10) * 20;
      currentAnswer = p * n / 100;
      return `${p}% of ${n} = ?`;
    }
    case 'equation': currentAnswer = b; return `x + ${a} = ${a + b}. x = ?`;
    case 'missing': currentAnswer = b; return `${a} + ? = ${a + b}`;
    case 'fraction': {
      const numerator = randomInt(1, 4); const denominator = numerator + randomInt(1, 5); const multiplier = randomInt(2, 5);
      currentAnswer = numerator * multiplier;
      return `${numerator}/${denominator} = ?/${denominator * multiplier}`;
    }
    case 'sequence': {
      const step = randomInt(2, 9); const start = randomInt(1, 12);
      currentAnswer = start + step * 4;
      return `${start}, ${start + step}, ${start + step * 2}, ${start + step * 3}, ?`;
    }
    case 'square': { const n = randomInt(2, 15); currentAnswer = n * n; return `${n}² = ?`; }
    case 'factor': { a = randomInt(2, 12); b = randomInt(2, 12); currentAnswer = a; return `? × ${b} = ${a * b}`; }
    case 'prime': {
      const n = [2, 3, 5, 7, 9, 11, 12, 13, 15, 17, 21, 23][randomInt(0, 11)];
      currentAnswer = [2, 3, 5, 7, 11, 13, 17, 19, 23].includes(n) ? 1 : 0;
      return `${n} is prime? (1 = yes, 0 = no)`;
    }
    case 'even-odd': { const n = randomInt(1, 100); currentAnswer = n % 2 === 0 ? 1 : 0; return `${n} is even? (1 = yes, 0 = no)`; }
    default: operation = ['+', '−', '×'][randomInt(0, questionNumber > 5 ? 2 : 1)];
  }
  if ((operation === '−' || operation === '÷') && b > a) [a, b] = [b, a];
  if (operation === '÷') { a = a * b; currentAnswer = a / b; }
  else if (operation === '+') currentAnswer = a + b;
  else if (operation === '−') currentAnswer = a - b;
  else currentAnswer = a * b;
  if (activeGame.type === 'estimate') currentAnswer = Math.round((a + b) / 10) * 10;
  return activeGame.type === 'estimate' ? `Estimate ${a} + ${b} (nearest 10)` : `${a} ${operation} ${b} = ?`;
}

function startGame() {
  clearInterval(timerId);
  score = 0;
  questionNumber = 1;
  secondsLeft = 30;
  questionLocked = false;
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
  questionLocked = false;
  document.querySelector('#question').textContent = createQuestion();
  document.querySelector('#question-count').textContent = questionNumber;
  document.querySelector('#answer-input').value = '';
  document.querySelector('#answer-feedback').textContent = '';
  document.querySelector('#answer-input').focus();
}
document.querySelector('#answer-form').addEventListener('submit', event => {
  event.preventDefault();
  const input = document.querySelector('#answer-input');
  if (input.value.trim() === '' || questionLocked) return;
  const feedback = document.querySelector('#answer-feedback');
  if (Number(input.value) === currentAnswer) {
    questionLocked = true;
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
