# 🎲 JavaScript Dice Roller

A customizable Dice Roller web app built with **HTML, CSS, and JavaScript**.

This project originally began as a practice exercise while learning JavaScript fundamentals, DOM manipulation, and basic Flexbox layouts. After some time, I revisited the project and used **Antigravity** to practice and upgrade the UI, accessibility, state management, and interactive features step by step.

## 📸 Preview
![Dice Roller Preview](Screenshot.jpg)

## 🌐 Live Demo
Try the project here:
https://tharshanth705.github.io/JavaScript-Dice-Roller/

## 🚀 Features

- 🎲 **Multiple Dice & Quick Presets**: Roll 1–20 dice using the numeric input, `-` / `+` stepper buttons, or quick-count chips
- 🔷 **Polyhedral Tabletop Dice & Modifiers**: Support for `d4`, `d6`, `d8`, `d10`, `d12`, `d20`, and `d100` with optional `-50` to `+50` modifiers
- 🔒 **Hold / Lock Dice**: Click any rolled die to lock its value between rolls (or unlock all with one click)
- ✨ **In-Place Rolling Animation**: Animated dice tumble with rapid face cycling and staggered landing
- 📊 **Roll Summary & Stats**: Instant total, dice sum, average, low/high, and special callouts (matching rolls, Nat 20, Nat 1)
- 📜 **Live Persistent History**: Auto-updating roll history saved in `localStorage` with session averages, Copy, and Clear actions
- 🌲 **Tactile Tabletop Felt Theme**: Forest green felt board with brass trim, recessed dice tray, ivory dice, crimson critical highlights, and CSS variables in `:root`
- 🔊 **Sound Effects**: Synthesized dice rattle, lock, and settle sounds via the Web Audio API with a Mute toggle
- ⌨️ **Keyboard & Accessibility Support**: Press `Enter` or `Space` to roll, with semantic landmarks and `aria-live` announcements

## 🛠️ Technologies Used

- HTML5
- CSS3 (Custom Properties, Grid, Flexbox, Keyframe Animations)
- Vanilla JavaScript (ES6+, Web Audio API, `localStorage`)

## 📂 Project Structure

```text
JavaScript-Dice-Roller/
│
├── index.html
├── styles.css
├── index.js
├── README.md
│
└── Dice_Images/
    ├── dice-1.svg
    ├── dice-2.svg
    ├── dice-3.svg
    ├── dice-4.svg
    ├── dice-5.svg
    └── dice-6.svg
```

## ▶️ How to Run

1. Clone this repository:
   ```bash
   git clone https://github.com/tharshanth705/JavaScript-Dice-Roller.git
   ```
2. Open `index.html` in your browser.

No build step or installation required.

## 👨‍💻 Author

**Tharshanth**

GitHub: https://github.com/tharshanth705
