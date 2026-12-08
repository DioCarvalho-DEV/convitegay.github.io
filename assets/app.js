/* =========================================================
   bongo do amor — lógica
   ========================================================= */
(() => {
  'use strict';

  const cfg = window.CONFIG || {};
  const $ = (sel, root = document) => root.querySelector(sel);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)] || '';
  const fmt = (s = '') => String(s)
    .replace(/\{nome\}/g, cfg.nome || 'você')
    .replace(/\{apelido\}/g, cfg.apelido || 'você')
    .replace(/\{seuNome\}/g, cfg.seuNome || '');

  /* ---------- elementos ---------- */
  const app = $('#app');
  const scene = $('#scene');
  const svg = $('#catSvg');
  const cat = $('#cat');
  const head = $('#head');
  const eyes = $('#eyes');
  const paws = { left: $('#armL'), right: $('#armR') };
  const rings = { left: $('#ringL'), right: $('#ringR') };
  const caption = $('#caption');
  const meter = $('#meter');
  const particlesEl = $('#particles');
  const pads = Array.from(document.querySelectorAll('.pad'));
  const btnLetter = $('#btnLetter');
  const btnDemo = $('#btnDemo');
  const btnMute = $('#btnMute');

  const letterModal = $('#letterModal');
  const letterTextEl = $('#letterText');
  const letterGhost = $('#letterGhost');
  const letterSignEl = $('#letterSign');
  const letterHintEl = $('#letterHint');
  const letterBody = $('#letterBody');
  const letterScroll = $('.letter-scroll');
  const letterName = $('#letterName');
  const btnSave = $('#btnSave');
  const btnRefuse = $('#btnRefuse');
  const refuseSlot = $('#refuseSlot');
  const closeLetterBtn = $('#btnCloseLetter');
  const inviteEl = $('#invite');
  const inviteDate = $('#inviteDate');
  const inviteMonth = $('#inviteMonth');
  const inviteTime = $('#inviteTime');
  const invitePlace = $('#invitePlace');
  const inviteNote = $('#inviteNote');

  const secretModal = $('#secretModal');
  const secretText = $('#secretText');
  const btnSecretOk = $('#btnSecretOk');
  const closeSecretBtn = $('#btnCloseSecret');

  const unlockOverlay = $('#unlockOverlay');
  const unlockKicker = $('#unlockKicker');

  /* ---------- título e nomes ---------- */
  document.title = cfg.titulo || 'bongo do amor';
  const brandText = document.querySelector('.brand-text');
  if (brandText && cfg.marca) brandText.textContent = cfg.marca;
  $('#nomeRodape').textContent = cfg.nome || 'você';
  letterName.textContent = cfg.nome || 'você';

  /* detalhes do convite */
  const cv = cfg.convite || {};
  if (inviteDate && cv.data) inviteDate.textContent = cv.data;
  if (inviteMonth && cv.mes) inviteMonth.textContent = cv.mes;
  if (inviteTime && cv.hora) inviteTime.textContent = cv.hora;
  if (invitePlace && cv.local) invitePlace.textContent = fmt(cv.local);
  if (inviteNote && cv.nota) inviteNote.textContent = fmt(cv.nota);

  /* =========================================================
     céu
     ========================================================= */
  (function buildSky() {
    const stars = $('#stars');
    if (!stars) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 80; i++) {
      const s = document.createElement('span');
      s.className = 'star';
      const size = Math.random() * 2 + 1;
      s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${size}px;height:${size}px;`;
      s.style.setProperty('--d', (2 + Math.random() * 4).toFixed(2) + 's');
      s.style.setProperty('--delay', (-Math.random() * 6).toFixed(2) + 's');
      frag.appendChild(s);
    }
    stars.appendChild(frag);

    const ambient = $('#ambient');
    if (!ambient) return;
    const hearts = cfg.coracoesAmbiente || ['♥'];
    for (let i = 0; i < 9; i++) {
      const h = document.createElement('span');
      h.textContent = pick(hearts);
      h.style.cssText = `left:${Math.random() * 100}%;font-size:${(11 + Math.random() * 14).toFixed(0)}px;`;
      h.style.setProperty('--dur', (18 + Math.random() * 16).toFixed(1) + 's');
      h.style.setProperty('--delay', (-Math.random() * 28).toFixed(1) + 's');
      ambient.appendChild(h);
    }
  })();

  /* =========================================================
     áudio (WebAudio, sem arquivos)
     ========================================================= */
  const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

  let AC = null;
  let master = null;
  let noiseBuf = null;
  let muted = false;
  try { muted = localStorage.getItem('bongo-muted') === '1'; } catch (e) { /* noop */ }

  function ensureAudio() {
    if (!AC) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      AC = new Ctx();
      master = AC.createGain();
      master.gain.value = muted ? 0 : 0.85;
      master.connect(AC.destination);
      noiseBuf = AC.createBuffer(1, Math.floor(AC.sampleRate * 0.2), AC.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (AC.state === 'suspended') AC.resume().catch(() => {});
    return AC;
  }

  function playDrum(side, when) {
    if (!AC || muted) return;
    const t = when == null ? AC.currentTime : when;
    const base = side === 'left' ? 116 : 156;

    const o = AC.createOscillator();
    const g = AC.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(base * 1.7, t);
    o.frequency.exponentialRampToValueAtTime(base * 0.7, t + 0.14);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.34, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.3);

    const n = AC.createBufferSource();
    n.buffer = noiseBuf;
    const f = AC.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = side === 'left' ? 820 : 1250;
    f.Q.value = 0.9;
    const ng = AC.createGain();
    ng.gain.setValueAtTime(0.14, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    n.connect(f).connect(ng).connect(master);
    n.start(t);
    n.stop(t + 0.09);
  }

  function playNote(idx, when) {
    if (!AC || muted) return;
    const t = when == null ? AC.currentTime : when;
    const f = SCALE[((idx % SCALE.length) + SCALE.length) % SCALE.length];

    const g = AC.createGain();
    const lp = AC.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3400;

    const o1 = AC.createOscillator();
    o1.type = 'sine';
    o1.frequency.value = f;

    const o2 = AC.createOscillator();
    o2.type = 'triangle';
    o2.frequency.value = f * 2;
    const g2 = AC.createGain();
    g2.gain.value = 0.3;

    o1.connect(g);
    o2.connect(g2).connect(g);
    g.connect(lp).connect(master);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.1, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);

    o1.start(t); o2.start(t);
    o1.stop(t + 0.95); o2.stop(t + 0.95);
  }

  function playChime() {
    ensureAudio();
    if (!AC || muted) return;
    const t = AC.currentTime + 0.02;
    [5, 7, 8, 10].forEach((n, i) => playNote(n, t + i * 0.085));
  }

  /* =========================================================
     batidas
     ========================================================= */
  let hits = 0;
  let noteStep = 3;
  let noteDir = 1;
  let lastHitAt = 0;
  let lastInputAt = 0;
  let lockedUntil = 0;
  let captionTimer = null;
  let meterTimer = null;

  function showCaption(text, big = false, ms = 1400) {
    caption.textContent = text;
    caption.classList.toggle('big', big);
    caption.classList.add('show');
    clearTimeout(captionTimer);
    captionTimer = setTimeout(() => {
      caption.classList.remove('show');
      if (big) caption.classList.remove('big');
    }, ms);
  }

  function meterOn() {
    meter.classList.add('on');
    clearTimeout(meterTimer);
    meterTimer = setTimeout(() => meter.classList.remove('on'), 420);
  }

  function checkMilestone(count) {
    const list = cfg.marcos || [];
    const m = list.find((x) => x.batidas === count);
    if (!m) return;
    lockedUntil = performance.now() + 3000;
    showCaption(fmt(m.texto), true, 2900);
    burstConfetti(30);
    playChime();
  }

  /* =========================================================
     o convite é recompensa: só aparece depois de X batidas
     ========================================================= */
  const inviteTarget = Math.max(1, Number(cfg.conviteBatidas) || 100);
  const INVITE_KEY = 'bongo-convite';
  const HITS_KEY = 'bongo-batidas';
  let inviteUnlocked = false;

  function unlockInvite(fanfare = true) {
    if (inviteUnlocked) return;
    inviteUnlocked = true;
    btnLetter.hidden = false;
    btnLetter.classList.add('revealed');
    setTimeout(() => btnLetter.classList.remove('revealed'), 720);

    let jaAceito = false;
    try { jaAceito = localStorage.getItem('bongo-saved') === '1'; } catch (e) { /* noop */ }
    if (!jaAceito) btnLetter.classList.add('glow');

    try { localStorage.setItem(INVITE_KEY, '1'); } catch (e) { /* noop */ }

    if (fanfare) {
      lockedUntil = performance.now() + 3600;
      showCaption('você desbloqueou o convite secreto! 💌', true, 3600);
      burstConfetti(46);
      playChime();
      playUnlockSequence();
    }
  }

  try {
    if (localStorage.getItem(INVITE_KEY) === '1') {
      unlockInvite(false);
    } else {
      const guardadas = parseInt(localStorage.getItem(HITS_KEY), 10);
      if (guardadas > 0) hits = guardadas;
      if (hits >= inviteTarget) unlockInvite(false);
    }
  } catch (e) { /* noop */ }

  function animate(el, frames, opts) {
    if (!el || reduced || typeof el.animate !== 'function') return;
    el.animate(frames, opts);
  }

  function visualHit(side) {
    const arm = paws[side];
    animate(arm, [
      { transform: 'translateY(0px)' },
      { transform: 'translateY(16px)' },
      { transform: 'translateY(0px)' },
    ], { duration: 180, easing: 'cubic-bezier(.2,.8,.3,1)' });

    animate(rings[side], [
      { opacity: 0.65, transform: 'scale(.92)' },
      { opacity: 0, transform: 'scale(1.4)' },
    ], { duration: 430, easing: 'ease-out' });

    animate(cat, [
      { transform: 'translateY(0px)' },
      { transform: 'translateY(-3px)' },
      { transform: 'translateY(0px)' },
    ], { duration: 190, easing: 'ease-out' });

    animate(head, [
      { transform: 'rotate(0deg)' },
      { transform: `rotate(${side === 'left' ? -2.4 : 2.4}deg)` },
      { transform: 'rotate(0deg)' },
    ], { duration: 230, easing: 'ease-out' });

    spawnParticles(side);
    meterOn();

    const pad = pads.find((p) => p.dataset.side === side);
    if (pad) {
      pad.classList.add('is-hit');
      setTimeout(() => pad.classList.remove('is-hit'), 110);
    }
  }

  function spawnParticles(side, n) {
    if (!particlesEl) return;
    const count = n || (Math.random() < 0.5 ? 1 : 2);
    const x = side === 'left' ? 21.4 : 78.6;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'particle';
      p.textContent = pick(cfg.particulas || ['🎵']);
      p.style.left = (x + (Math.random() * 12 - 6)) + '%';
      p.style.top = (72 + Math.random() * 5) + '%';
      p.style.fontSize = (13 + Math.random() * 12).toFixed(0) + 'px';
      p.style.setProperty('--dx', (Math.random() * 70 - 35).toFixed(0) + 'px');
      p.style.setProperty('--rot', (Math.random() * 80 - 40).toFixed(0) + 'deg');
      p.style.setProperty('--dur', (0.85 + Math.random() * 0.55).toFixed(2) + 's');
      particlesEl.appendChild(p);
      setTimeout(() => p.remove(), 1700);
    }
  }

  function playHit(side, opts = {}) {
    const now = performance.now();

    if (now - lastHitAt > 1200) {
      noteStep = 3;
      noteDir = 1;
    }
    lastHitAt = now;

    let idx = opts.note;
    if (typeof idx !== 'number') {
      noteStep += noteDir;
      if (noteStep >= SCALE.length) { noteStep = SCALE.length - 2; noteDir = -1; }
      if (noteStep < 0) { noteStep = 1; noteDir = 1; }
      idx = noteStep;
    }

    ensureAudio();
    playDrum(side);
    playNote(idx);
    visualHit(side);

    if (!opts.demo) {
      hits += 1;
      if (hits === 1) app.classList.add('played');
      try { localStorage.setItem(HITS_KEY, String(hits)); } catch (e) { /* noop */ }

      const unlockedNow = hits >= inviteTarget && !inviteUnlocked;
      if (now > lockedUntil && !unlockedNow) {
        showCaption(`${hits} ${hits === 1 ? 'batida' : 'batidas'} 🐾`, false, 1300);
        checkMilestone(hits);
      }
      if (unlockedNow) unlockInvite(true);
    }
  }

  /* =========================================================
     entradas: pads, cena, teclado
     ========================================================= */
  const throttle = () => {
    const now = performance.now();
    if (now - lastInputAt < 45) return false;
    lastInputAt = now;
    return true;
  };

  pads.forEach((pad) => {
    pad.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!throttle()) return;
      playHit(pad.dataset.side);
    });
  });

  scene.addEventListener('pointerdown', (e) => {
    const r = scene.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    if (!throttle()) return;
    playHit(x < 0.5 ? 'left' : 'right');
  });

  let nameBuffer = '';
  let secretCooldown = 0;

  const secretKey = (cfg.nome || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/g, '');

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModals();
      return;
    }
    if (letterModal.classList.contains('open') || secretModal.classList.contains('open')) return;

    const k = String(e.key).toLowerCase();

    if (k === 'a' || e.key === 'ArrowLeft') {
      e.preventDefault();
      if (throttle()) playHit('left');
    } else if (k === 'l' || e.key === 'ArrowRight') {
      e.preventDefault();
      if (throttle()) playHit('right');
    } else if (e.code === 'Space') {
      e.preventDefault();
      if (throttle()) playHit(Math.random() < 0.5 ? 'left' : 'right');
    }

    if (/^[a-z]$/.test(k) && secretKey.length >= 3) {
      nameBuffer = (nameBuffer + k).slice(-40);
      if (nameBuffer.endsWith(secretKey) && performance.now() > secretCooldown) {
        secretCooldown = performance.now() + 60000;
        nameBuffer = '';
        setTimeout(openSecret, 320);
      }
    }
  });

  /* =========================================================
     modo demo — o gatinho toca sozinho
     ========================================================= */
  const DEMO = [
    [0, 5], [190, 7], [380, 8], [570, 9],
    [760, 8], [950, 7], [1140, 6], [1330, 5],
    [1520, 6], [1710, 7], [1900, 8], [2090, 7],
    [2280, 6], [2470, 5], [2660, 3], [2850, 5],
  ];
  let demoBusy = false;

  function playDemo() {
    if (demoBusy) return;
    ensureAudio();
    if (!AC) return;

    demoBusy = true;
    btnDemo.classList.add('playing');
    btnDemo.setAttribute('aria-label', 'O gatinho está tocando');

    const t0 = AC.currentTime + 0.12;
    DEMO.forEach(([ms, note], i) => {
      const side = i % 2 === 0 ? 'left' : 'right';
      playDrum(side, t0 + ms / 1000);
      playNote(note, t0 + ms / 1000);
      setTimeout(() => {
        visualHit(side);
        if (i % 4 === 0) spawnParticles(side, 2);
      }, ms + 120);
    });

    setTimeout(() => {
      const t = AC.currentTime + 0.05;
      [5, 8, 10].forEach((n, k) => playNote(n, t + k * 0.07));
      burstConfetti(22);
      showCaption('obrigado por escutar 🐾', true, 2400);
      demoBusy = false;
      btnDemo.classList.remove('playing');
      btnDemo.setAttribute('aria-label', 'Deixa o gatinho tocar sozinho');
    }, 3600);
  }

  btnDemo.addEventListener('click', playDemo);

  /* =========================================================
     cartinha
     ========================================================= */
  let typerId = null;
  let currentLetter = '';

  function buildLetterText() {
    return (cfg.recado || []).map(fmt).join('\n\n');
  }

  function stopTyping() {
    if (typerId) {
      clearInterval(typerId);
      typerId = null;
    }
  }

  function finishTyping() {
    stopTyping();
    if (!currentLetter) return;
    letterTextEl.textContent = currentLetter;
    letterTextEl.classList.remove('typing');
    letterSignEl.classList.add('show');
    letterHintEl.classList.add('hide');
  }

  function startTyping(text) {
    stopTyping();
    currentLetter = text;
    letterTextEl.textContent = '';
    letterTextEl.classList.add('typing');
    letterSignEl.classList.remove('show');
    letterHintEl.classList.remove('hide');

    if (reduced || text.length < 2) {
      finishTyping();
      return;
    }

    let i = 0;
    typerId = setInterval(() => {
      i = Math.min(text.length, i + 2);
      letterTextEl.textContent = text.slice(0, i);
      if (i >= text.length) finishTyping();
    }, 16);
  }

  /* avisa visualmente quando ainda tem texto pra rolar */
  function updateLetterScroll() {
    const letter = letterScroll.closest('.letter');
    if (!letter) return;
    const canScroll = letterScroll.scrollHeight > letterScroll.clientHeight + 2;
    const atEnd = letterScroll.scrollTop + letterScroll.clientHeight >= letterScroll.scrollHeight - 4;
    letter.classList.toggle('can-scroll', canScroll);
    letter.classList.toggle('at-end', !canScroll || atEnd);
  }
  letterScroll.addEventListener('scroll', updateLetterScroll, { passive: true });
  window.addEventListener('resize', updateLetterScroll);

  function openLetter() {
    ensureAudio();
    if (letterModal.classList.contains('open')) return;

    const text = buildLetterText();
    letterGhost.textContent = text;
    letterSignEl.textContent = fmt(cfg.assinatura || '');
    letterName.textContent = cfg.nome || 'você';

    letterModal.classList.add('open');
    letterModal.setAttribute('aria-hidden', 'false');
    letterScroll.scrollTop = 0;
    btnLetter.classList.remove('glow');
    requestAnimationFrame(updateLetterScroll);

    startTyping(text);
    setTimeout(() => {
      burstConfetti(46);
      playChime();
    }, 180);
    setTimeout(() => closeLetterBtn.focus({ preventScroll: true }), 60);
  }

  function closeLetter() {
    stopTyping();
    resetRefuse();
    letterModal.classList.remove('open');
    letterModal.setAttribute('aria-hidden', 'true');
    setTimeout(() => btnLetter.focus({ preventScroll: true }), 40);
  }

  /* =========================================================
     suspense do convite desbloqueado
     ========================================================= */
  let unlockSequencePlaying = false;
  let unlockTimer = null;

  function playUnlockSequence() {
    if (!unlockOverlay || unlockSequencePlaying) return;
    unlockSequencePlaying = true;
    if (unlockKicker) unlockKicker.textContent = `${inviteTarget} batidas...`;
    unlockOverlay.classList.remove('leaving');
    unlockOverlay.classList.add('show');
    unlockOverlay.setAttribute('aria-hidden', 'false');
    clearTimeout(unlockTimer);
    unlockTimer = setTimeout(finishUnlockSequence, reduced ? 900 : 2800);
  }

  function finishUnlockSequence() {
    if (!unlockSequencePlaying) return;
    unlockSequencePlaying = false;
    clearTimeout(unlockTimer);
    if (!letterModal.classList.contains('open')) openLetter();
    unlockOverlay.classList.add('leaving');
    unlockOverlay.classList.remove('show');
    unlockOverlay.setAttribute('aria-hidden', 'true');
    setTimeout(() => unlockOverlay.classList.remove('leaving'), 500);
  }

  if (unlockOverlay) unlockOverlay.addEventListener('click', finishUnlockSequence);

  /* =========================================================
     botão "recusar" fujão (rage bait)
     ========================================================= */
  const refuseTaunts = [
    'eita, o botão fugiu 😼',
    'recusar? ele nem sabe onde fica',
    'esse botão treina corrida',
    'ele tem medo de você, não de mim',
    'nem tenta, ele é mais rápido',
    'o recusar tá fazendo cardio',
    'clica no aceitar, ele tá parado 👀',
    'boa sorte alcançando 😹',
  ];
  let refuseDodges = 0;
  let refuseLockUntil = 0;

  function resetRefuse() {
    refuseDodges = 0;
    refuseLockUntil = 0;
    if (!btnRefuse) return;
    btnRefuse.classList.remove('dodging');
    btnRefuse.style.left = '';
    btnRefuse.style.top = '';
    btnRefuse.style.width = '';
    btnRefuse.style.height = '';
    btnRefuse.style.transform = '';
    btnRefuse.textContent = 'recusar';
    if (refuseSlot && btnRefuse.parentElement !== refuseSlot) {
      refuseSlot.appendChild(btnRefuse);
    }
  }

  function dodgeRefuse(ev) {
    if (!btnRefuse || !letterModal.classList.contains('open')) return;
    if (ev) {
      if (ev.cancelable) ev.preventDefault();
      ev.stopPropagation();
    }

    const now = performance.now();
    if (now < refuseLockUntil) return;
    refuseLockUntil = now + (reduced ? 420 : 240);

    const rect = btnRefuse.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    if (!btnRefuse.classList.contains('dodging')) {
      btnRefuse.style.width = `${rect.width}px`;
      btnRefuse.style.height = `${rect.height}px`;
      btnRefuse.style.left = `${rect.left}px`;
      btnRefuse.style.top = `${rect.top}px`;
      document.body.appendChild(btnRefuse);
      btnRefuse.classList.add('dodging');
      void btnRefuse.offsetWidth;
    }

    const w = rect.width;
    const h = rect.height;
    const m = 10;
    const angle = Math.random() * 18 - 9;
    const rad = Math.abs(angle) * Math.PI / 180;
    const boxW = Math.abs(w * Math.cos(rad)) + Math.abs(h * Math.sin(rad));
    const boxH = Math.abs(w * Math.sin(rad)) + Math.abs(h * Math.cos(rad));
    const maxX = Math.max(m, window.innerWidth - boxW - m);
    const maxY = Math.max(m, window.innerHeight - boxH - m);
    let px = rect.left + w / 2;
    let py = rect.top + h / 2;
    if (ev && typeof ev.clientX === 'number' && (ev.clientX || ev.clientY)) {
      px = ev.clientX;
      py = ev.clientY;
    }

    let x = m;
    let y = m;
    const safeDistance = Math.min(240, Math.max(140, window.innerWidth * 0.3));
    const saveRect = btnSave.getBoundingClientRect();
    const closeRect = closeLetterBtn.getBoundingClientRect();
    const keepOut = 14;
    for (let i = 0; i < 40; i++) {
      x = m + Math.random() * (maxX - m);
      y = m + Math.random() * (maxY - m);
      const coversAccept = x < saveRect.right + keepOut
        && x + boxW > saveRect.left - keepOut
        && y < saveRect.bottom + keepOut
        && y + boxH > saveRect.top - keepOut;
      const coversClose = x < closeRect.right + keepOut
        && x + boxW > closeRect.left - keepOut
        && y < closeRect.bottom + keepOut
        && y + boxH > closeRect.top - keepOut;
      if (!coversAccept && !coversClose && Math.hypot(x + boxW / 2 - px, y + boxH / 2 - py) > safeDistance) break;
    }

    btnRefuse.style.left = `${x}px`;
    btnRefuse.style.top = `${y}px`;
    btnRefuse.style.transform = `rotate(${angle.toFixed(1)}deg)`;

    refuseDodges += 1;
    const labels = ['recusar', 'não', 'eita!', 'para!', 'nem tenta', 'foge!', 'aceita logo ♥', 'tô cansado'];
    btnRefuse.textContent = refuseDodges >= 6
      ? pick(['tô cansado', 'desiste 😹', 'aceita logo ♥'])
      : labels[Math.min(refuseDodges, labels.length - 1)];
    showCaption(pick(refuseTaunts), false, 1400);
  }

  if (btnRefuse) {
    ['pointerenter', 'pointerdown', 'click', 'focus'].forEach((type) => {
      btnRefuse.addEventListener(type, dodgeRefuse, type === 'pointerdown' ? { passive: false } : undefined);
    });
  }

  /* foto opcional */
  (function setupPhoto() {
    if (!cfg.foto) return;
    const fig = $('#polaroid');
    const img = $('#polaroidImg');
    if (!fig || !img) return;
    img.src = cfg.foto;
    img.alt = cfg.fotoLegenda || 'uma foto especial';
    $('#polaroidCap').textContent = cfg.fotoLegenda || '';
    img.addEventListener('error', () => { fig.hidden = true; });
    img.addEventListener('load', updateLetterScroll);
    fig.hidden = false;
  })();

  /* aceitar o convite */
  function markSaved(silent) {
    btnSave.classList.add('saved');
    btnSave.textContent = 'convite aceito ♥';
    inviteEl.classList.add('accepted');
    resetRefuse();
    if (refuseSlot) refuseSlot.hidden = true;
    if (!silent) {
      burstConfetti(30);
      playChime();
      showCaption('te espero lá ♥', true, 1800);
    }
  }

  btnSave.addEventListener('click', () => {
    try { localStorage.setItem('bongo-saved', '1'); } catch (e) { /* noop */ }
    markSaved(false);
  });

  try {
    if (localStorage.getItem('bongo-saved') === '1') markSaved(true);
  } catch (e) { /* noop */ }

  letterBody.addEventListener('click', finishTyping);
  closeLetterBtn.addEventListener('click', closeLetter);
  btnLetter.addEventListener('click', openLetter);

  /* =========================================================
     segredo
     ========================================================= */
  function openSecret() {
    ensureAudio();
    secretText.textContent = fmt(cfg.segredo || 'você é especial. ♥');
    secretModal.classList.add('open');
    secretModal.setAttribute('aria-hidden', 'false');
    burstConfetti(52);
    playChime();
    setTimeout(() => btnSecretOk.focus({ preventScroll: true }), 60);
  }

  function closeSecret() {
    secretModal.classList.remove('open');
    secretModal.setAttribute('aria-hidden', 'true');
  }

  btnSecretOk.addEventListener('click', closeSecret);
  closeSecretBtn.addEventListener('click', closeSecret);

  /* coração do rodapé: 7 toques */
  let heartTaps = 0;
  let heartTimer = null;
  $('#heartSecret').addEventListener('click', () => {
    heartTaps += 1;
    clearTimeout(heartTimer);
    heartTimer = setTimeout(() => { heartTaps = 0; }, 1400);
    if (heartTaps >= 7) {
      heartTaps = 0;
      openSecret();
    } else if (heartTaps >= 3) {
      showCaption(heartTaps === 3 ? 'continua…' : 'quase lá…', false, 900);
    }
  });

  function closeModals() {
    if (letterModal.classList.contains('open')) closeLetter();
    if (secretModal.classList.contains('open')) closeSecret();
  }

  document.querySelectorAll('[data-close], .backdrop').forEach((el) => {
    el.addEventListener('click', closeModals);
  });

  /* =========================================================
     confete
     ========================================================= */
  function burstConfetti(n = 40) {
    const layer = $('#confetti');
    if (!layer) return;
    const colors = ['#ff8fab', '#ffd166', '#9be3c8', '#ffb38a', '#fff6ea', '#c9a7ff'];
    const emojis = ['♥', '💖', '✨', '💛'];

    for (let i = 0; i < n; i++) {
      const isEmoji = Math.random() < 0.28;
      const el = document.createElement('i');
      el.className = 'confetti-piece' + (isEmoji ? ' emoji' : '');
      if (isEmoji) el.textContent = pick(emojis);

      el.style.left = (Math.random() * 100) + 'vw';
      el.style.setProperty('--x', (Math.random() * 160 - 80).toFixed(0) + 'px');
      el.style.setProperty('--r', (Math.random() * 760 - 380).toFixed(0) + 'deg');
      el.style.setProperty('--dur', (2 + Math.random() * 1.7).toFixed(2) + 's');
      el.style.setProperty('--delay', (Math.random() * 0.35).toFixed(2) + 's');

      if (!isEmoji) {
        el.style.background = pick(colors);
        el.style.width = (6 + Math.random() * 6).toFixed(0) + 'px';
        el.style.height = (8 + Math.random() * 8).toFixed(0) + 'px';
        if (Math.random() < 0.4) el.style.borderRadius = '50%';
      }

      layer.appendChild(el);
      setTimeout(() => el.remove(), 4400);
    }
  }

  /* =========================================================
     som
     ========================================================= */
  function syncMuteBtn() {
    btnMute.classList.toggle('muted', muted);
    btnMute.setAttribute('aria-label', muted ? 'Ligar o som' : 'Desligar o som');
    btnMute.setAttribute('aria-pressed', muted ? 'true' : 'false');
  }
  syncMuteBtn();

  btnMute.addEventListener('click', () => {
    muted = !muted;
    ensureAudio();
    if (master && AC) {
      master.gain.setTargetAtTime(muted ? 0 : 0.85, AC.currentTime, 0.02);
    }
    try { localStorage.setItem('bongo-muted', muted ? '1' : '0'); } catch (e) { /* noop */ }
    syncMuteBtn();
    if (!muted) {
      ensureAudio();
      playChime();
    }
  });

  /* =========================================================
     piscadinhas e primeiro empurrãozinho
     ========================================================= */
  (function blinkLoop() {
    if (reduced) return;
    setTimeout(() => {
      if (!document.hidden) {
        animate(eyes, [
          { transform: 'scaleY(1)' },
          { transform: 'scaleY(.08)' },
          { transform: 'scaleY(1)' },
        ], { duration: 170, easing: 'ease-in-out' });
      }
      blinkLoop();
    }, 2600 + Math.random() * 3400);
  })();

  setTimeout(() => {
    if (hits === 0) showCaption('toca nos bongôs 🐾', false, 3000);
  }, 1400);

  /* deixa o ctx pronto no primeiro toque em qualquer lugar */
  window.addEventListener('pointerdown', ensureAudio, { once: true });
})();

