# THE IMPOSSIBLE WEBSITE

**The website that doesn't want you here.**

A colourful, responsive homepage with its first playable experiment: The Runaway Button. Built entirely with HTML5 and CSS3. No JavaScript, libraries, external fonts, backend, or build step.

## Files

- `index.html` — semantic page structure, navigation, copy, and CSS illustration elements.
- `style.css` — colour variables, layout, illustrations, animations, responsive rules, and accessibility styles. Sections are clearly labelled.
- `wheel.js` — vanilla JavaScript powering the DO NOT PRESS button interactions, 16-segment canvas wheel, Web Audio synth effects, and confetti celebration.
- `blocker.js` — vanilla JavaScript powering The Blocker cookie rescue in an arena with 1.5× its previous minimum height at each breakpoint. Easy has 3 alien ships, Medium has 6, and Impossible has 8 plus 5 guided-missile launchers (3 bottom, 2 top) and 3 burst turrets guarding the cookie. All alien ships match your 62×34px hull and fly at 1.5× your maximum speed. Guided missiles fly at two-thirds of your maximum speed, track you with a limited turning rate, and can destroy alien ships through crossfire. Cookie turrets lock their aim for each 4-shot burst, fire shots 80ms apart, and reload for 1.1 seconds. Their bullets travel straight at 1.5× your maximum speed and can also hit aliens. Destroyed aliens stay out until a new sortie (delivery, player respawn, reset, or mode change). Fly over the cookie on the right and return it to the left home pad to score. Getting caught loses your cargo. Changing mode resets the mission and scores. Supports arrow keys/WASD, pointer steering, touch direction controls, paint, pause, and reset.
- `colour-chaos.js` — vanilla JavaScript powering Colour Chaos with 20 MPH bouncing physics inside a 12x12 arena, deceptive shade generators, exact wrong message reactions, and streak tracking.
- `secret-door.js` — vanilla JavaScript powering The Secret Doors multi-stage Monty Hall paradox challenge: sequential host elimination repeating until the last 2 doors, 3D animated swinging doors, real bag of money ($1M) vs counterfeit traps, keep/switch dilemmas at every stage, and final 50/50 showdown.
- `README.md` — preview and development instructions.

## Preview

Open `index.html` directly in any modern browser. Keep `style.css` in the same folder. Refresh the browser after saving changes.

You can also use your editor's static preview, such as VS Code's Live Server extension. No installation or server is required to view this page.

## Completed sections

1. Compact navigation with working Home, Experiments, and Secrets anchor links.
2. Fullscreen welcome section with an arcade-style title, CSS artwork, gentle floating decorations, a glowing entrance link, and the warning strip.
3. Responsive grid containing all eight experiment cards, each with a CSS illustration, description, hover treatment, and keyboard-accessible link.
4. Playable Runaway Button experiment with mouse, touch, keyboard, success, reset, and reduced-motion states.
5. Secret teaser with an animated question mark.
6. Footer with both requested messages.

The Runaway Button card opens the playable `#runaway-button` section. The other seven cards still reveal a short “coming soon” notice using CSS `:target`.

## Play The Runaway Button

- **Mouse on a wide screen:** the desktop arena is 840px tall, double its original 420px height. The button continuously races along a predefined route that scales to nearly the full arena width and height, completing a lap every 3.2 seconds. It moves left, right, up, and down without pauses, even when the pointer leaves the arena. Catch it as it passes or use the stationary calm-mode control below. This is a fixed CSS animation, not mouse tracking.
- **Touch or a narrow screen:** tap `CLICK ME!` in the centre, then at the right, then at the left. The first two taps select native radios that reveal the next fixed position. The final tap catches it. There are no hover requirements or timers.
- **Keyboard:** Tab to the visible “Catch without chasing” checkbox below the arena and press Space. It stays in one place, pauses desktop motion when focused, and displays the same success screen. The touch radio group also supports native arrow-key navigation.
- **Reduced motion:** the arena shows one stationary `CLICK ME!` control. All animations and transitions are disabled by the site's reduced-motion rules.
- **Replay:** uncheck the catch control to play again, or activate `RESET EXPERIMENT` to clear the win state and return the touch challenge to its first position.

The single native `#runaway-caught` checkbox stores the win state. Labels on the arena buttons activate it; CSS `:checked` selectors reveal the success message and hide the challenge. A live region contains the success content. The form's native reset button clears both the checkbox and the tap-position radio group. No form data is submitted, stored, or sent anywhere.

Experiment CSS is appended under section 10 of `style.css`; all existing design rules are retained.

## Add future experiments

Add new experiment sections in `index.html` after the closing tag of the experiments section and before the secret teaser. A comment marks each major section.

When adding a real experiment, **move** its ID from the placeholder `<article>` onto the new `<section>`. Each ID must occur only once. The existing card link will then navigate to the new section without changing its `href`.

| Experiment | Future section ID / existing link target |
| --- | --- |
| The Runaway Button (implemented) | `runaway-button` |
| Don't Press the Button (implemented) | `dont-press` |
| The Blocker (implemented) | `the-blocker` |
| Colour Chaos (implemented) | `colour-chaos` |
| The Secret Door (implemented) | `secret-doors` |
| Find the Hidden Thing | `hidden-thing` |
| The Impossible Quiz | `impossible-quiz` |
| System Error | `system-error` |

For example, to implement The Secret Door, move `id="secret-door"` off its card and add:

```html
<section id="secret-door" aria-labelledby="door-experiment-title">
  <h2 id="door-experiment-title">The Secret Door</h2>
  <!-- Add the future HTML and CSS experiment here. -->
</section>
```

Remove the corresponding “coming soon” notice once an experiment is ready. Keep all future interactions native to HTML and CSS.

## Styling and accessibility

- Change palette colours in the `:root` variables at the top of `style.css`.
- Grid and Flexbox adapt the page to desktop, tablet, and mobile screens.
- All visible artwork is made with CSS and text; decorative elements are hidden from assistive technology.
- A skip link, semantic landmarks, descriptive links, and visible keyboard focus support keyboard and screen-reader use.
- Reduced-motion preferences disable animations, transitions, and smooth scrolling.
- Motion is gentle and decorative. There are no flashing effects.

## Quick manual check

- Resize the browser to desktop, tablet, and narrow mobile widths; check readability and horizontal overflow.
- Use Tab, Shift+Tab, and Enter to navigate the page and activate links.
- Try the navigation, entrance link, and each experiment placeholder.
- Catch the Runaway Button with the mouse, touch steps, and the stationary keyboard control. Check both success messages, then reset and replay.
- Enable reduced motion in your device's accessibility settings and reload.

## Verification

Verified in headless Chrome using native mouse, emulated touch, and keyboard events: desktop escape and catch, the three-tap mobile path, Space on the stationary checkbox, both reset paths, and the reduced-motion catch. The success screen was also inspected at desktop and 320px mobile widths. No horizontal page overflow was detected at 320, 390, 768, or 1280px.

Existing navigation links and an existing coming-soon placeholder were exercised in the browser. Source checks confirmed all anchor, label, and ARIA references resolve; IDs are unique; HTML nesting and CSS brace balance are valid; and no JavaScript or external dependencies were added. The original navigation, hero, secret teaser, footer, seven other cards, and all existing CSS rules are unchanged. These checks use browser emulation, not a physical phone.
