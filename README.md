# Basildon Model Railway Club

The official website for **Basildon Model Railway Club (BMRC)** — established 1979, Basildon, Essex.

## Live Site

[basildonmrc.co.uk](https://basildonmrc.co.uk)

## Dev

```bash
npm install
npm run dev
```

## Deploy

```bash
npm run deploy
```

Builds and publishes to GitHub Pages.

## Exhibition Yard game

The game at [basildonmrc.co.uk/game](https://basildonmrc.co.uk/game/) lives in `public/game/` and uses the bundled Three.js. Progress is local to this browser. Use Settings to export a backup, import it on another device or recover the previous club after a restore. Keep only one active game tab.

```bash
npm run test:game
```

Open Workshop from the hall or the workbench. Search the collection, choose the destination table, then select a model. View in room puts the same selection on the left-hand shelves. Trains, stock, models, track plans, gauges, liveries and hall finishes are free. Expansion still uses club funds.

On a phone, drag the circular stick to move. Push to the outside to run and drag elsewhere with another finger to look around.

The deploy script runs the game and arcade tests on a simulated page. The production build adds content hashes to module URLs and checks the game files, menu link, sitemap and domain. Check WebGL, controls and layout in a browser as well.

## Built With

- React
- Tailwind CSS v4
- Vite
- TypeScript
