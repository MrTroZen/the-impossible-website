# The Impossible Website

Five small browser games, built with HTML, CSS, and vanilla JavaScript.

Open `index.html` in a browser to play. There are no dependencies or build steps.

## Games

- **The Runaway Button:** catch the moving button. Touch uses a three-tap sequence; calm mode provides a stationary catch control.
- **Don’t Press:** press the button, then spin for one of sixteen forfeits.
- **The Blocker:** pick up the cookie on the right and return it to the left pad. Easy has 3 alien ships; Medium has 6. Impossible has 8 ships, 3 bottom and 2 top missile launchers, and 3 cookie turrets. Aliens and straight turret bullets move at 1.5× your top speed. Guided missiles move at ⅔ speed. Turrets fire four shots 80ms apart, then reload for 1.1 seconds. Projectiles can destroy aliens. A hit loses your cargo and respawns the ship.
- **Colour Chaos:** match the swatch to a moving colour. Use the mouse or keys 1–8. Slow motion and hints are available.
- **Secret Doors:** choose between five doors. After each empty door is revealed, keep your pick or switch. One door holds the prize.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and game controls |
| `style.css` | Shared charcoal-and-amber interface, layouts, and game pieces |
| `wheel.js` | Button interaction, wheel drawing, and forfeits |
| `blocker.js` | Flight controls, enemy modes, projectiles, and cookie delivery |
| `colour-chaos.js` | Colour selection, bouncing options, hints, and streaks |
| `secret-door.js` | Door choices, reveals, rounds, and winnings |

## Interface

The site uses one neutral palette with an amber accent, system fonts, flat backgrounds, and short instructions. Colour-matching swatches retain their actual colours. Ship paint is an optional game setting.

The five playable games are linked from the home page. Unfinished experiments and the secret teaser have been removed. Game IDs and native controls remain stable.

## Accessibility and checks

Keep keyboard focus visible and provide labels for every control. The Runaway Button respects reduced motion and includes calm mode. The flight game pauses when its window loses focus. Colour matching also supports number keys.

When changing the site, check all five games, reset paths, modal dismissal, difficulty switching, keyboard controls, and phone layouts. Keep visual effects separate from the game state.
