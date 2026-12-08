# Block Reader – English reading game

Minecraft/Roblox-themed English reading practice that adapts as the child plays:
two right answers in a row move up a level, a wrong answer moves down a level.

- `index.html` – pick the player, and the parents' settings for saving results to Git
- `neta.html` – Neta (10): 6 levels, from single words up to stories with comprehension questions
- `arbel.html` – Arbel (7): 5 levels, from listening and first letters up to simple sentences
- `results/neta.json`, `results/arbel.json` – every session's results, committed by the game
- `engine.js`, `style.css`, `config.js` – shared game code

Saving results needs a fine-grained GitHub token (this repo only, Contents: read and write),
entered once per device on the home page. It stays in that browser and is never committed.
