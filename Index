// Dr. Rock is a local flashcard tutor: it reads the active generated question
// and provides an answer or a short deck-aware explanation without sending data anywhere.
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
    <p class="rock-copy">Need a nudge? Dr. Rock can reveal the answer or explain the idea.</p>
    <div class="rock-actions">
      <button type="button" class="rock-button" id="dr-rock-answer">Show answer</button>
      <button type="button" class="rock-button rock-button-secondary" id="dr-rock-explain">Explain</button>
    </div>
    <p class="rock-response" id="dr-rock-response" aria-live="polite">Dr. Rock is ready.</p>`;
  play.append(panel);

  const answerButton = panel.querySelector('#dr-rock-answer');
  const explainButton = panel.querySelector('#dr-rock-explain');
  const response = panel.querySelector('#dr-rock-response');

  function isFlashcardGame() {
    return typeof activeGame !== 'undefined' && activeGame?.type?.startsWith('flash-');
  }

  function showAnswer() {
    if (!isFlashcardGame()) {
      response.textContent = 'Open a flashcard deck to use Dr. Rock.';
      return;
    }
    response.textContent = `Dr. Rock's answer: ${currentAnswer}`;
  }

  function explainAnswer() {
    if (!isFlashcardGame()) {
      response.textContent = 'Open a flashcard deck to use Dr. Rock.';
      return;
    }

    const type = activeGame.type;
    const question = document.querySelector('#question').textContent;
    const answer = currentAnswer;
    let explanation;

    if (type === 'flash-negative') {
      explanation = `Use a number line. Move ${question.includes(' − ') ? 'left' : 'right'} by the second number. The answer is ${answer}.`;
    } else if (type === 'flash-decimal') {
      explanation = `Line up the decimal points, then ${question.includes(' − ') ? 'subtract' : 'add'} place by place. The answer is ${answer}.`;
    } else if (type === 'flash-fraction') {
      explanation = `Scale both parts of the fraction by the same factor. The missing numerator is ${answer}.`;
    } else if (type === 'flash-percent') {
      explanation = `Turn the percent into a fraction out of 100, multiply by the base, and simplify. The answer is ${answer}.`;
    } else if (type === 'flash-algebra') {
      explanation = `Undo each operation on x using inverse operations. Here, x = ${answer}.`;
    } else if (type === 'flash-mixed') {
      explanation = `Look at the operation shown and apply its rule carefully. The answer is ${answer}.`;
    } else if (type === 'flash-add') {
      explanation = `Combine both addends. Their sum is ${answer}.`;
    } else if (type === 'flash-subtract') {
      explanation = `Find the difference by subtracting the second number from the first. The answer is ${answer}.`;
    } else if (type === 'flash-multiply') {
      explanation = `Multiplication means repeated groups. The product is ${answer}.`;
    } else if (type === 'flash-divide') {
      explanation = `Division asks how many equal groups fit. Check it by multiplying the quotient by the divisor: ${answer}.`;
    } else {
      explanation = `Work through the operation, then check your result. The answer is ${answer}.`;
    }

    response.textContent = explanation;
  }

  answerButton.addEventListener('click', showAnswer);
  explainButton.addEventListener('click', explainAnswer);

  const originalOpenGame = openGame;
  openGame = function openGameWithDrRock(id) {
    originalOpenGame(id);
    const game = games.find(item => item.id === id);
    const showDrRock = game?.type?.startsWith('flash-') ?? false;
    panel.hidden = !showDrRock;
    play.classList.toggle('has-rock', showDrRock);
    response.textContent = 'Dr. Rock is ready.';
  };

  const originalStartGame = startGame;
  startGame = function startGameWithDrRock() {
    originalStartGame();
    if (typeof activeGame !== 'undefined' && activeGame?.type?.startsWith('flash-')) {
      panel.hidden = false;
      play.classList.add('has-rock');
      response.textContent = 'Dr. Rock is ready for this card.';
    }
  };
})();
