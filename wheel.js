/**
 * DO NOT PRESS THE BUTTON – RAGE QUIT FORFEIT WHEEL
 * 100% Vanilla JavaScript – No frameworks, no external libraries.
 */

(function () {
  'use strict';

  // 16 Hilarious, Family-Friendly Forfeits
  const FORFEITS = [
    { id: 1, text: "Talk like a robot for 2 minutes.", short: "1. Robot Voice", emoji: "🤖" },
    { id: 2, text: "Do your funniest dance.", short: "2. Silly Dance", emoji: "💃" },
    { id: 3, text: "Sing a song dramatically.", short: "3. Dramatic Song", emoji: "🎤" },
    { id: 4, text: "Speak in a silly accent for 3 minutes.", short: "4. Silly Accent", emoji: "🗣️" },
    { id: 5, text: "Do 10 star jumps.", short: "5. 10 Star Jumps", emoji: "⭐" },
    { id: 6, text: "Tell your worst joke.", short: "6. Worst Joke", emoji: "😂" },
    { id: 7, text: "Act like a chicken.", short: "7. Act Chicken", emoji: "🐔" },
    { id: 8, text: "Do your best football celebration.", short: "8. Goal Cheer", emoji: "⚽" },
    { id: 9, text: "Make a funny face for 30 seconds.", short: "9. Funny Face", emoji: "🤪" },
    { id: 10, text: "Pretend you're a news reporter.", short: "10. News Reporter", emoji: "📺" },
    { id: 11, text: "Walk like a penguin.", short: "11. Penguin Walk", emoji: "🐧" },
    { id: 12, text: "Do your best evil laugh.", short: "12. Evil Laugh", emoji: "😈" },
    { id: 13, text: "Talk in rhymes for 2 minutes.", short: "13. Rhyme Time", emoji: "🎶" },
    { id: 14, text: "Imitate a football commentator.", short: "14. Commentator", emoji: "🎙️" },
    { id: 15, text: "Do a superhero pose.", short: "15. Superhero Pose", emoji: "🦸" },
    { id: 16, text: "Let your friends choose your next silly challenge.", short: "16. Friends' Choice", emoji: "🎯" }
  ];

  // DOM Elements
  const forbidArena = document.getElementById('forbid-arena');
  const buttonStage = document.getElementById('button-stage');
  const wheelStage = document.getElementById('wheel-stage');
  const forbiddenBtn = document.getElementById('forbidden-button');
  const pressCounterDisplay = document.getElementById('press-counter-display');
  const repressCountDisplay = document.getElementById('repress-count');
  const dramaticOverlay = document.getElementById('dramatic-overlay');
  const dramaticSubmsg = document.getElementById('dramatic-submessage');
  const btnRepress = document.getElementById('btn-repress-button');

  const wheelCanvas = document.getElementById('wheel-canvas');
  const wheelRotator = document.getElementById('wheel-rotator');
  const wheelPointer = document.getElementById('wheel-pointer');
  const btnSpin = document.getElementById('btn-spin');

  const forfeitModal = document.getElementById('forfeit-modal');
  const modalSegmentBadge = document.getElementById('modal-segment-badge');
  const modalForfeitText = document.getElementById('modal-forfeit-text');
  const modalForfeitIcon = document.getElementById('modal-forfeit-icon');
  const btnSpinAgain = document.getElementById('btn-spin-again');
  const btnModalDismiss = document.getElementById('btn-modal-dismiss');
  const confettiCanvas = document.getElementById('confetti-canvas');

  // State
  let pressCount = 0;
  let currentRotation = 0;
  let isSpinning = false;
  let audioCtx = null;

  // Restore press count from sessionStorage if available
  try {
    const saved = sessionStorage.getItem('levelup_forbidden_presses');
    if (saved) {
      pressCount = parseInt(saved, 10) || 0;
    }
  } catch (e) {
    // Storage access restricted; fallback to in-memory
  }
  updateCounterDisplays();

  // Web Audio Synthesizer (pure vanilla, zero external assets)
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

      if (type === 'press') {
        // Dramatic low buzz + metallic hit
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.35);
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.35);
      } else if (type === 'alarm') {
        // High alert warble
        for (let i = 0; i < 2; i++) {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          const start = now + i * 0.22;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(650, start);
          osc.frequency.linearRampToValueAtTime(950, start + 0.1);
          osc.frequency.linearRampToValueAtTime(650, start + 0.2);
          gain.gain.setValueAtTime(0.35, start);
          gain.gain.linearRampToValueAtTime(0.01, start + 0.2);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(start);
          osc.stop(start + 0.2);
        }
      } else if (type === 'tick') {
        // Crisp mechanical click
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(800, now);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.04);
      } else if (type === 'win') {
        // Triumphant gaming fanfare arpeggio
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          const start = now + idx * 0.1;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.3, start);
          gain.gain.exponentialRampToValueAtTime(0.01, start + 0.4);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(start);
          osc.stop(start + 0.45);
        });
      }
    } catch (e) {
      // Audio playback failed gracefully
    }
  }

  function updateCounterDisplays() {
    if (pressCounterDisplay) {
      pressCounterDisplay.textContent = pressCount;
    }
    if (repressCountDisplay) {
      repressCountDisplay.textContent = pressCount;
    }
    try {
      sessionStorage.setItem('levelup_forbidden_presses', pressCount);
    } catch (e) {}
  }

  // ============================================================
  // DRAW THE FORFEIT WHEEL CANVAS (HiDPI Crisp Rendering)
  // ============================================================
  function drawWheel() {
    if (!wheelCanvas) return;
    const ctx = wheelCanvas.getContext('2d');
    if (!ctx) return;

    // Retina DPI scaling
    const dpr = window.devicePixelRatio || 1;
    const size = 520;
    wheelCanvas.width = size * dpr;
    wheelCanvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 14;
    const numSegments = FORFEITS.length;
    const anglePerSlice = (Math.PI * 2) / numSegments;

    ctx.clearRect(0, 0, size, size);

    // 1. Draw outer rim glowing background
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 10, 0, Math.PI * 2);
    ctx.fillStyle = '#171224';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#00f0ff';
    ctx.stroke();
    ctx.restore();

    // 2. Draw 16 Segments
    for (let i = 0; i < numSegments; i++) {
      // Offset by -Math.PI / 2 so Segment 0 starts at 12 o'clock
      const startAngle = -Math.PI / 2 + i * anglePerSlice;
      const endAngle = startAngle + anglePerSlice;
      const midAngle = startAngle + anglePerSlice / 2;

      // Slice background: Alternating Yellow and Cyan
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, startAngle, endAngle);
      ctx.closePath();

      if (i % 2 === 0) {
        ctx.fillStyle = '#f3ff5c'; // Neon Yellow
      } else {
        ctx.fillStyle = '#00f0ff'; // Electric Cyan
      }
      ctx.fill();

      // Divider line
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#13101d';
      ctx.stroke();
      ctx.restore();

      // Draw segment text along radial vector
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(midAngle);

      // Label text
      ctx.fillStyle = '#13101d';
      ctx.font = '900 13px Arial, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      // Draw short forfeit text
      ctx.fillText(FORFEITS[i].short, radius - 28, 0);

      // Draw emoji at outer rim
      ctx.font = '15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(FORFEITS[i].emoji, radius - 14, 0);

      ctx.restore();
    }

    // 3. Draw Outer Rim LED Studs (16 glowing dots)
    for (let i = 0; i < numSegments; i++) {
      const studAngle = -Math.PI / 2 + i * anglePerSlice;
      const sx = cx + (radius + 4) * Math.cos(studAngle);
      const sy = cy + (radius + 4) * Math.sin(studAngle);

      ctx.save();
      ctx.beginPath();
      ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? '#f3ff5c' : '#ff003c';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 6;
      ctx.fill();
      ctx.restore();
    }

    // 4. Draw Center Hub
    ctx.save();
    // Outer shadow ring
    ctx.beginPath();
    ctx.arc(cx, cy, 48, 0, Math.PI * 2);
    ctx.fillStyle = '#13101d';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#a855f7';
    ctx.shadowColor = '#a855f7';
    ctx.shadowBlur = 12;
    ctx.stroke();

    // Inner ring
    ctx.beginPath();
    ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.fillStyle = '#1c162b';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#f3ff5c';
    ctx.stroke();

    // Center skull symbol
    ctx.shadowBlur = 0;
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('💀', cx, cy - 2);

    ctx.restore();
  }

  // ============================================================
  // DO NOT PRESS BUTTON INTERACTION
  // ============================================================
  if (forbiddenBtn) {
    forbiddenBtn.addEventListener('click', function () {
      pressCount++;
      updateCounterDisplays();

      // Audio & tactile feedback
      playSound('press');

      // Visual button depression
      forbiddenBtn.classList.add('pressed');
      setTimeout(() => forbiddenBtn.classList.remove('pressed'), 250);

      // Arena screen shake
      if (forbidArena) {
        forbidArena.classList.add('screen-shake');
        setTimeout(() => forbidArena.classList.remove('screen-shake'), 600);
      }

      // Counter number bounce
      if (pressCounterDisplay) {
        pressCounterDisplay.classList.add('bump');
        setTimeout(() => pressCounterDisplay.classList.remove('bump'), 300);
      }

      // Customize dramatic message based on press count
      if (dramaticSubmsg) {
        if (pressCount === 1) {
          dramaticSubmsg.textContent = "We literally said DO NOT PRESS! Activating the Rage Quit Forfeit Wheel...";
        } else if (pressCount === 2) {
          dramaticSubmsg.textContent = "YOU PRESSED IT AGAIN?! Are you completely out of your mind?!";
        } else if (pressCount === 3) {
          dramaticSubmsg.textContent = "SERIOUSLY?! DO YOU ENJOY EMBARRASSMENT?! Loading more forfeits...";
        } else {
          dramaticSubmsg.textContent = `PRESS #${pressCount}?! You're officially addicted to bad decisions! Face your fate!`;
        }
      }

      // Show dramatic transition overlay with siren alarm
      if (dramaticOverlay) {
        dramaticOverlay.classList.add('active');
        playSound('alarm');

        setTimeout(function () {
          dramaticOverlay.classList.remove('active');

          // Transition to Stage 2: The Forfeit Wheel
          if (buttonStage) buttonStage.style.display = 'none';
          if (wheelStage) {
            wheelStage.classList.add('active');
            wheelStage.style.display = 'flex';
          }

          // Smooth scroll to wheel
          if (forbidArena) {
            forbidArena.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }, 1400);
      }
    });
  }

  // "Press The Button Again" button from the wheel stage
  if (btnRepress) {
    btnRepress.addEventListener('click', function () {
      if (wheelStage) {
        wheelStage.classList.remove('active');
        wheelStage.style.display = 'none';
      }
      if (buttonStage) {
        buttonStage.style.display = 'flex';
      }
      if (forbidArena) {
        forbidArena.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  // ============================================================
  // SPIN THE WHEEL INTERACTION
  // ============================================================
  if (btnSpin) {
    btnSpin.addEventListener('click', function () {
      if (isSpinning) return;
      spinWheel();
    });
  }

  function spinWheel() {
    isSpinning = true;
    btnSpin.disabled = true;

    // Check user's motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Pick random forfeit (0 to 15)
    const winningIndex = Math.floor(Math.random() * FORFEITS.length);

    // Exact angle math:
    // Slice i spans from (i * 22.5) to ((i + 1) * 22.5) clockwise from 12 o'clock.
    // Midpoint is at (i + 0.5) * 22.5 degrees.
    // Rotating the wheel by (360 - midpoint) % 360 brings this slice's midpoint to 12 o'clock.
    const sliceAngle = 360 / FORFEITS.length; // 22.5 degrees
    const sliceMidpoint = (winningIndex + 0.5) * sliceAngle;
    const targetOffset = (360 - sliceMidpoint) % 360;

    // Natural random jitter inside the segment (+/- 4 degrees, well within +/- 11.25)
    const jitter = (Math.random() - 0.5) * 8;

    // Add 6 to 8 full revolutions for suspense
    const fullSpins = (6 + Math.floor(Math.random() * 2)) * 360;

    // Calculate total rotation to stop exactly at target
    const currentModulo = currentRotation % 360;
    const additionalRotation = ((targetOffset + jitter - currentModulo) + 360) % 360;
    const targetTotalRotation = currentRotation + fullSpins + additionalRotation;

    currentRotation = targetTotalRotation;

    // Pointer ticking animation and audio
    if (wheelPointer) {
      wheelPointer.classList.add('ticking');
    }

    const spinDurationMs = prefersReducedMotion ? 400 : 5200;

    // Tick audio cadence
    let tickCount = 0;
    const maxTicks = 20;
    const tickInterval = setInterval(() => {
      if (tickCount++ < maxTicks && !prefersReducedMotion) {
        playSound('tick');
      } else {
        clearInterval(tickInterval);
      }
    }, 220);

    // Apply rotation transition
    if (wheelRotator) {
      if (prefersReducedMotion) {
        wheelRotator.style.transition = 'transform 0.3s ease-out';
      } else {
        wheelRotator.style.transition = 'transform 5.2s cubic-bezier(0.12, 0.88, 0.2, 1)';
      }
      wheelRotator.style.transform = `rotate(${currentRotation}deg)`;
    }

    // When spin finishes
    setTimeout(function () {
      if (wheelPointer) {
        wheelPointer.classList.remove('ticking');
      }
      isSpinning = false;
      btnSpin.disabled = false;

      // Celebrate!
      playSound('win');
      triggerConfetti();

      // Show winning popup modal
      displayWinningModal(winningIndex);
    }, spinDurationMs + 100);
  }

  // ============================================================
  // WINNING POPUP MODAL
  // ============================================================
  function displayWinningModal(index) {
    const selectedForfeit = FORFEITS[index];

    if (modalSegmentBadge) {
      modalSegmentBadge.textContent = `FORFEIT #${selectedForfeit.id}`;
    }
    if (modalForfeitText) {
      modalForfeitText.textContent = selectedForfeit.text;
    }
    if (modalForfeitIcon) {
      modalForfeitIcon.textContent = selectedForfeit.emoji;
    }

    if (forfeitModal) {
      forfeitModal.style.display = 'grid';
      // Focus modal for accessibility
      if (btnSpinAgain) {
        btnSpinAgain.focus();
      }
    }
  }

  function hideModal() {
    if (forfeitModal) {
      forfeitModal.style.display = 'none';
    }
  }

  if (btnModalDismiss) {
    btnModalDismiss.addEventListener('click', hideModal);
  }

  if (btnSpinAgain) {
    btnSpinAgain.addEventListener('click', function () {
      hideModal();
      // Spin the wheel again after modal hides
      setTimeout(() => {
        spinWheel();
      }, 250);
    });
  }

  // Close modal on backdrop click
  if (forfeitModal) {
    forfeitModal.addEventListener('click', function (e) {
      if (e.target === forfeitModal) {
        hideModal();
      }
    });
  }

  // Close modal on Escape key
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && forfeitModal && forfeitModal.style.display !== 'none') {
      hideModal();
    }
  });

  // ============================================================
  // CONFETTI CELEBRATION (Lightweight, pure Canvas physics)
  // ============================================================
  function triggerConfetti() {
    window.triggerConfetti = triggerConfetti;
    if (!confettiCanvas) return;
    const ctx = confettiCanvas.getContext('2d');
    if (!ctx) return;

    confettiCanvas.classList.add('active');
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;

    const colors = ['#f3ff5c', '#00f0ff', '#ff003c', '#a855f7', '#ff75b5', '#ffffff'];
    const particles = [];
    const count = 90;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: confettiCanvas.width / 2 + (Math.random() - 0.5) * 200,
        y: confettiCanvas.height / 3 + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 16,
        vy: -Math.random() * 14 - 4,
        size: Math.random() * 9 + 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 12,
        gravity: 0.38,
        drag: 0.985,
        opacity: 1
      });
    }

    let animationId;
    const startTime = Date.now();
    const duration = 3200;

    function renderConfetti() {
      const elapsed = Date.now() - startTime;
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

      let alive = false;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotSpeed;

        if (elapsed > duration - 800) {
          p.opacity = Math.max(0, 1 - (elapsed - (duration - 800)) / 800);
        }

        if (p.opacity > 0 && p.y < confettiCanvas.height + 20) {
          alive = true;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.globalAlpha = p.opacity;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          ctx.restore();
        }
      }

      if (alive && elapsed < duration) {
        animationId = requestAnimationFrame(renderConfetti);
      } else {
        cancelAnimationFrame(animationId);
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        confettiCanvas.classList.remove('active');
      }
    }

    animationId = requestAnimationFrame(renderConfetti);
  }

  // Handle window resize for canvas redraw and confetti dimensions
  window.addEventListener('resize', function () {
    drawWheel();
    if (confettiCanvas && confettiCanvas.classList.contains('active')) {
      confettiCanvas.width = window.innerWidth;
      confettiCanvas.height = window.innerHeight;
    }
  });

  // Initial draw
  drawWheel();
})();
