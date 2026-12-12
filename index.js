const MIN_DICE = 1;
const MAX_DICE = 20;
const ROLL_DURATION_MS = 1500;

const history = [];
let isRolling = false;
let rollTimerId = null;

const rollForm = document.getElementById("rollForm");
const diceInput = document.getElementById("DiceInput");
const rollButton = document.getElementById("rollButton");
const diceResult = document.getElementById("DiceResult");
const diceImage = document.getElementById("DiceImage");
const historyButton = document.getElementById("historyButton");
const diceHistory = document.getElementById("DiceHistory");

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
    diceResult.textContent = "Rolling... 🎲🎲🎲";
    diceImage.replaceChildren();

    const values = [];
    for (let i = 0; i < count; i++) {
        values.push(Math.floor(Math.random() * 6) + 1);
    }

    if (rollTimerId !== null) {
        clearTimeout(rollTimerId);
    }

    rollTimerId = setTimeout(() => {
        diceResult.textContent = `Dice Value : ${values.join(" - ")}`;

        const fragment = document.createDocumentFragment();
        values.forEach((value) => {
            const img = document.createElement("img");
            img.src = `Dice_Images/dice-${value}.svg`;
            img.alt = `Dice-${value}`;
            fragment.appendChild(img);
        });
        diceImage.replaceChildren(fragment);

        history.push(values);
        isRolling = false;
        rollButton.disabled = false;
        rollTimerId = null;
    }, ROLL_DURATION_MS);
}

function showHistory() {
    if (history.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "No rolls yet. Roll the dice to see your history!";
        diceHistory.replaceChildren(emptyMessage);
        return;
    }

    const fragment = document.createDocumentFragment();
    const heading = document.createElement("div");
    heading.textContent = "History";
    fragment.appendChild(heading);

    history.forEach((roll, index) => {
        const item = document.createElement("div");
        item.className = "historyItem";
        item.textContent = `Roll ${index + 1}: ${roll.join(" - ")}`;
        fragment.appendChild(item);
    });

    diceHistory.replaceChildren(fragment);
}

rollForm.addEventListener("submit", rollDice);
historyButton.addEventListener("click", showHistory);
