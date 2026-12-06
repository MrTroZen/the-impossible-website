/** The Blocker: cookie rescue, alien patrols, guided missiles, and burst turrets. */
(function () {
  'use strict';
  const section = document.getElementById('the-blocker');
  const field = document.getElementById('barrier-highway');
  const playerEl = document.getElementById('cursor-car');
  if (!section || !field || !playerEl) return;
  const fleetEl = document.getElementById('alien-fleet');
  const groundLayer = document.getElementById('flight-ground-layer');
  const missileLayer = document.getElementById('flight-missile-layer');
  const effectsLayer = document.getElementById('flight-effects-layer');
  const modeInputs = Array.from(section.querySelectorAll('input[name="blocker-mode"]'));
  const patrolStatus = document.getElementById('blocker-patrol-status');
  const threatNote = document.getElementById('flight-threat-note');
  const homeEl = document.getElementById('spawn-pad');
  const cookieEl = document.getElementById('flight-cookie');
  const cargoEl = document.getElementById('ship-cookie');
  const missionEl = document.getElementById('blocker-mission');
  const tauntEl = document.getElementById('taunt-message');
  const hitsEl = document.getElementById('blocker-blocked-count');
  const winsEl = document.getElementById('blocker-wins-count');
  const toggleBtn = document.getElementById('btn-toggle-car');
  const resetBtn = document.getElementById('btn-blocker-reset');
  const banner = document.getElementById('cookie-win-banner');
  const paintButtons = Array.from(section.querySelectorAll('.btn-paint'));
  const directionButtons = Array.from(section.querySelectorAll('[data-flight-key]'));

  // Keyboard and pointer share a speed limit. Alien velocity is exactly 1.5x it.
  const PLAYER_MAX_SPEED = 600;
  const ALIEN_SPEED_RATIO = 1.5;
  const MISSILE_SPEED_RATIO = 1 / 1.5;
  const MISSILE_TURN_RATE = 3.2; // Radians per second: guided, but possible to out-turn.
  const FIRE_INTERVAL = 2.7;
  const MAX_MISSILES = 20;
  const BULLET_SPEED_RATIO = 1.5;
  const BURST_SIZE = 4;
  const BURST_SHOT_INTERVAL = 0.08;
  const BURST_COOLDOWN = 1.1;
  const MAX_BULLETS = 64;
  const MODES = {
    easy: { name: 'Easy', ships: 3, launchers: 0, turrets: 0 },
    medium: { name: 'Medium', ships: 6, launchers: 0, turrets: 0 },
    impossible: { name: 'Impossible', ships: 8, launchers: 5, turrets: 3 }
  };
  const SHIP_COLORS = ['#a5f66c', '#c084fc', '#ffae54', '#67e8f9', '#f472b6', '#facc15', '#818cf8', '#fb7185'];
  const HALF_WIDTH = 31;
  const HALF_HEIGHT = 17;
  const EDGE = Math.ceil(Math.hypot(HALF_WIDTH, HALF_HEIGHT));
  const keys = new Set();
  const touchKeys = new Map();
  const flightKeys = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD']);
  const player = { x: 0, y: 0, angle: 0, vx: 0, vy: 0 };
  const aliens = [];
  const launchers = [];
  const missiles = [];
  const turrets = [];
  const bullets = [];
  const effects = [];
  let mode = 'easy';
  let width = 0;
  let height = 0;
  let home = { x: 0, y: 0 };
  let cookie = { x: 0, y: 0 };
  let running = false;
  let carrying = false;
  let hits = 0;
  let wins = 0;
  let recovery = 0;
  let protection = 0;
  let bannerTime = 0;
  let lastTime = null;
  let pointerTarget = null;
  let steeringPointer = null;
  let audioCtx = null;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const speed = () => Math.min(PLAYER_MAX_SPEED, width * 0.9);
  const editable = target => target instanceof Element && !!target.closest('input, textarea, select, [contenteditable="true"]');

  function say(message) {
    if (tauntEl) tauntEl.textContent = message;
  }

  function playSound(type) {
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!audioCtx) audioCtx = new Audio();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const notes = type === 'win' ? [523, 659, 784, 1047] : type === 'pickup' ? [659, 988] : [150, 75];
      notes.forEach((frequency, i) => {
        const time = audioCtx.currentTime + i * 0.08;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type === 'hit' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(frequency, time);
        gain.gain.setValueAtTime(0.12, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(time);
        osc.stop(time + 0.24);
        osc.onended = () => { osc.disconnect(); gain.disconnect(); };
      });
    } catch (_) { /* Flight still works without audio. */ }
  }

  function setCargo(value) {
    carrying = value;
    cargoEl.hidden = !value;
    cookieEl.classList.toggle('collected', value);
    homeEl.classList.toggle('awaiting-cookie', value);
    missionEl.textContent = value ? 'COOKIE ON BOARD — BRING IT HOME' : 'MISSION: COLLECT THE COOKIE';
    field.classList.toggle('carrying-cookie', value);
  }

  function clearControls() {
    keys.clear();
    touchKeys.clear();
    pointerTarget = null;
    steeringPointer = null;
    player.vx = 0;
    player.vy = 0;
    directionButtons.forEach(button => button.classList.remove('pressed'));
  }

  function resetAliens() {
    const columns = Math.ceil(aliens.length / 2);
    const left = Math.min(home.x + 62, width / 2 - 5);
    const right = Math.max(cookie.x - 62, width / 2 + 5);
    aliens.forEach((alien, i) => {
      alien.alive = true;
      alien.element.hidden = false;
      alien.x = left + ((i % columns) + 0.5) / columns * (right - left);
      alien.y = height * (0.24 + Math.floor(i / columns) * 0.44 + (i % 2) * 0.1);
      const direction = 0.98 + i * 2.399963;
      alien.dx = Math.cos(direction);
      alien.dy = Math.sin(direction);
      alien.angle = direction;
    });
    updatePatrolStatus();
  }

  function updatePatrolStatus() {
    const remaining = aliens.filter(alien => alien.alive).length;
    patrolStatus.textContent = remaining + '/' + MODES[mode].ships + ' SHIPS / 1.5× SPEED'
      + (MODES[mode].launchers ? ' / 5 SAMs / 3 BURST TURRETS' : '');
  }

  function clearMissiles() {
    missiles.forEach(missile => missile.element.remove());
    missiles.length = 0;
  }

  function resetDefences() {
    clearMissiles();
    bullets.forEach(bullet => bullet.element.remove());
    bullets.length = 0;
    effects.forEach(effect => effect.element.remove());
    effects.length = 0;
    launchers.forEach(launcher => { launcher.cooldown = launcher.initialCooldown; });
    turrets.forEach(turret => {
      turret.cooldown = turret.initialCooldown;
      turret.shotsRemaining = 0;
      turret.shotTimer = 0;
      turret.burstAngle = Math.PI;
    });
  }

  function positionLaunchers() {
    launchers.forEach((launcher, i) => {
      launcher.x = width * (i < 3 ? 0.28 + i * 0.22 : 0.38 + (i - 3) * 0.24);
      launcher.y = i < 3 ? height - 25 : 25;
      launcher.element.style.left = launcher.x + 'px';
      launcher.element.style.top = launcher.y + 'px';
    });
    const spacing = clamp(height * 0.18, 95, 145);
    turrets.forEach((turret, i) => {
      // Guard the cookie in a triangle without covering its pickup position.
      turret.x = i === 1 ? cookie.x - 76 : width - 30;
      turret.y = cookie.y + (i - 1) * spacing;
      turret.element.style.left = turret.x + 'px';
      turret.element.style.top = turret.y + 'px';
    });
  }

  function setMode(nextMode) {
    if (!Object.prototype.hasOwnProperty.call(MODES, nextMode)) return;
    setRunning(false);
    resetDefences();
    mode = nextMode;
    fleetEl.replaceChildren();
    groundLayer.replaceChildren();
    aliens.length = 0;
    launchers.length = 0;
    turrets.length = 0;
    for (let i = 0; i < MODES[mode].ships; i++) {
      const element = document.createElement('div');
      element.className = 'flight-ship alien-ship';
      element.style.setProperty('--ship-color', SHIP_COLORS[i]);
      element.innerHTML = '<span class="ship-hull"></span><span class="ship-cockpit"></span><span class="ship-wing wing-top"></span><span class="ship-wing wing-bottom"></span><span class="ship-engine"></span><span class="alien-eyes">••</span>';
      fleetEl.appendChild(element);
      aliens.push({ element, x: 0, y: 0, angle: 0, dx: 0, dy: 0, alive: true });
    }
    for (let i = 0; i < MODES[mode].launchers; i++) {
      const element = document.createElement('div');
      element.className = 'ground-launcher ' + (i < 3 ? 'launcher-bottom' : 'launcher-top');
      element.innerHTML = '<span class="launcher-base"></span><span class="launcher-barrel"></span><span class="launcher-charge"></span><span class="launcher-label">SAM ' + (i + 1) + '</span>';
      groundLayer.appendChild(element);
      const initialCooldown = [1.2, 2.0, 2.8, 1.6, 2.4][i];
      launchers.push({ element, barrel: element.querySelector('.launcher-barrel'), x: 0, y: 0, cooldown: initialCooldown, initialCooldown });
    }
    for (let i = 0; i < MODES[mode].turrets; i++) {
      const element = document.createElement('div');
      element.className = 'cookie-turret';
      element.innerHTML = '<span class="launcher-base"></span><span class="launcher-barrel"></span><span class="launcher-charge"></span><span class="launcher-label">GUN ' + (i + 1) + '</span>';
      groundLayer.appendChild(element);
      const initialCooldown = 0.85 + i * 0.4;
      turrets.push({ element, barrel: element.querySelector('.launcher-barrel'), x: 0, y: 0, initialCooldown, cooldown: initialCooldown, shotsRemaining: 0, shotTimer: 0, burstAngle: Math.PI });
    }
    modeInputs.forEach(input => { input.checked = input.value === mode; });
    field.dataset.mode = mode;
    threatNote.textContent = mode === 'impossible'
      ? '5 guided-missile launchers: 3 below and 2 above. Missiles fly at ⅔ your top speed. Three cookie turrets fire rapid 4-round bursts of straight bullets at 1.5× your top speed. Crossfire can destroy aliens too!'
      : MODES[mode].ships + ' alien patrols. No ground launchers. Aliens fly at 1.5× your top speed.';
    resetMission();
    positionLaunchers();
    render();
    say(MODES[mode].name + ' mode ready: ' + MODES[mode].ships + ' alien ships'
      + (MODES[mode].launchers ? ', 5 guided-missile launchers, and 3 cookie turrets. Watch the crossfire!' : '. Collect the cookie and bring it home.'));
  }

  function respawn() {
    player.x = home.x;
    player.y = home.y;
    player.angle = 0;
    clearControls();
    resetAliens();
    resetDefences();
    protection = 1;
  }

  function measure() {
    const oldWidth = width;
    const oldHeight = height;
    width = field.clientWidth;
    height = field.clientHeight;
    if (!width || !height) return;
    home = { x: EDGE + 12, y: height / 2 };
    cookie = { x: width - EDGE - 12, y: height / 2 };
    homeEl.style.left = home.x + 'px';
    homeEl.style.top = home.y + 'px';
    cookieEl.style.left = cookie.x + 'px';
    cookieEl.style.top = cookie.y + 'px';
    if (!oldWidth || !oldHeight) {
      respawn();
    } else {
      [player, ...aliens].forEach(ship => {
        ship.x = clamp(ship.x / oldWidth * width, EDGE, width - EDGE);
        ship.y = clamp(ship.y / oldHeight * height, EDGE, height - EDGE);
      });
      clearControls();
      // Discard old trajectories when the battlefield changes size.
      resetDefences();
    }
    positionLaunchers();
    render();
  }

  function setRunning(value) {
    running = value;
    clearControls();
    lastTime = null;
    toggleBtn.textContent = value ? 'PAUSE FLIGHT' : 'LAUNCH / RESUME';
    toggleBtn.setAttribute('aria-pressed', String(value));
    field.classList.toggle('flight-active', value);
    if (!value) say('Flight paused. Launch when you are ready.');
    else say(carrying ? 'Cookie on board! Fly back to the glowing home pad.' : 'Dodge the ' + MODES[mode].ships + ' alien patrols. Collect the cookie, then bring it home.');
  }

  // SAT checks rotated hulls. Decorative fins and engine glow are forgiving.
  function collides(a, b) {
    const axes = [a.angle, a.angle + Math.PI / 2, b.angle, b.angle + Math.PI / 2];
    return axes.every(angle => {
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      const project = ship => 27 * Math.abs(Math.cos(ship.angle) * dx + Math.sin(ship.angle) * dy)
        + 13 * Math.abs(-Math.sin(ship.angle) * dx + Math.cos(ship.angle) * dy);
      return Math.abs((b.x - a.x) * dx + (b.y - a.y) * dy) < project(a) + project(b);
    });
  }

  function addExplosion(x, y) {
    const element = document.createElement('span');
    element.className = 'flight-explosion';
    element.style.left = x + 'px';
    element.style.top = y + 'px';
    effectsLayer.appendChild(element);
    effects.push({ element, life: 0.45 });
  }

  function updateEffects(dt) {
    for (let i = effects.length - 1; i >= 0; i--) {
      const effect = effects[i];
      effect.life -= dt;
      if (effect.life <= 0) {
        effect.element.remove();
        effects.splice(i, 1);
      } else {
        effect.element.style.opacity = effect.life / 0.45;
        effect.element.style.transform = 'translate(-50%, -50%) scale(' + (1 + (1 - effect.life / 0.45) * 2) + ')';
      }
    }
  }

  function fireMissile(launcher) {
    if (missiles.length >= MAX_MISSILES) return;
    const angle = Math.atan2(player.y - (launcher.y - 10), player.x - launcher.x);
    const element = document.createElement('span');
    element.className = 'guided-missile';
    missileLayer.appendChild(element);
    missiles.push({ element, x: launcher.x + Math.cos(angle) * 28, y: launcher.y - 10 + Math.sin(angle) * 28, angle, life: 9 });
    launcher.cooldown = FIRE_INTERVAL;
  }

  function removeMissile(index) {
    missiles[index].element.remove();
    missiles.splice(index, 1);
  }

  // Circle versus rotated hull, in the hull's local coordinates.
  function projectileHitsShip(projectile, ship, radius = 6) {
    const dx = projectile.x - ship.x;
    const dy = projectile.y - ship.y;
    const x = dx * Math.cos(ship.angle) + dy * Math.sin(ship.angle);
    const y = -dx * Math.sin(ship.angle) + dy * Math.cos(ship.angle);
    return Math.hypot(x - clamp(x, -27, 27), y - clamp(y, -13, 13)) <= radius;
  }

  function hitPlayer(source) {
    if (recovery > 0 || protection > 0) return;
    hits++;
    hitsEl.textContent = hits;
    const lostCookie = carrying;
    setCargo(false);
    bannerTime = 0;
    banner.classList.remove('show');
    recovery = 0.65;
    playerEl.classList.add('spinout');
    addExplosion(player.x, player.y);
    clearControls();
    playSound('hit');
    const message = source === 'missile' ? 'GUIDED MISSILE HIT! ' : source === 'bullet' ? 'TURRET BURST HIT! ' : 'Alien interception! ';
    say(message
      + (lostCookie ? 'The cookie is back on the right. Returning you home.' : 'Returning you to the home pad. Try a different route.'));
  }

  function destroyAlien(alien) {
    alien.alive = false;
    alien.element.hidden = true;
    addExplosion(alien.x, alien.y);
    updatePatrolStatus();
    playSound('hit');
  }

  function fireBullet(turret) {
    if (bullets.length >= MAX_BULLETS) return false;
    const angle = turret.burstAngle;
    const element = document.createElement('span');
    element.className = 'turret-bullet';
    missileLayer.appendChild(element);
    bullets.push({ element, x: turret.x + Math.cos(angle) * 30, y: turret.y - 10 + Math.sin(angle) * 30, angle, life: 3.5 });
    return true;
  }

  function updateTurrets(dt) {
    turrets.forEach(turret => {
      if (turret.shotsRemaining === 0) {
        turret.cooldown = Math.max(0, turret.cooldown - dt);
        if (turret.cooldown === 0 && bullets.length + BURST_SIZE <= MAX_BULLETS) {
          // Lock aim for all four shots. Bullets never steer after being fired.
          turret.burstAngle = Math.atan2(player.y - (turret.y - 10), player.x - turret.x);
          turret.shotsRemaining = BURST_SIZE;
          turret.shotTimer = 0;
        }
      }
      if (turret.shotsRemaining > 0) {
        turret.shotTimer -= dt;
        while (turret.shotsRemaining > 0 && turret.shotTimer <= 0) {
          if (!fireBullet(turret)) break;
          turret.shotsRemaining--;
          turret.shotTimer += BURST_SHOT_INTERVAL;
          if (turret.shotsRemaining === 0) {
            turret.cooldown = BURST_COOLDOWN;
            turret.shotTimer = 0;
          }
        }
      }
    });
  }

  function updateBullets(dt) {
    for (let i = bullets.length - 1; i >= 0; i--) {
      const bullet = bullets[i];
      bullet.x += Math.cos(bullet.angle) * speed() * BULLET_SPEED_RATIO * dt;
      bullet.y += Math.sin(bullet.angle) * speed() * BULLET_SPEED_RATIO * dt;
      bullet.life -= dt;
      const alien = aliens.find(ship => ship.alive && projectileHitsShip(bullet, ship, 3));
      const playerHit = !alien && projectileHitsShip(bullet, player, 3);
      if (alien) destroyAlien(alien);
      if (alien || playerHit || bullet.life <= 0 || bullet.x < -24 || bullet.x > width + 24 || bullet.y < -24 || bullet.y > height + 24) {
        bullet.element.remove();
        bullets.splice(i, 1);
      }
      if (playerHit) {
        hitPlayer('bullet');
        if (recovery > 0) return;
      }
    }
  }

  function updateDefences(dt) {
    launchers.forEach(launcher => {
      launcher.cooldown = Math.max(0, launcher.cooldown - dt);
      if (launcher.cooldown === 0) fireMissile(launcher);
    });
    for (let i = missiles.length - 1; i >= 0; i--) {
      const missile = missiles[i];
      const targetAngle = Math.atan2(player.y - missile.y, player.x - missile.x);
      const difference = Math.atan2(Math.sin(targetAngle - missile.angle), Math.cos(targetAngle - missile.angle));
      missile.angle += clamp(difference, -MISSILE_TURN_RATE * dt, MISSILE_TURN_RATE * dt);
      missile.x += Math.cos(missile.angle) * speed() * MISSILE_SPEED_RATIO * dt;
      missile.y += Math.sin(missile.angle) * speed() * MISSILE_SPEED_RATIO * dt;
      missile.life -= dt;
      if (missile.life <= 0 || missile.x < -80 || missile.x > width + 80 || missile.y < -80 || missile.y > height + 80) {
        removeMissile(i);
        continue;
      }
      // Friendly fire: any living alien can intercept a player-seeking missile.
      const alien = aliens.find(ship => ship.alive && projectileHitsShip(missile, ship));
      if (alien) {
        destroyAlien(alien);
        removeMissile(i);
        continue;
      }
      if (projectileHitsShip(missile, player)) {
        removeMissile(i);
        hitPlayer('missile');
        if (recovery > 0) return;
      }
    }
  }

  function getInput(dt) {
    let x = 0;
    let y = 0;
    const pressed = code => keys.has(code) || Array.from(touchKeys.values()).includes(code);
    if (pressed('ArrowLeft') || pressed('KeyA')) x--;
    if (pressed('ArrowRight') || pressed('KeyD')) x++;
    if (pressed('ArrowUp') || pressed('KeyW')) y--;
    if (pressed('ArrowDown') || pressed('KeyS')) y++;
    if (x || y) {
      pointerTarget = null;
      const length = Math.hypot(x, y);
      return { x: x / length * speed(), y: y / length * speed() };
    }
    if (pointerTarget) {
      x = pointerTarget.x - player.x;
      y = pointerTarget.y - player.y;
      const distance = Math.hypot(x, y);
      if (distance > 1) {
        const velocity = Math.min(speed(), distance / dt);
        return { x: x / distance * velocity, y: y / distance * velocity };
      }
    }
    return { x: 0, y: 0 };
  }

  function update(dt) {
    updateEffects(dt);
    bannerTime = Math.max(0, bannerTime - dt);
    banner.classList.toggle('show', bannerTime > 0);
    protection = Math.max(0, protection - dt);
    if (recovery > 0) {
      recovery = Math.max(0, recovery - dt);
      if (recovery === 0) {
        playerEl.classList.remove('spinout');
        respawn();
      }
      return;
    }

    const input = getInput(dt);
    const blend = 1 - Math.exp(-15 * dt);
    player.vx += (input.x - player.vx) * blend;
    player.vy += (input.y - player.vy) * blend;
    player.x = clamp(player.x + player.vx * dt, EDGE, width - EDGE);
    player.y = clamp(player.y + player.vy * dt, EDGE, height - EDGE);
    if (Math.hypot(player.vx, player.vy) > 2) player.angle = Math.atan2(player.vy, player.vx);

    // Small docking pockets at either end; both crossings have live alien patrols.
    const patrolLeft = Math.min(home.x + 62, width / 2 - 5);
    const patrolRight = Math.max(cookie.x - 62, width / 2 + 5);
    aliens.forEach(alien => {
      if (!alien.alive) return;
      alien.x += alien.dx * speed() * ALIEN_SPEED_RATIO * dt;
      alien.y += alien.dy * speed() * ALIEN_SPEED_RATIO * dt;
      if (alien.x <= patrolLeft) { alien.x = patrolLeft; alien.dx = Math.abs(alien.dx); }
      if (alien.x >= patrolRight) { alien.x = patrolRight; alien.dx = -Math.abs(alien.dx); }
      if (alien.y <= EDGE) { alien.y = EDGE; alien.dy = Math.abs(alien.dy); }
      if (alien.y >= height - EDGE) { alien.y = height - EDGE; alien.dy = -Math.abs(alien.dy); }
      alien.angle = Math.atan2(alien.dy, alien.dx);
    });

    updateDefences(dt);
    if (recovery > 0) return;
    updateTurrets(dt);
    updateBullets(dt);
    if (recovery > 0) return;
    if (protection === 0 && aliens.some(alien => alien.alive && collides(player, alien))) {
      hitPlayer('alien');
      return;
    }

    if (!carrying && Math.hypot(player.x - cookie.x, player.y - cookie.y) < 31) {
      setCargo(true);
      playSound('pickup');
      say('COOKIE GRABBED! No win yet — carry it back to the home pad on the left.');
    } else if (carrying && Math.hypot(player.x - home.x, player.y - home.y) < 31) {
      wins++;
      winsEl.textContent = wins;
      setCargo(false);
      bannerTime = 2;
      banner.classList.add('show');
      playSound('win');
      resetAliens();
      resetDefences();
      protection = 1;
      say('COOKIE DELIVERED! +1 win. Your next cookie is ready on the right.');
      if (typeof window.triggerConfetti === 'function') window.triggerConfetti();
    }
  }

  function render() {
    [player, ...aliens].forEach(ship => {
      const element = ship.element || playerEl;
      element.style.left = ship.x + 'px';
      element.style.top = ship.y + 'px';
      element.style.transform = 'translate(-50%, -50%) rotate(' + ship.angle + 'rad)';
    });
    [...missiles, ...bullets].forEach(missile => {
      missile.element.style.left = missile.x + 'px';
      missile.element.style.top = missile.y + 'px';
      missile.element.style.transform = 'translate(-50%, -50%) rotate(' + missile.angle + 'rad)';
    });
    launchers.forEach(launcher => {
      const angle = Math.atan2(player.y - (launcher.y - 10), player.x - launcher.x);
      launcher.barrel.style.transform = 'rotate(' + angle + 'rad)';
      launcher.element.style.setProperty('--charge', clamp(1 - launcher.cooldown / FIRE_INTERVAL, 0, 1));
    });
    turrets.forEach(turret => {
      const angle = turret.shotsRemaining > 0 ? turret.burstAngle : Math.atan2(player.y - (turret.y - 10), player.x - turret.x);
      turret.barrel.style.transform = 'rotate(' + angle + 'rad)';
      turret.element.style.setProperty('--charge', turret.shotsRemaining > 0 ? 1 : clamp(1 - turret.cooldown / BURST_COOLDOWN, 0, 1));
    });
    playerEl.classList.toggle('spawn-protected', protection > 0 && recovery === 0);
  }

  function frame(time) {
    const rect = field.getBoundingClientRect();
    const visible = rect.bottom > 0 && rect.top < window.innerHeight && !document.hidden;
    if (running && visible && width && height && lastTime !== null) {
      // Substeps prevent fast ships tunnelling through each other at low frame rates.
      let remaining = Math.min((time - lastTime) / 1000, 0.05);
      while (remaining > 0) {
        const dt = Math.min(remaining, 1 / 120);
        update(dt);
        remaining -= dt;
      }
      render();
    } else if (!visible) clearControls();
    lastTime = time;
    requestAnimationFrame(frame);
  }

  toggleBtn.addEventListener('click', () => { setRunning(!running); if (running) field.focus({ preventScroll: true }); });
  function resetMission() {
    hits = 0;
    wins = 0;
    hitsEl.textContent = '0';
    winsEl.textContent = '0';
    recovery = 0;
    bannerTime = 0;
    playerEl.classList.remove('spinout');
    banner.classList.remove('show');
    setCargo(false);
    respawn();
    render();
    say('Mission reset. Collect the cookie on the right and fly it back home.');
  }
  resetBtn.addEventListener('click', resetMission);
  modeInputs.forEach(input => input.addEventListener('change', () => { if (input.checked) setMode(input.value); }));

  window.addEventListener('keydown', event => {
    if (!flightKeys.has(event.code) || editable(event.target) || event.altKey || event.ctrlKey || event.metaKey) return;
    const rect = field.getBoundingClientRect();
    if (rect.top >= window.innerHeight || rect.bottom <= 0 || !section.contains(document.activeElement)) return;
    event.preventDefault();
    if (!running) setRunning(true);
    keys.add(event.code);
    pointerTarget = null;
  });
  window.addEventListener('keyup', event => keys.delete(event.code));
  window.addEventListener('blur', () => { if (running) setRunning(false); else clearControls(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && running) setRunning(false); });

  function steer(event) {
    const rect = field.getBoundingClientRect();
    pointerTarget = {
      x: clamp(event.clientX - rect.left - field.clientLeft, EDGE, width - EDGE),
      y: clamp(event.clientY - rect.top - field.clientTop, EDGE, height - EDGE)
    };
  }
  field.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    field.focus({ preventScroll: true });
    if (!running) setRunning(true);
    steeringPointer = event.pointerId;
    field.setPointerCapture(event.pointerId);
    steer(event);
  });
  field.addEventListener('pointermove', event => { if (event.pointerId === steeringPointer) steer(event); });
  field.addEventListener('pointerup', event => { if (event.pointerId === steeringPointer) steeringPointer = null; });
  field.addEventListener('pointercancel', () => { steeringPointer = null; pointerTarget = null; });

  directionButtons.forEach(button => {
    button.addEventListener('pointerdown', event => {
      event.preventDefault();
      if (!running) setRunning(true);
      button.setPointerCapture(event.pointerId);
      touchKeys.set(event.pointerId, button.dataset.flightKey);
      button.classList.add('pressed');
      pointerTarget = null;
    });
    const release = event => {
      touchKeys.delete(event.pointerId);
      button.classList.remove('pressed');
    };
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
  });

  paintButtons.forEach(button => button.addEventListener('click', () => {
    paintButtons.forEach(other => {
      other.classList.toggle('active', other === button);
      other.setAttribute('aria-pressed', String(other === button));
    });
    playerEl.style.setProperty('--ship-color', button.dataset.color);
  }));

  setCargo(false);
  measure();
  setMode(modeInputs.find(input => input.checked)?.value || 'easy');
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(measure).observe(field);
  else window.addEventListener('resize', measure);
  requestAnimationFrame(frame);
})();
