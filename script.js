const userGrid = document.getElementById("user-grid");               // boxes 1–100
const userCardContainer = document.getElementById("user-card-container");
const startBtn = document.getElementById("start-game");
const stopBtn = document.getElementById("stop-game");
const pauseBtn = document.getElementById("pause-game");
const searchInput = document.getElementById("search-user-id");
const searchBtn = document.getElementById("search-user-btn");
const currentNumberDiv = document.getElementById("current-number");

let selectedUsers = []; // user IDs selected by clicking boxes
let gameInterval = null;
let availableNumbers = Array.from({ length: 75 }, (_, i) => i + 1);
let drawnNumbers = [];
let currentNumber = null;
let paused = false;

// ----- helpers -----
function numberToLetter(n) {
  return ["B", "I", "N", "G", "O"][Math.floor((n - 1) / 15)];
}
function numberToColumnIndex(n) {
  return Math.floor((n - 1) / 15); // 1–15 -> 0, 16–30 -> 1, etc.
}

// ----- render 1–100 user boxes -----
function renderUserGrid() {
  userGrid.innerHTML = "";
  for (let i = 1; i <= 100; i++) {
    const box = document.createElement("div");
    box.className = "user-box";
    box.textContent = i;
    box.dataset.id = i;

    box.addEventListener("click", () => {
      const id = parseInt(box.dataset.id, 10);
      if (selectedUsers.includes(id)) {
        selectedUsers = selectedUsers.filter(u => u !== id);
        box.classList.remove("selected");
      } else {
        selectedUsers.push(id);
        box.classList.add("selected");
      }
    });

    userGrid.appendChild(box);
  }
}

// ----- render cards (hidden until searched) -----
function showAllUserCards(filteredUserId = null) {
  userCardContainer.innerHTML = "";

  if (filteredUserId !== null) {
    if (!selectedUsers.includes(filteredUserId)) {
      const placeholder = document.createElement("div");
      placeholder.style.margin = "10px";
      placeholder.innerHTML = `<h4>User ID: ${filteredUserId} (not added)</h4>`;
      userCardContainer.appendChild(placeholder);
      return;
    }

    const user = cards.find(c => c.id === filteredUserId);
    if (!user) return;

    const wrap = document.createElement("div");
    wrap.style.display = "inline-block";
    wrap.style.margin = "10px";

    const title = document.createElement("h4");
    title.textContent = `User ID: ${filteredUserId}`;
    wrap.appendChild(title);

    const table = document.createElement("table");
    table.setAttribute("data-user-id", String(filteredUserId));

    // Header B I N G O
    const header = document.createElement("tr");
    ["B", "I", "N", "G", "O"].forEach(letter => {
      const th = document.createElement("th");
      th.textContent = letter;
      header.appendChild(th);
    });
    table.appendChild(header);

    for (let row = 0; row < 5; row++) {
      const tr = document.createElement("tr");
      for (let col = 0; col < 5; col++) {
        const value = user.numbers[col][row];
        const td = document.createElement("td");
        td.textContent = value === 0 ? "FREE" : value;

        if (value !== 0 && drawnNumbers.includes(value)) {
          td.classList.add("blue");
        }

        tr.appendChild(td);
      }
      table.appendChild(tr);
    }

    wrap.appendChild(table);
    userCardContainer.appendChild(wrap);
  }
}

// ----- search -----
searchBtn.addEventListener("click", () => {
  const id = parseInt(searchInput.value, 10);
  if (isNaN(id) || id < 1 || id > 100) return alert("Enter a valid User ID (1–100).");
  showAllUserCards(id);
});

// ----- start / pause / stop -----
startBtn.addEventListener("click", () => {
  drawnNumbers = [];
  availableNumbers = Array.from({ length: 75 }, (_, i) => i + 1);
  currentNumber = null;
  currentNumberDiv.textContent = "Waiting...";
  if (gameInterval) clearInterval(gameInterval);
  paused = false;
  pauseBtn.textContent = "Pause";
  startRandomDraw();
});

pauseBtn.addEventListener("click", () => {
  if (gameInterval) {
    clearInterval(gameInterval);
    gameInterval = null;
    paused = true;
    pauseBtn.textContent = "Resume";
  } else if (paused) {
    paused = false;
    pauseBtn.textContent = "Pause";
    startRandomDraw();
  }
});

stopBtn.addEventListener("click", () => {
  if (gameInterval) clearInterval(gameInterval);
  gameInterval = null;
  paused = false;
  pauseBtn.textContent = "Pause";
  drawnNumbers = [];
  currentNumber = null;
  currentNumberDiv.textContent = "Waiting...";
  document.querySelectorAll(".user-box").forEach(b => b.classList.remove("active"));
});

// ----- drawing logic (ONLY ONE CELL MARKED) -----
function startRandomDraw() {
  gameInterval = setInterval(() => {
    if (availableNumbers.length === 0) {
      clearInterval(gameInterval);
      alert("All numbers drawn!");
      return;
    }
    const idx = Math.floor(Math.random() * availableNumbers.length);
    currentNumber = availableNumbers.splice(idx, 1)[0];
    drawnNumbers.push(currentNumber);

    const letter = numberToLetter(currentNumber);
    currentNumberDiv.textContent = `${letter}${currentNumber}`;

    selectedUsers.forEach(uid => {
      const user = cards.find(c => c.id === uid);
      if (!user) return;

      const colIdx = numberToColumnIndex(currentNumber);
      const column = user.numbers[colIdx];
      const rowIdx = column.findIndex(n => n === currentNumber);

      if (rowIdx !== -1) {
        const table = document.querySelector(`table[data-user-id='${uid}']`);
        if (table) {
          const cell = table.rows[rowIdx + 1].cells[colIdx];
          cell.classList.add("blue");
        }

        const box = document.querySelector(`.user-box[data-id='${uid}']`);
        if (box) {
          box.classList.add("active");
          setTimeout(() => box.classList.remove("active"), 600);
        }
      }
    });
  }, 2000);
}

// ----- init -----
renderUserGrid();
