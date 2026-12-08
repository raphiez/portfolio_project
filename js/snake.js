// snake game, written with AI help

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const startBtn = document.getElementById("start-btn");

// board is 20 x 20 squares
const gridSize = 20;
const cell = canvas.width / gridSize;

// use the same colors as the css
const css = getComputedStyle(document.documentElement);
const colors = {
  board: css.getPropertyValue("--color-ink").trim(),
  snake: css.getPropertyValue("--color-accent").trim(),
  food: css.getPropertyValue("--color-highlight").trim(),
};

const directions = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

let snake = [];
let direction = directions.right;
let nextDirection = directions.right;
let food = { x: 0, y: 0 };
let score = 0;
let best = 0;
let running = false;
let timer = null;

// best score is saved in the browser if it lets us
try {
  best = Number(localStorage.getItem("snakeBest")) || 0;
} catch (error) {
  best = 0;
}
bestEl.textContent = best;

function resetGame() {
  snake = [
    { x: 8, y: 10 },
    { x: 7, y: 10 },
    { x: 6, y: 10 },
  ];
  direction = directions.right;
  nextDirection = directions.right;
  score = 0;
  scoreEl.textContent = score;
  placeFood();
}

function placeFood() {
  // keep picking until it is not on the snake
  do {
    food = {
      x: Math.floor(Math.random() * gridSize),
      y: Math.floor(Math.random() * gridSize),
    };
  } while (snake.some((part) => part.x === food.x && part.y === food.y));
}

function drawMessage(text) {
  ctx.fillStyle = "rgba(20, 33, 61, 0.7)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 32px Syne, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);
}

function draw() {
  ctx.fillStyle = colors.board;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // food
  ctx.fillStyle = colors.food;
  ctx.beginPath();
  ctx.arc(food.x * cell + cell / 2, food.y * cell + cell / 2, cell / 2 - 3, 0, Math.PI * 2);
  ctx.fill();

  // snake
  ctx.fillStyle = colors.snake;
  snake.forEach((part) => {
    ctx.fillRect(part.x * cell + 1, part.y * cell + 1, cell - 2, cell - 2);
  });
}

function step() {
  direction = nextDirection;
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };
  const eating = head.x === food.x && head.y === food.y;

  // the tail moves away this turn unless we eat
  const body = eating ? snake : snake.slice(0, -1);
  const hitWall = head.x < 0 || head.y < 0 || head.x >= gridSize || head.y >= gridSize;
  const hitSelf = body.some((part) => part.x === head.x && part.y === head.y);

  if (hitWall || hitSelf) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (eating) {
    score++;
    scoreEl.textContent = score;
    placeFood();
  } else {
    snake.pop();
  }

  draw();
  // gets a bit faster as the score goes up
  timer = setTimeout(step, Math.max(60, 130 - score * 3));
}

function startGame() {
  clearTimeout(timer);
  resetGame();
  running = true;
  startBtn.textContent = "Restart";
  draw();
  timer = setTimeout(step, 130);
}

function endGame() {
  running = false;
  clearTimeout(timer);

  if (score > best) {
    best = score;
    bestEl.textContent = best;
    try {
      localStorage.setItem("snakeBest", best);
    } catch (error) {
      // saving did not work, ignore it
    }
  }

  draw();
  drawMessage("Game over");
  startBtn.textContent = "Play again";
}

function setDirection(name) {
  const wanted = directions[name];
  // cannot turn straight back into yourself
  if (wanted.x === -direction.x && wanted.y === -direction.y) {
    return;
  }
  nextDirection = wanted;
}

const keyMap = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
};

document.addEventListener("keydown", (event) => {
  const name = keyMap[event.key];
  if (!name || !running) {
    return;
  }
  // stops the page from scrolling while playing
  event.preventDefault();
  setDirection(name);
});

document.querySelectorAll(".pad-btn").forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (running) {
      setDirection(button.dataset.dir);
    }
  });
});

startBtn.addEventListener("click", startGame);

// first screen before the game starts
resetGame();
draw();
drawMessage("Press start");
