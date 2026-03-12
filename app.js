/* ====================================
   Windows 3.1 Simulator - Main App
   ==================================== */

const OLLAMA_API = "http://localhost:8008";

// ============ BOOT SEQUENCE ============
(function bootSequence() {
  const fill = document.querySelector(".boot-bar-fill");
  const text = document.querySelector(".boot-text");
  const msgs = [
    "Loading HIMEM.SYS...",
    "Loading EMM386.EXE...",
    "Loading SMARTDRV.EXE...",
    "Starting Windows 3.1...",
    "Loading Program Manager...",
    "Initializing Ollama...",
    "Ready.",
  ];
  let progress = 0;
  let msgIdx = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 18 + 5;
    if (progress >= 100) progress = 100;
    fill.style.width = progress + "%";
    if (msgIdx < msgs.length && progress > (msgIdx + 1) * (100 / msgs.length)) {
      text.textContent = msgs[msgIdx];
      msgIdx++;
    }
    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        document.getElementById("boot-screen").classList.add("hidden");
        document.getElementById("desktop").classList.remove("hidden");
        initDesktop();
      }, 400);
    }
  }, 120);
})();

// ============ STATE ============
let zCounter = 100;
let activeWindow = null;
let dragState = null;
let resizeState = null;
const openWindows = {};

// ============ DESKTOP INIT ============
function initDesktop() {
  // Add attribution footer
  const footer = document.createElement("div");
  footer.className = "win31-footer";
  footer.innerHTML = "<a href= </a>";
  document.getElementById("desktop").appendChild(footer);

  // Make Program Manager active
  setActiveWindow("program-manager");

  // Setup drag/resize
  document.addEventListener("mousedown", onGlobalMouseDown);
  document.addEventListener("mousemove", onGlobalMouseMove);
  document.addEventListener("mouseup", onGlobalMouseUp);

  // Close dropdowns on click outside
  document.addEventListener("click", (e) => {
    if (
      !e.target.closest(".menu-item") &&
      !e.target.closest(".dropdown-menu")
    ) {
      closeDropdowns();
    }
  });

  // Keyboard
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDropdowns();
  });

  // Right-click prevention (authentic Win 3.1 = no right click)
  document.addEventListener("contextmenu", (e) => {
    // Allow right-click only in minesweeper for flagging
    if (e.target.closest(".mine-cell")) return;
    e.preventDefault();
  });
}

// ============ WINDOW MANAGEMENT ============
function setActiveWindow(id) {
  // Deactivate all
  document.querySelectorAll(".window").forEach((w) => {
    const tb = w.querySelector(".title-bar");
    if (tb) tb.classList.add("inactive");
  });
  // Activate target
  const win = document.getElementById(id);
  if (win) {
    const tb = win.querySelector(".title-bar");
    if (tb) tb.classList.remove("inactive");
    win.style.zIndex = ++zCounter;
    activeWindow = id;
  }
}

function focusWindow(id) {
  setActiveWindow(id);
}

function minimizeWindow(id) {
  const win = document.getElementById(id);
  if (!win) return;
  win.classList.add("hidden");
  // Add to minimized tray
  const tray = document.getElementById("minimized-tray");
  const title = win.querySelector(".title-bar-text")?.textContent || id;
  const icon = document.createElement("div");
  icon.className = "minimized-icon";
  icon.dataset.windowId = id;
  icon.innerHTML = `<span>${title}</span>`;
  icon.onclick = () => restoreWindow(id);
  tray.appendChild(icon);
}

function restoreWindow(id) {
  const win = document.getElementById(id);
  if (!win) return;
  win.classList.remove("hidden");
  setActiveWindow(id);
  // Remove from tray
  const trayIcon = document.querySelector(
    `.minimized-icon[data-window-id="${id}"]`,
  );
  if (trayIcon) trayIcon.remove();
}

function maximizeWindow(id) {
  const win = document.getElementById(id);
  if (!win) return;
  if (win.classList.contains("maximized")) {
    // Restore
    win.classList.remove("maximized");
    if (win._savedPos) {
      win.style.top = win._savedPos.top;
      win.style.left = win._savedPos.left;
      win.style.width = win._savedPos.width;
      win.style.height = win._savedPos.height;
    }
  } else {
    // Save and maximize
    win._savedPos = {
      top: win.style.top,
      left: win.style.left,
      width: win.style.width,
      height: win.style.height,
    };
    win.classList.add("maximized");
  }
  setActiveWindow(id);
}

function closeWindow(id) {
  const win = document.getElementById(id);
  if (!win) return;
  win.classList.add("hidden");
  delete openWindows[id];
  // Remove from tray
  const trayIcon = document.querySelector(
    `.minimized-icon[data-window-id="${id}"]`,
  );
  if (trayIcon) trayIcon.remove();
}

// ============ GROUP MANAGEMENT ============
function minimizeGroup(id) {
  const group = document.getElementById(id);
  if (!group) return;
  group.classList.add("minimized-group");
}

function restoreGroup(id) {
  const group = document.getElementById(id);
  if (!group) return;
  group.classList.remove("minimized-group");
}

// ============ DRAG & RESIZE ============
function onGlobalMouseDown(e) {
  // Check if clicking on a title bar for drag
  const titleBar = e.target.closest(".title-bar[data-window]");
  if (
    titleBar &&
    !e.target.closest(".win-btn") &&
    !e.target.closest(".system-menu-btn")
  ) {
    const winId = titleBar.dataset.window;
    const win = document.getElementById(winId);
    if (!win || win.classList.contains("maximized")) return;
    setActiveWindow(winId);
    const rect = win.getBoundingClientRect();
    dragState = {
      win,
      startX: e.clientX,
      startY: e.clientY,
      origLeft: rect.left,
      origTop: rect.top,
    };
    e.preventDefault();
    return;
  }

  // Check if clicking on a window to focus
  const winEl = e.target.closest(".window[data-id]");
  if (winEl) {
    setActiveWindow(winEl.dataset.id);
  }
}

function onGlobalMouseMove(e) {
  if (dragState) {
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;
    dragState.win.style.left = dragState.origLeft + dx + "px";
    dragState.win.style.top = dragState.origTop + dy + "px";
    e.preventDefault();
  }
}

function onGlobalMouseUp() {
  dragState = null;
  resizeState = null;
}

// ============ DROPDOWN MENUS ============
function showDropdown(e, menuId) {
  closeDropdowns();
  const menuEl = e.target.closest(".menu-item");
  const rect = menuEl.getBoundingClientRect();

  const dd = document.createElement("div");
  dd.className = "dropdown-menu";
  dd.id = "active-dropdown";

  const menus = {
    "pm-file": [
      { label: "New...", disabled: true },
      { label: "Open", action: () => {} },
      { sep: true },
      { label: "Move...", disabled: true },
      { label: "Copy...", disabled: true },
      { label: "Delete", disabled: true },
      { sep: true },
      { label: "Properties...", disabled: true },
      { sep: true },
      { label: "Run...", disabled: true },
      { sep: true },
      { label: "Exit Windows", action: () => showExitDialog() },
    ],
    "pm-options": [
      { label: "Auto Arrange", disabled: true },
      { label: "Minimize on Use", disabled: true },
      { label: "Save Settings on Exit", disabled: true },
    ],
    "pm-window": [
      { label: "Cascade", disabled: true },
      { label: "Tile", disabled: true },
      { label: "Arrange Icons", disabled: true },
    ],
    "pm-help": [
      { label: "Contents", disabled: true },
      { sep: true },
      { label: "About Program Manager...", action: () => showAboutDialog() },
    ],
    "notepad-file": [
      {
        label: "New",
        action: () => {
          document.getElementById("notepad-textarea").value = "";
        },
      },
      { label: "Open...", disabled: true },
      { label: "Save", disabled: true },
      { label: "Save As...", disabled: true },
      { sep: true },
      { label: "Print...", disabled: true },
      { sep: true },
      { label: "Exit", action: () => closeWindow("notepad-window") },
    ],
    "notepad-edit": [
      { label: "Undo", disabled: true },
      { sep: true },
      { label: "Cut", disabled: true },
      { label: "Copy", disabled: true },
      { label: "Paste", disabled: true },
      { label: "Delete", disabled: true },
      { sep: true },
      {
        label: "Select All",
        action: () => {
          document.getElementById("notepad-textarea")?.select();
        },
      },
      { label: "Time/Date", action: () => insertDateTime() },
    ],
    "notepad-search": [
      { label: "Find...", disabled: true },
      { label: "Find Next", disabled: true },
    ],
    "notepad-help": [
      { label: "Contents", disabled: true },
      { sep: true },
      { label: "About Notepad...", disabled: true },
    ],
    "mine-game": [
      { label: "New", action: () => initMinesweeper() },
      { sep: true },
      {
        label: "Beginner",
        action: () => {
          mineConfig = { rows: 9, cols: 9, mines: 10 };
          initMinesweeper();
        },
      },
      {
        label: "Intermediate",
        action: () => {
          mineConfig = { rows: 16, cols: 16, mines: 40 };
          initMinesweeper();
        },
      },
      { sep: true },
      { label: "Exit", action: () => closeWindow("minesweeper-window") },
    ],
    "mine-help": [
      { label: "Contents", disabled: true },
      { sep: true },
      { label: "About Minesweeper...", disabled: true },
    ],
  };

  const items = menus[menuId] || [];
  items.forEach((item) => {
    if (item.sep) {
      dd.innerHTML += '<div class="dropdown-separator"></div>';
    } else {
      const cls = item.disabled ? "dropdown-item disabled" : "dropdown-item";
      const el = document.createElement("div");
      el.className = cls;
      el.textContent = item.label;
      if (item.action && !item.disabled) {
        el.onclick = () => {
          closeDropdowns();
          item.action();
        };
      }
      dd.appendChild(el);
    }
  });

  dd.style.top = rect.bottom + "px";
  dd.style.left = rect.left + "px";
  document.body.appendChild(dd);
}

function closeDropdowns() {
  document.querySelectorAll(".dropdown-menu").forEach((d) => d.remove());
}

// ============ SYSTEM MENU ============
function showSystemMenu(e, winId) {
  e.stopPropagation();
  closeDropdowns();
  const btn = e.target;
  const rect = btn.getBoundingClientRect();
  const dd = document.createElement("div");
  dd.className = "dropdown-menu";

  const items = [
    { label: "Restore", action: () => restoreWindow(winId) },
    { label: "Move", disabled: true },
    { label: "Size", disabled: true },
    { label: "Minimize", action: () => minimizeWindow(winId) },
    { label: "Maximize", action: () => maximizeWindow(winId) },
    { sep: true },
    { label: "Close        Alt+F4", action: () => closeWindow(winId) },
  ];

  items.forEach((item) => {
    if (item.sep) {
      dd.innerHTML += '<div class="dropdown-separator"></div>';
    } else {
      const cls = item.disabled ? "dropdown-item disabled" : "dropdown-item";
      const el = document.createElement("div");
      el.className = cls;
      el.textContent = item.label;
      if (item.action)
        el.onclick = () => {
          closeDropdowns();
          item.action();
        };
      dd.appendChild(el);
    }
  });

  dd.style.top = rect.bottom + "px";
  dd.style.left = rect.left + "px";
  document.body.appendChild(dd);
}

// ============ OPEN APPS ============
function openApp(app) {
  switch (app) {
    case "ollama":
      openOllama();
      break;
    case "notepad":
      openNotepad();
      break;
    case "calculator":
      openCalculator();
      break;
    case "minesweeper":
      openMinesweeper();
      break;
  }
}

// ============ OLLAMA ============
async function openOllama() {
  if (document.getElementById("ollama-window")) {
    const w = document.getElementById("ollama-window");
    w.classList.remove("hidden");
    setActiveWindow("ollama-window");
    return;
  }

  const models = await fetchOllamaModels();

  const win = createWindow(
    "ollama-window",
    "Ollama",
    600,
    480,
    80,
    40,
  );
  win.innerHTML = `
    <div class="title-bar" data-window="ollama-window">
      <div class="title-bar-left">
        <button class="system-menu-btn" onclick="showSystemMenu(event, 'ollama-window')">-</button>
        <span class="title-bar-text">Ollama</span>
      </div>
      <div class="title-bar-controls">
        <button class="win-btn minimize-btn" onclick="minimizeWindow('ollama-window')">▼</button>
        <button class="win-btn maximize-btn" onclick="maximizeWindow('ollama-window')">▲</button>
      </div>
    </div>
    <div class="menu-bar">
      <span class="menu-item"><u>F</u>ile</span>
      <span class="menu-item"><u>E</u>dit</span>
      <span class="menu-item"><u>H</u>elp</span>
    </div>
    <div class="window-body ollama-app">
      <div class="ollama-header">
        <div class="ollama-header-title">OLLAMA</div>
        <div class="ollama-header-subtitle">Local AI at your fingertips.</div>
      </div>
      <div class="ollama-toolbar">
        <div class="ollama-model-select">
          <label>Model:</label>
          <select id="ollama-model" class="win-input">
            ${models.map(m => `<option value="${m.name}">${m.name}</option>`).join('')}
          </select>
        </div>
        <div class="ollama-search-row">
          <input type="text" class="win-input" id="ollama-input" placeholder="Ask me anything..." onkeydown="if(event.key==='Enter')askOllama()">
          <button class="win-button default" onclick="askOllama()">Ask</button>
        </div>
      </div>
      <div class="ollama-results" id="ollama-results">
        <div class="ollama-welcome">
          <div class="ollama-welcome-logo">
            <svg viewBox="0 0 64 64" width="64" height="64">
              <rect x="2" y="2" width="60" height="60" fill="#000080" stroke="#C0C0C0" stroke-width="2" rx="2"/>
              <text x="32" y="44" text-anchor="middle" fill="#fff" font-size="28" font-weight="bold" font-family="monospace">O</text>
              <line x1="14" y1="52" x2="50" y2="52" stroke="#00FFFF" stroke-width="3"/>
            </svg>
          </div>
          <h2>Welcome to Ollama</h2>
          <p>Type your question in the search box above and click "Ask" to get an answer powered by local AI.</p>
          <p style="margin-top:8px; font-size:10px; color:#808080">Ollama for Windows 3.1<br>Version 1.0</p>
        </div>
      </div>
      <div class="ollama-status">
        <span id="ollama-status">Ready</span>
        <span id="ollama-model-display">Local Model</span>
      </div>
    </div>
  `;
  document.getElementById("desktop").appendChild(win);
  setActiveWindow("ollama-window");
  document.getElementById("ollama-input").focus();
}

async function fetchOllamaModels() {
  try {
    const resp = await fetch(`${OLLAMA_API}/api/models`);
    if (!resp.ok) throw new Error("Failed to fetch models");
    const data = await resp.json();
    return (data.models || []).map(m => ({ name: m }));
  } catch (e) {
    console.error("Failed to fetch Ollama models:", e);
    return [{ name: "llama3.1" }];
  }
}

async function askOllama() {
  const input = document.getElementById("ollama-input");
  const results = document.getElementById("ollama-results");
  const status = document.getElementById("ollama-status");
  const modelSelect = document.getElementById("ollama-model");
  const query = input.value.trim();
  if (!query) return;

  results.innerHTML = "";
  status.textContent = "Generating...";
  document.body.classList.add("waiting");

  try {
    const resp = await fetch(`${OLLAMA_API}/api/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: query,
        model: modelSelect.value
      }),
    });

    if (!resp.ok) throw new Error("Server error: " + resp.status);

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let fullText = "";

    const cursor = document.createElement("span");
    cursor.className = "cursor";
    results.appendChild(cursor);

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          try {
            const data = JSON.parse(line.slice(6));
            if (data.text) {
              fullText += data.text;
              cursor.insertAdjacentText("beforebegin", data.text);
              results.scrollTop = results.scrollHeight;
              status.textContent = "Generating...";
            }
            if (data.done) {
              status.textContent = `Done - ${fullText.length} characters`;
            }
          } catch (e) {}
        }
      }
    }
    cursor.remove();
    if (!fullText) {
      results.innerHTML =
        '<div class="ollama-error">No response received.</div>';
    }
    status.textContent = `Done - ${fullText.length} chars`;
  } catch (err) {
    results.innerHTML = `<div class="ollama-error">Error: ${err.message}<br><br>Make sure Ollama is running locally on port 11434.</div>`;
    status.textContent = "Error";
  } finally {
    document.body.classList.remove("waiting");
  }
}

// ============ NOTEPAD ============
function openNotepad() {
  if (document.getElementById("notepad-window")) {
    document.getElementById("notepad-window").classList.remove("hidden");
    setActiveWindow("notepad-window");
    return;
  }
  const win = createWindow(
    "notepad-window",
    "Notepad - (Untitled)",
    500,
    380,
    120,
    60,
  );
  win.innerHTML = `
    <div class="title-bar" data-window="notepad-window">
      <div class="title-bar-left">
        <button class="system-menu-btn" onclick="showSystemMenu(event, 'notepad-window')">-</button>
        <span class="title-bar-text">Notepad - (Untitled)</span>
      </div>
      <div class="title-bar-controls">
        <button class="win-btn minimize-btn" onclick="minimizeWindow('notepad-window')">▼</button>
        <button class="win-btn maximize-btn" onclick="maximizeWindow('notepad-window')">▲</button>
      </div>
    </div>
    <div class="menu-bar">
      <span class="menu-item" onclick="showDropdown(event, 'notepad-file')"><u>F</u>ile</span>
      <span class="menu-item" onclick="showDropdown(event, 'notepad-edit')"><u>E</u>dit</span>
      <span class="menu-item" onclick="showDropdown(event, 'notepad-search')"><u>S</u>earch</span>
      <span class="menu-item" onclick="showDropdown(event, 'notepad-help')"><u>H</u>elp</span>
    </div>
    <div class="window-body notepad-body">
      <textarea class="win-textarea" id="notepad-textarea" spellcheck="false"></textarea>
    </div>
  `;
  document.getElementById("desktop").appendChild(win);
  setActiveWindow("notepad-window");
  document.getElementById("notepad-textarea").focus();
}

function insertDateTime() {
  const ta = document.getElementById("notepad-textarea");
  if (!ta) return;
  const now = new Date();
  const str = now.toLocaleTimeString() + " " + now.toLocaleDateString();
  const start = ta.selectionStart;
  ta.value = ta.value.slice(0, start) + str + ta.value.slice(ta.selectionEnd);
  ta.selectionStart = ta.selectionEnd = start + str.length;
  ta.focus();
}

// ============ CALCULATOR ============
let calcDisplay = "0";
let calcPrev = null;
let calcOp = null;
let calcReset = false;

function openCalculator() {
  if (document.getElementById("calculator-window")) {
    document.getElementById("calculator-window").classList.remove("hidden");
    setActiveWindow("calculator-window");
    return;
  }
  const win = createWindow(
    "calculator-window",
    "Calculator",
    260,
    320,
    180,
    80,
  );
  win.style.resize = "none";
  win.innerHTML = `
    <div class="title-bar" data-window="calculator-window">
      <div class="title-bar-left">
        <button class="system-menu-btn" onclick="showSystemMenu(event, 'calculator-window')">-</button>
        <span class="title-bar-text">Calculator</span>
      </div>
      <div class="title-bar-controls">
        <button class="win-btn minimize-btn" onclick="minimizeWindow('calculator-window')">▼</button>
        <button class="win-btn maximize-btn" onclick="maximizeWindow('calculator-window')">▲</button>
      </div>
    </div>
    <div class="menu-bar">
      <span class="menu-item"><u>E</u>dit</span>
      <span class="menu-item"><u>V</u>iew</span>
      <span class="menu-item"><u>H</u>elp</span>
    </div>
    <div class="window-body calc-body">
      <div class="calc-display" id="calc-display">0</div>
      <div class="calc-buttons">
        <button class="calc-btn" onclick="calcClear()">C</button>
        <button class="calc-btn" onclick="calcClearEntry()">CE</button>
        <button class="calc-btn" onclick="calcBackspace()">⌫</button>
        <button class="calc-btn op" onclick="calcOperation('/')">÷</button>
        <button class="calc-btn" onclick="calcDigit('7')">7</button>
        <button class="calc-btn" onclick="calcDigit('8')">8</button>
        <button class="calc-btn" onclick="calcDigit('9')">9</button>
        <button class="calc-btn op" onclick="calcOperation('*')">×</button>
        <button class="calc-btn" onclick="calcDigit('4')">4</button>
        <button class="calc-btn" onclick="calcDigit('5')">5</button>
        <button class="calc-btn" onclick="calcDigit('6')">6</button>
        <button class="calc-btn op" onclick="calcOperation('-')">−</button>
        <button class="calc-btn" onclick="calcDigit('1')">1</button>
        <button class="calc-btn" onclick="calcDigit('2')">2</button>
        <button class="calc-btn" onclick="calcDigit('3')">3</button>
        <button class="calc-btn op" onclick="calcOperation('+')">+</button>
        <button class="calc-btn wide" onclick="calcDigit('0')">0</button>
        <button class="calc-btn" onclick="calcDot()">.</button>
        <button class="calc-btn op" onclick="calcEquals()">=</button>
      </div>
    </div>
  `;
  document.getElementById("desktop").appendChild(win);
  setActiveWindow("calculator-window");
}

function updateCalcDisplay() {
  document.getElementById("calc-display").textContent = calcDisplay;
}

function calcDigit(d) {
  if (calcReset) {
    calcDisplay = "0";
    calcReset = false;
  }
  if (calcDisplay === "0" && d !== ".") calcDisplay = d;
  else calcDisplay += d;
  updateCalcDisplay();
}

function calcDot() {
  if (calcReset) {
    calcDisplay = "0";
    calcReset = false;
  }
  if (!calcDisplay.includes(".")) calcDisplay += ".";
  updateCalcDisplay();
}

function calcClear() {
  calcDisplay = "0";
  calcPrev = null;
  calcOp = null;
  calcReset = false;
  updateCalcDisplay();
}

function calcClearEntry() {
  calcDisplay = "0";
  updateCalcDisplay();
}

function calcBackspace() {
  calcDisplay = calcDisplay.length > 1 ? calcDisplay.slice(0, -1) : "0";
  updateCalcDisplay();
}

function calcOperation(op) {
  if (calcOp && !calcReset) calcEquals();
  calcPrev = parseFloat(calcDisplay);
  calcOp = op;
  calcReset = true;
}

function calcEquals() {
  if (calcOp === null || calcPrev === null) return;
  const cur = parseFloat(calcDisplay);
  let result;
  switch (calcOp) {
    case "+":
      result = calcPrev + cur;
      break;
    case "-":
      result = calcPrev - cur;
      break;
    case "*":
      result = calcPrev * cur;
      break;
    case "/":
      result = cur === 0 ? "Error" : calcPrev / cur;
      break;
  }
  calcDisplay =
    typeof result === "number"
      ? String(parseFloat(result.toFixed(10)))
      : result;
  calcOp = null;
  calcPrev = null;
  calcReset = true;
  updateCalcDisplay();
}

// ============ MINESWEEPER ============
let mineConfig = { rows: 9, cols: 9, mines: 10 };
let mineGrid = [];
let mineRevealed = [];
let mineFlags = [];
let mineGameOver = false;
let mineFirstClick = true;
let mineTimer = 0;
let mineTimerInterval = null;
let mineFlagsCount = 0;

function openMinesweeper() {
  if (document.getElementById("minesweeper-window")) {
    document.getElementById("minesweeper-window").classList.remove("hidden");
    setActiveWindow("minesweeper-window");
    return;
  }
  const win = createWindow(
    "minesweeper-window",
    "Minesweeper",
    "auto",
    "auto",
    200,
    30,
  );
  win.innerHTML = `
    <div class="title-bar" data-window="minesweeper-window">
      <div class="title-bar-left">
        <button class="system-menu-btn" onclick="showSystemMenu(event, 'minesweeper-window')">-</button>
        <span class="title-bar-text">Minesweeper</span>
      </div>
      <div class="title-bar-controls">
        <button class="win-btn minimize-btn" onclick="minimizeWindow('minesweeper-window')">▼</button>
        <button class="win-btn maximize-btn" onclick="maximizeWindow('minesweeper-window')">▲</button>
      </div>
    </div>
    <div class="menu-bar">
      <span class="menu-item" onclick="showDropdown(event, 'mine-game')"><u>G</u>ame</span>
      <span class="menu-item" onclick="showDropdown(event, 'mine-help')"><u>H</u>elp</span>
    </div>
    <div class="window-body mine-body" id="mine-body">
    </div>
  `;
  document.getElementById("desktop").appendChild(win);
  setActiveWindow("minesweeper-window");
  initMinesweeper();
}

function initMinesweeper() {
  const { rows, cols, mines } = mineConfig;
  mineGrid = Array.from({ length: rows }, () => Array(cols).fill(0));
  mineRevealed = Array.from({ length: rows }, () => Array(cols).fill(false));
  mineFlags = Array.from({ length: rows }, () => Array(cols).fill(false));
  mineGameOver = false;
  mineFirstClick = true;
  mineTimer = 0;
  mineFlagsCount = 0;
  if (mineTimerInterval) clearInterval(mineTimerInterval);
  mineTimerInterval = null;

  const body = document.getElementById("mine-body");
  if (!body) return;
  body.innerHTML = `
    <div class="mine-header">
      <div class="mine-counter" id="mine-count">${String(mines).padStart(3, "0")}</div>
      <button class="mine-face-btn" id="mine-face" onclick="initMinesweeper()">😊</button>
      <div class="mine-counter" id="mine-timer">000</div>
    </div>
    <div class="mine-grid" id="mine-grid" style="grid-template-columns: repeat(${cols}, 22px);">
    </div>
  `;

  const grid = document.getElementById("mine-grid");
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = document.createElement("div");
      cell.className = "mine-cell";
      cell.dataset.row = r;
      cell.dataset.col = c;
      cell.addEventListener("click", () => mineClick(r, c));
      cell.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        mineRightClick(r, c);
      });
      grid.appendChild(cell);
    }
  }
}

function placeMines(safeR, safeC) {
  const { rows, cols, mines } = mineConfig;
  let placed = 0;
  while (placed < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    if (mineGrid[r][c] === -1) continue;
    if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
    mineGrid[r][c] = -1;
    placed++;
  }
  // Calculate numbers
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (mineGrid[r][c] === -1) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr,
            nc = c + dc;
          if (
            nr >= 0 &&
            nr < rows &&
            nc >= 0 &&
            nc < cols &&
            mineGrid[nr][nc] === -1
          )
            count++;
        }
      }
      mineGrid[r][c] = count;
    }
  }
}

function mineClick(r, c) {
  if (mineGameOver || mineFlags[r][c] || mineRevealed[r][c]) return;
  if (mineFirstClick) {
    mineFirstClick = false;
    placeMines(r, c);
    mineTimerInterval = setInterval(() => {
      mineTimer++;
      document.getElementById("mine-timer").textContent = String(
        Math.min(mineTimer, 999),
      ).padStart(3, "0");
    }, 1000);
  }
  if (mineGrid[r][c] === -1) {
    // Game over - boom
    mineGameOver = true;
    clearInterval(mineTimerInterval);
    document.getElementById("mine-face").textContent = "😵";
    revealAllMines(r, c);
    return;
  }
  revealCell(r, c);
  checkWin();
}

function mineRightClick(r, c) {
  if (mineGameOver || mineRevealed[r][c]) return;
  const cell = document.querySelector(
    `.mine-cell[data-row="${r}"][data-col="${c}"]`,
  );
  if (mineFlags[r][c]) {
    mineFlags[r][c] = false;
    mineFlagsCount--;
    cell.textContent = "";
    cell.classList.remove("flagged");
  } else {
    mineFlags[r][c] = true;
    mineFlagsCount++;
    cell.textContent = "🚩";
    cell.classList.add("flagged");
  }
  document.getElementById("mine-count").textContent = String(
    Math.max(0, mineConfig.mines - mineFlagsCount),
  ).padStart(3, "0");
}

function revealCell(r, c) {
  const { rows, cols } = mineConfig;
  if (r < 0 || r >= rows || c < 0 || c >= cols) return;
  if (mineRevealed[r][c] || mineFlags[r][c]) return;
  mineRevealed[r][c] = true;
  const cell = document.querySelector(
    `.mine-cell[data-row="${r}"][data-col="${c}"]`,
  );
  cell.classList.add("revealed");
  if (mineGrid[r][c] > 0) {
    cell.textContent = mineGrid[r][c];
    cell.dataset.num = mineGrid[r][c];
  } else if (mineGrid[r][c] === 0) {
    // Flood fill
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        revealCell(r + dr, c + dc);
      }
    }
  }
}

function revealAllMines(hitR, hitC) {
  const { rows, cols } = mineConfig;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (mineGrid[r][c] === -1) {
        const cell = document.querySelector(
          `.mine-cell[data-row="${r}"][data-col="${c}"]`,
        );
        cell.classList.add("revealed");
        cell.textContent = "💣";
        if (r === hitR && c === hitC) cell.classList.add("exploded");
      }
    }
  }
}

function checkWin() {
  const { rows, cols, mines } = mineConfig;
  let revealedCount = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (mineRevealed[r][c]) revealedCount++;
    }
  }
  if (revealedCount === rows * cols - mines) {
    mineGameOver = true;
    clearInterval(mineTimerInterval);
    document.getElementById("mine-face").textContent = "😎";
  }
}

// ============ DIALOGS ============
function showAboutDialog() {
  const d = document.getElementById("about-dialog");
  d.classList.remove("hidden");
  setActiveWindow("about-dialog");
}

function closeDialog(id) {
  document.getElementById(id).classList.add("hidden");
}

function showExitDialog() {
  // Create a simple "are you sure" dialog
  if (document.getElementById("exit-dialog")) {
    document.getElementById("exit-dialog").classList.remove("hidden");
    return;
  }
  const dlg = document.createElement("div");
  dlg.className = "window dialog";
  dlg.id = "exit-dialog";
  dlg.dataset.id = "exit-dialog";
  dlg.style.cssText =
    "top:50%;left:50%;transform:translate(-50%,-50%);width:300px;z-index:9999";
  dlg.innerHTML = `
    <div class="title-bar" data-window="exit-dialog">
      <div class="title-bar-left">
        <span class="title-bar-text">Exit Windows</span>
      </div>
    </div>
    <div class="window-body dialog-body" style="text-align:center;padding:20px;">
      <p style="margin-bottom:4px;font-size:13px;">This will end your Windows session.</p>
      <p style="margin-bottom:16px;font-size:11px;color:#808080;">Are you sure you want to exit?</p>
      <div class="dialog-buttons">
        <button class="win-button default" onclick="doExit()">OK</button>
        <button class="win-button" onclick="closeDialog('exit-dialog')">Cancel</button>
      </div>
    </div>
  `;
  document.getElementById("desktop").appendChild(dlg);
}

function doExit() {
  document.getElementById("desktop").classList.add("hidden");
  const bsod = document.createElement("div");
  bsod.style.cssText =
    'position:fixed;inset:0;background:#000;display:flex;align-items:center;justify-content:center;z-index:99999;font-family:"Courier New",monospace;color:#C0C0C0;font-size:16px;text-align:center;padding:40px;';
  bsod.innerHTML = `
    <div>
      <p style="margin-bottom:20px;">It is now safe to turn off your computer.</p>
      <p style="font-size:12px;color:#808080;margin-top:30px;">(Click anywhere to restart)</p>
    </div>
  `;
  document.body.appendChild(bsod);
  bsod.onclick = () => location.reload();
}

// ============ WINDOW FACTORY ============
function createWindow(id, title, width, height, left, top) {
  const win = document.createElement("div");
  win.className = "window";
  win.id = id;
  win.dataset.id = id;
  if (width !== "auto") win.style.width = width + "px";
  if (height !== "auto") win.style.height = height + "px";
  win.style.left = left + "px";
  win.style.top = top + "px";
  win.style.zIndex = ++zCounter;
  openWindows[id] = true;
  return win;
}
