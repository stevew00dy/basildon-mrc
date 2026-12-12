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

The game at [basildonmrc.co.uk/game](https://basildonmrc.co.uk/game/) lives in `public/game/` and is copied to the site as it is, with no build step. It uses the bundled Three.js and saves in the browser.

```bash
npm run test:game
```

This runs the game logic headlessly with a simulated page. It does not test WebGL rendering or layout.

## Built With

- React
- Tailwind CSS v4
- Vite
- TypeScript
