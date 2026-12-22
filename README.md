<div align="center">

# SEMHECTIC: Campus Quest

**One semester. Five worlds. One student.**

A 2.5D campus adventure where your memory is the map.
Built for the Larpathon hackathon.

<img src="docs/screenshots/title.png" alt="SEMHECTIC title screen" width="700">

</div>

## The idea

You see the items you need **before** the level starts. Then the list disappears.
Grab the right things while dodging the chaos of campus life. Grab a wrong one and you pay for it.

<div align="center">
<img src="docs/screenshots/gameplay.png" alt="Hostel, level 1: First Bell" width="800">
<br>
<sub>Hostel, Level 1: First Bell</sub>
</div>

## Worlds

50 levels across 5 worlds.

| World | Where you are |
| --- | --- |
| 1 | Hostel |
| 2 | Canteen |
| 3 | Library |
| 4 | Lab |
| 5 | Finals |

## What makes it tricky

- **Memory first.** A wrong item adds a 4 second penalty.
- **One PEEK per level.** A quick look at your list, for 3 seconds of your time.
- **Silent zones.** Crouch through them in the Library.
- **Streaks.** Back-to-back correct pickups make you faster.
- **Power-ups.** Hot Chai gives speed, Headphones keep you silent.
- **3 stars per level.** Finish, take no damage, beat the target time.
- **Unlockables.** New outfits and trails. Progress is saved in your browser.

## Controls

| Action | Keyboard |
| --- | --- |
| Move | `WASD` or arrow keys |
| Dash / interact | `Space` or `E` |
| Crouch | `Shift` or `C` |
| Peek | `Q` |
| Pause | `Esc` or `P` |

On phones, drag in the bottom-left corner to move. Peek and pause are at the top.

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS, HTML5 Canvas, Web Audio API, Express, and the Gemini API for some campus flavour text (with built-in fallbacks).

## Run it locally

```bash
git clone https://github.com/sharanyashetty013-droid/semhectic.git
cd semhectic
npm install
npm run dev
```

Open http://localhost:3000

A Gemini API key is optional. To use one, copy `.env.example` to `.env` and set `GEMINI_API_KEY`.

## Author

**Sharanya L Shetty** · [GitHub](https://github.com/sharanyashetty013-droid)
