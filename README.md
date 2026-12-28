# SnakeVerse – Ultimate Snake Game

**Created & Developed By Anurag Seth**

Play online: https://anuragseth23.github.io/snakeverse/

Or double-click `index.html`. There is nothing to install and no build step.

![Home screen](assets/images/home.png)

## Structure

```
snakeverse/
  index.html          the page: loads the styles and scripts in order
  css/
    style.css         colours, buttons, cards, menu screens
    game.css          board, score bar, direction buttons, game over
    extras.css        opening screen, footer, power-ups, progress, snake designer
    pages.css         privacy page
    responsive.css    tablet, phone and reduced-motion changes
  js/                 one job per file (table below)
  sw.js               offline play
  manifest.webmanifest  name and icons of the installed app
  privacy.html, 404.html, robots.txt, sitemap.xml
  vercel.json, netlify.toml   only needed if you move to one of those hosts
  assets/
    icons/            browser tab and app icons
    images/           screenshots for this README
    sounds/           empty on purpose: audio.js makes every sound in code
    fonts/            Jersey 10 and Rubik (free, SIL Open Font License)
```

## What each script does

The scripts load top to bottom. A file only uses files above it while loading.

| File | Its one job | Used by |
|---|---|---|
| `storage.js` | Keeps the save in localStorage: `Store.state`, `Store.save()` | everything |
| `settings.js` | The list of settings: `Settings.get()`, `Settings.set()` | everything |
| `i18n.js` * | English, Hindi and Spanish text: `t('Play Game')` | screens, app, game |
| `icons.js` * | Line icons: `icon('play')` | screens, app |
| `themes.js` | The 10 themes and the wall drawings | game, effects, screens |
| `audio.js` | Sound effects and music: `Sound.play('eat')` | app |
| `boards.js` * | Board sizes, shapes, wall layouts, mazes | game, snake |
| `skins.js` | The 19 snakes: colours, patterns, heads | snake, screens |
| `snake.js` | The snake's body, its drawing, and the home screen autopilot | game, screens |
| `food.js` | The 11 foods: points, how often they appear, drawings | game, screens |
| `effects.js` * | Particles, floating text, moving background | game, app |
| `progress.js` | XP and ranks, snake evolution, power-ups, food collection | game, screens, statistics, app |
| `boss.js` | The boss: how it moves, spits venom and takes damage | game, screens |
| `game.js` | The 12 modes, rules, clock, scoring, board drawing | app |
| `controls.js` | Keys, swipes and on-screen buttons | app |
| `achievements.js` | Achievements, challenges, daily missions, daily gift | app, screens, statistics |
| `leaderboard.js` | Best scores on this device | statistics, screens |
| `statistics.js` | Adds each finished game to the totals | app, screens |
| `screens.js` * | The HTML of every menu screen | app |
| `splash.js` | The opening screen | app |
| `pwa.js` | Install button and offline play | app, screens |
| `app.js` | Joins it all: screens, clicks, sounds, game over | – |

\* Added to your original list, so that `app.js` and `game.js` stay readable.

## What happens when the snake eats an apple

1. `controls.js` hears an arrow key and calls `game.turn(direction)`.
2. `game.js` runs `step()`: the snake moves one square and lands on the apple.
3. `eat()` adds points and coins, grows the snake, and places a new apple.
4. `game.js` calls `onEvent('eat', …)`.
5. `app.js` receives it, plays the sound, updates the score and checks achievements.

So `game.js` never touches the menus, and `app.js` never touches the rules.

## A good order to read the code

`storage.js` → `settings.js` → `food.js` → the `Snake` class in `snake.js` → `step()` and `eat()` in `game.js` → `onGameEvent()` in `app.js`

## Easy things to change

- Points of a food: `types` at the top of `food.js`
- Price of a snake: `unlock: { coins: … }` in `skins.js`
- Speed of a mode: `pace` in the `Modes` list in `game.js`
- Achievement rewards: `coins` in `achievements.js`
- Boss strength: `info` at the top of `boss.js`
- Your contact links: `contacts` in `screens.js` (search for "public contact links")
- Length of the opening screen: `LENGTH` in `splash.js`

## Good to know

- Progress lives in one browser on one device. The leaderboard is local, not online.
- Vibration works only on phones and browsers that support it (not on iPhone).

## Hosting

The site is on GitHub Pages: repository `AnuragSeth23/snakeverse`, branch `main`, folder `/ (root)`. There is no build command and no secret key.

**Update the website:** open the repository, go into the right folder (for example `js`), choose *Add file > Upload files*, drop the changed file, and press *Commit changes*. The site refreshes in a minute or two. If you add a new file, also add its name to `FILES` in `sw.js`.

**Custom domain:** buy a domain, then open *Settings > Pages > Custom domain* in the repository and follow the DNS steps shown there. Then replace `https://anuragseth23.github.io/snakeverse/` with your address in `index.html`, `robots.txt` and `sitemap.xml`. Saved progress belongs to one address, so players start fresh on a new domain.

## Android app

`SnakeVerse.apk` sits next to `index.html` in the repository. It has the whole game inside, so it works without internet. The website's *Android app* link downloads it. To publish a new version, upload the new file with the same name.
A new app version needs a new build signed with the same key file. Keep `snakeverse-key.jks` and its password private, and never upload them here.
