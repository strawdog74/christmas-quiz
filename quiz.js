"use strict";

// ---------------------------------------------------------------
// Questions: "Traditional Christmas in England" — edit or add more!
// ---------------------------------------------------------------
const QUESTIONS = [
  {
    q: "What do you traditionally pull apart at Christmas dinner, with a little surprise inside?",
    a: ["A Christmas cracker", "A Yule log", "A mince pie", "A bauble"],
    correct: 0,
  },
  {
    q: "What is traditionally hidden inside a Christmas pudding for good luck?",
    a: ["A marble", "A silver coin", "A raisin", "A tiny bell"],
    correct: 1,
  },
  {
    q: "What do people traditionally hang in a doorway so they can steal a kiss underneath?",
    a: ["Tinsel", "Holly", "Mistletoe", "A wreath of ivy"],
    correct: 2,
  },
  {
    q: "What meat is traditionally the centrepiece of an English Christmas dinner?",
    a: ["Beef", "Goose", "Pork", "Turkey"],
    correct: 3,
  },
  {
    q: "What do children traditionally leave out for Father Christmas on Christmas Eve?",
    a: ["Mince pies and milk", "Bread and cheese", "A bowl of punch", "Sausages and mash"],
    correct: 0,
  },
  {
    q: "How many little doors (or chocolate squares) are usually on an advent calendar?",
    a: ["12", "24", "31", "7"],
    correct: 1,
  },
  {
    q: "What time do many Brits gather round the telly to watch the King's Christmas Speech?",
    a: ["Midnight", "1pm", "3pm", "8pm"],
    correct: 2,
  },
  {
    q: "Which famous carol counts 'five golden rings'?",
    a: ["Jingle Bells", "Silent Night", "O Holy Night", "The Twelve Days of Christmas"],
    correct: 3,
  },
  {
    q: "Besides a joke, what almost always comes inside a Christmas cracker?",
    a: ["A paper hat", "A key ring", "A pair of socks", "A map of London"],
    correct: 0,
  },
  {
    q: "On which Sunday do families traditionally stir the Christmas pudding mixture for good luck?",
    a: ["Pancake Sunday", "Stir-up Sunday", "Carols Sunday", "Boxing Sunday"],
    correct: 1,
  },
  {
    q: "Boxing Day, the day after Christmas, falls on which date?",
    a: ["December 24th", "December 25th", "December 26th", "December 31st"],
    correct: 2,
  },
  {
    q: "What is traditionally placed on top of a Christmas cake?",
    a: ["Marshmallows", "Icing and holly", "Toffee sauce", "Sprinkles and cream"],
    correct: 1,
  },
];

// ---------------------------------------------------------------
// State
// ---------------------------------------------------------------
const state = {
  players: [],
  order: [],      // shuffled question→player assignment
  qIndex: 0,
  locked: false,
};

// Helpers
const $ = (id) => document.getElementById(id);
const screens = {
  setup: $("screen-setup"),
  question: $("screen-question"),
  result: $("screen-result"),
};

function show(name) {
  Object.values(screens).forEach((s) => s.classList.add("hidden"));
  screens[name].classList.remove("hidden");
}

// ---------------------------------------------------------------
// Flow
// ---------------------------------------------------------------
function startQuiz() {
  const n1 = $("name-p1").value.trim() || "Player 1";
  const n2 = $("name-p2").value.trim() || "Player 2";
  state.players = [
    { name: n1, score: 0, cls: "p1" },
    { name: n2, score: 0, cls: "p2" },
  ];
  // Alternate turns: P1, P2, P1, P2... and swap who starts each round? Keep it fair: strict alternation.
  state.order = QUESTIONS.map((_, i) => i % 2);
  state.qIndex = 0;
  show("question");
  renderQuestion();
}

function currentPlayer() {
  return state.players[state.order[state.qIndex]];
}

function renderQuestion() {
  const q = QUESTIONS[state.qIndex];
  const p = currentPlayer();
  state.locked = false;

  $("progress").textContent = `Question ${state.qIndex + 1} of ${QUESTIONS.length}`;
  $("question-text").textContent = q.q;

  const banner = $("turn-banner");
  banner.textContent = `${p.name}'s turn`;
  banner.className = `turn-banner ${p.cls}`;

  updateScores();

  const box = $("answers");
  box.innerHTML = "";
  q.a.forEach((text, i) => {
    const btn = document.createElement("button");
    btn.className = "answer-btn";
    btn.type = "button";
    btn.textContent = text;
    btn.addEventListener("click", () => answer(btn, i));
    box.appendChild(btn);
  });
}

function updateScores() {
  $("score-p1").textContent = `${state.players[0].name}: ${state.players[0].score}`;
  $("score-p2").textContent = `${state.players[1].name}: ${state.players[1].score}`;
}

function answer(btn, chosen) {
  if (state.locked) return;
  state.locked = true;

  const q = QUESTIONS[state.qIndex];
  const buttons = [...document.querySelectorAll(".answer-btn")];
  buttons.forEach((b) => (b.disabled = true));

  const right = chosen === q.correct;
  if (right) {
    btn.classList.add("correct");
    currentPlayer().score += 1;
  } else {
    btn.classList.add("wrong");
    buttons[q.correct].classList.add("correct");
  }
  updateScores();

  setTimeout(() => {
    state.qIndex += 1;
    if (state.qIndex >= QUESTIONS.length) {
      renderResult();
    } else {
      renderQuestion();
    }
  }, right ? 900 : 1600);
}

function renderResult() {
  const [p1, p2] = state.players;
  const headline = $("result-headline");
  const scores = $("final-scores");
  const prizeBox = $("prize-box");
  const prize = $("prize").value.trim();

  scores.innerHTML = "";
  const cards = state.players.map((p, i) => {
    const div = document.createElement("div");
    div.className = "final-score-card";
    div.innerHTML = `<span class="big">${p.score} / ${QUESTIONS.length / 2}</span>${p.name}`;
    scores.appendChild(div);
    return div;
  });

  let winner = null;
  if (p1.score > p2.score) winner = p1;
  else if (p2.score > p1.score) winner = p2;

  if (winner) {
    headline.textContent = `🏆 ${winner.name} wins!`;
    cards[state.players.indexOf(winner)].classList.add("winner");
    prizeBox.innerHTML = prize
      ? `🎁 The prize goes to <strong>${winner.name}</strong>: <em>${escapeHtml(prize)}</em>!`
      : `🎁 ${winner.name} takes the glory (and should invent a prize next time)!`;
    confetti();
  } else {
    headline.textContent = "🤝 It's a draw!";
    cards.forEach((c) => c.classList.add("winner"));
    prizeBox.innerHTML = "Nobody wins the prize... you'll both have to play again! 😄";
  }

  show("result");
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// ---------------------------------------------------------------
// Confetti
// ---------------------------------------------------------------
function confetti() {
  const layer = $("confetti-layer");
  layer.innerHTML = "";
  const colors = ["#c0392b", "#1a7a3c", "#f1c40f", "#ffffff", "#e67e22"];
  for (let i = 0; i < 80; i++) {
    const bit = document.createElement("div");
    bit.className = "confetti";
    bit.style.left = Math.random() * 100 + "vw";
    bit.style.background = colors[Math.floor(Math.random() * colors.length)];
    bit.style.animationDuration = (2 + Math.random() * 2.5) + "s";
    bit.style.animationDelay = Math.random() * 0.8 + "s";
    layer.appendChild(bit);
  }
  setTimeout(() => (layer.innerHTML = ""), 6000);
}

// ---------------------------------------------------------------
// Wire up
// ---------------------------------------------------------------
$("btn-start").addEventListener("click", startQuiz);
$("btn-again").addEventListener("click", () => show("setup"));
$("name-p1").addEventListener("keydown", (e) => { if (e.key === "Enter") $("name-p2").focus(); });
$("name-p2").addEventListener("keydown", (e) => { if (e.key === "Enter") $("prize").focus(); });
$("prize").addEventListener("keydown", (e) => { if (e.key === "Enter") startQuiz(); });
