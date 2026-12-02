// Dr. Rock is a local flashcard tutor. It offers hints and methods only,
// never the generated answer, and does not send data anywhere.
(() => {
  const play = document.querySelector('#game-play');
  if (!play) return;

  const panel = document.createElement('aside');
  panel.id = 'dr-rock-panel';
  panel.className = 'rock-panel dr-rock-panel';
  panel.setAttribute('aria-label', 'Dr. Rock flashcard helper');
  panel.hidden = true;
  panel.innerHTML = `
    <div class="rock-heading">
      <span class="rock-avatar" aria-hidden="true">DR</span>
      <div><strong>Dr. Rock</strong><small>Math flashcard tutor</small></div>
    </div>
    <p class="rock-copy">Need a nudge? Get a hint or a strategy without revealing the answer.</p>
    <div class="rock-actions">
      <button type="button" class="rock-button" id="dr-rock-hint">Give me a hint</button>
      <button type="button" class="rock-button rock-button-secondary" id="dr-rock-explain">Explain the method</button>
    </div>
    <p class="rock-response" id="dr-rock-response" aria-live="polite">Dr. Rock is ready.</p>`;
  play.append(panel);

  const response = panel.querySelector('#dr-rock-response');

  function isFlashcardGame() {
    return typeof activeGame !== 'undefined' && activeGame?.type?.startsWith('flash-');
  }

  function getHint(type, question) {
    if (type === 'flash-negative') return 'Picture a number line. Adding moves right; subtracting moves left. Pay close attention to the sign inside the parentheses.';
    if (type === 'flash-decimal') return 'Line up the decimal points first. Work column by column, and bring the decimal point straight down.';
    if (type === 'flash-fraction') return 'Equivalent fractions use the same scale factor on top and bottom. Compare the denominators to find that factor.';
    if (type === 'flash-percent') return 'A percent means “out of 100.” You can find 10% first, then combine or scale it to the requested percent.';
    if (type === 'flash-algebra') return 'Keep the equation balanced: undo addition or subtraction first, then undo multiplication or division.';
    if (type === 'flash-add') return 'Start with the larger addend and count on, or regroup the ones and tens separately.';
    if (type === 'flash-subtract') return 'Subtract matching place values. If a digit is too small, regroup from the next place.';
    if (type === 'flash-multiply') return 'Break one factor into easier parts, multiply each part, then add the partial products.';
    if (type === 'flash-divide') return 'Think: what number multiplied by the divisor gives the dividend? Use multiplication to check your work.';
    if (type === 'flash-mixed') return `Identify the operation in “${question}” first. For division, look for a multiplication fact; for subtraction, compare place values.`;
    return 'Read the operation carefully, choose a strategy, and estimate first so you can check whether your result makes sense.';
  }

  function getExplanation(type) {
    if (type === 'flash-negative') return 'For signed numbers, adding a negative is like subtracting its magnitude. Subtracting a negative is like adding its magnitude.';
    if (type === 'flash-decimal') return 'Treat each decimal as a whole-number calculation after aligning place values. Keep the decimal point aligned in the result.';
    if (type === 'flash-fraction') return 'To make equivalent fractions, multiply or divide both numerator and denominator by the same nonzero number.';
    if (type === 'flash-percent') return 'Convert p% to p/100, then multiply by the base. Another useful route is to find 10% or 1% and scale it.';
    if (type === 'flash-algebra') return 'Use inverse operations in reverse order on both sides of the equation. Check by substituting your value for x.';
    if (type === 'flash-add') return 'Addition combines quantities. Regroup every ten ones as one ten, and every ten tens as one hundred.';
    if (type === 'flash-subtract') return 'Subtraction finds the difference. Work from right to left, regrouping a place value when needed.';
    if (type === 'flash-multiply') return 'Multiplication combines equal groups. The distributive property lets you split a factor into easier parts.';
    if (type === 'flash-divide') return 'Division splits a quantity into equal groups. The inverse multiplication fact is a reliable way to verify.';
    if (type === 'flash-mixed') return 'Use the operation shown: addition combines, subtraction finds a difference, multiplication makes equal groups, and division splits into equal groups.';
    return 'Choose the operation, work carefully one step at a time, then estimate or use the inverse operation to check.';
  }

  function respond(makeMessage) {
    if (!isFlashcardGame()) {
      response.textContent = 'Open a flashcard deck to use Dr. Rock.';
      return;
    }
    const question = document.querySelector('#question').textContent;
    response.textContent = makeMessage(activeGame.type, question);
  }

  panel.querySelector('#dr-rock-hint').addEventListener('click', () => {
    respond(getHint);
  });
  panel.querySelector('#dr-rock-explain').addEventListener('click', () => {
    respond(getExplanation);
  });

  const originalOpenGame = openGame;
  openGame = function openGameWithDrRock(id) {
    originalOpenGame(id);
    const game = games.find(item => item.id === id);
    const showDrRock = game?.type?.startsWith('flash-') ?? false;
    panel.hidden = !showDrRock;
    play.classList.toggle('has-rock', showDrRock);
    response.textContent = 'Dr. Rock is ready. Ask for a hint or a strategy.';
  };

  const originalStartGame = startGame;
  startGame = function startGameWithDrRock() {
    originalStartGame();
    if (typeof activeGame !== 'undefined' && activeGame?.type?.startsWith('flash-')) {
      panel.hidden = false;
      play.classList.add('has-rock');
      response.textContent = 'Try the card first. Dr. Rock can give you a hint whenever you need one.';
    }
  };
})();
