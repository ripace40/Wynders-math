// Extra flashcard decks and difficulty support, loaded after app.js.
const extraFlashcardGames = [
  { id: 'negative-flashcards', title: 'Negative Number Flashcards', description: 'Practice adding and subtracting negatives.', category: 'practice', label: 'FLASHCARDS', emoji: '➖', art: 'art-blue', symbol: '−', type: 'flash-negative' },
  { id: 'decimal-flashcards', title: 'Decimal Flashcards', description: 'Add and subtract decimal numbers.', category: 'practice', label: 'FLASHCARDS', emoji: '🔹', art: 'art-purple', symbol: '.', type: 'flash-decimal' },
  { id: 'fraction-flashcards', title: 'Fraction Flashcards', description: 'Find equivalent fractions and answers.', category: 'practice', label: 'FLASHCARDS', emoji: '🍰', art: 'art-orange', symbol: '½', type: 'flash-fraction' },
  { id: 'percentage-flashcards', title: 'Percentage Flashcards', description: 'Calculate useful percentages in a snap.', category: 'practice', label: 'FLASHCARDS', emoji: '💯', art: 'art-lime', symbol: '%', type: 'flash-percent' },
  { id: 'algebra-flashcards', title: 'Algebra Flashcards', description: 'Solve one-step equations for x.', category: 'practice', label: 'FLASHCARDS', emoji: '🧮', art: 'art-blue', symbol: 'x', type: 'flash-algebra' }
];
games.push(...extraFlashcardGames);
const mixedDeck = games.find(game => game.type === 'flash-mixed');
if (mixedDeck) {
  mixedDeck.title = 'Mixed Flashcards · 10 Cards';
  mixedDeck.description = 'A 10-card review of every operation.';
}
const allGamesCount = document.querySelector('.filter-chip[data-filter="all"] span');
if (allGamesCount) allGamesCount.textContent = String(games.length);
renderGames();

// Add an expert tier to the existing flashcard level selector.
const difficultySelect = document.querySelector('#flashcard-difficulty');
if (difficultySelect && !difficultySelect.querySelector('option[value="expert"]')) {
  difficultySelect.insertAdjacentHTML('beforeend', '<option value="expert">Expert</option>');
}

const originalCreateQuestion = createQuestion;
createQuestion = function createEnhancedQuestion() {
  const type = activeGame?.type;
  if (!type?.startsWith('flash-')) return originalCreateQuestion();

  const max = difficulty === 'easy' ? 10 : difficulty === 'medium' ? 20 : difficulty === 'hard' ? 50 : 100;
  const int = (min = 1, high = max) => Math.floor(Math.random() * (high - min + 1)) + min;
  let a = int(2), b = int(2), operation;

  if (type === 'flash-negative') {
    a = int(-max, max); b = int(-max, max);
    operation = Math.random() < .5 ? '+' : '−';
    currentAnswer = operation === '+' ? a + b : a - b;
    return `${a} ${operation} (${b}) = ?`;
  }
  if (type === 'flash-decimal') {
    const scale = difficulty === 'expert' ? 100 : 10;
    a = int(1, max * scale) / scale; b = int(1, max * scale) / scale;
    operation = Math.random() < .5 ? '+' : '−';
    if (operation === '−' && b > a) [a, b] = [b, a];
    currentAnswer = Math.round((operation === '+' ? a + b : a - b) * scale) / scale;
    return `${a.toFixed(scale === 100 ? 2 : 1)} ${operation} ${b.toFixed(scale === 100 ? 2 : 1)} = ?`;
  }
  if (type === 'flash-fraction') {
    const numerator = int(1, Math.min(9, Math.floor(max / 5)));
    const denominator = numerator + int(1, 9);
    const multiplier = int(2, difficulty === 'easy' ? 4 : difficulty === 'medium' ? 8 : 12);
    currentAnswer = numerator * multiplier;
    return `Complete: ${numerator}/${denominator} = ?/${denominator * multiplier}`;
  }
  if (type === 'flash-percent') {
    const percent = [5, 10, 12, 15, 20, 25, 30, 40, 50, 75][int(0, 9)];
    const base = int(2, difficulty === 'easy' ? 10 : difficulty === 'medium' ? 20 : difficulty === 'hard' ? 50 : 100) * 20;
    currentAnswer = percent * base / 100;
    return `${percent}% of ${base} = ?`;
  }
  if (type === 'flash-algebra') {
    const multiplier = difficulty === 'easy' ? 1 : int(1, difficulty === 'medium' ? 3 : difficulty === 'hard' ? 6 : 10);
    const x = int(-Math.floor(max / 2), Math.floor(max / 2));
    const offset = int(-max, max);
    const result = multiplier * x + offset;
    currentAnswer = x;
    return multiplier === 1 ? `x ${offset < 0 ? '−' : '+'} ${Math.abs(offset)} = ${result}. x = ?` : `${multiplier}x + (${offset}) = ${result}. x = ?`;
  }

  if (type === 'flash-mixed') {
    const operations = difficulty === 'easy' ? ['+', '−', '×', '÷'] : ['+', '−', '×', '÷', 'negative', 'decimal'];
    operation = operations[int(0, operations.length - 1)];
    if (operation === 'negative') {
      a = int(-max, max); b = int(-max, max); currentAnswer = a + b;
      return `${a} + (${b}) = ?`;
    }
    if (operation === 'decimal') {
      a = int(1, max * 10) / 10; b = int(1, max * 10) / 10;
      currentAnswer = Math.round((a + b) * 10) / 10;
      return `${a.toFixed(1)} + ${b.toFixed(1)} = ?`;
    }
  }

  // Scale the original arithmetic decks for all four difficulty levels.
  a = int(2); b = int(2);
  if (type === 'flash-add') operation = '+';
  else if (type === 'flash-subtract') operation = '−';
  else if (type === 'flash-multiply' || type === 'multiply') operation = '×';
  else if (type === 'flash-divide') operation = '÷';
  else if (type === 'flash-mixed') operation = ['+', '−', '×', '÷'][int(0, 3)];
  else return originalCreateQuestion();

  if (operation === '−' && b > a) [a, b] = [b, a];
  if (operation === '÷') { a *= b; currentAnswer = a / b; }
  else if (operation === '+') currentAnswer = a + b;
  else if (operation === '−') currentAnswer = a - b;
  else currentAnswer = a * b;
  return `${a} ${operation} ${b} = ?`;
};

// The mixed deck is exactly ten correct cards; other rounds remain time-based.
const originalNextQuestion = nextQuestion;
nextQuestion = function nextEnhancedQuestion() {
  if (activeGame?.type === 'flash-mixed' && questionNumber > 10) {
    endGame();
    return;
  }
  originalNextQuestion();
};

// Flashcard rounds run for 1 minute 15 seconds (75 seconds). Other games keep
// the existing 30-second timer. The base startGame timer reads secondsLeft, so
// resetting it immediately after startup updates the running flashcard clock.
const originalStartGameWithFlashcardTimer = startGame;
startGame = function startFlashcardWithExtendedTimer() {
  originalStartGameWithFlashcardTimer();
  if (activeGame?.type?.startsWith('flash-')) {
    secondsLeft = 75;
    document.querySelector('#timer').textContent = secondsLeft;
  }
};

const originalOpenGameWithFlashcardTimer = openGame;
openGame = function openFlashcardWithTimerDescription(id) {
  originalOpenGameWithFlashcardTimer(id);
  if (activeGame?.type?.startsWith('flash-')) {
    document.querySelector('#modal-description').textContent = 'Choose a level, then answer as many flashcards as you can in 1 minute 15 seconds.';
  }
};
