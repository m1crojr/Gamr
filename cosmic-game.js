class AudioController {
    constructor() {
        this.bgMusic = new Audio('https://raw.githubusercontent.com/WebDevSimplified/Mix-Or-Match/master/Assets/Audio/creepy.mp3');
        this.flipSound = new Audio('https://raw.githubusercontent.com/WebDevSimplified/Mix-Or-Match/master/Assets/Audio/flip.wav');
        this.matchSound = new Audio('https://raw.githubusercontent.com/WebDevSimplified/Mix-Or-Match/master/Assets/Audio/match.wav');
        this.victorySound = new Audio('https://raw.githubusercontent.com/WebDevSimplified/Mix-Or-Match/master/Assets/Audio/victory.wav');
        this.gameOverSound = new Audio('Assets/Audio/gameOver.wav');
        this.bgMusic.volume = 0.5;
        this.bgMusic.loop = true;
    }
    startMusic() {
        this.bgMusic.play();
    }
    stopMusic() {
        this.bgMusic.pause();
        this.bgMusic.currentTime = 0;
    }
    flip() {
        this.flipSound.play();
    }
    match() {
        this.matchSound.play();
    }
    victory() {
        this.stopMusic();
        this.victorySound.play();
    }
    gameOver() {
        this.stopMusic();
        this.gameOverSound.play();
    }
}
// Master list of all available card images
const CARD_IMAGES = [
  'https://raw.githubusercontent.com/WebDevSimplified/Mix-Or-Match/master/Assets/Images/Bat.png',
  'https://raw.githubusercontent.com/WebDevSimplified/Mix-Or-Match/master/Assets/Images/Bones.png',
  'https://raw.githubusercontent.com/WebDevSimplified/Mix-Or-Match/master/Assets/Images/Cauldron.png',
  'https://raw.githubusercontent.com/WebDevSimplified/Mix-Or-Match/master/Assets/Images/Dracula.png',
  'https://raw.githubusercontent.com/WebDevSimplified/Mix-Or-Match/master/Assets/Images/Eye.png',
  'https://raw.githubusercontent.com/WebDevSimplified/Mix-Or-Match/master/Assets/Images/Ghost.png',
  'https://raw.githubusercontent.com/WebDevSimplified/Mix-Or-Match/master/Assets/Images/Pumpkin.png',
  'https://raw.githubusercontent.com/WebDevSimplified/Mix-Or-Match/master/Assets/Images/Skull.png',
  'https://raw.githubusercontent.com/WebDevSimplified/Mix-Or-Match/master/Assets/Images/Cobweb.png',
  'https://raw.githubusercontent.com/WebDevSimplified/Mix-Or-Match/master/Assets/Images/Spider.png',
  'https://raw.githubusercontent.com/WebDevSimplified/Mix-Or-Match/master/Assets/Images/Potion.png', // Added for Hard (12 pairs)
  'https://raw.githubusercontent.com/WebDevSimplified/Mix-Or-Match/master/Assets/Images/Witch.png'   // Added for Hard (12 pairs)
];

// Configuration for each level (Updated to 6 columns)
const LEVEL_CONFIG = {
  'easy': { pairs: 6, columns: 6, time: 120 }, // 12 cards (6x2)
  'medium': { pairs: 9, columns: 6, time: 100 }, // 18 cards (6x3)
  'hard': { pairs: 12, columns: 6, time: 90 }   // 24 cards (6x4)
};

class CosmicMemory {
  constructor(gameContainer) {
    this.gameContainer = gameContainer;
    this.timer = document.getElementById('time-remaining');
    this.ticker = document.getElementById('flips');
    this.cardsArray = [];
    this.countdown = null; // Store countdown to clear it
  }

  startGame(level) {
    this.levelConfig = level;
    this.totalTime = level.time;
    this.timeRemaining = this.totalTime;
    this.totalClicks = 0;
    this.cardToCheck = null;
    this.matchedCards = [];
    this.busy = true;
    
    // Clear any existing countdown
    if (this.countdown) {
      clearInterval(this.countdown);
    }

    this.createGameGrid(); // Build the HTML for the cards
    this.cardsArray = Array.from(this.gameContainer.getElementsByClassName('card'));
    this.shuffleCards(); // Apply random 'order' style for visual shuffle

    setTimeout(() => {
      this.countdown = this.startCountdown();
      this.busy = false;
    }, 500);

    this.hideCards();
    this.timer.innerText = this.timeRemaining;
    this.ticker.innerText = this.totalClicks;
  }

  createGameGrid() {
    // Clear game board and info
    this.gameContainer.innerHTML = '';
    const gameInfoContainer = this.createGameInfo();
    this.gameContainer.appendChild(gameInfoContainer);

    // Set grid columns based on level
    this.gameContainer.style.gridTemplateColumns = `repeat(${this.levelConfig.columns}, auto)`;

    // Get the required images for this level
    let images = CARD_IMAGES.slice(0, this.levelConfig.pairs);
    let cardImages = [...images, ...images]; // Duplicate for pairs

    // Shuffle the image sources
    for (let i = cardImages.length - 1; i > 0; i--) {
      const randIndex = Math.floor(Math.random() * (i + 1));
      [cardImages[i], cardImages[randIndex]] = [cardImages[randIndex], cardImages[i]];
    }

    // Create card elements and add them to the grid
    for (let i = 0; i < cardImages.length; i++) {
      const imageUrl = cardImages[i];
      const cardElement = this.createCardElement(imageUrl);
      cardElement.style.order = i; // Set initial order for shuffling
      this.gameContainer.appendChild(cardElement);
    }
  }

  createGameInfo() {
    // Re-create the game info container that was cleared
    const infoContainer = document.createElement('div');
    infoContainer.classList.add('game-info-container');
    
    const timeInfo = document.createElement('div');
    timeInfo.classList.add('game-info');
    timeInfo.innerHTML = `⏱ Time: <span id="time-remaining">${this.totalTime}</span>`;
    
    const flipsInfo = document.createElement('div');
    flipsInfo.classList.add('game-info');
    flipsInfo.innerHTML = `🧙 Moves: <span id="flips">0</span>`;

    const restartBtn = document.createElement('button');
    restartBtn.id = 'restart-btn';
    restartBtn.classList.add('game-control-btn');
    restartBtn.innerText = 'Restart 🔄';

    infoContainer.appendChild(timeInfo);
    infoContainer.appendChild(flipsInfo);
    infoContainer.appendChild(restartBtn); // Add the button to the info bar

    // Re-assign the timer and ticker elements
    this.timer = timeInfo.querySelector('#time-remaining');
    this.ticker = flipsInfo.querySelector('#flips');

    return infoContainer;
  }

  createCardElement(imageUrl) {
    // Helper function to build the card HTML structure
    const card = document.createElement('div');
    card.classList.add('card');
    
    const cardFront = document.createElement('div');
    cardFront.classList.add('card-front', 'card-face');
    
    const cardImg = document.createElement('img');
    cardImg.classList.add('card-value');
    cardImg.src = imageUrl;
    
    const cardBack = document.createElement('div');
    cardBack.classList.add('card-back', 'card-face');
    
    cardFront.appendChild(cardImg);
    card.appendChild(cardFront);
    card.appendChild(cardBack);
    
    return card;
  }

  startCountdown() {
    return setInterval(() => {
      this.timeRemaining--;
      this.timer.innerText = this.timeRemaining;
      if (this.timeRemaining === 0) this.gameOver();
    }, 1000);
  }

  gameOver() {
    clearInterval(this.countdown);
    this.countdown = null;
    document.getElementById('game-over-text').classList.add('visible');
  }

  victory() {
    clearInterval(this.countdown);
    this.countdown = null;
    document.getElementById('victory-text').classList.add('visible');
  }

  hideCards() {
    this.cardsArray.forEach(card => {
      card.classList.remove('visible');
      card.classList.remove('matched');
    });
  }

  flipCard(card) {
    if (this.canFlipCard(card)) {
      this.totalClicks++;
      this.ticker.innerText = this.totalClicks;
      card.classList.add('visible');
      if (this.cardToCheck) {
        this.checkForCardMatch(card);
      } else {
        this.cardToCheck = card;
      }
    }
  }

  checkForCardMatch(card) {
    if (this.getCardType(card) === this.getCardType(this.cardToCheck))
      this.cardMatch(card, this.cardToCheck);
    else this.cardMismatch(card, this.cardToCheck);
    this.cardToCheck = null;
  }

  cardMatch(card1, card2) {
    this.matchedCards.push(card1);
    this.matchedCards.push(card2);
    card1.classList.add('matched');
    card2.classList.add('matched');
    if (this.matchedCards.length === this.cardsArray.length) this.victory();
  }

  cardMismatch(card1, card2) {
    this.busy = true;
    setTimeout(() => {
      card1.classList.remove('visible');
      card2.classList.remove('visible');
      this.busy = false;
    }, 800);
  }

  shuffleCards() {
    // Visually shuffle by swapping 'order' property
    for (let i = this.cardsArray.length - 1; i > 0; i--) {
      const randIndex = Math.floor(Math.random() * (i + 1));
      const tempOrder = this.cardsArray[i].style.order;
      this.cardsArray[i].style.order = this.cardsArray[randIndex].style.order;
      this.cardsArray[randIndex].style.order = tempOrder;
    }
  }

  getCardType(card) {
    return card.getElementsByClassName('card-value')[0].src;
  }

  canFlipCard(card) {
    return !this.busy && !this.matchedCards.includes(card) && card !== this.cardToCheck;
  }
}

if (document.readyState == 'loading') {
  document.addEventListener('DOMContentLoaded', ready);
} else {
  ready();
}

function ready() {
  let overlays = Array.from(document.getElementsByClassName('overlay-text'));
  let gameContainer = document.getElementById('game-container');
  let levelOverlay = document.getElementById('level-selection-overlay');
  let levelButtons = Array.from(document.getElementsByClassName('level-button'));
  
  let game = new CosmicMemory(gameContainer);

  // Handle "Game Over" and "Victory" overlays
  overlays.forEach(overlay => {
    if (overlay.id !== 'level-selection-overlay') {
      overlay.addEventListener('click', () => {
        overlay.classList.remove('visible');
        levelOverlay.classList.add('visible'); // Show level select on retry
      });
    }
  });

  // Handle Level Selection
  levelButtons.forEach(button => {
    button.addEventListener('click', () => {
      const level = button.dataset.level;
      const config = LEVEL_CONFIG[level];
      levelOverlay.classList.remove('visible');
      game.startGame(config);
    });
  });

  // Handle Card Clicks and Restart Button using Event Delegation
  gameContainer.addEventListener('click', event => {
    const target = event.target;
    
    // Check if a card was clicked
    const clickedCard = target.closest('.card');
    if (clickedCard) {
      game.flipCard(clickedCard);
      return; // Stop further checks
    }

    // Check if the restart button was clicked
    if (target.id === 'restart-btn' || target.closest('#restart-btn')) {
      if (game.countdown) {
        clearInterval(game.countdown); // Stop the timer
        game.countdown = null;
      }
      levelOverlay.classList.add('visible'); // Show level select
    }
  });
}