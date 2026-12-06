/**
 * THE SECRET DOORS — MULTI-STAGE 5-DOOR MONTY HALL CHALLENGE
 * 
 * Game Rules:
 * - 5 mysterious doors in a dark neon cyber chamber.
 * - 1 door contains the REAL BAG OF MONEY ($1,000,000) 💰
 * - 4 doors contain comical FAKE COUNTERFEIT CASH 💸
 * 
 * Multi-Stage Elimination Pattern (Repeating until the LAST 2 DOORS):
 * - Step 1: Player chooses a door.
 * - Stage 1 (4 doors remaining): Host eliminates 1 fake door. Player chooses to KEEP or SWITCH.
 * - Stage 2 (3 doors remaining): Host eliminates another fake door. Player chooses to KEEP or SWITCH.
 * - Stage 3 (LAST 2 DOORS): Host eliminates 3rd fake door.
 *   Only 2 doors remain! Ultimate 50/50 Showdown: KEEP your door or SWITCH to the final alternate door!
 * - Final Step: Both remaining doors swing open for the grand reveal!
 * 
 * 100% Vanilla JavaScript & Web Audio API (Zero external dependencies)
 */

(function () {
  'use strict';

  // Game configuration
  const TOTAL_DOORS = 5;
  const WIN_AMOUNT = 1000000;

  const FAKE_MONEY_ITEMS = [
    { name: 'Monopoly Bucks', icon: '🎩', desc: '1,000,000 Hasbro dollars. Not accepted at grocery stores.' },
    { name: 'Crayon Banknotes', icon: '🖍️', desc: 'Drawn in green crayon by a very confident 6-year-old.' },
    { name: 'Certified Photocopy', icon: '📄', desc: 'Black & white photocopy of a £20 note with paper jams.' },
    { name: 'IOU on a Napkin', icon: '🧾', desc: '"I owe you $1M, promise" - Signed anonymously.' },
    { name: 'Expired Chocolate Coins', icon: '🍫', desc: 'Best before: 2014. Foil is half peeled off.' },
    { name: 'Counterfeit Clones', icon: '💨', desc: 'Says "FEDERAL RESERVE OF WONDERLAND" on the crest.' }
  ];

  // Game state
  let winningDoor = 0;                  // Index 0 to 4
  let playerChoice = null;              // Currently chosen door index
  let revealedDoors = new Set();        // Set of door indices opened by the host
  let phase = 'PICK';                   // 'PICK' | 'DECISION' | 'FINAL_DECISION' | 'RESOLVED'
  let fakeAssignments = [];             // Array of fake item objects for loser doors
  let alternateTargetDoor = null;       // In the final 2 doors, the other unopened door
  let awaitingDirectSwitchClick = false;// Whether player clicked "Switch Doors" in intermediate stage

  // Statistics
  let totalBankroll = 0;
  let roundsPlayed = 0;
  let roundsWon = 0;
  let finalSwitchWins = 0;
  let finalKeepWins = 0;

  // DOM Elements cache
  let sectionEl = null;
  let doorsStageEl = null;
  let hostTitleEl = null;
  let hostBodyEl = null;
  let decisionPanelEl = null;
  let decisionHeadingEl = null;
  let btnKeepEl = null;
  let btnKeepTitleEl = null;
  let btnKeepSubEl = null;
  let btnSwitchEl = null;
  let btnSwitchTitleEl = null;
  let btnSwitchSubEl = null;
  let keepDoorNumEl = null;
  let resultBannerEl = null;
  let resultIconEl = null;
  let resultTitleEl = null;
  let resultDescEl = null;
  let btnPlayAgainEl = null;
  let btnResetEl = null;
  let bankrollEl = null;
  let scoreEl = null;
  let remainingCountEl = null;
  let phaseBadgeEl = null;

  // Web Audio Context & Synthesizer
  let audioCtx = null;

  function initAudio() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        audioCtx = new AudioContext();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function playSound(type) {
    if (!audioCtx) initAudio();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;

    switch (type) {
      case 'select': {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.12);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
        break;
      }

      case 'creak': {
        const osc1 = audioCtx.createOscillator();
        const osc2 = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc1.type = 'sawtooth';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(150, now);
        osc1.frequency.linearRampToValueAtTime(340, now + 0.28);
        osc1.frequency.linearRampToValueAtTime(200, now + 0.45);
        osc2.frequency.setValueAtTime(50, now);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.linearRampToValueAtTime(0.14, now + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(audioCtx.destination);
        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.45);
        osc2.stop(now + 0.45);
        break;
      }

      case 'fake_reveal': {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.35);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.35);
        break;
      }

      case 'suspense': {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.linearRampToValueAtTime(220, now + 0.5);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.5);
        break;
      }

      case 'win_cash': {
        const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
        notes.forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);
          gain.gain.setValueAtTime(0.25, now + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.7);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.75);
        });
        break;
      }

      case 'lose_fake': {
        const notes = [293.66, 277.18, 261.63, 220.00];
        notes.forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, now + idx * 0.16);
          gain.gain.setValueAtTime(0.18, now + idx * 0.16);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.22);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + idx * 0.16);
          osc.stop(now + idx * 0.16 + 0.25);
        });
        break;
      }
    }
  }

  function shuffle(array) {
    const arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // Get count of remaining unopened doors
  function getUnopenedCount() {
    return TOTAL_DOORS - revealedDoors.size;
  }

  // Get list of remaining unopened door indices
  function getUnopenedDoors() {
    const list = [];
    for (let i = 0; i < TOTAL_DOORS; i++) {
      if (!revealedDoors.has(i)) {
        list.push(i);
      }
    }
    return list;
  }

  // Start / Reset Round
  function initRound() {
    phase = 'PICK';
    playerChoice = null;
    revealedDoors.clear();
    alternateTargetDoor = null;
    awaitingDirectSwitchClick = false;

    // Randomize 1 winning door out of 5
    winningDoor = Math.floor(Math.random() * TOTAL_DOORS);

    // Shuffle fake items for 4 loser doors
    const shuffledFakes = shuffle(FAKE_MONEY_ITEMS);
    fakeAssignments = [];
    let fakeIdx = 0;
    for (let i = 0; i < TOTAL_DOORS; i++) {
      if (i === winningDoor) {
        fakeAssignments.push(null);
      } else {
        fakeAssignments.push(shuffledFakes[fakeIdx % shuffledFakes.length]);
        fakeIdx++;
      }
    }

    // Reset UI
    if (decisionPanelEl) decisionPanelEl.style.display = 'none';
    if (resultBannerEl) resultBannerEl.style.display = 'none';
    if (phaseBadgeEl) {
      phaseBadgeEl.textContent = 'PICK A DOOR';
      phaseBadgeEl.style.color = 'var(--cyan)';
    }

    if (hostTitleEl) hostTitleEl.textContent = 'STEP 1: CHOOSE YOUR DOOR';
    if (hostBodyEl) {
      hostBodyEl.innerHTML = 'Click any of the <strong>5 doors</strong> below. One holds a <strong>Real Bag of Money 💰 ($1,000,000)</strong>, four hold <strong>Fake Cash 💸</strong>! The host will eliminate fake doors until the <strong>last 2 remain</strong>!';
    }

    renderDoors();
    updateStatsHUD();
  }

  // Render 5 door bays in DOM
  function renderDoors() {
    if (!doorsStageEl) return;
    doorsStageEl.innerHTML = '';

    for (let i = 0; i < TOTAL_DOORS; i++) {
      const isWinner = (i === winningDoor);
      const fakeItem = fakeAssignments[i];

      const bayEl = document.createElement('div');
      bayEl.className = 'door-bay';
      bayEl.dataset.door = i;
      bayEl.id = `door-bay-${i}`;

      const tagEl = document.createElement('div');
      tagEl.className = 'door-tag';
      tagEl.id = `door-tag-${i}`;
      tagEl.textContent = `DOOR #${i + 1}`;
      bayEl.appendChild(tagEl);

      const frameEl = document.createElement('div');
      frameEl.className = 'door-frame-3d';
      frameEl.id = `door-frame-${i}`;
      frameEl.setAttribute('role', 'button');
      frameEl.setAttribute('tabindex', '0');
      frameEl.setAttribute('aria-label', `Door number ${i + 1}`);

      // Behind the door
      const interiorEl = document.createElement('div');
      interiorEl.className = 'door-interior';
      interiorEl.id = `door-interior-${i}`;

      if (isWinner) {
        interiorEl.innerHTML = `
          <div class="prize-card prize-winner">
            <div class="prize-glow"></div>
            <div class="prize-icon">💰</div>
            <div class="prize-title">REAL MONEY!</div>
            <div class="prize-value">+$1,000,000</div>
            <div class="prize-desc">Certified Gold Bricks & Real Bankrolls</div>
          </div>
        `;
      } else {
        interiorEl.innerHTML = `
          <div class="prize-card prize-fake">
            <div class="prize-icon">${fakeItem.icon}</div>
            <div class="prize-title">FAKE MONEY</div>
            <div class="prize-value">$0.00</div>
            <div class="prize-desc">${fakeItem.name} — ${fakeItem.desc}</div>
          </div>
        `;
      }
      frameEl.appendChild(interiorEl);

      // Swinging Door Leaf
      const leafEl = document.createElement('div');
      leafEl.className = 'door-leaf';
      leafEl.id = `door-leaf-${i}`;

      const frontEl = document.createElement('div');
      frontEl.className = 'door-leaf-front';

      const knocker = document.createElement('div');
      knocker.className = 'door-knocker';

      const numEl = document.createElement('div');
      numEl.className = 'door-number';
      numEl.textContent = `${i + 1}`;

      const handle = document.createElement('div');
      handle.className = 'door-handle';

      frontEl.appendChild(knocker);
      frontEl.appendChild(numEl);
      frontEl.appendChild(handle);
      leafEl.appendChild(frontEl);
      frameEl.appendChild(leafEl);

      bayEl.appendChild(frameEl);

      const pillEl = document.createElement('div');
      pillEl.className = 'door-status-pill';
      pillEl.id = `door-pill-${i}`;
      pillEl.textContent = 'SELECT';
      bayEl.appendChild(pillEl);

      frameEl.addEventListener('click', () => handleDoorClick(i));
      frameEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleDoorClick(i);
        }
      });

      doorsStageEl.appendChild(bayEl);
    }
  }

  // Handle player clicking a door
  function handleDoorClick(doorIdx) {
    initAudio();

    if (phase === 'PICK') {
      selectInitialDoor(doorIdx);
    } else if (phase === 'DECISION') {
      if (revealedDoors.has(doorIdx)) {
        playSound('select');
        return;
      }
      if (doorIdx === playerChoice) {
        // Player clicked their current door: KEEP
        handleDecision('keep');
      } else {
        // Player clicked an unopened alternate door: SWITCH to it!
        playerChoice = doorIdx;
        handleDecision('switch');
      }
    } else if (phase === 'FINAL_DECISION') {
      if (revealedDoors.has(doorIdx)) {
        playSound('select');
        return;
      }
      if (doorIdx === playerChoice) {
        resolveGame(playerChoice, 'keep');
      } else {
        resolveGame(doorIdx, 'switch');
      }
    }
  }

  // Step 1: Initial door pick
  function selectInitialDoor(doorIdx) {
    playerChoice = doorIdx;
    playSound('select');

    updateDoorStates();

    if (hostTitleEl) hostTitleEl.textContent = 'HOST IS SCANNING THE DOORS...';
    if (hostBodyEl) {
      hostBodyEl.textContent = `You selected Door #${doorIdx + 1}! Let's see which fake door the host eliminates first...`;
    }

    setTimeout(() => {
      hostEliminateFakeDoor();
    }, 600);
  }

  // Host reveals 1 fake door that is NOT playerChoice, NOT winningDoor, and NOT already revealed
  function hostEliminateFakeDoor() {
    const candidates = [];
    for (let i = 0; i < TOTAL_DOORS; i++) {
      if (!revealedDoors.has(i) && i !== playerChoice && i !== winningDoor) {
        candidates.push(i);
      }
    }

    if (candidates.length === 0) return;

    // Pick one random candidate to eliminate
    const doorToReveal = candidates[Math.floor(Math.random() * candidates.length)];
    revealedDoors.add(doorToReveal);

    playSound('creak');
    setTimeout(() => {
      playSound('fake_reveal');
    }, 280);

    // Open door leaf
    const bayEl = document.getElementById(`door-bay-${doorToReveal}`);
    const leafEl = document.getElementById(`door-leaf-${doorToReveal}`);
    const pillEl = document.getElementById(`door-pill-${doorToReveal}`);

    if (bayEl) bayEl.classList.add('door-revealed-fake');
    if (leafEl) leafEl.classList.add('door-open');
    if (pillEl) {
      pillEl.textContent = '💸 FAKE MONEY';
      pillEl.className = 'door-status-pill pill-fake';
    }

    const unopenedCount = getUnopenedCount();
    const fakeInfo = fakeAssignments[doorToReveal];

    // Check if we are down to the LAST 2 DOORS!
    if (unopenedCount === 2) {
      enterFinalShowdown(doorToReveal, fakeInfo);
    } else {
      enterIntermediateDecision(doorToReveal, fakeInfo, unopenedCount);
    }

    updateStatsHUD();
    updateDoorStates();
  }

  // Intermediate Decision Stage (4 or 3 doors remaining)
  function enterIntermediateDecision(justRevealed, fakeInfo, remaining) {
    phase = 'DECISION';
    awaitingDirectSwitchClick = false;

    if (phaseBadgeEl) {
      phaseBadgeEl.textContent = `${remaining} DOORS LEFT`;
      phaseBadgeEl.style.color = 'var(--yellow)';
    }

    const stageNum = (TOTAL_DOORS - remaining); // Stage 1 (4 left), Stage 2 (3 left)
    if (hostTitleEl) hostTitleEl.textContent = `⚡ STAGE ${stageNum}: ${remaining} DOORS REMAINING!`;
    if (hostBodyEl) {
      hostBodyEl.innerHTML = `I opened <strong>Door #${justRevealed + 1}</strong> to reveal <strong>${fakeInfo.name} (${fakeInfo.icon})</strong> — it was fake! There are now <strong>${remaining} unopened doors</strong>. Do you want to <strong>KEEP Door #${playerChoice + 1}</strong> or <strong>SWITCH to another unopened door</strong>? Once you choose, I will eliminate another fake door!`;
    }

    if (decisionHeadingEl) {
      decisionHeadingEl.textContent = `⚡ ${remaining} DOORS REMAIN! DO YOU KEEP OR SWITCH?`;
    }

    if (btnKeepTitleEl) btnKeepTitleEl.innerHTML = `KEEP DOOR #<span id="keep-door-num">${playerChoice + 1}</span>`;
    if (btnKeepSubEl) btnKeepSubEl.textContent = 'Stay with your pick & eliminate next fake door';

    if (btnSwitchTitleEl) btnSwitchTitleEl.textContent = 'SWITCH DOORS';
    if (btnSwitchSubEl) btnSwitchSubEl.textContent = 'Pick another unopened door';

    if (decisionPanelEl) {
      decisionPanelEl.style.display = 'block';
      decisionPanelEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  // The Ultimate Final Showdown (When exactly 2 unopened doors remain)
  function enterFinalShowdown(justRevealed, fakeInfo) {
    phase = 'FINAL_DECISION';
    awaitingDirectSwitchClick = false;

    // Find the one other unopened door
    const unopened = getUnopenedDoors();
    alternateTargetDoor = unopened.find(d => d !== playerChoice);

    playSound('suspense');

    if (phaseBadgeEl) {
      phaseBadgeEl.textContent = '🔥 LAST 2 DOORS!';
      phaseBadgeEl.style.color = '#ffd700';
    }

    if (hostTitleEl) hostTitleEl.textContent = '🔥 FINAL SHOWDOWN: THE LAST 2 DOORS!';
    if (hostBodyEl) {
      hostBodyEl.innerHTML = `I opened <strong>Door #${justRevealed + 1}</strong> to reveal <strong>${fakeInfo.name} (${fakeInfo.icon})</strong>! We are down to <strong>THE LAST 2 DOORS</strong>: your <strong>Door #${playerChoice + 1}</strong> and <strong>Door #${alternateTargetDoor + 1}</strong>! One holds the <strong>Real Bag of Money 💰 ($1,000,000)</strong>! Will you <strong>KEEP Door #${playerChoice + 1}</strong> or <strong>SWITCH to Door #${alternateTargetDoor + 1}</strong>?`;
    }

    if (decisionHeadingEl) {
      decisionHeadingEl.textContent = `🔥 FINAL 2 DOORS! 50/50 SHOWDOWN: KEEP OR SWITCH?`;
    }

    if (btnKeepTitleEl) btnKeepTitleEl.innerHTML = `KEEP DOOR #<span id="keep-door-num">${playerChoice + 1}</span>`;
    if (btnKeepSubEl) btnKeepSubEl.textContent = 'Final decision — lock in your gut pick!';

    if (btnSwitchTitleEl) btnSwitchTitleEl.textContent = `SWITCH TO DOOR #${alternateTargetDoor + 1}`;
    if (btnSwitchSubEl) btnSwitchSubEl.textContent = 'Final decision — switch to the last remaining door!';

    if (decisionPanelEl) {
      decisionPanelEl.style.display = 'block';
      decisionPanelEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  // Player makes a decision during intermediate stages (Keep or Switch)
  function handleDecision(strategy) {
    initAudio();
    playSound('select');

    if (decisionPanelEl) decisionPanelEl.style.display = 'none';

    updateDoorStates();

    if (strategy === 'keep') {
      if (hostTitleEl) hostTitleEl.textContent = 'YOU DECIDED TO KEEP!';
      if (hostBodyEl) {
        hostBodyEl.innerHTML = `You kept <strong>Door #${playerChoice + 1}</strong>! Eliminating another fake door...`;
      }
    } else {
      if (hostTitleEl) hostTitleEl.textContent = 'YOU DECIDED TO SWITCH!';
      if (hostBodyEl) {
        hostBodyEl.innerHTML = `You switched to <strong>Door #${playerChoice + 1}</strong>! Eliminating another fake door...`;
      }
    }

    // Trigger next host elimination after brief pause
    setTimeout(() => {
      hostEliminateFakeDoor();
    }, 650);
  }

  // Update door visuals based on phase and choice
  function updateDoorStates() {
    for (let i = 0; i < TOTAL_DOORS; i++) {
      const bayEl = document.getElementById(`door-bay-${i}`);
      const pillEl = document.getElementById(`door-pill-${i}`);
      if (!bayEl || !pillEl) continue;

      bayEl.classList.remove('door-chosen', 'door-switch-candidate', 'final-two-spotlight');

      if (revealedDoors.has(i)) {
        pillEl.textContent = '💸 FAKE MONEY';
        pillEl.className = 'door-status-pill pill-fake';
      } else if (i === playerChoice) {
        bayEl.classList.add('door-chosen');
        pillEl.textContent = 'YOUR PICK 🔒';
        pillEl.className = 'door-status-pill pill-chosen';
      } else if (phase === 'DECISION' || phase === 'FINAL_DECISION') {
        bayEl.classList.add('door-switch-candidate');
        if (phase === 'FINAL_DECISION') {
          bayEl.classList.add('final-two-spotlight');
          pillEl.textContent = 'FINAL SWITCH 🔄';
        } else {
          pillEl.textContent = 'SWITCH HERE 🔄';
        }
        pillEl.className = 'door-status-pill pill-switch';
      } else {
        pillEl.textContent = 'SELECT';
        pillEl.className = 'door-status-pill';
      }
    }
  }

  // Final resolution when last 2 doors are settled
  function resolveGame(finalDoor, strategy) {
    phase = 'RESOLVED';
    playerChoice = finalDoor;

    if (decisionPanelEl) decisionPanelEl.style.display = 'none';

    roundsPlayed++;
    const didWin = (finalDoor === winningDoor);

    if (strategy === 'switch') finalSwitchWins += didWin ? 1 : 0;
    else finalKeepWins += didWin ? 1 : 0;

    playSound('creak');

    // Open both remaining doors
    for (let i = 0; i < TOTAL_DOORS; i++) {
      const bayEl = document.getElementById(`door-bay-${i}`);
      const leafEl = document.getElementById(`door-leaf-${i}`);
      const pillEl = document.getElementById(`door-pill-${i}`);

      if (leafEl) leafEl.classList.add('door-open');

      if (i === winningDoor) {
        if (bayEl) bayEl.classList.add('door-is-winner');
        if (pillEl) {
          pillEl.textContent = '💰 REAL MONEY!';
          pillEl.className = 'door-status-pill pill-winner';
        }
      } else {
        if (bayEl) bayEl.classList.add('door-is-loser');
        if (pillEl) {
          pillEl.textContent = '💸 FAKE MONEY';
          pillEl.className = 'door-status-pill pill-fake';
        }
      }

      if (i === finalDoor) {
        if (bayEl) bayEl.classList.add(didWin ? 'final-picked-winner' : 'final-picked-loser');
      }
    }

    if (didWin) {
      roundsWon++;
      totalBankroll += WIN_AMOUNT;

      setTimeout(() => {
        playSound('win_cash');
        if (typeof window.triggerConfetti === 'function') {
          window.triggerConfetti();
        }
      }, 350);

      if (phaseBadgeEl) {
        phaseBadgeEl.textContent = 'WINNER! 💰';
        phaseBadgeEl.style.color = 'var(--lime)';
      }

      if (hostTitleEl) hostTitleEl.textContent = '🎉 YOU FOUND THE REAL MONEY!';
      if (hostBodyEl) {
        hostBodyEl.innerHTML = `AMAZING! Door #${finalDoor + 1} held the <strong>Real Bag of Money 💰</strong>! You navigated all elimination rounds and ${strategy === 'switch' ? 'SWITCHED on the final 2' : 'STUCK with your gut'} to claim <strong>+$1,000,000</strong>!`;
      }

      showResultBanner(true, strategy);
    } else {
      setTimeout(() => {
        playSound('lose_fake');
      }, 350);

      if (phaseBadgeEl) {
        phaseBadgeEl.textContent = 'FAKE CASH! 💸';
        phaseBadgeEl.style.color = '#ff003c';
      }

      if (hostTitleEl) hostTitleEl.textContent = '💀 OOF! IT WAS FAKE MONEY!';
      const fakeInfo = fakeAssignments[finalDoor];
      if (hostBodyEl) {
        hostBodyEl.innerHTML = `Door #${finalDoor + 1} held <strong>${fakeInfo.name} (${fakeInfo.icon})</strong>! The Real Bag of Money was behind <strong>Door #${winningDoor + 1}</strong>!`;
      }

      showResultBanner(false, strategy);
    }

    updateStatsHUD();
  }

  function showResultBanner(won, strategy) {
    if (!resultBannerEl) return;

    if (won) {
      resultBannerEl.className = 'door-result-banner banner-win';
      if (resultIconEl) resultIconEl.textContent = '💰';
      if (resultTitleEl) resultTitleEl.textContent = 'YOU FOUND THE REAL BAG OF MONEY!';
      if (resultDescEl) {
        resultDescEl.innerHTML = `You made it to the final 2 and walked away with <strong>+$1,000,000</strong> in real cash! (${strategy === 'switch' ? 'Final Switch Won' : 'Final Keep Won'})`;
      }
    } else {
      resultBannerEl.className = 'door-result-banner banner-lose';
      if (resultIconEl) resultIconEl.textContent = '💸';
      if (resultTitleEl) resultTitleEl.textContent = 'WRONG DOOR! IT WAS FAKE CASH!';
      if (resultDescEl) {
        resultDescEl.innerHTML = `You survived all the way to the last 2, but picked counterfeit bills! The <strong>Real Bag of Money 💰</strong> was hiding behind <strong>Door #${winningDoor + 1}</strong>.`;
      }
    }

    resultBannerEl.style.display = 'block';
    resultBannerEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function updateStatsHUD() {
    if (bankrollEl) bankrollEl.textContent = `$${totalBankroll.toLocaleString()}`;
    if (scoreEl) scoreEl.textContent = `${roundsWon} / ${roundsPlayed}`;
    if (remainingCountEl) {
      const rem = getUnopenedCount();
      remainingCountEl.textContent = `${rem} / 5`;
    }
  }

  // Handle Switch button click
  function handleSwitchButtonClick() {
    initAudio();

    if (phase === 'FINAL_DECISION' && alternateTargetDoor !== null) {
      // In the final 2, switch button immediately locks in the alternate door
      resolveGame(alternateTargetDoor, 'switch');
    } else if (phase === 'DECISION') {
      const unopenedAlternates = getUnopenedDoors().filter(d => d !== playerChoice);
      if (unopenedAlternates.length === 1) {
        playerChoice = unopenedAlternates[0];
        handleDecision('switch');
      } else {
        // Highlight remaining alternate doors for player to choose
        awaitingDirectSwitchClick = true;
        if (hostTitleEl) hostTitleEl.textContent = 'CLICK WHICH DOOR TO SWITCH TO:';
        if (hostBodyEl) {
          const names = unopenedAlternates.map(n => `#${n + 1}`).join(', ');
          hostBodyEl.innerHTML = `Click any of the highlighted doors (<strong>${names}</strong>) below to lock in your switch!`;
        }
        playSound('select');
      }
    }
  }

  // Setup DOM connections
  function setupDOM() {
    sectionEl = document.getElementById('secret-doors');
    doorsStageEl = document.getElementById('doors-stage');
    hostTitleEl = document.getElementById('host-title');
    hostBodyEl = document.getElementById('host-body');
    decisionPanelEl = document.getElementById('door-decision-panel');
    decisionHeadingEl = document.getElementById('decision-heading');
    btnKeepEl = document.getElementById('btn-door-keep');
    btnKeepTitleEl = document.getElementById('btn-keep-title');
    btnKeepSubEl = document.getElementById('btn-keep-sub');
    btnSwitchEl = document.getElementById('btn-door-switch');
    btnSwitchTitleEl = document.getElementById('btn-switch-title');
    btnSwitchSubEl = document.getElementById('btn-switch-sub');
    keepDoorNumEl = document.getElementById('keep-door-num');
    resultBannerEl = document.getElementById('door-result-banner');
    resultIconEl = document.getElementById('result-icon');
    resultTitleEl = document.getElementById('result-title');
    resultDescEl = document.getElementById('result-desc');
    btnPlayAgainEl = document.getElementById('btn-door-play-again');
    btnResetEl = document.getElementById('btn-door-reset');
    bankrollEl = document.getElementById('door-bankroll');
    scoreEl = document.getElementById('door-score');
    remainingCountEl = document.getElementById('door-remaining-count');
    phaseBadgeEl = document.getElementById('door-phase-badge');

    if (btnKeepEl) {
      btnKeepEl.addEventListener('click', () => {
        initAudio();
        if (phase === 'FINAL_DECISION' && playerChoice !== null) {
          resolveGame(playerChoice, 'keep');
        } else if (phase === 'DECISION' && playerChoice !== null) {
          handleDecision('keep');
        }
      });
    }

    if (btnSwitchEl) {
      btnSwitchEl.addEventListener('click', () => {
        handleSwitchButtonClick();
      });
    }

    if (btnPlayAgainEl) {
      btnPlayAgainEl.addEventListener('click', () => {
        initAudio();
        initRound();
      });
    }

    if (btnResetEl) {
      btnResetEl.addEventListener('click', () => {
        initAudio();
        totalBankroll = 0;
        roundsPlayed = 0;
        roundsWon = 0;
        finalSwitchWins = 0;
        finalKeepWins = 0;
        initRound();
      });
    }

    window.addEventListener('keydown', (e) => {
      if (!sectionEl) return;
      const rect = sectionEl.getBoundingClientRect();
      if (rect.top > window.innerHeight || rect.bottom < 0) return;

      const num = parseInt(e.key, 10);
      if (!isNaN(num) && num >= 1 && num <= TOTAL_DOORS) {
        handleDoorClick(num - 1);
      } else if (e.key === 'k' || e.key === 'K') {
        if (phase === 'FINAL_DECISION' && playerChoice !== null) {
          resolveGame(playerChoice, 'keep');
        } else if (phase === 'DECISION' && playerChoice !== null) {
          handleDecision('keep');
        }
      } else if (e.key === 's' || e.key === 'S') {
        handleSwitchButtonClick();
      } else if ((e.key === 'Enter' || e.key === ' ') && phase === 'RESOLVED') {
        e.preventDefault();
        initRound();
      }
    });

    initRound();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupDOM);
  } else {
    setupDOM();
  }
})();
