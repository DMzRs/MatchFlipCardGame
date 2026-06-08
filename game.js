// ===== CARD DATA =====
// Using high-quality emoji-based SVG images rendered inline via canvas/data URIs
// Each pair has a unique emoji, label, and color theme
const CARD_TYPES = [
  { id: 1,  emoji: '🦁', label: 'Lion',      color: '#FFD166' },
  { id: 2,  emoji: '🐘', label: 'Elephant',  color: '#A8DADC' },
  { id: 3,  emoji: '🦊', label: 'Fox',       color: '#FF9A3C' },
  { id: 4,  emoji: '🐸', label: 'Frog',      color: '#56CF8A' },
  { id: 5,  emoji: '🦋', label: 'Butterfly', color: '#C77DFF' },
  { id: 6,  emoji: '🐬', label: 'Dolphin',   color: '#4CC9F0' },
  { id: 7,  emoji: '🦄', label: 'Unicorn',   color: '#FF6B9D' },
  { id: 8,  emoji: '🐼', label: 'Panda',     color: '#B5E48C' },
];

// ===== STATE =====
let cards = [];
let flippedCards = [];
let matchedCount = 0;
let moves = 0;
let seconds = 0;
let timerInterval = null;
let locked = false;
let gameStarted = false;

// ===== DOM REFS =====
const board       = document.getElementById('board');
const timerEl     = document.getElementById('timer');
const movesEl     = document.getElementById('moves');
const matchesEl   = document.getElementById('matches');
const winModal    = document.getElementById('winModal');
const finalTime   = document.getElementById('finalTime');
const finalMoves  = document.getElementById('finalMoves');
const finalRating = document.getElementById('finalRating');
const restartBtn  = document.getElementById('restartBtn');
const playAgainBtn= document.getElementById('playAgainBtn');
const starsEl     = document.getElementById('stars');

// ===== INIT =====
function init() {
  // Reset state
  clearInterval(timerInterval);
  timerInterval  = null;
  gameStarted    = false;
  flippedCards   = [];
  matchedCount   = 0;
  moves          = 0;
  seconds        = 0;
  locked         = false;
  cards          = [];

  updateHUD();
  winModal.classList.remove('show');
  board.innerHTML = '';

  // Create pairs and shuffle
  const pairs = [...CARD_TYPES, ...CARD_TYPES];
  shuffle(pairs);

  pairs.forEach((type, index) => {
    const card = createCard(type, index);
    board.appendChild(card);
    cards.push(card);
  });

  spawnStars();
}

// ===== CREATE CARD ELEMENT =====
function createCard(type, index) {
  const card = document.createElement('div');
  card.className = 'card';
  card.dataset.id = type.id;
  card.style.animationDelay = `${index * 40}ms`;

  // Generate an SVG data-URI image for the emoji
  const imgSrc = emojiToSVG(type.emoji, type.color);

  card.innerHTML = `
    <div class="card-inner">
      <div class="card-face card-back">
        <div class="card-back-pattern">⭐</div>
      </div>
      <div class="card-face card-front" style="background: linear-gradient(145deg, #fff9f0, ${type.color}22);">
        <img src="${imgSrc}" alt="${type.label}" draggable="false" />
        <div class="card-label">${type.label}</div>
      </div>
    </div>
  `;

  card.addEventListener('click', () => onCardClick(card));
  return card;
}

// ===== EMOJI → SVG DATA URI =====
function emojiToSVG(emoji, bgColor) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
      <defs>
        <radialGradient id="bg" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="${bgColor}55"/>
          <stop offset="100%" stop-color="${bgColor}11"/>
        </radialGradient>
      </defs>
      <rect width="200" height="200" rx="30" fill="url(#bg)"/>
      <text x="100" y="130" font-size="110" text-anchor="middle"
            font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif"
            dominant-baseline="auto">${emoji}</text>
    </svg>`.trim();
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

// ===== CARD CLICK =====
function onCardClick(card) {
  if (locked) return;
  if (card.classList.contains('flipped')) return;
  if (card.classList.contains('matched')) return;

  // Start timer on first click
  if (!gameStarted) {
    gameStarted = true;
    timerInterval = setInterval(() => {
      seconds++;
      timerEl.textContent = seconds + 's';
    }, 1000);
  }

  card.classList.add('flipped');
  flippedCards.push(card);

  if (flippedCards.length === 2) {
    moves++;
    movesEl.textContent = moves;
    locked = true;
    checkMatch();
  }
}

// ===== CHECK MATCH =====
function checkMatch() {
  const [a, b] = flippedCards;
  const isMatch = a.dataset.id === b.dataset.id;

  if (isMatch) {
    setTimeout(() => {
      a.classList.add('matched');
      b.classList.add('matched');
      a.classList.remove('flipped');
      b.classList.remove('flipped');

      matchedCount++;
      matchesEl.textContent = `${matchedCount}/8`;

      flippedCards = [];
      locked = false;

      if (matchedCount === 8) {
        setTimeout(showWin, 500);
      }
    }, 400);
  } else {
    setTimeout(() => {
      a.classList.add('wrong');
      b.classList.add('wrong');
      setTimeout(() => {
        a.classList.remove('flipped', 'wrong');
        b.classList.remove('flipped', 'wrong');
        flippedCards = [];
        locked = false;
      }, 500);
    }, 700);
  }
}

// ===== WIN =====
function showWin() {
  clearInterval(timerInterval);

  finalTime.textContent  = seconds + 's';
  finalMoves.textContent = moves + ' moves';
  finalRating.textContent = getRating();

  winModal.classList.add('show');
  launchConfetti();
}

function getRating() {
  if (moves <= 12) return '⭐⭐⭐ Perfect!';
  if (moves <= 18) return '⭐⭐ Great!';
  if (moves <= 26) return '⭐ Good Job!';
  return '🎉 You did it!';
}

// ===== HUD =====
function updateHUD() {
  timerEl.textContent   = '0s';
  movesEl.textContent   = '0';
  matchesEl.textContent = '0/8';
}

// ===== SHUFFLE =====
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ===== FLOATING STARS BACKGROUND =====
function spawnStars() {
  starsEl.innerHTML = '';
  const starEmojis = ['⭐', '🌟', '✨', '💫', '🌈', '🎈', '🦋', '🌸'];
  for (let i = 0; i < 18; i++) {
    const s = document.createElement('span');
    s.className = 'star';
    s.textContent = starEmojis[Math.floor(Math.random() * starEmojis.length)];
    s.style.left     = Math.random() * 100 + 'vw';
    s.style.fontSize = (1 + Math.random() * 1.5) + 'rem';
    s.style.animationDuration  = (8 + Math.random() * 14) + 's';
    s.style.animationDelay     = (Math.random() * 12) + 's';
    starsEl.appendChild(s);
  }
}

// ===== CONFETTI =====
function launchConfetti() {
  const colors = ['#ff6b9d', '#ffe066', '#c77dff', '#56cf8a', '#4cc9f0', '#ff9a3c'];
  for (let i = 0; i < 80; i++) {
    setTimeout(() => {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left            = Math.random() * 100 + 'vw';
      piece.style.top             = '-20px';
      piece.style.background      = colors[Math.floor(Math.random() * colors.length)];
      piece.style.width           = (8 + Math.random() * 10) + 'px';
      piece.style.height          = (8 + Math.random() * 10) + 'px';
      piece.style.borderRadius    = Math.random() > 0.5 ? '50%' : '3px';
      piece.style.animationDuration = (1.5 + Math.random() * 2) + 's';
      piece.style.animationDelay  = '0s';
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 4000);
    }, i * 30);
  }
}

// ===== EVENT LISTENERS =====
restartBtn.addEventListener('click', init);
playAgainBtn.addEventListener('click', init);

// ===== START =====
init();
