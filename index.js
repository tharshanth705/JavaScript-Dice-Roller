const MIN_DICE = 1;
const MAX_DICE = 20;
const ROLL_DURATION_MS = 850;
const ROLL_FRAME_MS = 85;
const THEME_STORAGE_KEY = "dice-roller-theme";

const history = [];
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
const diceImage = document.getElementById("DiceImage");
const historyButton = document.getElementById("historyButton");
const diceHistory = document.getElementById("DiceHistory");
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeLabel = document.getElementById("themeLabel");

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
        diceImage.replaceChildren();
        diceInput.focus();
        return;
    }

    isRolling = true;
    rollButton.disabled = true;
    diceResult.textContent = "Rolling...";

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

        diceResult.textContent = `Dice Value : ${values.join(" - ")}`;
        renderDiceTray(values, "is-settled");

        history.push(values);
        isRolling = false;
        rollButton.disabled = false;
        rollTimerId = null;
    }, ROLL_DURATION_MS);
}

function showHistory() {
    if (history.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-state";
        emptyMessage.textContent = "No rolls yet. Roll the dice to see your history!";
        diceHistory.replaceChildren(emptyMessage);
        return;
    }

    const fragment = document.createDocumentFragment();
    history.forEach((roll, index) => {
        const item = document.createElement("div");
        item.className = "historyItem";
        item.textContent = `Roll ${index + 1}: ${roll.join(" - ")}`;
        fragment.appendChild(item);
    });

    diceHistory.replaceChildren(fragment);
}

applyTheme(getInitialTheme());
syncPresetChips(Number(diceInput.value));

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
historyButton.addEventListener("click", showHistory);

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
