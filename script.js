"use strict";

// ---- 글래스 2D 엠블럼 (받은 카드와 같은 결: 유리 오브제 느낌) ----
const ART = {
  win: `
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="popperBody" x1="20" y1="88" x2="58" y2="50" gradientUnits="userSpaceOnUse">
          <stop stop-color="#6f86ef"/>
          <stop offset="1" stop-color="#aab6f1"/>
        </linearGradient>
        <clipPath id="coneClip">
          <path d="M23 85 L37.5 47 L60 66 Z"/>
        </clipPath>
      </defs>
      <!-- 고깔 -->
      <path d="M23 85 L37.5 47 L60 66 Z" fill="url(#popperBody)"
        stroke="#5b6fd6" stroke-width="1.6" stroke-linejoin="round"/>
      <g clip-path="url(#coneClip)" fill="none" stroke="#cfd7fb" stroke-width="2.6" stroke-linecap="round">
        <path d="M29.5 67.9 Q32.6 74.4 39.7 76.5"/>
        <path d="M32.4 60.3 Q37 69.5 47 72.7"/>
        <path d="M35.3 52.7 Q41.9 64.1 54.5 68.9"/>
      </g>
      <ellipse cx="48.75" cy="56.5" rx="14.4" ry="4" transform="rotate(40 48.75 56.5)" fill="#dfe4fb"/>
      <!-- 도르르 말린 리본 -->
      <g fill="none" stroke-linecap="round">
        <path d="M46 45 q8 -2 6 -10 q-2 -6 6 -8" stroke="#b794f6" stroke-width="2.6"/>
        <path d="M61 34 q4 -7 10 -6 q6 1 6 -6" stroke="#ef476f" stroke-width="2.6"/>
        <path d="M64 40 q-6 2 -9 7" stroke="#4cc9f0" stroke-width="2.6"/>
        <path d="M67 47 q7 -1 9 -8" stroke="#ffd166" stroke-width="2.6"/>
      </g>
      <!-- 흩날리는 조각 (서로 겹치지 않게) -->
      <g>
        <rect x="55" y="13" width="7.5" height="3.4" rx="1.4" transform="rotate(26 58.7 14.7)" fill="#ffd166"/>
        <rect x="72" y="12" width="7.5" height="3.4" rx="1.4" transform="rotate(14 75.7 13.7)" fill="#4cc9f0"/>
        <rect x="41" y="24" width="7" height="3.2" rx="1.4" transform="rotate(-42 44.5 25.6)" fill="#ef476f"/>
        <rect x="84" y="26" width="7" height="3.2" rx="1.4" transform="rotate(-32 87.5 27.6)" fill="#06d6a0"/>
        <circle cx="90" cy="43" r="2.6" fill="#b794f6"/>
        <circle cx="49" cy="16" r="2.4" fill="#4cc9f0"/>
        <circle cx="67" cy="22" r="2.3" fill="#06d6a0"/>
        <circle cx="73" cy="52" r="2.4" fill="#ef476f"/>
        <circle cx="88" cy="54" r="2.2" fill="#ffd166"/>
      </g>
    </svg>`,
  lose: `
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="loseG" x1="28" y1="12" x2="72" y2="90" gradientUnits="userSpaceOnUse">
          <stop stop-color="#ffffff" stop-opacity="0.9"/>
          <stop offset="0.55" stop-color="#eceef5" stop-opacity="0.8"/>
          <stop offset="1" stop-color="#b9bed2" stop-opacity="0.9"/>
        </linearGradient>
      </defs>
      <path d="M50 16c14 16 22 27 22 39a22 22 0 1 1-44 0c0-12 8-23 22-39Z"
        fill="url(#loseG)" stroke="#ffffff" stroke-opacity="0.85" stroke-width="3"/>
      <path d="M42 58c0 7 4 12 10 13" stroke="#8e94ad" stroke-width="4" stroke-linecap="round" fill="none"/>
      <ellipse cx="40" cy="40" rx="6" ry="9" fill="#ffffff" fill-opacity="0.55"/>
    </svg>`,
};

const COVER_COUNT = 4; // 받은 뒷면 디자인 수

// ---- DOM ----
const setupEl = document.getElementById("setup");
const boardEl = document.getElementById("board");
const totalInput = document.getElementById("totalInput");
const winInput = document.getElementById("winInput");
const setupError = document.getElementById("setupError");
const createBtn = document.getElementById("createBtn");
const resetBtn = document.getElementById("resetBtn");
const grid = document.getElementById("cardGrid");
const statusOpened = document.getElementById("statusOpened");
const statusTotal = document.getElementById("statusTotal");
const statusWin = document.getElementById("statusWin");
const dialog = document.getElementById("resultDialog");
const confirmDialog = document.getElementById("confirmDialog");
const confirmCancel = document.getElementById("confirmCancel");
const confirmReset = document.getElementById("confirmReset");
const dialogArt = document.getElementById("dialogArt");
const dialogText = document.getElementById("dialogText");
const dialogClose = document.getElementById("dialogClose");
const dialogParticles = document.getElementById("dialogParticles");

// ---- 상태 ----
let totalWins = 0;
let openedCount = 0;
let winsLeft = 0;

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function showError(msg) {
  setupError.textContent = msg;
  setupError.hidden = false;
}

function buildGame() {
  const total = parseInt(totalInput.value, 10);
  const wins = parseInt(winInput.value, 10);

  if (!Number.isInteger(total) || total < 1) {
    showError("총 개수를 1개 이상 입력해 주세요.");
    return;
  }
  if (total > 100) {
    showError("총 개수는 최대 100개까지 가능해요.");
    return;
  }
  if (!Number.isInteger(wins) || wins < 0) {
    showError("당첨 개수를 0개 이상 입력해 주세요.");
    return;
  }
  if (wins > total) {
    showError("당첨 개수는 총 개수보다 클 수 없어요.");
    return;
  }

  setupError.hidden = true;

  // 결과 배열: 당첨 wins개 + 나머지 꽝, 섞기
  const results = shuffle([
    ...Array(wins).fill("win"),
    ...Array(total - wins).fill("lose"),
  ]);

  totalWins = wins;
  openedCount = 0;
  winsLeft = wins;

  statusTotal.textContent = total;
  updateStatus();

  // 보드를 먼저 보여줘야 실제 배치된 열 수를 잴 수 있다
  setupEl.hidden = true;
  boardEl.hidden = false;

  grid.innerHTML = "";
  const cols = getGridColumnCount();
  const variants = buildVariants(results.length, cols);
  results.forEach((result, i) => {
    grid.appendChild(makeCard(result, variants[i]));
  });
}

// 현재 화면에서 카드가 한 줄에 몇 칸 깔리는지 읽는다
function getGridColumnCount() {
  const tracks = getComputedStyle(grid).gridTemplateColumns;
  if (!tracks || tracks === "none") return 1;
  return tracks.split(" ").filter(Boolean).length;
}

// 뒷면 종류 배치 규칙:
//  · 가로: 좌우로 같은 종류가 붙지 않음
//  · 세로: 같은 종류가 최대 2개까지(3개 연속 금지)
function buildVariants(count, cols) {
  const v = [];
  for (let i = 0; i < count; i++) {
    const exclude = new Set();
    if (i % cols !== 0) exclude.add(v[i - 1]); // 바로 왼쪽 칸
    if (i >= 2 * cols && v[i - cols] === v[i - 2 * cols]) {
      exclude.add(v[i - cols]); // 위 두 칸이 같으면 3연속 방지
    }
    const options = [];
    for (let k = 1; k <= COVER_COUNT; k++) {
      if (!exclude.has(k)) options.push(k);
    }
    v.push(options[Math.floor(Math.random() * options.length)]);
  }
  return v;
}

function makeCard(result, variant) {
  const isWin = result === "win";

  const card = document.createElement("button");
  card.className = "card";
  card.type = "button";
  card.dataset.result = result;
  card.setAttribute("aria-label", "제비 카드 (뒤집기)");

  card.innerHTML = `
    <div class="card__inner">
      <div class="card__face card__cover" data-variant="${variant}">
        <img class="card__cover-img" src="cards/back-${variant}.png" alt=""
             onerror="this.remove()" />
      </div>
      <div class="card__face card__result card__result--${isWin ? "win" : "lose"}">
        <img class="card__result-img" src="cards/front-${isWin ? "lucky" : "unlucky"}.png"
             alt="${isWin ? "당첨" : "꽝"}" />
      </div>
    </div>`;

  card.addEventListener("click", () => flipCard(card, isWin), { once: true });
  return card;
}

function flipCard(card, isWin) {
  if (card.classList.contains("is-flipped")) return;
  card.classList.add("is-flipped");
  card.disabled = true;

  openedCount += 1;
  if (isWin) winsLeft -= 1;
  updateStatus();

  // flip 트랜지션이 끝난 뒤 다이얼로그
  card.querySelector(".card__inner").addEventListener(
    "transitionend",
    () => openDialog(isWin),
    { once: true }
  );
}

function openDialog(isWin) {
  dialogArt.innerHTML = isWin ? ART.win : ART.lose;
  dialogText.textContent = isWin
    ? "축하합니다. 당첨되었어요!"
    : "아쉽지만 꽝이에요ㅠ";
  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  }
  if (isWin) burstConfetti();
}

// 당첨 다이얼로그가 뜰 때 파티클이 사방으로 터졌다 사라진다
function burstConfetti() {
  const colors = ["#ffd166", "#ef476f", "#06d6a0", "#4cc9f0", "#b794f6", "#ffffff"];
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 40; i++) {
    const p = document.createElement("span");
    p.className = "particle";
    const angle = Math.random() * Math.PI * 2;
    const dist = 60 + Math.random() * 90;
    p.style.setProperty("--dx", Math.cos(angle) * dist + "px");
    p.style.setProperty("--dy", Math.sin(angle) * dist + "px");
    p.style.setProperty("--rot", Math.random() * 720 - 360 + "deg");
    p.style.background = colors[i % colors.length];
    p.style.animationDelay = Math.random() * 0.08 + "s";
    if (i % 3 === 0) p.style.borderRadius = "50%";
    frag.appendChild(p);
  }
  dialogParticles.innerHTML = "";
  dialogParticles.appendChild(frag);
  setTimeout(() => {
    dialogParticles.innerHTML = "";
  }, 1200);
}

function updateStatus() {
  statusOpened.textContent = openedCount;
  statusWin.textContent = winsLeft;
}

function resetGame() {
  if (dialog.open) dialog.close();
  boardEl.hidden = true;
  setupEl.hidden = false;
}

createBtn.addEventListener("click", buildGame);
resetBtn.addEventListener("click", () => {
  if (typeof confirmDialog.showModal === "function") confirmDialog.showModal();
});
confirmCancel.addEventListener("click", () => confirmDialog.close());
confirmReset.addEventListener("click", () => {
  confirmDialog.close();
  resetGame();
});
dialogClose.addEventListener("click", () => dialog.close());

// 스크롤이 시작되면 상단 상태바를 양옆으로 살짝 넓힌다
const boardBar = document.querySelector(".board__bar");
window.addEventListener("scroll", () => {
  boardBar.classList.toggle("is-stuck", window.scrollY > 4);
});

// Enter로 만들기
[totalInput, winInput].forEach((input) =>
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") buildGame();
  })
);
