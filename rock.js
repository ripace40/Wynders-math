// Rock is a local flashcard helper: it uses the active card's generated answer
// and provides a short, deck-aware explanation without sending data anywhere.
(() => {
  const play = document.querySelector('#game-play');
  if (!play) return;

  const panel = document.createElement('aside');
  panel.id = 'rock-panel';
  panel.className = 'rock-panel';
  panel.setAttribute('aria-label', 'Rock flashcard helper');
  panel.hidden = true;
  panel.innerHTML = `
    <div class="rock-heading"><span class="rock-avatar" aria-hidden="true">R</span><div><strong>Rock</strong><small>Flashcard helper</small></div></div>
    <p class="rock-copy">Need a nudge? Rock can reveal the answer or walk through the idea.</p>
    <div class="rock-actions"><button type="button" class="rock-button" id="rock-answer">Show answer</button><button type="button" class="rock-button rock-button-secondary" id="rock-explain">Explain</button></div>
    <p class="rock-response" id="rock-response" aria-live="polite">Your answer and explanation will appear here.</p>`;
  play.append(panel);

  const answerButton = panel.querySelector('#rock-answer');
  const explainButton = panel.querySelector('#rock-explain');
  const response = panel.querySelector('#rock-response');

  function isFlashcardGame() {
    return typeof activeGame !== 'undefined' && activeGame?.type?.startsWith('flash-');
  }
  function showAnswer() {
    if (!isFlashcardGame()) return;
    response.textContent = `The answer is ${currentAnswer}.`;
  }
  function explainAnswer() {
    if (!isFlashcardGame()) return;
    const type = activeGame.type;
    const question = document.querySelector('#question').textContent;
    const answer = currentAnswer;
    let explanation;

    if (type === 'flash-negative') {
      explanation = `Think of a number line: start at the first number, then move ${question.includes(' − ') ? 'left' : 'right'} by the second number. The result is ${answer}.`;
    } else if (type === 'flash-decimal') {
      explanation = `Line up the decimal places, then ${question.includes(' − ') ? 'subtract' : 'add'} the tenths or hundredths. The result is ${answer}.`;
    } else if (type === 'flash-fraction') {
      explanation = 'Equivalent fractions scale the top and bottom by the same amount. Multiply the original numerator by the same factor used for the denominator; the missing numerator is ' + answer + '.';
    } else if (type === 'flash-percent') {
      explanation = `Convert the percent to a fraction out of 100, then multiply by the base number. The result is ${answer}.`;
    } else if (type === 'flash-algebra') {
      explanation = `Undo the operation(s) applied to x, using inverse operations, to isolate x. Here x = ${answer}.`;
    } else if (type === 'flash-mixed') {
      explanation = 'Choose the operation shown, follow its arithmetic rule, and check the result. The answer is ' + answer + '.';
    } else if (type === 'flash-add') {
      explanation = `Combine the two addends. Their sum is ${answer}.`;
    } else if (type === 'flash-subtract') {
      explanation = `Find the difference by taking the second number away from the first. The result is ${answer}.`;
    } else if (type === 'flash-multiply') {
      explanation = `Multiplication is repeated addition: add the first factor that many times. The product is ${answer}.`;
    } else if (type === 'flash-divide') {
      explanation = `Division asks how many equal groups fit. Multiply your quotient by the divisor to check: the quotient is ${answer}.`;
    } else {
      explanation = `Work through the operation in the question and check your result. The answer is ${answer}.`;
    }
    response.textContent = explanation;
  }

  answerButton.addEventListener('click', showAnswer);
  explainButton.addEventListener('click', explainAnswer);

  const originalOpenGame = openGame;
  openGame = function openGameWithRock(id) {
    originalOpenGame(id);
    const game = games.find(item => item.id === id);
    const showRock = game?.type?.startsWith('flash-') ?? false;
    panel.hidden = !showRock;
    play.classList.toggle('has-rock', showRock);
    response.textContent = 'Your answer and explanation will appear here.';
  };
})();
