const MIN_DICE = 1;
const MAX_DICE = 20;
const MIN_MODIFIER = -50;
const MAX_MODIFIER = 50;
const ROLL_DURATION_MS = 850;
const ROLL_FRAME_MS = 85;
const MAX_HISTORY_ITEMS = 100;
const THEME_STORAGE_KEY = "dice-roller-theme";
const HISTORY_STORAGE_KEY = "dice-roller-history";
const SOUND_STORAGE_KEY = "dice-roller-sound";

const D6_PIPS = {
    1: [[50, 50]],
    2: [[70, 30], [30, 70]],
    3: [[70, 30], [50, 50], [30, 70]],
    4: [[30, 30], [70, 30], [30, 70], [70, 70]],
    5: [[30, 30], [70, 30], [50, 50], [30, 70], [70, 70]],
    6: [[30, 30], [70, 30], [30, 50], [70, 50], [30, 70], [70, 70]]
};

const POLY_SHAPES = {
    4: "M50 8 L92 84 L8 84 Z",
    8: "M50 6 L92 50 L50 94 L8 50 Z",
    10: "M50 6 L90 38 L74 90 L26 90 L10 38 Z",
    12: "M50 6 L88 26 L92 68 L50 94 L8 68 L12 26 Z",
    20: "M50 6 L90 28 L90 72 L50 94 L10 72 L10 28 Z",
    100: "M50 8 A42 42 0 1 1 49.99 8 Z"
};

let history = loadHistory();
let selectedSides = 6;
let currentDice = [];
let isRolling = false;
let rollTimerId = null;
let rollIntervalId = null;
let soundEnabled = loadSoundPreference();
let audioCtx = null;

const rollForm = document.getElementById("rollForm");
const diceInput = document.getElementById("DiceInput");
const modifierInput = document.getElementById("modifierInput");
const decreaseDiceBtn = document.getElementById("decreaseDice");
const increaseDiceBtn = document.getElementById("increaseDice");
const dicePresets = document.getElementById("dicePresets");
const dieTypeGroup = document.getElementById("dieTypeGroup");
const rollButton = document.getElementById("rollButton");
const unlockAllButton = document.getElementById("unlockAllButton");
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
const soundToggle = document.getElementById("soundToggle");
const soundIcon = document.getElementById("soundIcon");
const soundLabel = document.getElementById("soundLabel");

function loadSoundPreference() {
    return localStorage.getItem(SOUND_STORAGE_KEY) !== "off";
}

function applySoundUI() {
    soundIcon.textContent = soundEnabled ? "🔊" : "🔇";
    soundLabel.textContent = soundEnabled ? "Sound" : "Muted";
    soundToggle.setAttribute("aria-pressed", String(!soundEnabled));
    soundToggle.setAttribute("aria-label", soundEnabled ? "Mute sound effects" : "Unmute sound effects");
}

function toggleSound() {
    soundEnabled = !soundEnabled;
    localStorage.setItem(SOUND_STORAGE_KEY, soundEnabled ? "on" : "off");
    applySoundUI();
    if (soundEnabled) {
        playTone(520, 0.06, "triangle", 0.08);
    }
}

function getAudioContext() {
    if (!soundEnabled) {
        return null;
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
        return null;
    }
    if (!audioCtx) {
        audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
    }
    return audioCtx;
}

function playTone(frequency, durationSec, type = "triangle", volume = 0.07, delaySec = 0) {
    try {
        const ctx = getAudioContext();
        if (!ctx) {
            return;
        }
        const startTime = ctx.currentTime + delaySec;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(frequency, startTime);
        gain.gain.setValueAtTime(volume, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + durationSec);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + durationSec);
    } catch {
        // Ignore audio errors on restricted environments
    }
}

function playRollTickSound() {
    const pitch = 220 + Math.random() * 120;
    playTone(pitch, 0.04, "square", 0.03);
}

function playSettleSound() {
    playTone(392, 0.08, "triangle", 0.07, 0);
    playTone(523.25, 0.12, "triangle", 0.08, 0.05);
}

function playLockSound(locked) {
    playTone(locked ? 620 : 380, 0.05, "sine", 0.06);
}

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
        return parsed
            .filter(
                (entry) =>
                    entry &&
                    Array.isArray(entry.values) &&
                    entry.values.length > 0 &&
                    typeof entry.total === "number"
            )
            .map((entry) => ({
                values: entry.values,
                sides: typeof entry.sides === "number" ? entry.sides : 6,
                modifier: typeof entry.modifier === "number" ? entry.modifier : 0,
                total: entry.total,
                timestamp: entry.timestamp || ""
            }));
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

function syncDieTypeChips(sides) {
    const chips = dieTypeGroup.querySelectorAll(".chip");
    chips.forEach((chip) => {
        chip.classList.toggle("is-active", Number(chip.dataset.sides) === sides);
    });
}

function setDiceCount(nextValue) {
    const clamped = Math.min(MAX_DICE, Math.max(MIN_DICE, nextValue));
    diceInput.value = String(clamped);
    syncPresetChips(clamped);
}

function setDieType(sides) {
    if (isRolling || sides === selectedSides) {
        return;
    }
    selectedSides = sides;
    syncDieTypeChips(sides);
    currentDice = [];
    updateUnlockButton();
    diceImage.replaceChildren();
    renderRollSummary(null);
    diceResult.textContent = `Switched to d${sides}. Ready to roll!`;
}

function randomFace(sides) {
    return Math.floor(Math.random() * sides) + 1;
}

function formatNotation(count, sides, modifier) {
    const base = `${count}d${sides}`;
    if (!modifier) {
        return base;
    }
    return modifier > 0 ? `${base} + ${modifier}` : `${base} - ${Math.abs(modifier)}`;
}

function createD6PipsGroup(value) {
    const svgNS = "http://www.w3.org/2000/svg";
    const group = document.createElementNS(svgNS, "g");
    group.setAttribute("class", "d6-pips");

    const coords = D6_PIPS[value] || D6_PIPS[1];
    coords.forEach(([cx, cy]) => {
        const circle = document.createElementNS(svgNS, "circle");
        circle.setAttribute("cx", String(cx));
        circle.setAttribute("cy", String(cy));
        circle.setAttribute("r", "8.2");
        circle.setAttribute("fill", "#ffffff");
        group.appendChild(circle);
    });
    return group;
}

function createD6Element(value) {
    const wrapper = document.createElement("div");
    wrapper.className = "d6-die";

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("aria-hidden", "true");

    const rect = document.createElementNS(svgNS, "rect");
    rect.setAttribute("x", "6");
    rect.setAttribute("y", "6");
    rect.setAttribute("width", "88");
    rect.setAttribute("height", "88");
    rect.setAttribute("rx", "18");
    rect.setAttribute("fill", "#111827");
    rect.setAttribute("stroke", "#6366f1");
    rect.setAttribute("stroke-width", "5");

    svg.append(rect, createD6PipsGroup(value));
    wrapper.appendChild(svg);
    return wrapper;
}

function createPolyDieElement(value, sides) {
    const wrapper = document.createElement("div");
    wrapper.className = "poly-die";

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("aria-hidden", "true");

    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", POLY_SHAPES[sides] || POLY_SHAPES[20]);
    path.setAttribute("fill", "#111827");
    path.setAttribute("stroke", "#6366f1");
    path.setAttribute("stroke-width", "5");
    path.setAttribute("stroke-linejoin", "round");
    svg.appendChild(path);

    const valSpan = document.createElement("span");
    valSpan.className = "poly-die-value";
    valSpan.textContent = String(value);

    const typeSpan = document.createElement("span");
    typeSpan.className = "poly-die-type";
    typeSpan.textContent = `d${sides}`;

    wrapper.append(svg, valSpan, typeSpan);
    return wrapper;
}

function updateDieVisual(card, value, sides) {
    if (sides === 6) {
        const svg = card.querySelector(".d6-die svg");
        if (svg) {
            const oldPips = svg.querySelector(".d6-pips");
            const nextPips = createD6PipsGroup(value);
            if (oldPips) {
                svg.replaceChild(nextPips, oldPips);
            } else {
                svg.appendChild(nextPips);
            }
        }
    } else {
        const valSpan = card.querySelector(".poly-die-value");
        if (valSpan) {
            valSpan.textContent = String(value);
        }
    }
}

function createDieCard(die, index, stateClass) {
    const card = document.createElement("button");
    card.type = "button";
    card.dataset.index = String(index);
    card.disabled = isRolling;
    card.setAttribute("aria-pressed", String(die.locked));
    card.setAttribute(
        "aria-label",
        `d${die.sides} showing ${die.value}, ${die.locked ? "locked" : "unlocked"}. Click to toggle lock`
    );

    const classes = ["die-card"];
    if (die.locked) {
        classes.push("is-locked");
    } else if (stateClass) {
        classes.push(stateClass);
    }
    card.className = classes.join(" ");

    if (!die.locked && stateClass === "is-settled") {
        card.style.animationDelay = `${Math.min(index * 35, 210)}ms`;
    }

    if (die.sides === 6) {
        card.appendChild(createD6Element(die.value));
    } else {
        card.appendChild(createPolyDieElement(die.value, die.sides));
    }

    if (die.locked) {
        const badge = document.createElement("span");
        badge.className = "die-lock-badge";
        badge.textContent = "LOCKED";
        card.appendChild(badge);
    }

    return card;
}

function renderDiceTray(diceList, stateClass) {
    const fragment = document.createDocumentFragment();
    diceList.forEach((die, index) => {
        fragment.appendChild(createDieCard(die, index, stateClass));
    });
    diceImage.replaceChildren(fragment);
}

function updateUnlockButton() {
    const hasLocked = currentDice.some((die) => die.locked);
    unlockAllButton.hidden = !hasLocked;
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

function renderRollSummary(values, sides = selectedSides, modifier = 0) {
    if (!values || values.length === 0) {
        rollSummary.hidden = true;
        rollSummary.replaceChildren();
        return;
    }

    const diceSum = values.reduce((sum, val) => sum + val, 0);
    const total = diceSum + modifier;
    const avg = (diceSum / values.length).toFixed(1);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const allMatch = values.length >= 2 && values.every((val) => val === values[0]);
    const hasNat20 = sides === 20 && values.includes(20);
    const hasNat1 = sides === 20 && values.includes(1);

    const fragment = document.createDocumentFragment();
    fragment.appendChild(createStatPill("Total", total, true));
    if (modifier !== 0) {
        fragment.appendChild(createStatPill("Dice Sum", diceSum));
        fragment.appendChild(
            createStatPill("Modifier", modifier > 0 ? `+${modifier}` : String(modifier))
        );
    }
    fragment.appendChild(createStatPill("Average", avg));
    fragment.appendChild(createStatPill("Low / High", `${min} / ${max}`));

    if (allMatch) {
        fragment.appendChild(createStatPill("Bonus", `All ${values[0]}s!`, true));
    } else if (hasNat20) {
        fragment.appendChild(createStatPill("Critical", "Nat 20!", true));
    } else if (hasNat1) {
        fragment.appendChild(createStatPill("Fumble", "Nat 1"));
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
        const notation = formatNotation(entry.values.length, entry.sides, entry.modifier);
        valuesLine.textContent = `${notation}: ${entry.values.join(" - ")}`;

        item.append(top, valuesLine);
        fragment.appendChild(item);
    }

    diceHistory.replaceChildren(fragment);
}

function parseModifier() {
    const raw = modifierInput.value.trim();
    if (raw === "") {
        return 0;
    }
    const parsed = Number(raw);
    if (!Number.isInteger(parsed) || parsed < MIN_MODIFIER || parsed > MAX_MODIFIER) {
        return null;
    }
    return parsed;
}

function rollDice(event) {
    if (event) {
        event.preventDefault();
    }
    if (isRolling) {
        return;
    }

    const rawCount = diceInput.value.trim();
    const count = Number(rawCount);
    if (!rawCount || !Number.isInteger(count) || count < MIN_DICE || count > MAX_DICE) {
        diceResult.textContent = `Please enter a whole number of dice between ${MIN_DICE} and ${MAX_DICE}.`;
        renderRollSummary(null);
        diceImage.replaceChildren();
        diceInput.focus();
        return;
    }

    const modifier = parseModifier();
    if (modifier === null) {
        diceResult.textContent = `Modifier must be a whole number between ${MIN_MODIFIER} and ${MAX_MODIFIER}.`;
        modifierInput.focus();
        return;
    }

    const nextDice = Array.from({ length: count }, (_, index) => {
        const prev = currentDice[index];
        if (prev && prev.locked && prev.sides === selectedSides) {
            return { ...prev };
        }
        return { value: randomFace(selectedSides), locked: false, sides: selectedSides };
    });

    if (nextDice.every((die) => die.locked)) {
        diceResult.textContent = "All dice are locked. Unlock at least one die to roll again.";
        return;
    }

    isRolling = true;
    rollButton.disabled = true;
    diceResult.textContent = `Rolling ${formatNotation(count, selectedSides, modifier)}...`;
    renderRollSummary(null);

    const previewDice = nextDice.map((die) =>
        die.locked ? die : { ...die, value: randomFace(selectedSides) }
    );
    renderDiceTray(previewDice, "is-rolling");

    if (rollIntervalId !== null) {
        clearInterval(rollIntervalId);
    }
    if (rollTimerId !== null) {
        clearTimeout(rollTimerId);
    }

    rollIntervalId = setInterval(() => {
        const cards = diceImage.querySelectorAll(".die-card");
        cards.forEach((card, idx) => {
            if (!nextDice[idx].locked) {
                updateDieVisual(card, randomFace(selectedSides), selectedSides);
            }
        });
        playRollTickSound();
    }, ROLL_FRAME_MS);

    rollTimerId = setTimeout(() => {
        clearInterval(rollIntervalId);
        rollIntervalId = null;

        currentDice = nextDice;
        const values = currentDice.map((die) => die.value);
        const total = values.reduce((sum, val) => sum + val, 0) + modifier;
        const notation = formatNotation(count, selectedSides, modifier);

        isRolling = false;
        rollButton.disabled = false;
        rollTimerId = null;

        diceResult.textContent = `Rolled ${notation}: ${values.join(" - ")} (Total: ${total})`;
        renderRollSummary(values, selectedSides, modifier);
        renderDiceTray(currentDice, "is-settled");
        updateUnlockButton();
        playSettleSound();

        history.push({
            values,
            sides: selectedSides,
            modifier,
            total,
            timestamp: new Date().toISOString()
        });
        if (history.length > MAX_HISTORY_ITEMS) {
            history.shift();
        }
        saveHistory();
        renderHistory();
    }, ROLL_DURATION_MS);
}

function toggleDieLock(index) {
    if (isRolling || !currentDice[index]) {
        return;
    }
    currentDice[index].locked = !currentDice[index].locked;
    playLockSound(currentDice[index].locked);
    renderDiceTray(currentDice, "");
    updateUnlockButton();
}

function unlockAllDice() {
    if (isRolling || currentDice.length === 0) {
        return;
    }
    currentDice = currentDice.map((die) => ({ ...die, locked: false }));
    renderDiceTray(currentDice, "");
    updateUnlockButton();
}

async function copyHistory() {
    if (history.length === 0) {
        return;
    }
    const lines = history.map((entry, idx) => {
        const notation = formatNotation(entry.values.length, entry.sides, entry.modifier);
        return `Roll #${idx + 1} (${notation}): ${entry.values.join(", ")} => Total: ${entry.total}`;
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
applySoundUI();
syncPresetChips(Number(diceInput.value));
syncDieTypeChips(selectedSides);
renderHistory();
updateUnlockButton();

themeToggle.addEventListener("click", toggleTheme);
soundToggle.addEventListener("click", toggleSound);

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

dieTypeGroup.addEventListener("click", (event) => {
    const button = event.target.closest(".chip");
    if (!button) {
        return;
    }
    setDieType(Number(button.dataset.sides));
});

diceImage.addEventListener("click", (event) => {
    const card = event.target.closest(".die-card");
    if (!card) {
        return;
    }
    toggleDieLock(Number(card.dataset.index));
});

unlockAllButton.addEventListener("click", unlockAllDice);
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
