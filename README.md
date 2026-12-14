# Little Ramayana — Storybook Defense

An educational, kid-safe Ramayana tower-defense storybook game built with Vite, TypeScript, HTML5 Canvas 2D, and cute chibi character portraits—exploring all **7 Kandas** across **35 chronological story events** with kid-friendly dialogues, Read Aloud support, and Story Quizzes.

---

## One-Liner Install & Run

Run the included setup script (downloads & SHA-256 verifies Node.js `v22.14.0` LTS into `~/.local/node` if `node`/`npm` is missing, installs dependencies, builds, and starts the dev server):

```bash
chmod +x install.sh && ./install.sh --start
```

If you already ran `./install.sh` without `--start` and your shell says `npm` is not found, add `~/.local/node/bin` to your `PATH` once:

- **Fish:**
  ```fish
  fish_add_path ~/.local/node/bin
  ```
- **Bash / Zsh:**
  ```bash
  export PATH="$HOME/.local/node/bin:$PATH"
  ```

Or on **CachyOS / Arch Linux** using system packages (refreshing keys and syncing mirrors first to avoid `404` / PGP signature errors):

```bash
sudo pacman -Sy --needed archlinux-keyring cachyos-keyring && sudo pacman -Syu --needed nodejs npm && npm install && npm run dev
```

---

## Prerequisites

- **Node.js** `20.17+` or `22 LTS` (tested with Node `v22.14.0`)
- **npm** `10+` (bundled with Node.js)
- A modern desktop web browser (Chromium/Chrome, Firefox, etc.)

### Installing Node.js & npm

Choose the option for your OS:

- **CachyOS / Arch Linux:**
  ```bash
  sudo pacman -Sy --needed archlinux-keyring cachyos-keyring
  sudo pacman -Syu --needed nodejs npm
  ```
- **Ubuntu / Debian (via NodeSource LTS) or `apt`:**
  ```bash
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y nodejs
  ```
- **macOS (Homebrew):**
  ```bash
  brew install node
  ```
- **Windows (winget):**
  ```powershell
  winget install OpenJS.NodeJS.LTS
  ```
- **Cross-platform (`nvm`):**
  ```bash
  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
  nvm install 22
  ```

Verify both tools are available:

```bash
node -v
npm -v
```

---

## Setup & Installation

1. Open a terminal in the project root:
   ```bash
   cd ramayana-td
   ```
2. Install project dependencies (`vite` and `typescript`):
   ```bash
   npm install
   ```

---

## Running the Project

### Development Server

Start the Vite dev server with hot module replacement:

```bash
npm run dev
```

Then open the URL printed in your terminal (default: `http://localhost:5173/`).

### Type-Check & Production Build

Run TypeScript type-checking (`tsc`) and bundle the production build into `dist/`:

```bash
npm run build
```

Preview the production bundle locally:

```bash
npm run preview
```

---

## Controls & Gameplay

- **Call Heroes:** Click a hero card (**Little Rama** `50 Coins`, **Little Hanuman** `75 Coins`, **Jatayu** `60 Coins`, or **Lakshmana** `70 Coins`)—or press `1`–`4`—and click any buildable tile on the `16x10` map.
- **Cancel / Deselect:** Press `Esc` or right-click on the canvas.
- **Inspect, Level Up & Rest:** Click any placed hero to preview their reach, level up (`Lv.1 → Lv.2`), or rest them for a `75%` Coins refund.
- **Story Dialogues & Read Aloud:** Read each event's dialogue banner above the board, click **Next Line**, or click **Read Aloud** to hear it spoken.
- **7 Kandas & Stickers:** Use **7 Kandas** to jump into any chapter (`Bala`, `Ayodhya`, `Aranya`, `Kishkindha`, `Sundara`, `Yuddha`, `Uttara`), and **Stickers** to view character stories and virtues.
- **Story Quiz & Sage Blessings:** Answer a gentle quiz between events for `+25` bonus Coins and pick 1 of 3 Blessing Cards.
- **Reroll Map & Speed:** Click **New Map** during Event 1 Build Phase to reroll the winding path and **Sacred Blessing Pads** (**Vayu Wind** `+25%` Speed, **Lotus Light** `+25%` Range & `+15%` Crit), and toggle **Speed: 1x / 2x** anytime.

---

## Project Structure

```text
.
├── install.sh          # One-liner prerequisite & build helper
├── index.html          # App shell, HUD, story banner & modals
├── package.json        # Scripts & devDependencies (vite, typescript)
├── public/portraits/   # Cute chibi Ramayana character portraits
├── tsconfig.json       # Strict TypeScript compiler configuration
├── vite.config.ts      # Vite server configuration
└── src/
    ├── config.ts       # Storybook palette, hero, enemy & Sage Boon stats
    ├── engine.ts       # Fixed-timestep simulation, combat, quiz & Kanda flow
    ├── main.ts         # Input handling, HUD, Read Aloud & modals
    ├── mapGen.ts       # Procedural 16x10 path & Blessing Pad generator
    ├── renderer.ts     # Procedural Canvas 2D heroes, bosses & storybook VFX
    ├── story.ts        # 7 Kandas × 5 chronological waves, dialogues & quizzes
    ├── style.css       # Storybook UI styles
    ├── types.ts        # Shared TypeScript interfaces
    └── vite-env.d.ts   # Vite client type declarations
```
