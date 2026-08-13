/**
 * HELLO FRIEND - BLACKJACK
 * A professional, animated blackjack game
 */

// ============================================
// CONSTANTS
// ============================================

const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const DECK_COUNT = 6;
const RESHUFFLE_THRESHOLD = 0.25; // Reshuffle when 25% cards remain

const MIN_BET = 5;
const MAX_BET = 500;
const STARTING_BANKROLL = 1000;

const DEAL_DELAY = 200; // ms between dealing cards
const FLIP_DELAY = 600; // ms for card flip animation
const RESULT_DELAY = 2000; // ms to show result

// ============================================
// STATE
// ============================================

let shoe = [];
let playerHand = [];
let dealerHand = [];
let bankroll = STARTING_BANKROLL;
let currentBet = 0;
let gamePhase = 'betting'; // 'betting', 'playing', 'dealer-turn', 'round-end'

// ============================================
// DOM ELEMENTS
// ============================================

const elements = {
  dealerHand: document.getElementById('dealer-hand'),
  playerHand: document.getElementById('player-hand'),
  dealerTotal: document.querySelector('.dealer-total'),
  playerTotal: document.querySelector('.player-total'),
  betCircle: document.getElementById('bet-circle'),
  betAmount: document.querySelector('.bet-amount'),
  bankrollDisplay: document.getElementById('bankroll'),
  resultDisplay: document.getElementById('result-display'),
  
  // Control groups
  bettingControls: document.getElementById('betting-controls'),
  gameControls: document.getElementById('game-controls'),
  roundEndControls: document.getElementById('round-end-controls'),
  
  // Buttons
  dealBtn: document.getElementById('deal-btn'),
  clearBetBtn: document.getElementById('clear-bet'),
  hitBtn: document.getElementById('hit-btn'),
  standBtn: document.getElementById('stand-btn'),
  doubleBtn: document.getElementById('double-btn'),
  newRoundBtn: document.getElementById('new-round-btn'),
  
  // Chips
  chipTray: document.getElementById('chip-tray'),
  chips: document.querySelectorAll('.chip'),
};

// ============================================
// SHOE / CARDS
// ============================================

function createDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ suit, rank });
    }
  }
  return deck;
}

function createShoe() {
  const shoe = [];
  for (let i = 0; i < DECK_COUNT; i++) {
    shoe.push(...createDeck());
  }
  return shuffle(shoe);
}

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function shouldReshuffle() {
  const totalCards = DECK_COUNT * 52;
  return shoe.length < totalCards * RESHUFFLE_THRESHOLD;
}

function drawCard() {
  if (shoe.length === 0 || shouldReshuffle()) {
    shoe = createShoe();
  }
  return shoe.pop();
}

// ============================================
// HAND EVALUATION
// ============================================

function getCardValue(card) {
  if (card.rank === 'A') return 11;
  if (['K', 'Q', 'J'].includes(card.rank)) return 10;
  return parseInt(card.rank, 10);
}

function getHandValue(hand) {
  let value = 0;
  let aces = 0;
  
  for (const card of hand) {
    value += getCardValue(card);
    if (card.rank === 'A') aces++;
  }
  
  // Adjust for aces: convert 11 to 1 if busting
  while (value > 21 && aces > 0) {
    value -= 10;
    aces--;
  }
  
  return value;
}

function isSoft(hand) {
  // A hand is soft if it contains an ace counted as 11
  let value = 0;
  let aces = 0;
  
  for (const card of hand) {
    value += getCardValue(card);
    if (card.rank === 'A') aces++;
  }
  
  // If we can subtract 10 and still be valid, we have a soft hand
  return aces > 0 && value <= 21;
}

function isBlackjack(hand) {
  return hand.length === 2 && getHandValue(hand) === 21;
}

function isBust(hand) {
  return getHandValue(hand) > 21;
}

// ============================================
// UI RENDERING
// ============================================

function createCardElement(card, faceDown = false) {
  const isRed = card.suit === '♥' || card.suit === '♦';
  
  const cardEl = document.createElement('div');
  cardEl.className = `card ${isRed ? 'red' : 'black'}`;
  if (faceDown) {
    cardEl.classList.add('flipped');
  }
  
  cardEl.innerHTML = `
    <div class="card-inner">
      <div class="card-back"></div>
      <div class="card-face">
        <div class="card-corner top">
          <span class="card-rank">${card.rank}</span>
          <span class="card-suit-small">${card.suit}</span>
        </div>
        <div class="card-center">${card.suit}</div>
        <div class="card-corner bottom">
          <span class="card-rank">${card.rank}</span>
          <span class="card-suit-small">${card.suit}</span>
        </div>
      </div>
    </div>
  `;
  
  return cardEl;
}

function renderHand(container, hand, hideFirst = false) {
  container.innerHTML = '';
  hand.forEach((card, index) => {
    const faceDown = hideFirst && index === 0;
    const cardEl = createCardElement(card, faceDown);
    container.appendChild(cardEl);
  });
}

function updateTotals(hideDealer = false) {
  const playerValue = getHandValue(playerHand);
  const dealerValue = getHandValue(dealerHand);
  
  // Player total
  if (isBust(playerHand)) {
    elements.playerTotal.innerHTML = `<span class="status-bust">${playerValue} BUST</span>`;
  } else if (isBlackjack(playerHand)) {
    elements.playerTotal.innerHTML = `<span class="status-blackjack">${playerValue} BLACKJACK!</span>`;
  } else {
    elements.playerTotal.textContent = playerValue;
  }
  
  // Dealer total
  if (hideDealer && dealerHand.length > 0) {
    // Show only the visible card value
    const visibleValue = getCardValue(dealerHand[1]);
    elements.dealerTotal.textContent = visibleValue + '+?';
  } else if (dealerHand.length > 0) {
    if (isBust(dealerHand)) {
      elements.dealerTotal.innerHTML = `<span class="status-bust">${dealerValue} BUST</span>`;
    } else if (isBlackjack(dealerHand)) {
      elements.dealerTotal.innerHTML = `<span class="status-blackjack">${dealerValue} BLACKJACK!</span>`;
    } else {
      elements.dealerTotal.textContent = dealerValue;
    }
  } else {
    elements.dealerTotal.textContent = '';
  }
}

function updateBankroll() {
  bankroll = Math.max(0, bankroll);
  elements.bankrollDisplay.textContent = `$${bankroll}`;
  saveBankroll();
}

function updateBetDisplay() {
  elements.betAmount.textContent = currentBet > 0 ? `$${currentBet}` : '0';
}

function updateChipStates() {
  elements.chips.forEach(chip => {
    const value = parseInt(chip.dataset.value, 10);
    chip.disabled = value > bankroll - currentBet || gamePhase !== 'betting';
  });
}

// ============================================
// ANIMATIONS
// ============================================

async function dealCardAnimated(container, card, faceDown = false) {
  const cardEl = createCardElement(card, faceDown);
  cardEl.classList.add('dealing');
  container.appendChild(cardEl);
  
  // Wait for animation to complete
  await sleep(DEAL_DELAY + 200);
  cardEl.classList.remove('dealing');
  
  return cardEl;
}

async function hitCardAnimated(container, card) {
  const cardEl = createCardElement(card);
  cardEl.classList.add('hitting');
  container.appendChild(cardEl);
  
  await sleep(200);
  cardEl.classList.remove('hitting');
  
  return cardEl;
}

async function flipCard(cardElement) {
  cardElement.classList.remove('flipped');
  await sleep(FLIP_DELAY);
}

function showResult(text, type = '') {
  elements.resultDisplay.textContent = text;
  elements.resultDisplay.className = `result-display show ${type}`;
  
  // Remove class after animation
  setTimeout(() => {
    elements.resultDisplay.className = 'result-display';
  }, RESULT_DELAY);
}

function sleep(ms) {
  // Respect reduced motion preference
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return Promise.resolve();
  }
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ============================================
// GAME CONTROLS
// ============================================

function showControls(phase) {
  elements.bettingControls.classList.toggle('hidden', phase !== 'betting');
  elements.gameControls.classList.toggle('hidden', phase !== 'playing');
  elements.roundEndControls.classList.toggle('hidden', phase !== 'round-end');
}

function updateGameControls() {
  if (gamePhase !== 'playing') return;
  
  const canDouble = playerHand.length === 2 && currentBet <= bankroll;
  elements.doubleBtn.disabled = !canDouble;
}

// ============================================
// GAME FLOW
// ============================================

async function deal() {
  if (currentBet < MIN_BET || currentBet > MAX_BET) return;
  
  gamePhase = 'dealing';
  playerHand = [];
  dealerHand = [];
  
  // Clear previous cards
  elements.dealerHand.innerHTML = '';
  elements.playerHand.innerHTML = '';
  elements.dealerTotal.textContent = '';
  elements.playerTotal.textContent = '';
  
  showControls('none');
  
  // Deal initial cards: player, dealer, player, dealer (hole card face down)
  playerHand.push(drawCard());
  await dealCardAnimated(elements.playerHand, playerHand[0]);
  
  dealerHand.push(drawCard());
  await dealCardAnimated(elements.dealerHand, dealerHand[0], true); // Hole card
  
  playerHand.push(drawCard());
  await dealCardAnimated(elements.playerHand, playerHand[1]);
  
  dealerHand.push(drawCard());
  await dealCardAnimated(elements.dealerHand, dealerHand[1]);
  
  updateTotals(true);
  
  // Check for blackjacks
  const playerBJ = isBlackjack(playerHand);
  const dealerBJ = isBlackjack(dealerHand);
  
  if (playerBJ || dealerBJ) {
    await revealDealerHole();
    
    if (playerBJ && dealerBJ) {
      endRound('push');
    } else if (playerBJ) {
      endRound('blackjack');
    } else {
      endRound('dealer-blackjack');
    }
    return;
  }
  
  // Normal play
  gamePhase = 'playing';
  showControls('playing');
  updateGameControls();
}

async function hit() {
  if (gamePhase !== 'playing') return;
  
  const card = drawCard();
  playerHand.push(card);
  await hitCardAnimated(elements.playerHand, card);
  updateTotals(true);
  
  if (isBust(playerHand)) {
    await revealDealerHole();
    endRound('bust');
  } else {
    updateGameControls();
  }
}

async function stand() {
  if (gamePhase !== 'playing') return;
  await dealerTurn();
}

async function double() {
  if (gamePhase !== 'playing' || playerHand.length !== 2) return;
  if (currentBet > bankroll) return;
  
  // Double the bet
  bankroll -= currentBet;
  currentBet *= 2;
  updateBankroll();
  updateBetDisplay();
  
  // Take exactly one card
  const card = drawCard();
  playerHand.push(card);
  await hitCardAnimated(elements.playerHand, card);
  updateTotals(true);
  
  if (isBust(playerHand)) {
    await revealDealerHole();
    endRound('bust');
  } else {
    await dealerTurn();
  }
}

async function revealDealerHole() {
  const holeCard = elements.dealerHand.querySelector('.card');
  if (holeCard) {
    await flipCard(holeCard);
  }
  updateTotals(false);
}

async function dealerTurn() {
  gamePhase = 'dealer-turn';
  showControls('none');
  
  await revealDealerHole();
  
  // Dealer hits on 16 or less, stands on 17+ (including soft 17)
  while (getHandValue(dealerHand) < 17) {
    await sleep(DEAL_DELAY + 300);
    const card = drawCard();
    dealerHand.push(card);
    await hitCardAnimated(elements.dealerHand, card);
    updateTotals(false);
  }
  
  // Determine winner
  const playerValue = getHandValue(playerHand);
  const dealerValue = getHandValue(dealerHand);
  
  if (isBust(dealerHand)) {
    endRound('dealer-bust');
  } else if (dealerValue > playerValue) {
    endRound('lose');
  } else if (playerValue > dealerValue) {
    endRound('win');
  } else {
    endRound('push');
  }
}

function endRound(result) {
  gamePhase = 'round-end';
  
  let winnings = 0;
  let resultText = '';
  let resultType = '';
  
  switch (result) {
    case 'blackjack':
      winnings = currentBet + Math.floor(currentBet * 1.5); // 3:2 payout
      resultText = 'Blackjack!';
      resultType = 'blackjack';
      break;
    case 'win':
    case 'dealer-bust':
      winnings = currentBet * 2;
      resultText = result === 'dealer-bust' ? 'Dealer Busts!' : 'You Win!';
      resultType = 'win';
      break;
    case 'push':
      winnings = currentBet; // Return bet
      resultText = 'Push';
      resultType = 'push';
      break;
    case 'bust':
      winnings = 0;
      resultText = 'Bust!';
      resultType = 'lose';
      break;
    case 'lose':
    case 'dealer-blackjack':
      winnings = 0;
      resultText = result === 'dealer-blackjack' ? 'Dealer Blackjack!' : 'Dealer Wins';
      resultType = 'lose';
      break;
  }
  
  bankroll += winnings;
  updateBankroll();
  
  showResult(resultText, resultType);
  
  // Show new round button after result display
  setTimeout(() => {
    showControls('round-end');
    
    // Check if player is broke
    if (bankroll < MIN_BET) {
      setTimeout(() => {
        if (confirm('Out of chips! Start fresh with $1000?')) {
          bankroll = STARTING_BANKROLL;
          updateBankroll();
        }
      }, 500);
    }
  }, RESULT_DELAY);
}

function newRound() {
  currentBet = 0;
  playerHand = [];
  dealerHand = [];
  
  elements.dealerHand.innerHTML = '';
  elements.playerHand.innerHTML = '';
  elements.dealerTotal.textContent = '';
  elements.playerTotal.textContent = '';
  
  // Set gamePhase BEFORE updateChipStates since chips check the phase
  gamePhase = 'betting';
  
  updateBetDisplay();
  updateChipStates();
  showControls('betting');
  
  // Check if shoe needs reshuffling
  if (shouldReshuffle()) {
    shoe = createShoe();
  }
}

// ============================================
// BETTING
// ============================================

function addBet(amount) {
  if (gamePhase !== 'betting') return;
  if (currentBet + amount > MAX_BET) return;
  if (amount > bankroll - currentBet) return;
  
  currentBet += amount;
  bankroll -= amount;
  
  updateBetDisplay();
  updateBankroll();
  updateChipStates();
  
  elements.dealBtn.disabled = currentBet < MIN_BET;
}

function clearBet() {
  if (gamePhase !== 'betting') return;
  
  bankroll += currentBet;
  currentBet = 0;
  
  updateBetDisplay();
  updateBankroll();
  updateChipStates();
  
  elements.dealBtn.disabled = true;
}

// ============================================
// PERSISTENCE
// ============================================

function loadBankroll() {
  const saved = localStorage.getItem('blackjack-bankroll');
  if (saved !== null) {
    const parsed = parseInt(saved, 10);
    if (!isNaN(parsed) && parsed > 0) {
      bankroll = parsed;
    }
  }
  
  // Ensure minimum bankroll to play
  if (bankroll < MIN_BET) {
    bankroll = STARTING_BANKROLL;
  }
  
  updateBankroll();
}

function saveBankroll() {
  localStorage.setItem('blackjack-bankroll', bankroll.toString());
}

// ============================================
// EVENT LISTENERS
// ============================================

function setupEventListeners() {
  // Chip clicks
  elements.chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const value = parseInt(chip.dataset.value, 10);
      addBet(value);
    });
  });
  
  // Betting controls
  elements.clearBetBtn.addEventListener('click', clearBet);
  elements.dealBtn.addEventListener('click', deal);
  
  // Game controls
  elements.hitBtn.addEventListener('click', hit);
  elements.standBtn.addEventListener('click', stand);
  elements.doubleBtn.addEventListener('click', double);
  
  // Round end
  elements.newRoundBtn.addEventListener('click', newRound);
  
  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    
    switch (e.key.toLowerCase()) {
      case 'h':
        if (gamePhase === 'playing') hit();
        break;
      case 's':
        if (gamePhase === 'playing') stand();
        break;
      case 'd':
        if (gamePhase === 'playing' && !elements.doubleBtn.disabled) double();
        break;
      case 'enter':
      case ' ':
        e.preventDefault();
        if (gamePhase === 'betting' && !elements.dealBtn.disabled) deal();
        else if (gamePhase === 'round-end') newRound();
        break;
    }
  });
}

// ============================================
// INITIALIZATION
// ============================================

function init() {
  shoe = createShoe();
  loadBankroll();
  updateChipStates();
  setupEventListeners();
  showControls('betting');
}

// Start the game
init();
