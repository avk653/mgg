const squares = document.querySelectorAll(".square");
const scoreBoard = document.getElementById("score");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const timeDisplay = document.getElementById("time");

let timeUp = false;
let score = 0;
let timer;
let timeLeft = 180; // 5 minutes in seconds
let cardNumbers = []; // Store the player's bingo card numbers
let calledNumbers = []; // Track which numbers have been called
let currentNumber = null; // The currently called number

function generateRandomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function callNextNumber() {
    if (timeUp) return;

    // Get all uncalled numbers from the player's card
    const uncalledNumbers = cardNumbers.filter(
        (num) => !calledNumbers.includes(num),
    );

    if (uncalledNumbers.length === 0) {
        // All numbers called, game over
        timeUp = true;
        clearInterval(timer);
        gameOver();
        return;
    }

    // Pick a random uncalled number from the card
    const randomIndex = Math.floor(Math.random() * uncalledNumbers.length);
    currentNumber = uncalledNumbers[randomIndex];
    calledNumbers.push(currentNumber);

    // Find a random empty square to display the number
    const emptySquares = Array.from(squares).filter(
        (sq) =>
            !sq.classList.contains("up") && !sq.classList.contains("locked"),
    );
    if (emptySquares.length > 0) {
        const randomSquare =
            emptySquares[Math.floor(Math.random() * emptySquares.length)];
        randomSquare.classList.add("up");
        randomSquare.querySelector(".num").textContent = currentNumber;
        randomSquare.dataset.calledNumber = currentNumber;
    }

    setTimeout(() => {
        callNextNumber();
    }, 3000);
}

function startGame() {
    // Stop current game
    timeUp = true;
    clearInterval(timer);

    // Reset squares
    squares.forEach((square) => {
        square.classList.remove("up", "locked");
        square.querySelector(".num").textContent = "";
        delete square.dataset.calledNumber;
    });

    // Regenerate static sheet and get card numbers
    cardNumbers = generateStaticSheet();
    calledNumbers = [];
    currentNumber = null;

    // Reset score & timer
    score = 0;
    scoreBoard.textContent = score;
    timeLeft = 180;
    timeDisplay.textContent = formatTime(timeLeft);

    timeUp = false;
    callNextNumber();

    // Countdown timer
    timer = setInterval(() => {
        timeLeft--;
        timeDisplay.textContent = formatTime(timeLeft);
        if (timeLeft <= 0) {
            clearInterval(timer);
            timeUp = true;
            gameOver();
        }
    }, 1000);

    startButton.style.display = "none";
}

function restartGame() {
    stopGame();
    startGame();
}

function whack() {
    if (!this.classList.contains("up")) return;

    const clickedNumber = parseInt(this.dataset.calledNumber);

    // Check if this number is on the player's card
    const cardIndex = cardNumbers.indexOf(clickedNumber);
    if (cardIndex === -1) return; // Not on the card, ignore click

    // Mark the number on the static sheet
    const staticSquares = document.querySelectorAll(".filledsquare");
    const staticSquare = staticSquares[cardIndex];
    staticSquare.classList.add("marked");

    score++;
    this.classList.remove("up");
    scoreBoard.textContent = score;
    this.classList.add("locked");
    checkWin();
}

function checkWin() {
    const lockedSquares = document.querySelectorAll(".square.locked");
    if (lockedSquares.length === 81) {
        timeUp = true;
        clearInterval(timer);
        showWinModal();
    }
}

function showWinModal() {
    const winModal = document.getElementById("winModal");
    const finalScoreSpan = document.getElementById("finalScore");
    finalScoreSpan.textContent = score;
    winModal.style.display = "block";
}

function closeWinModal() {
    const winModal = document.getElementById("winModal");
    winModal.style.display = "none";
    startButton.style.display = "inline-block";
}

document
    .getElementById("closeWinModal")
    .addEventListener("click", closeWinModal);

squares.forEach((square) => square.addEventListener("click", whack));

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", restartGame);

function generateStaticSheet() {
    const staticNums = document.querySelectorAll(".numStat");
    const staticSquares = document.querySelectorAll(".filledsquare");
    const numbers = [];
    const usedNumbers = new Set();

    // Generate 81 unique random numbers between 1-99
    staticNums.forEach((span) => {
        let num;
        do {
            num = generateRandomNumber(1, 99);
        } while (usedNumbers.has(num));

        usedNumbers.add(num);
        numbers.push(num);
        span.textContent = num;
    });

    // Remove 'marked' class from all static squares
    staticSquares.forEach((sq) => sq.classList.remove("marked"));

    return numbers;
}

function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
}
function stopGame() {
    timeUp = true; // stops the peep loop
    clearInterval(timer); // stops countdown timer
    squares.forEach((square) => {
        square.classList.remove("up", "locked");
        square.querySelector(".num").textContent = "";
    });
}
function gameOver() {
    document.getElementById("gameOverMessage").style.display = "block";
    startButton.style.display = "inline-block";
}