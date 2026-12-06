/**
 * COLOUR CHAOS — THE 12x12 BOUNCING ARENA (20 MPH)
 * Features:
 * - Displays target colour at the top
 * - Colours bounce around a 12x12 grid arena at 20 MPH
 * - Really similar deceptive impostor shades
 * - Exact wrong response: "WRONG COLOUR. RIGHT CONFIDENCE. 💀"
 * - 2D physics engine with elastic wall rebounds and audio wall-impacts
 * - Speed toggles: 20 MPH, Slow-Mo, and Pause
 * 100% Vanilla JavaScript – No frameworks, no external libraries.
 */

(function () {
  'use strict';

  // DOM Elements
  const section = document.getElementById('colour-chaos');
  const targetNameEl = document.getElementById('chaos-target-name');
  const targetSwatchEl = document.getElementById('chaos-target-swatch');
  const targetHexEl = document.getElementById('chaos-target-hex');
  const arenaEl = document.getElementById('chaos-12x12-arena');
  const containerEl = document.getElementById('chaos-bouncing-container');
  const grid12Cells = document.getElementById('grid-12-cells');
  const speedBadge = document.getElementById('chaos-speed-badge');
  const btnToggleSlowMo = document.getElementById('btn-toggle-slowmo');

  const streakEl = document.getElementById('chaos-streak-count');
  const bestStreakEl = document.getElementById('chaos-best-count');
  const levelEl = document.getElementById('chaos-level-count');

  const resultBanner = document.getElementById('chaos-result-banner');
  const resultTitle = document.getElementById('chaos-result-title');
  const resultMessage = document.getElementById('chaos-result-message');
  const resultCompareBox = document.getElementById('chaos-compare-box');
  const pickedSwatchPreview = document.getElementById('chaos-picked-swatch');
  const pickedHexPreview = document.getElementById('chaos-picked-hex');
  const correctSwatchPreview = document.getElementById('chaos-correct-swatch');
  const correctHexPreview = document.getElementById('chaos-correct-hex');

  const btnNextRound = document.getElementById('btn-chaos-next');
  const btnTryAgain = document.getElementById('btn-chaos-retry');
  const btnNewGame = document.getElementById('btn-chaos-new');
  const btnHint = document.getElementById('btn-chaos-hint');

  // Sound Engine
  let audioCtx = null;

  function initAudio() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function playSound(type) {
    try {
      initAudio();
      if (!audioCtx) return;
      const now = audioCtx.currentTime;

      if (type === 'bounce') {
        // Quick energetic blip on wall impact
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320 + Math.random() * 80, now);
        osc.frequency.exponentialRampToValueAtTime(160, now + 0.035);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.035);
      } else if (type === 'click') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(450, now);
        osc.frequency.exponentialRampToValueAtTime(700, now + 0.06);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.06);
      } else if (type === 'wrong') {
        // Dramatic low buzz + fail chord
        const osc1 = audioCtx.createOscillator();
        const osc2 = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc1.type = 'sawtooth';
        osc2.type = 'sawtooth';
        osc1.frequency.setValueAtTime(140, now);
        osc1.frequency.linearRampToValueAtTime(65, now + 0.38);
        osc2.frequency.setValueAtTime(148, now);
        osc2.frequency.linearRampToValueAtTime(70, now + 0.38);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.38);
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(audioCtx.destination);
        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.38);
        osc2.stop(now + 0.38);
      } else if (type === 'win') {
        // Sparkling victory arpeggio
        const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
        notes.forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          const start = now + idx * 0.065;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.22, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(start);
          osc.stop(start + 0.3);
        });
      } else if (type === 'hint') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(1760, now + 0.15);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
      }
    } catch (e) {}
  }

  // Predefined vivid palette families
  const COLOR_PALETTES = [
    { name: 'CYBER CYAN', h: 186, s: 95, l: 50 },
    { name: 'TOXIC LIME', h: 88, s: 85, l: 55 },
    { name: 'HOT MAGENTA', h: 326, s: 95, l: 55 },
    { name: 'NEON YELLOW', h: 58, s: 98, l: 56 },
    { name: 'ELECTRIC PURPLE', h: 272, s: 88, l: 60 },
    { name: 'RADIOACTIVE TANGERINE', h: 28, s: 96, l: 52 },
    { name: 'LASER EMERALD', h: 152, s: 85, l: 48 },
    { name: 'PLASMA CRIMSON', h: 350, s: 92, l: 52 },
    { name: 'ULTRAVIOLET BLUE', h: 232, s: 90, l: 62 },
    { name: 'SOLAR FLARE GOLD', h: 44, s: 98, l: 52 },
    { name: 'ACID PINK', h: 338, s: 95, l: 58 },
    { name: 'DEEP ABYSS TEAL', h: 172, s: 92, l: 46 }
  ];

  // Game State
  let streak = 0;
  let bestStreak = 0;
  let level = 1;
  let targetColor = null;
  let currentOptions = [];
  let isRoundOver = false;
  let hintUsedThisRound = false;

  // 20 MPH Physics Bouncing State
  // Calibrated to 20 MPH in screen physics: ~8.8 pixels per frame (~530 px/sec at 60 FPS)
  const SPEED_20_MPH = 8.8;
  let currentSpeedMode = '20mph'; // '20mph', 'slowmo', 'paused'
  let speedMultiplier = 1.0;
  let orbs = [];
  let animFrameId = null;
  const ORB_DIAMETER = 72; // Size of bouncing orb in px

  // Restore best streak from storage
  try {
    const saved = sessionStorage.getItem('levelup_chaos_best_streak');
    if (saved) bestStreak = parseInt(saved, 10) || 0;
  } catch (e) {}

  function updateScoreboard() {
    if (streakEl) streakEl.textContent = streak;
    if (bestStreakEl) bestStreakEl.textContent = bestStreak;
    if (levelEl) levelEl.textContent = `LEVEL ${level}`;
  }

  // Populate 144 cells for the 12x12 grid background
  function init12x12GridBackground() {
    if (!grid12Cells || grid12Cells.children.length > 0) return;
    const fragment = document.createDocumentFragment();
    for (let r = 1; r <= 12; r++) {
      for (let c = 1; c <= 12; c++) {
        const cell = document.createElement('span');
        cell.className = 'grid-12-cell';
        cell.dataset.row = r;
        cell.dataset.col = c;
        fragment.appendChild(cell);
      }
    }
    grid12Cells.appendChild(fragment);
  }

  // Helper: HSL to Hex
  function hslToHex(h, s, l) {
    l /= 100;
    const a = (s * Math.min(l, 1 - l)) / 100;
    const f = (n) => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color)
        .toString(16)
        .padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
  }

  // Generate round data (Target colour + ultra-similar impostor shades)
  function generateRound() {
    isRoundOver = false;
    hintUsedThisRound = false;

    if (resultBanner) {
      resultBanner.classList.remove('active', 'success', 'fail');
      resultBanner.style.display = 'none';
    }
    if (resultCompareBox) {
      resultCompareBox.style.display = 'none';
    }

    // Pick base color palette
    const base = COLOR_PALETTES[Math.floor(Math.random() * COLOR_PALETTES.length)];
    const baseH = (base.h + (Math.random() * 20 - 10) + 360) % 360;
    const baseS = Math.min(100, Math.max(70, base.s + (Math.random() * 10 - 5)));
    const baseL = Math.min(75, Math.max(40, base.l + (Math.random() * 10 - 5)));

    targetColor = {
      name: base.name,
      h: baseH,
      s: baseS,
      l: baseL,
      hex: hslToHex(baseH, baseS, baseL),
      isTarget: true
    };

    // Update target display at top
    if (targetNameEl) targetNameEl.textContent = targetColor.name;
    if (targetSwatchEl) {
      targetSwatchEl.style.backgroundColor = targetColor.hex;
      targetSwatchEl.style.boxShadow = `0 0 30px ${targetColor.hex}95, inset 0 0 15px rgba(255,255,255,0.4)`;
    }
    if (targetHexEl) targetHexEl.textContent = targetColor.hex;

    // Number of bouncing colours: 6 options, increases to 8 at level 3+
    const optionCount = level >= 3 ? 8 : 6;

    // Deceptively tight color delta based on level
    const difficultyFactor = Math.max(0.18, 1 - Math.min(level - 1, 9) * 0.085);
    const maxHueDelta = Math.max(1.5, 7.5 * difficultyFactor);
    const maxSatDelta = Math.max(1.0, 4.5 * difficultyFactor);
    const maxLightDelta = Math.max(0.8, 3.8 * difficultyFactor);

    currentOptions = [];
    currentOptions.push(targetColor);

    // Generate similar impostor shades
    for (let i = 1; i < optionCount; i++) {
      const signH = (i % 2 === 0 ? 1 : -1) * (0.4 + Math.random() * 0.6);
      const signS = (i % 3 === 0 ? 1 : -1) * (0.3 + Math.random() * 0.7);
      const signL = (i % 4 === 0 ? 1 : -1) * (0.3 + Math.random() * 0.7);

      const offsetH = (baseH + signH * maxHueDelta + 360) % 360;
      const offsetS = Math.min(100, Math.max(65, baseS + signS * maxSatDelta));
      const offsetL = Math.min(78, Math.max(38, baseL + signL * maxLightDelta));
      const hex = hslToHex(offsetH, offsetS, offsetL);

      currentOptions.push({
        name: base.name,
        h: offsetH,
        s: offsetS,
        l: offsetL,
        hex: hex,
        isTarget: false
      });
    }

    // Shuffle options
    for (let i = currentOptions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [currentOptions[i], currentOptions[j]] = [currentOptions[j], currentOptions[i]];
    }

    setupBouncingOrbs();
  }

  // Setup the bouncing orbs in the 12x12 arena
  function setupBouncingOrbs() {
    if (!containerEl || !arenaEl) return;
    containerEl.innerHTML = '';
    orbs = [];

    const arenaW = arenaEl.clientWidth || 800;
    const arenaH = arenaEl.clientHeight || 800;
    const safeW = arenaW - ORB_DIAMETER;
    const safeH = arenaH - ORB_DIAMETER;

    currentOptions.forEach((option, idx) => {
      const orbEl = document.createElement('button');
      orbEl.type = 'button';
      orbEl.className = 'chaos-bouncing-orb';
      orbEl.dataset.index = idx;
      orbEl.style.backgroundColor = option.hex;
      orbEl.setAttribute('aria-label', `Bouncing color option ${idx + 1}`);

      // Internal glossy reflections and number badge
      const shine = document.createElement('span');
      shine.className = 'orb-shine';
      orbEl.appendChild(shine);

      const numBadge = document.createElement('span');
      numBadge.className = 'orb-badge';
      numBadge.textContent = `#${idx + 1}`;
      orbEl.appendChild(numBadge);

      containerEl.appendChild(orbEl);

      // Grid-distributed initial starting spots so orbs don't spawn stacked
      const cols = currentOptions.length >= 8 ? 4 : 3;
      const rows = 2;
      const c = idx % cols;
      const r = Math.floor(idx / cols);

      const startX = 25 + (c / cols) * (safeW - 50) + (Math.random() * 30 - 15);
      const startY = 25 + (r / rows) * (safeH - 50) + (Math.random() * 30 - 15);

      // 20 MPH Launch Velocity: calibrated to SPEED_20_MPH
      // Diversify launch angles across 360 degrees
      const angle = (idx * (Math.PI * 2 / currentOptions.length)) + (Math.random() * 0.4 - 0.2);
      const vx = Math.cos(angle) * SPEED_20_MPH;
      const vy = Math.sin(angle) * SPEED_20_MPH;

      const orbObj = {
        id: idx,
        element: orbEl,
        x: Math.max(0, Math.min(safeW, startX)),
        y: Math.max(0, Math.min(safeH, startY)),
        vx: vx,
        vy: vy,
        option: option,
        eliminated: false
      };

      orbEl.style.transform = `translate3d(${orbObj.x}px, ${orbObj.y}px, 0)`;

      orbEl.addEventListener('click', (e) => {
        e.stopPropagation();
        handleChoice(orbObj);
      });

      orbs.push(orbObj);
    });

    if (!animFrameId) {
      animFrameId = requestAnimationFrame(physicsLoop);
    }
  }

  // 20 MPH Continuous Bouncing Physics Engine
  function physicsLoop() {
    if (arenaEl && containerEl && orbs.length > 0) {
      const arenaW = arenaEl.clientWidth || 800;
      const arenaH = arenaEl.clientHeight || 800;
      const maxX = Math.max(10, arenaW - ORB_DIAMETER);
      const maxY = Math.max(10, arenaH - ORB_DIAMETER);

      // Only update physics if round is not over and speed multiplier > 0
      if (!isRoundOver && speedMultiplier > 0) {
        orbs.forEach((orb) => {
          if (orb.eliminated) return;

          orb.x += orb.vx * speedMultiplier;
          orb.y += orb.vy * speedMultiplier;

          // Wall collision detection & rebounds
          let bounced = false;

          if (orb.x <= 0) {
            orb.x = 0;
            orb.vx = Math.abs(orb.vx);
            bounced = true;
          } else if (orb.x >= maxX) {
            orb.x = maxX;
            orb.vx = -Math.abs(orb.vx);
            bounced = true;
          }

          if (orb.y <= 0) {
            orb.y = 0;
            orb.vy = Math.abs(orb.vy);
            bounced = true;
          } else if (orb.y >= maxY) {
            orb.y = maxY;
            orb.vy = -Math.abs(orb.vy);
            bounced = true;
          }

          if (bounced) {
            playSound('bounce');
          }

          // Render hardware-accelerated 3D position
          orb.element.style.transform = `translate3d(${orb.x}px, ${orb.y}px, 0)`;
        });
      }
    }

    animFrameId = requestAnimationFrame(physicsLoop);
  }

  // Handle choice when player clicks a 20 MPH bouncing colour
  function handleChoice(chosenOrb) {
    if (isRoundOver) return;
    isRoundOver = true;

    // Reveal hex labels on all orbs
    orbs.forEach((orb) => {
      orb.element.classList.add('revealed');
      const hexLabel = document.createElement('span');
      hexLabel.className = 'orb-hex-reveal';
      hexLabel.textContent = orb.option.hex;
      orb.element.appendChild(hexLabel);

      if (orb.option.isTarget) {
        orb.element.classList.add('is-correct');
      }
    });

    if (chosenOrb.option.isTarget) {
      // WIN / CORRECT
      playSound('win');
      streak++;
      if (streak > bestStreak) {
        bestStreak = streak;
        try {
          sessionStorage.setItem('levelup_chaos_best_streak', bestStreak);
        } catch (e) {}
      }
      level = Math.floor(streak / 2) + 1;
      updateScoreboard();

      chosenOrb.element.classList.add('selected-correct');

      if (typeof window.triggerConfetti === 'function') {
        window.triggerConfetti();
      }

      showBanner(
        true,
        'CORRECT! YOUR EYES ARE SUPERHUMAN! 👁️✨',
        `Incredible! You caught ${targetColor.name} (${targetColor.hex}) bouncing at 20 MPH! Advancing to Level ${level}...`
      );

      // Auto-advance to next round after brief celebration
      setTimeout(() => {
        if (isRoundOver && resultBanner && resultBanner.classList.contains('success')) {
          generateRound();
        }
      }, 1600);
    } else {
      // WRONG GUESS — USER'S EXACT REQUIRED PHRASE
      playSound('wrong');
      streak = 0;
      updateScoreboard();

      chosenOrb.element.classList.add('selected-wrong');
      if (section) {
        section.classList.add('shake');
        setTimeout(() => section.classList.remove('shake'), 500);
      }

      // Display exact required prompt: "WRONG COLOUR. RIGHT CONFIDENCE. 💀"
      showBanner(
        false,
        'WRONG COLOUR. RIGHT CONFIDENCE. 💀',
        `Deceived at 20 MPH! You grabbed ${chosenOrb.option.hex}, but the true ${targetColor.name} was ${targetColor.hex}!`
      );

      // Show side-by-side comparison
      if (resultCompareBox) {
        resultCompareBox.style.display = 'flex';
        if (pickedSwatchPreview) pickedSwatchPreview.style.backgroundColor = chosenOrb.option.hex;
        if (pickedHexPreview) pickedHexPreview.textContent = `YOUR PICK: ${chosenOrb.option.hex}`;
        if (correctSwatchPreview) correctSwatchPreview.style.backgroundColor = targetColor.hex;
        if (correctHexPreview) correctHexPreview.textContent = `TARGET: ${targetColor.hex}`;
      }
    }
  }

  function showBanner(isSuccess, titleText, messageText) {
    if (!resultBanner) return;
    resultBanner.style.display = 'block';
    resultBanner.className = `chaos-result-banner active ${isSuccess ? 'success' : 'fail'}`;

    if (resultTitle) resultTitle.textContent = titleText;
    if (resultMessage) resultMessage.textContent = messageText;

    if (btnNextRound) btnNextRound.style.display = isSuccess ? 'inline-flex' : 'none';
    if (btnTryAgain) btnTryAgain.style.display = !isSuccess ? 'inline-flex' : 'none';

    resultBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // Toggle between 20 MPH and Slow-Mo
  if (btnToggleSlowMo) {
    btnToggleSlowMo.addEventListener('click', () => {
      playSound('click');
      if (currentSpeedMode === '20mph') {
        currentSpeedMode = 'slowmo';
        speedMultiplier = 0.28;
        btnToggleSlowMo.textContent = '🐢 SLOW-MO (5 MPH)';
        if (speedBadge) speedBadge.textContent = '🐢 VELOCITY: 5 MPH (SLOW-MO)';
      } else {
        currentSpeedMode = '20mph';
        speedMultiplier = 1.0;
        btnToggleSlowMo.textContent = '⏸️ 20 MPH ACTIVE';
        if (speedBadge) speedBadge.textContent = '⚡ VELOCITY: 20 MPH';
      }
    });
  }

  // Event Listeners for buttons
  if (btnNextRound) {
    btnNextRound.addEventListener('click', () => {
      playSound('click');
      generateRound();
    });
  }

  if (btnTryAgain) {
    btnTryAgain.addEventListener('click', () => {
      playSound('click');
      generateRound();
    });
  }

  if (btnNewGame) {
    btnNewGame.addEventListener('click', () => {
      playSound('click');
      streak = 0;
      level = 1;
      updateScoreboard();
      generateRound();
    });
  }

  if (btnHint) {
    btnHint.addEventListener('click', () => {
      if (isRoundOver || hintUsedThisRound) return;
      hintUsedThisRound = true;
      playSound('hint');

      // Eliminate 2 wrong bouncing orbs
      const wrongOrbs = orbs.filter((o) => !o.option.isTarget && !o.eliminated);
      for (let k = 0; k < 2 && wrongOrbs.length > 0; k++) {
        const randIdx = Math.floor(Math.random() * wrongOrbs.length);
        const orb = wrongOrbs.splice(randIdx, 1)[0];
        orb.eliminated = true;
        orb.element.classList.add('hint-eliminated');
        orb.element.disabled = true;
      }

      btnHint.disabled = true;
      setTimeout(() => {
        if (btnHint) btnHint.disabled = false;
      }, 1000);
    });
  }

  // Number key shortcuts 1-8 to pick orbs
  window.addEventListener('keydown', (e) => {
    if (!section) return;
    const rect = section.getBoundingClientRect();
    if (rect.top > window.innerHeight || rect.bottom < 0) return;

    const num = parseInt(e.key, 10);
    if (!isNaN(num) && num >= 1 && num <= orbs.length && !isRoundOver) {
      const orb = orbs[num - 1];
      if (orb && !orb.eliminated) {
        handleChoice(orb);
      }
    } else if (e.key === ' ' || e.key === 'Enter') {
      if (isRoundOver) {
        e.preventDefault();
        generateRound();
      }
    }
  });

  // Handle window resize to keep orbs safely within 12x12 arena
  window.addEventListener('resize', () => {
    if (arenaEl && orbs.length > 0) {
      const maxX = Math.max(10, arenaEl.clientWidth - ORB_DIAMETER);
      const maxY = Math.max(10, arenaEl.clientHeight - ORB_DIAMETER);
      orbs.forEach((orb) => {
        orb.x = Math.min(maxX, Math.max(0, orb.x));
        orb.y = Math.min(maxY, Math.max(0, orb.y));
        orb.element.style.transform = `translate3d(${orb.x}px, ${orb.y}px, 0)`;
      });
    }
  });

  // Startup
  init12x12GridBackground();
  updateScoreboard();
  generateRound();
})();
