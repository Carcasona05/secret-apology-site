const thinkingButton = document.querySelector('#thinking-button');
const pleaDialog = document.querySelector('#plea-dialog');

if (thinkingButton && pleaDialog) {
  const message = pleaDialog.querySelector('#plea-message');
  const fullMessage = message.textContent;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let typingTimer;

  thinkingButton.addEventListener('click', () => {
    pleaDialog.showModal();
    if (reducedMotion.matches) return;

    // Keep the modal at its final size as the words appear.
    message.style.minHeight = `${message.offsetHeight}px`;
    const accessibleText = document.createElement('span');
    accessibleText.className = 'plea-full-text';
    accessibleText.textContent = fullMessage;
    const visibleText = document.createElement('span');
    visibleText.setAttribute('aria-hidden', 'true');
    const cursor = document.createElement('span');
    cursor.className = 'typing-cursor is-current';
    cursor.setAttribute('aria-hidden', 'true');
    message.replaceChildren(accessibleText, visibleText, cursor);

    const characters = Array.from(fullMessage);
    let index = 0;
    function typeNextCharacter() {
      if (!pleaDialog.open) return;
      visibleText.textContent += characters[index++];
      if (index < characters.length) {
        typingTimer = window.setTimeout(typeNextCharacter, 32);
      } else {
        cursor.classList.remove('is-current');
      }
    }
    typingTimer = window.setTimeout(typeNextCharacter, 450);
  });
  pleaDialog.querySelector('.plea-close').addEventListener('click', () => pleaDialog.close());
  pleaDialog.addEventListener('click', (event) => {
    if (event.target === pleaDialog) pleaDialog.close();
  });
  pleaDialog.addEventListener('close', () => {
    window.clearTimeout(typingTimer);
    message.textContent = fullMessage;
    message.style.minHeight = '';
    thinkingButton.focus();
  });
}

const roseField = document.querySelector('.rose-field');

if (roseField) {
  const roses = new Set();
  const colors = [
    ['#81283c', '#db6073', '#ffbfc0'], // red
    ['#922f68', '#e67da9', '#ffe0ec'], // pink
    ['#694a91', '#af8cd6', '#e8d7fb'], // lavender
    ['#a54b39', '#ee956b', '#ffdbb3'], // coral
    ['#9c6731', '#efbf65', '#fff0b6'], // yellow
    ['#a77e7b', '#ead2cc', '#fff7ee'], // ivory
    ['#71345a', '#be6b9a', '#f5badd'], // plum
  ];
  const random = (min, max) => min + Math.random() * (max - min);

  function addRose() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const size = Math.round(random(width < 360 ? 28 : width < 600 ? 36 : 50, width < 360 ? 42 : width < 600 ? 55 : 78));
    const avoid = ['.welcome-card .eyebrow', '.apology-sticker', '.sticker-bubble', '.welcome-card h1', '.welcome-message', '.welcome-description', '.welcome-actions', '.page-footer', '.sticker-credit']
      .map((selector) => document.querySelector(selector).getBoundingClientRect());

    // Choose different spots while favoring places that don't cover the words or buttons.
    let best = { x: width / 2, y: height / 2, score: -Infinity };
    for (let attempt = 0; attempt < 100; attempt++) {
      const x = random(size / 2 + 8, Math.max(size / 2 + 9, width - size / 2 - 8));
      const y = random(size / 2 + 8, Math.max(size / 2 + 9, height - size / 2 - 8));
      const textDistance = Math.min(...avoid.map((rect) => Math.hypot(
        Math.max(rect.left - x, 0, x - rect.right),
        Math.max(rect.top - y, 0, y - rect.bottom),
      )));
      const roseDistance = roses.size
        ? Math.min(...[...roses].map((rose) => Math.hypot(x - Number(rose.dataset.x), y - Number(rose.dataset.y)) - (size + Number(rose.dataset.size)) / 2))
        : Infinity;
      const score = Math.min(textDistance - size / 2, roseDistance);
      if (score > best.score) best = { x, y, score };
      if (score > 14) break;
    }

    const rose = document.createElement('span');
    const inUse = new Set([...roses].map((activeRose) => Number(activeRose.dataset.color)));
    const availableColors = colors.map((_, index) => index).filter((index) => !inUse.has(index));
    const colorIndex = availableColors[Math.floor(Math.random() * availableColors.length)];
    const palette = colors[colorIndex];
    rose.className = 'rose-bloom';
    rose.dataset.color = String(colorIndex);
    rose.dataset.x = String(best.x);
    rose.dataset.y = String(best.y);
    rose.dataset.size = String(size);
    rose.style.setProperty('--x', `${best.x}px`);
    rose.style.setProperty('--y', `${best.y}px`);
    rose.style.setProperty('--size', `${size}px`);
    rose.style.setProperty('--tilt', `${Math.round(random(-25, 25))}deg`);
    rose.style.setProperty('--lifetime', `${random(5.3, 6.8).toFixed(2)}s`);
    rose.style.setProperty('--rose-deep', palette[0]);
    rose.style.setProperty('--rose-mid', palette[1]);
    rose.style.setProperty('--rose-light', palette[2]);

    for (let i = 0; i < 13; i++) {
      const petal = document.createElement('span');
      const outer = i < 8;
      petal.className = `rose-bloom__petal rose-bloom__petal--${outer ? 'outer' : 'inner'}`;
      petal.style.setProperty('--angle', `${outer ? i * 45 : (i - 8) * 72 + 25}deg`);
      petal.style.setProperty('--petal-delay', `${(outer ? i * 0.045 : 0.4 + (i - 8) * 0.08).toFixed(2)}s`);
      rose.appendChild(petal);
    }

    const center = document.createElement('span');
    center.className = 'rose-bloom__center';
    rose.appendChild(center);
    rose.addEventListener('animationend', (event) => {
      if (event.target === rose) {
        roses.delete(rose);
        rose.remove();
      }
    });
    roseField.appendChild(rose);
    roses.add(rose);
  }

  function scatterRoses() {
    if (!document.hidden) {
      const target = [3, 5, 7][Math.floor(Math.random() * 3)];
      while (roses.size < target) addRose();
    }
    window.setTimeout(scatterRoses, random(1300, 2200));
  }

  scatterRoses();
}

const letterDialog = document.querySelector('#letter-dialog');
const openLetter = document.querySelector('#open-letter');

if (letterDialog && openLetter) {
  const closeLetter = letterDialog.querySelector('.close-letter');
  const letterBody = letterDialog.querySelector('.letter-body');
  const paragraphs = [...letterBody.querySelectorAll('p')];
  const letterText = paragraphs.map((paragraph) => paragraph.textContent);
  const typingDelay = Math.max(8, Math.min(18, Math.round(7000 / letterText.join('').length)));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let openingTimer;
  let typingTimer;
  let opening = false;

  function typeLetter() {
    let paragraphIndex = 0;
    let characterIndex = 0;
    const typed = paragraphs.map((paragraph, index) => {
      const fullText = document.createElement('span');
      fullText.className = 'letter-full-text';
      fullText.textContent = letterText[index];
      const visibleText = document.createElement('span');
      visibleText.setAttribute('aria-hidden', 'true');
      const cursor = document.createElement('span');
      cursor.className = 'typing-cursor';
      cursor.setAttribute('aria-hidden', 'true');
      paragraph.replaceChildren(fullText, visibleText, cursor);
      return { visibleText, cursor, characters: Array.from(letterText[index]) };
    });

    function nextCharacter() {
      if (!letterDialog.open) return;
      const current = typed[paragraphIndex];
      current.cursor.classList.add('is-current');
      current.visibleText.textContent += current.characters[characterIndex++];

      if (characterIndex >= current.characters.length) {
        current.cursor.classList.remove('is-current');
        paragraphIndex++;
        characterIndex = 0;
        if (paragraphIndex === typed.length) {
          letterDialog.classList.remove('is-typing');
          return;
        }
        typingTimer = window.setTimeout(nextCharacter, 280);
      } else {
        typingTimer = window.setTimeout(nextCharacter, typingDelay);
      }
    }

    typingTimer = window.setTimeout(nextCharacter, 420);
  }

  openLetter.addEventListener('click', () => {
    if (opening || letterDialog.open) return;
    if (reducedMotion.matches) {
      letterDialog.showModal();
      return;
    }

    opening = true;
    openLetter.classList.add('is-opening');
    openingTimer = window.setTimeout(() => {
      opening = false;
      openLetter.classList.remove('is-opening');
      letterDialog.classList.add('is-unfolding', 'is-typing');
      letterDialog.showModal();
      letterBody.style.minHeight = `${letterBody.offsetHeight}px`;
      typeLetter();
    }, 600);
  });
  closeLetter.addEventListener('click', () => letterDialog.close());
  letterDialog.addEventListener('click', (event) => {
    if (event.target === letterDialog) letterDialog.close();
  });
  letterDialog.addEventListener('close', () => {
    window.clearTimeout(openingTimer);
    window.clearTimeout(typingTimer);
    letterDialog.classList.remove('is-unfolding', 'is-typing');
    letterBody.style.minHeight = '';
    paragraphs.forEach((paragraph, index) => { paragraph.textContent = letterText[index]; });
    openLetter.focus();
  });
}

if (document.body.classList.contains('gift-page')) {
  // Match the original flower page: begin its CSS growth sequence after loading.
  window.addEventListener('load', () => {
    window.setTimeout(() => document.body.classList.remove('not-loaded'), 1000);
  }, { once: true });
}
