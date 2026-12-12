# 🎲 JavaScript Dice Roller

A tactile tabletop dice roller web app built with vanilla **HTML5, CSS3, and ES6+ JavaScript** — zero frameworks, zero build steps, and instant browser play.

> **Quick Links:** [Live Demo](#live-demo) · [Features](#features) · [Visual Evolution](#visual-evolution) · [Tech Stack](#tech-stack) · [Getting Started](#getting-started) · [Launch App ↗](https://tharshanth705.github.io/JavaScript-Dice-Roller/) · [GitHub Profile ↗](https://github.com/tharshanth705)

---

## Overview

**JavaScript Dice Roller** originally started as a practice project while learning JavaScript fundamentals, DOM manipulation, and CSS Flexbox. After some time, I revisited the repository and used **Antigravity** to practice modern UI craft, CSS custom-property theming, accessibility, persistent client-side state, and interactive Web Audio feedback—transforming it into a **Tactile Tabletop Felt** board-game experience.

---

## Live Demo

Try the live application in your browser:

👉 **[https://tharshanth705.github.io/JavaScript-Dice-Roller/](https://tharshanth705.github.io/JavaScript-Dice-Roller/)**

---

## Visual Evolution

| Version 01 (Initial Release) | Current Version (Tactile Tabletop Felt Redesign) |
| :---: | :---: |
| ![Version 01 (Initial Release)](assets/Screenshot.jpg) | ![Current Version (Tactile Tabletop Felt Redesign)](assets/preview-current.png) |
| Basic single-column layout with static `d6` rolling and manual history display. | Deep forest green felt board (`#143627`), recessed `#0E261B` dice tray with warm brass border (`#C8A96A`), ivory dice (`#F8F5EE`) with charcoal pips (`#1C1C1C`) & crimson max-roll highlights (`#B91C1C`), polyhedral dice (`d4`–`d100`), die locking, and live persistent history. |

---

## Features

- **Tactile Tabletop Felt UI**: Forest green felt surface with subtle radial vignette, brass-trimmed controls, recessed dice tray, crisp monospace numerals, and all theme colors maintained via CSS variables in `:root`.
- **Polyhedral & Classic Dice**: Supports `d4`, `d6`, `d8`, `d10`, `d12`, `d20`, and `d100` rendered as crisp inline SVGs, plus optional roll modifiers from `-50` to `+50`.
- **Flexible Dice Count Controls**: Roll `1`–`20` dice using the numeric input, `−` / `+` stepper buttons, or quick-count preset chips (`1`, `2`, `3`, `5`, `6`).
- **Hold / Lock Dice**: Click any rolled die to lock its value across subsequent rolls, or clear all locks with **Unlock All**.
- **In-Place Rolling Animation**: Tumble-and-settle animation with staggered landing and `prefers-reduced-motion` support.
- **Roll Summary & Callouts**: Instant breakdown of **Total**, **Dice Sum**, **Modifier**, **Average**, **Low / High**, plus crimson critical highlights on max rolls (`Nat 20!`, `Max`) and matching-dice bonuses.
- **Live Persistent Roll History**: Automatically logs every roll to `localStorage` with timestamps, session roll averages, one-click **Copy**, and **Clear**.
- **Synthesized Web Audio SFX**: Subtle tick, lock, and settle chimes generated via the Web Audio API with a persistent **Sound / Muted** toggle.
- **Keyboard & Accessibility Friendly**: Press `Space` or `Enter` to roll, with semantic HTML landmarks, `aria-pressed` die states, and `aria-live="polite"` result announcements.

---

## Tech Stack

- **HTML5**: Semantic landmarks (`<header>`, `<main>`, `<section>`), accessible form controls, and ARIA live regions
- **CSS3**: `:root` CSS variables, CSS Grid & Flexbox, tabular monospace typography, 3D button press depth, and keyframe animations
- **Vanilla JavaScript (ES6+)**: Inline SVG rendering, `localStorage` persistence, Clipboard API, and Web Audio API sound synthesis

---

## Project Structure

```text
JavaScript-Dice-Roller/
│
├── index.html
├── styles.css
├── index.js
├── README.md
│
├── assets/
│   ├── Screenshot.jpg
│   └── preview-current.png
│
└── Dice_Images/
    ├── dice-1.svg
    ├── dice-2.svg
    ├── dice-3.svg
    ├── dice-4.svg
    ├── dice-5.svg
    └── dice-6.svg
```

---

## Getting Started

1. Clone this repository:
   ```bash
   git clone https://github.com/tharshanth705/JavaScript-Dice-Roller.git
   ```
2. Open `index.html` directly in your browser (no build step or dependencies required).

---

## Author

**Tharshanth** — [GitHub (@tharshanth705)](https://github.com/tharshanth705)
