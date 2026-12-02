// Dr. Rock is a local, rule-based flashcard coach. It gives question-specific
// hints and strategies, never calculates or reveals the answer, and sends no data.
(() => {
  const play = document.querySelector('#game-play');
  if (!play) return;

  const panel = document.createElement('aside');
  panel.id = 'dr-rock-panel';
  panel.className = 'rock-panel dr-rock-panel';
  panel.setAttribute('aria-label', 'Dr. Rock flashcard hint coach');
  panel.hidden = true;
  panel.innerHTML = `
    <div class="rock-heading">
      <span class="rock-avatar" aria-hidden="true">DR</span>
      <div><strong>Dr. Rock</strong><small>Flashcard hint coach</small></div>
    </div>
    <p class="rock-copy">Stuck? Get a clue or a strategy. Dr. Rock won’t reveal the answer.</p>
    <div class="rock-actions">
      <button type="button" class="rock-button" id="dr-rock-hint">Give me a hint</button>
      <button type="button" class="rock-button rock-button-secondary" id="dr-rock-explain">Explain the method</button>
    </div>
    <p class="rock-response" id="dr-rock-response" aria-live="polite">Try the card first, then ask for a hint.</p>`;
  play.append(panel);

  const response = panel.querySelector('#dr-rock-response');
  let hintStep = 0;
  let lastQuestion = '';

  function isFlashcardGame() {
    return typeof activeGame !== 'undefined' && activeGame?.type?.startsWith('flash-');
  }

  function getContext() {
    return {
      type: activeGame.type,
      question: document.querySelector('#question')?.textContent?.trim() || ''
    };
  }

  function normalizedOperation(question) {
    if (question.includes('÷')) return 'division';
    if (question.includes('×')) return 'multiplication';
    if (question.includes('−') || /\d\s-\s/.test(question)) return 'subtraction';
    if (question.includes('+')) return 'addition';
    return 'arithmetic';
  }

  // Hint text uses only the displayed prompt and skill category. It never reads
  // currentAnswer or computes the solution.
  function hintFor({ type, question }, step) {
    const operation = normalizedOperation(question);
    const hints = {
      'flash-negative': [
        'Mark zero on a number line. Decide which direction the operation moves you, paying attention to the sign in parentheses.',
        'Adding a negative moves left; subtracting a negative changes direction and moves right. Start with the first value and move by the second value’s magnitude.'
      ],
      'flash-decimal': [
        'Line up the decimal points and identify the tenths or hundredths columns before calculating.',
        'Work one place-value column at a time. If subtracting, regroup from the next column when needed; keep the decimal point aligned.'
      ],
      'flash-fraction': [
        'Compare the denominators. Ask what single factor changes the original denominator into the new one.',
        'Equivalent fractions multiply the numerator and denominator by the same factor. Apply that factor to the numerator too.'
      ],
      'flash-percent': [
        'Remember that percent means “out of 100.” You can rewrite the percent as a fraction before multiplying.',
        'Find an easy benchmark such as 10%, 25%, or 50%, then scale or combine it to match the requested percent.'
      ],
      'flash-algebra': [
        'Keep both sides balanced. Identify the operation attached to x and choose its inverse.',
        'Undo addition or subtraction first, then undo multiplication or division. Apply each step to both sides.'
      ],
      'flash-add': [
        'Look at the place values. You can add the ones first, then the tens.',
        'Regroup whenever a column reaches ten, carrying that group into the next place.'
      ],
      'flash-subtract': [
        'Line up matching place values. Begin in the smallest place and check whether regrouping is needed.',
        'Subtract each column from right to left. If the top digit is smaller, regroup one unit from the column to its left.'
      ],
      'flash-multiply': [
        'Think of the expression as equal groups. A times-table fact or skip-counting can help.',
        'Break one factor into easier parts, multiply each part by the other factor, then combine the partial products.'
      ],
      'flash-divide': [
        'Turn the division into a missing-factor question: what times the divisor gives the dividend?',
        'Use a nearby multiplication fact or repeated groups. Check your reasoning with divisor × quotient = dividend.'
      ]
    };

    if (type === 'flash-mixed') {
      const mixedHints = {
        addition: ['This is combining two quantities. Start with the larger number and count on.', 'Add matching place values and regroup any full groups of ten.'],
        subtraction: ['This asks for a difference. Align place values and compare the digits.', 'Work right to left; regroup from the next place if a digit cannot be subtracted directly.'],
        multiplication: ['This is equal groups. Recall a times-table fact or use skip-counting.', 'Split one factor into tens and ones (or other convenient parts), then combine the partial products.'],
        division: ['Think of a missing multiplication fact.', 'Find the factor that pairs with the divisor to make the dividend; use multiplication to check.'],
        arithmetic: ['Identify the operation symbol first, then choose the matching strategy.', 'Estimate the size of the result before calculating to help check your work.']
      };
      return mixedHints[operation][Math.min(step, 1)];
    }

    if (type === 'flash-add') return hints['flash-add'][Math.min(step, 1)];
    if (type === 'flash-subtract') return hints['flash-subtract'][Math.min(step, 1)];
    if (type === 'flash-multiply') return hints['flash-multiply'][Math.min(step, 1)];
    if (type === 'flash-divide') return hints['flash-divide'][Math.min(step, 1)];
    const selected = hints[type];
    if (selected) return selected[Math.min(step, selected.length - 1)];
    return step === 0
      ? 'Read the operation carefully and identify what the question is asking you to find.'
      : 'Choose a strategy that matches the operation, work one step at a time, and estimate to check your reasoning.';
  }

  function methodFor({ type, question }) {
    if (type === 'flash-negative') return 'Signed numbers follow direction on a number line: positive movement goes right and negative movement goes left. Rewrite subtraction as adding the opposite if that helps.';
    if (type === 'flash-decimal') return 'Decimal addition and subtraction work like whole-number place value. Align decimal points, calculate by column, and preserve the decimal alignment.';
    if (type === 'flash-fraction') return 'Equivalent fractions represent the same amount. Multiply or divide the numerator and denominator by the same nonzero factor.';
    if (type === 'flash-percent') return 'A percent is a rate per hundred. Convert it to a fraction or decimal, multiply by the base quantity, and use benchmark percentages to simplify mental math.';
    if (type === 'flash-algebra') return 'An equation stays balanced when the same operation is applied to both sides. Use inverse operations in reverse order to isolate the variable, then substitute to check.';
    if (type === 'flash-add') return 'Addition combines quantities. Add by place value and regroup each full group of ten into the next place.';
    if (type === 'flash-subtract') return 'Subtraction finds the difference. Align place values, subtract from right to left, and regroup when necessary.';
    if (type === 'flash-multiply') return 'Multiplication represents equal groups. Use known facts, arrays, or the distributive property to break a harder product into manageable parts.';
    if (type === 'flash-divide') return 'Division splits a quantity into equal groups and reverses multiplication. Use a related multiplication fact to verify the quotient.';
    if (type === 'flash-mixed') return `First classify the symbol in “${question}”: addition combines, subtraction compares, multiplication makes equal groups, and division splits into equal groups. Then choose a matching strategy.`;
    return 'Translate the prompt into an operation, solve one step at a time, and verify with estimation or the inverse operation.';
  }

  function currentContext() {
    if (!isFlashcardGame()) {
      response.textContent = 'Open a flashcard deck to get a Dr. Rock hint.';
      return null;
    }
    const context = getContext();
    if (context.question !== lastQuestion) {
      lastQuestion = context.question;
      hintStep = 0;
    }
    return context;
  }

  panel.querySelector('#dr-rock-hint').addEventListener('click', () => {
    const context = currentContext();
    if (!context) return;
    response.textContent = hintFor(context, hintStep);
    hintStep += 1;
  });

  panel.querySelector('#dr-rock-explain').addEventListener('click', () => {
    const context = currentContext();
    if (!context) return;
    response.textContent = methodFor(context);
  });

  const originalOpenGame = openGame;
  openGame = function openGameWithDrRock(id) {
    originalOpenGame(id);
    const game = games.find(item => item.id === id);
    const showDrRock = game?.type?.startsWith('flash-') ?? false;
    panel.hidden = !showDrRock;
    play.classList.toggle('has-rock', showDrRock);
    hintStep = 0;
    lastQuestion = '';
    response.textContent = 'Try the card first, then ask Dr. Rock for a clue.';
  };

  const originalStartGame = startGame;
  startGame = function startGameWithDrRock() {
    originalStartGame();
    if (isFlashcardGame()) {
      panel.hidden = false;
      play.classList.add('has-rock');
      hintStep = 0;
      lastQuestion = '';
      response.textContent = 'Dr. Rock is ready with hints and strategies—never the answer.';
    }
  };
})();
