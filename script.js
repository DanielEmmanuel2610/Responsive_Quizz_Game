// script.js - Advanced QuizMaster Pro

// 1. DOM Elements
const screens = {
  start: document.getElementById("start-screen"),
  quiz: document.getElementById("quiz-screen"),
  result: document.getElementById("result-screen"),
};

const elements = {
  startBtn: document.getElementById("start-btn"),
  nextBtn: document.getElementById("next-btn"),
  restartBtn: document.getElementById("restart-btn"),
  categorySelect: document.getElementById("category"),
  questionTitle: document.getElementById("question-title"),
  optionsContainer: document.getElementById("options-container"),
  questionNum: document.getElementById("question-num"),
  progressBar: document.getElementById("progress-bar"),
  timerDisplay: document.getElementById("timer-display"),
  finalScore: document.getElementById("final-score"),
  scorePercentage: document.getElementById("score-percentage"),
  scoreCircle: document.querySelector(".score-circle"),
  highScoreDisplay: document.getElementById("high-score-display"),
  newHighScoreText: document.getElementById("new-high-score"),
};

// 2. Sound Effects
const sounds = {
  click: document.getElementById("sound-click"),
  correct: document.getElementById("sound-correct"),
  wrong: document.getElementById("sound-wrong"),
  timesup: document.getElementById("sound-timesup"),
};

function playSound(soundName) {
  const sound = sounds[soundName];
  if (sound) {
    sound.currentTime = 0;
    sound.play().catch(() => {}); // Ignore if autoplay blocked
  }
}

// 3. Quiz Database by Category
const quizDB = {
  general: [
    {
      q: "What is the capital of France?",
      o: ["London", "Berlin", "Paris", "Madrid"],
      c: 2,
    },
    {
      q: "Which planet is known as the Red Planet?",
      o: ["Venus", "Mars", "Jupiter", "Saturn"],
      c: 1,
    },
    {
      q: "Who painted the Mona Lisa?",
      o: ["Van Gogh", "Picasso", "Da Vinci", "Michelangelo"],
      c: 2,
    },
    {
      q: "What is the largest ocean?",
      o: ["Atlantic", "Indian", "Arctic", "Pacific"],
      c: 3,
    },
    {
      q: "Which language has the most native speakers?",
      o: ["English", "Mandarin", "Spanish", "Hindi"],
      c: 1,
    },
  ],
  science: [
    {
      q: "What is the chemical symbol for Gold?",
      o: ["Go", "Gd", "Au", "Ag"],
      c: 2,
    },
    {
      q: "How many bones in the human body?",
      o: ["206", "208", "210", "212"],
      c: 0,
    },
    {
      q: "What planet has the most moons?",
      o: ["Jupiter", "Saturn", "Uranus", "Neptune"],
      c: 1,
    },
    {
      q: "What is the speed of light?",
      o: ["299,792 km/s", "150,000 km/s", "500,000 km/s", "1,000,000 km/s"],
      c: 0,
    },
    {
      q: "What gas do plants absorb?",
      o: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Helium"],
      c: 2,
    },
  ],
  math: [
    { q: "What is 7 × 8?", o: ["54", "56", "58", "60"], c: 1 },
    { q: "What is 12²?", o: ["144", "164", "124", "154"], c: 0 },
    {
      q: "What is the value of π (approx)?",
      o: ["3.14", "3.16", "3.12", "3.18"],
      c: 0,
    },
    { q: "What is 15% of 200?", o: ["20", "30", "40", "25"], c: 1 },
    { q: "What is the square root of 144?", o: ["10", "12", "14", "16"], c: 1 },
  ],
};

// 4. Game State
let currentQuestionIndex = 0;
let score = 0;
let selectedOption = null;
let timer = 15;
let timerInterval = null;
let currentQuestions = [];
let highScore = 0;

// Load high score
function loadHighScore() {
  const saved = localStorage.getItem("quizHighScore");
  highScore = saved ? parseInt(saved) : 0;
  elements.highScoreDisplay.textContent = highScore;
}
loadHighScore();

// 5. Start Quiz
function startQuiz() {
  playSound("click");

  // Get selected category
  const category = elements.categorySelect.value;
  currentQuestions = [...quizDB[category]];

  // Randomize questions
  currentQuestions = shuffleArray(currentQuestions).slice(0, 5);

  // Reset state
  currentQuestionIndex = 0;
  score = 0;
  selectedOption = null;

  showScreen("quiz");
  loadQuestion();
  startTimer();
}

// 6. Fisher-Yates Shuffle
function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// 7. Start Timer
function startTimer() {
  timer = 15;
  elements.timerDisplay.textContent = timer;
  elements.timerDisplay.parentElement.classList.remove("warning");

  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    timer--;
    elements.timerDisplay.textContent = timer;

    if (timer <= 5) {
      elements.timerDisplay.parentElement.classList.add("warning");
    }

    if (timer <= 0) {
      clearInterval(timerInterval);
      playSound("timesup");
      autoNextQuestion();
    }
  }, 1000);
}

// 8. Load Question
function loadQuestion() {
  const q = currentQuestions[currentQuestionIndex];

  elements.questionNum.textContent = currentQuestionIndex + 1;
  elements.questionTitle.textContent = q.q;
  elements.optionsContainer.innerHTML = "";

  q.o.forEach((option, index) => {
    const btn = document.createElement("button");
    btn.classList.add("option-btn");
    btn.textContent = option;
    btn.addEventListener("click", () => selectOption(btn, index));
    elements.optionsContainer.appendChild(btn);
  });

  const progress = (currentQuestionIndex / 5) * 100;
  elements.progressBar.style.width = progress + "%";

  elements.nextBtn.disabled = true;
  selectedOption = null;

  startTimer();
}

// 9. Select Option
function selectOption(btn, index) {
  if (selectedOption !== null) return;
  playSound("click");

  selectedOption = index;
  const q = currentQuestions[currentQuestionIndex];
  const isCorrect = index === q.c;

  const allBtns = elements.optionsContainer.querySelectorAll(".option-btn");
  allBtns.forEach((b) => b.classList.remove("selected"));
  btn.classList.add("selected");

  if (isCorrect) {
    score++;
    btn.classList.add("correct");
    playSound("correct");
  } else {
    btn.classList.add("wrong");
    allBtns[q.c].classList.add("correct");
    playSound("wrong");
  }

  elements.nextBtn.disabled = false;
  clearInterval(timerInterval);
}

// 10. Auto-next on time up
function autoNextQuestion() {
  if (selectedOption === null) {
    const q = currentQuestions[currentQuestionIndex];
    const allBtns = elements.optionsContainer.querySelectorAll(".option-btn");
    allBtns[q.c].classList.add("correct");
  }
  elements.nextBtn.disabled = false;
}

// 11. Next Question
function nextQuestion() {
  playSound("click");
  currentQuestionIndex++;

  if (currentQuestionIndex < 5) {
    loadQuestion();
  } else {
    showResult();
  }
}

// 12. Show Result
function showResult() {
  showScreen("result");
  clearInterval(timerInterval);

  elements.finalScore.textContent = score;
  const percentage = Math.round((score / 5) * 100);
  elements.scorePercentage.textContent = percentage + "%";
  elements.scoreCircle.style.background = `conic-gradient(var(--primary) ${percentage}%, #fbcfe8 ${percentage}%)`;

  elements.newHighScoreText.style.display = "none";
  if (score > highScore) {
    highScore = score;
    localStorage.setItem("quizHighScore", highScore);
    elements.highScoreDisplay.textContent = highScore;
    elements.newHighScoreText.style.display = "block";
  }

  // CONFETTI ON PERFECT SCORE
  if (score === 5) {
    setTimeout(triggerConfetti, 500);
  }
}

// 13. Show Screen
function showScreen(name) {
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[name].classList.add("active");
}

// 14. Event Listeners
elements.startBtn.addEventListener("click", startQuiz);
elements.nextBtn.addEventListener("click", nextQuestion);
elements.restartBtn.addEventListener("click", startQuiz);

// 15. Confetti System
const confettiCanvas = document.getElementById("confetti-canvas");
const ctx = confettiCanvas.getContext("2d");
let confettiParticles = [];

function resizeCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function createConfetti() {
  const colors = ["#ec4899", "#f43f5e", "#db2777", "#f472b6", "#f9a8d4"];
  for (let i = 0; i < 150; i++) {
    confettiParticles.push({
      x: Math.random() * confettiCanvas.width,
      y: Math.random() * confettiCanvas.height - confettiCanvas.height,
      size: Math.random() * 6 + 4,
      speedX: Math.random() * 6 - 3,
      speedY: Math.random() * 8 + 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotationSpeed: Math.random() * 10 - 5,
    });
  }
}

function drawConfetti() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiParticles.forEach((p, i) => {
    p.x += p.speedX;
    p.y += p.speedY;
    p.rotation += p.rotationSpeed;
    p.speedY += 0.1; // gravity

    if (p.y > confettiCanvas.height) {
      confettiParticles.splice(i, 1);
      return;
    }

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
    ctx.restore();
  });

  if (confettiParticles.length > 0) {
    requestAnimationFrame(drawConfetti);
  }
}

function triggerConfetti() {
  createConfetti();
  drawConfetti();
  playSound("correct");
}

// 16. Dark Mode
const darkModeBtn = document.getElementById("dark-mode-btn");
let isDark = localStorage.getItem("darkMode") === "true";

function toggleDarkMode() {
  isDark = !isDark;
  document.body.classList.toggle("dark-mode", isDark);
  localStorage.setItem("darkMode", isDark);
  playSound("click");
}

darkModeBtn.addEventListener("click", toggleDarkMode);

// Apply saved preference
if (isDark) {
  document.body.classList.add("dark-mode");
}

// 17. Share on X
const shareBtn = document.getElementById("share-btn");

shareBtn.addEventListener("click", () => {
  playSound("click");
  const score = elements.finalScore.textContent;
  const percentage = elements.scorePercentage.textContent;
  const text = `I just scored ${score}/5 (${percentage}) on QuizMaster Pro! Can you beat me? %F0%9F%8C%9F`;

  const url = `https://x.com/intent/tweet?text=${text}`;
  window.open(url, "_blank", "width=600,height=400");
});

// Optional: Allow Enter key
document.addEventListener("keydown", (e) => {
  if (
    e.key === "Enter" &&
    !elements.nextBtn.disabled &&
    screens.quiz.classList.contains("active")
  ) {
    nextQuestion();
  }
});
