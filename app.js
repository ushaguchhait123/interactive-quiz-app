const quizQuestions = [
  {
    id: 1,
    category: "JavaScript Arrays",
    question: "Which array method reduces all elements to a single value (like calculating a total score)?",
    options: ["map()", "filter()", "reduce()", "forEach()"],
    correctIndex: 2
  },
  {
    id: 2,
    category: "HTML5",
    question: "Which semantic HTML element is designed to display a native modal or popup preview?",
    options: ["<modal>", "<dialog>", "<popup>", "<overlay>"],
    correctIndex: 1
  },
  {
    id: 3,
    category: "Web Storage",
    question: "Which format must be used when storing a JavaScript object inside localStorage?",
    options: ["Raw object", "Binary buffer", "JSON string", "CSS variable"],
    correctIndex: 2
  },
  {
    id: 4,
    category: "CSS Layout",
    question: "Which CSS property controls the spacing between flex or grid items?",
    options: ["gap", "margin-inside", "space-between", "track-pad"],
    correctIndex: 0
  },
  {
    id: 5,
    category: "JavaScript DOM",
    question: "How do you read a custom HTML attribute named data-question-id in JavaScript?",
    options: ["element.attr('question-id')", "element.dataset.questionId", "element.data.id", "element.getData('id')"],
    correctIndex: 1
  },
  {
    id: 6,
    category: "JavaScript Arrays",
    question: "Which array method returns the first element that matches a condition?",
    options: ["filter()", "find()", "some()", "slice()"],
    correctIndex: 1
  },
  {
    id: 7,
    category: "HTTP & APIs",
    question: "Which HTTP status code typically means a requested resource was not found?",
    options: ["200", "301", "404", "500"],
    correctIndex: 2
  },
  {
    id: 8,
    category: "CSS Responsive",
    question: "Which CSS function lets font size scale smoothly between a minimum, preferred, and maximum value?",
    options: ["calc()", "clamp()", "minmax()", "scale()"],
    correctIndex: 1
  },
  {
    id: 9,
    category: "JavaScript Core",
    question: "What does strict equality (===) check in JavaScript?",
    options: ["Only value", "Only data type", "Both value and data type", "Memory reference only"],
    correctIndex: 2
  },
  {
    id: 10,
    category: "Accessibility",
    question: "Which HTML attribute helps screen readers announce dynamic question changes automatically?",
    options: ["aria-live", "data-live", "role-sync", "auto-read"],
    correctIndex: 0
  }
];

const STORAGE_KEY = "usha_project5_quiz_state_v3";
const BEST_KEY = "usha_project5_quiz_best_v3";

let state = loadState();

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved.currentIndex === "number" && saved.answers) {
      return saved;
    }
  } catch (e) {
    console.warn("State load skipped:", e);
  }
  return { currentIndex: 0, answers: {} };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getBestScore() {
  return Number(localStorage.getItem(BEST_KEY) || 0);
}

function updateBestScore(score) {
  if (score > getBestScore()) {
    localStorage.setItem(BEST_KEY, String(score));
  }
  bestScoreEl.textContent = `${getBestScore()} / ${quizQuestions.length}`;
}

// DOM Elements
const stageEl = document.getElementById("quiz-stage");
const dotsEl = document.getElementById("question-dots");
const headerAnsweredEl = document.getElementById("header-answered");
const questionCounterEl = document.getElementById("question-counter");
const answeredCounterEl = document.getElementById("answered-counter");
const progressFillEl = document.getElementById("progress-fill");
const bestScoreEl = document.getElementById("best-score");

const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const submitBtn = document.getElementById("submit-btn");
const resetBtn = document.getElementById("reset-btn");

const modalEl = document.getElementById("result-modal");
const closeModalBtn = document.getElementById("close-modal-btn");
const keepReviewBtn = document.getElementById("keep-review-btn");
const retakeBtn = document.getElementById("retake-btn");
const finalScoreEl = document.getElementById("final-score");
const finalAccuracyEl = document.getElementById("final-accuracy");
const finalStatusEl = document.getElementById("final-status");
const reviewTbodyEl = document.getElementById("review-tbody");

// Score calculation runs ONLY on final submission
function calculateSummary() {
  const total = quizQuestions.length;
  const correct = quizQuestions.reduce((sum, item) => {
    return sum + (state.answers[item.id] === item.correctIndex ? 1 : 0);
  }, 0);
  const accuracy = Math.round((correct / total) * 100);
  const status = accuracy >= 60 ? "Pass" : "Needs Practice";
  return { total, correct, accuracy, status };
}

function renderDots() {
  dotsEl.innerHTML = quizQuestions
    .map((q, idx) => {
      const isAnswered = state.answers[q.id] !== undefined;
      let cls = "usha-quiz-dot";
      if (isAnswered) cls += " is-answered";
      if (idx === state.currentIndex) cls += " is-current";
      return `<button type="button" class="${cls}" data-jump-index="${idx}">${idx + 1}</button>`;
    })
    .join("");
}

function renderQuiz() {
  const q = quizQuestions[state.currentIndex];
  const picked = state.answers[q.id];
  const letters = ["A", "B", "C", "D"];

  stageEl.innerHTML = `
    <span class="usha-quiz-category">${q.category}</span>
    <h2 class="usha-quiz-question">${q.question}</h2>
    <div class="usha-quiz-options">
      ${q.options
        .map(
          (opt, idx) => `
          <button
            type="button"
            class="usha-quiz-option ${picked === idx ? "is-selected" : ""}"
            data-question-id="${q.id}"
            data-option-index="${idx}"
          >
            <span class="usha-quiz-opt-key">${letters[idx]}</span>
            <span>${opt}</span>
          </button>
        `
        )
        .join("")}
    </div>
  `;

  // Progress & neutral answered counter (no live score revealed early)
  const total = quizQuestions.length;
  const answeredCount = Object.keys(state.answers).length;
  headerAnsweredEl.textContent = `${answeredCount} / ${total}`;
  bestScoreEl.textContent = `${getBestScore()} / ${total}`;
  questionCounterEl.textContent = `Question ${state.currentIndex + 1} of ${total}`;
  answeredCounterEl.textContent = `${answeredCount} / ${total} answered`;
  progressFillEl.style.width = `${((state.currentIndex + 1) / total) * 100}%`;

  // Buttons
  prevBtn.disabled = state.currentIndex === 0;
  const isLast = state.currentIndex === total - 1;
  nextBtn.hidden = isLast;
  submitBtn.hidden = !isLast;

  renderDots();
}

function openSummaryModal() {
  const summary = calculateSummary();
  updateBestScore(summary.correct);

  finalScoreEl.textContent = `${summary.correct} / ${summary.total}`;
  finalAccuracyEl.textContent = `${summary.accuracy}%`;
  finalStatusEl.textContent = summary.status;

  reviewTbodyEl.innerHTML = quizQuestions
    .map((q, idx) => {
      const picked = state.answers[q.id];
      const userAns = picked !== undefined ? q.options[picked] : "Not answered";
      const ok = picked === q.correctIndex;
      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${q.question}</td>
          <td>${userAns}</td>
          <td class="${ok ? "usha-badge-ok" : "usha-badge-bad"}">
            ${ok ? "Correct" : `Wrong (Ans: ${q.options[q.correctIndex]})`}
          </td>
        </tr>
      `;
    })
    .join("");

  if (typeof modalEl.showModal === "function") {
    modalEl.showModal();
  }
}

function resetQuiz() {
  state = { currentIndex: 0, answers: {} };
  saveState();
  if (modalEl.open) modalEl.close();
  renderQuiz();
}

// Events
stageEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".usha-quiz-option");
  if (!btn) return;
  const qId = Number(btn.dataset.questionId);
  const optIdx = Number(btn.dataset.optionIndex);
  state.answers[qId] = optIdx;
  saveState();
  renderQuiz();
});

dotsEl.addEventListener("click", (e) => {
  const dot = e.target.closest(".usha-quiz-dot");
  if (!dot) return;
  state.currentIndex = Number(dot.dataset.jumpIndex);
  saveState();
  renderQuiz();
});

prevBtn.addEventListener("click", () => {
  if (state.currentIndex > 0) {
    state.currentIndex -= 1;
    saveState();
    renderQuiz();
  }
});

nextBtn.addEventListener("click", () => {
  if (state.currentIndex < quizQuestions.length - 1) {
    state.currentIndex += 1;
    saveState();
    renderQuiz();
  }
});

submitBtn.addEventListener("click", openSummaryModal);
resetBtn.addEventListener("click", resetQuiz);
retakeBtn.addEventListener("click", resetQuiz);
closeModalBtn.addEventListener("click", () => modalEl.close());
keepReviewBtn.addEventListener("click", () => modalEl.close());

// Initial Render
renderQuiz();