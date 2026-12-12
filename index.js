const MIN_DICE = 1;
const MAX_DICE = 20;
const ROLL_DURATION_MS = 850;
const ROLL_FRAME_MS = 85;
const MAX_HISTORY_ITEMS = 100;
const THEME_STORAGE_KEY = "dice-roller-theme";
const HISTORY_STORAGE_KEY = "dice-roller-history";

let history = loadHistory();
let isRolling = false;
let rollTimerId = null;
let rollIntervalId = null;

const rollForm = document.getElementById("rollForm");
const diceInput = document.getElementById("DiceInput");
const decreaseDiceBtn = document.getElementById("decreaseDice");
const increaseDiceBtn = document.getElementById("increaseDice");
const dicePresets = document.getElementById("dicePresets");
const rollButton = document.getElementById("rollButton");
const diceResult = document.getElementById("DiceResult");
const rollSummary = document.getElementById("rollSummary");
const diceImage = document.getElementById("DiceImage");
const diceHistory = document.getElementById("DiceHistory");
const sessionStats = document.getElementById("sessionStats");
const copyHistoryButton = document.getElementById("copyHistoryButton");
const clearHistoryButton = document.getElementById("clearHistoryButton");
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeLabel = document.getElementById("themeLabel");

function loadHistory() {
    try {
        const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
        if (!raw) {
            return [];
        }
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            return [];
        }
        return parsed.filter(
            (entry) =>
                entry &&
                Array.isArray(entry.values) &&
                entry.values.length > 0 &&
                typeof entry.total === "number"
        );
    } catch {
        return [];
    }
}

function saveHistory() {
    try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
        // Ignore storage quota errors cleanly
    }
}

function getInitialTheme() {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") {
        return saved;
    }
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
}

function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    themeIcon.textContent = isDark ? "☀️" : "🌙";
    themeLabel.textContent = isDark ? "Light" : "Dark";
    themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
}

function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem(THEME_STORAGE_KEY, next);
}

function syncPresetChips(value) {
    const chips = dicePresets.querySelectorAll(".chip");
    chips.forEach((chip) => {
        chip.classList.toggle("is-active", Number(chip.dataset.count) === value);
    });
}

function setDiceCount(nextValue) {
    const clamped = Math.min(MAX_DICE, Math.max(MIN_DICE, nextValue));
    diceInput.value = String(clamped);
    syncPresetChips(clamped);
}

function createDieCard(value, stateClass, staggerIndex = 0) {
    const card = document.createElement("div");
    card.className = `die-card ${stateClass}`.trim();
    if (stateClass === "is-settled") {
        card.style.animationDelay = `${Math.min(staggerIndex * 35, 210)}ms`;
    }
    const img = document.createElement("img");
    img.src = `Dice_Images/dice-${value}.svg`;
    img.alt = `Dice-${value}`;
    card.appendChild(img);
    return card;
}

function renderDiceTray(values, stateClass) {
    const fragment = document.createDocumentFragment();
    values.forEach((value, index) => {
        fragment.appendChild(createDieCard(value, stateClass, index));
    });
    diceImage.replaceChildren(fragment);
}

function randomDieFace() {
    return Math.floor(Math.random() * 6) + 1;
}

function createStatPill(label, value, highlight = false) {
    const pill = document.createElement("div");
    pill.className = highlight ? "stat-pill is-highlight" : "stat-pill";

    const labelEl = document.createElement("span");
    labelEl.className = "stat-label";
    labelEl.textContent = label;

    const valueEl = document.createElement("span");
    valueEl.className = "stat-value";
    valueEl.textContent = String(value);

    pill.append(labelEl, valueEl);
    return pill;
}

function renderRollSummary(values) {
    if (!values || values.length === 0) {
        rollSummary.hidden = true;
        rollSummary.replaceChildren();
        return;
    }

    const total = values.reduce((sum, val) => sum + val, 0);
    const avg = (total / values.length).toFixed(1);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const allMatch = values.length >= 2 && values.every((val) => val === values[0]);

    const fragment = document.createDocumentFragment();
    fragment.appendChild(createStatPill("Total", total, true));
    fragment.appendChild(createStatPill("Average", avg));
    fragment.appendChild(createStatPill("Low / High", `${min} / ${max}`));
    if (allMatch) {
        fragment.appendChild(createStatPill("Bonus", `All ${values[0]}s!`, true));
    }

    rollSummary.replaceChildren(fragment);
    rollSummary.hidden = false;
}

function formatTimestamp(isoString) {
    if (!isoString) {
        return "";
    }
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) {
        return "";
    }
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function renderHistory() {
    const hasHistory = history.length > 0;
    copyHistoryButton.disabled = !hasHistory;
    clearHistoryButton.disabled = !hasHistory;

    if (!hasHistory) {
        sessionStats.textContent = "0 rolls recorded";
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-state";
        emptyMessage.textContent = "No rolls yet. Roll the dice to see your live history!";
        diceHistory.replaceChildren(emptyMessage);
        return;
    }

    const totalAllRolls = history.reduce((sum, entry) => sum + entry.total, 0);
    const avgTotal = (totalAllRolls / history.length).toFixed(1);
    sessionStats.textContent = `${history.length} roll${history.length === 1 ? "" : "s"} · Avg total ${avgTotal}`;

    const fragment = document.createDocumentFragment();
    for (let i = history.length - 1; i >= 0; i--) {
        const entry = history[i];
        const item = document.createElement("div");
        item.className = "historyItem";

        const top = document.createElement("div");
        top.className = "history-item-top";

        const label = document.createElement("span");
        const timeText = formatTimestamp(entry.timestamp);
        label.textContent = timeText ? `Roll #${i + 1} · ${timeText}` : `Roll #${i + 1}`;

        const badge = document.createElement("span");
        badge.className = "history-total-badge";
        badge.textContent = `Total: ${entry.total}`;

        top.append(label, badge);

        const valuesLine = document.createElement("div");
        valuesLine.className = "history-item-values";
        valuesLine.textContent = `${entry.values.length}d6: ${entry.values.join(" - ")}`;

        item.append(top, valuesLine);
        fragment.appendChild(item);
    }

    diceHistory.replaceChildren(fragment);
}

function rollDice(event) {
    if (event) {
        event.preventDefault();
    }
    if (isRolling) {
        return;
    }

    const rawValue = diceInput.value.trim();
    const count = Number(rawValue);

    if (!rawValue || !Number.isInteger(count) || count < MIN_DICE || count > MAX_DICE) {
        diceResult.textContent = `Please enter a whole number between ${MIN_DICE} and ${MAX_DICE}.`;
        renderRollSummary(null);
        diceImage.replaceChildren();
        diceInput.focus();
        return;
    }

    isRolling = true;
    rollButton.disabled = true;
    diceResult.textContent = "Rolling...";
    renderRollSummary(null);

    const previewValues = Array.from({ length: count }, randomDieFace);
    renderDiceTray(previewValues, "is-rolling");

    const values = Array.from({ length: count }, randomDieFace);

    if (rollIntervalId !== null) {
        clearInterval(rollIntervalId);
    }
    if (rollTimerId !== null) {
        clearTimeout(rollTimerId);
    }

    rollIntervalId = setInterval(() => {
        const imgs = diceImage.querySelectorAll("img");
        imgs.forEach((img) => {
            const face = randomDieFace();
            img.src = `Dice_Images/dice-${face}.svg`;
            img.alt = `Dice-${face}`;
        });
    }, ROLL_FRAME_MS);

    rollTimerId = setTimeout(() => {
        clearInterval(rollIntervalId);
        rollIntervalId = null;

        const total = values.reduce((sum, val) => sum + val, 0);
        diceResult.textContent = `Rolled ${count}d6: ${values.join(" - ")} (Total: ${total})`;
        renderRollSummary(values);
        renderDiceTray(values, "is-settled");

        history.push({
            values,
            total,
            timestamp: new Date().toISOString()
        });
        if (history.length > MAX_HISTORY_ITEMS) {
            history.shift();
        }
        saveHistory();
        renderHistory();

        isRolling = false;
        rollButton.disabled = false;
        rollTimerId = null;
    }, ROLL_DURATION_MS);
}

async function copyHistory() {
    if (history.length === 0) {
        return;
    }
    const lines = history.map((entry, idx) => {
        return `Roll #${idx + 1} (${entry.values.length}d6): ${entry.values.join(", ")} => Total: ${entry.total}`;
    });
    const text = lines.join("\n");

    try {
        await navigator.clipboard.writeText(text);
        const original = copyHistoryButton.textContent;
        copyHistoryButton.textContent = "Copied!";
        setTimeout(() => {
            copyHistoryButton.textContent = original;
        }, 1400);
    } catch {
        diceResult.textContent = "Could not access clipboard in this browser.";
    }
}

function clearHistory() {
    if (history.length === 0) {
        return;
    }
    history = [];
    saveHistory();
    renderHistory();
}

applyTheme(getInitialTheme());
syncPresetChips(Number(diceInput.value));
renderHistory();

themeToggle.addEventListener("click", toggleTheme);

decreaseDiceBtn.addEventListener("click", () => {
    const current = parseInt(diceInput.value, 10) || MIN_DICE;
    setDiceCount(current - 1);
});

increaseDiceBtn.addEventListener("click", () => {
    const current = parseInt(diceInput.value, 10) || MIN_DICE;
    setDiceCount(current + 1);
});

diceInput.addEventListener("input", () => {
    const parsed = Number(diceInput.value);
    syncPresetChips(Number.isInteger(parsed) ? parsed : -1);
});

dicePresets.addEventListener("click", (event) => {
    const button = event.target.closest(".chip");
    if (!button) {
        return;
    }
    setDiceCount(Number(button.dataset.count));
});

rollForm.addEventListener("submit", rollDice);
copyHistoryButton.addEventListener("click", copyHistory);
clearHistoryButton.addEventListener("click", clearHistory);

document.addEventListener("keydown", (event) => {
    if (event.code !== "Space") {
        return;
    }
    const tag = document.activeElement ? document.activeElement.tagName : "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "BUTTON") {
        return;
    }
    event.preventDefault();
    rollDice();
});
