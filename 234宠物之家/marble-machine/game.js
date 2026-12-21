/* 幸运弹珠机 · UI, Canvas rendering, Web Audio SFX, daily grant & PetAccount cloud save. */
(async () => {
  'use strict';

  const MODULE = 'marble-machine';
  const SAVE_KEY = 'pet234:game:marble-machine:main';
  const E = window.MarbleEngine;
  const B = E.BOARD;

  const $ = id => document.getElementById(id);
  const canvas = $('machine-canvas');
  const ctx = canvas.getContext('2d');
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = B.width * ratio;
  canvas.height = B.height * ratio;
  ctx.scale(ratio, ratio);

  function todayBeijing() {
    if (window.PetAccount?.profile?.serverDate && /^\d{4}-\d{2}-\d{2}$/.test(window.PetAccount.profile.serverDate)) {
      return window.PetAccount.profile.serverDate;
    }
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  }

  function defaultState() {
    return {
      schema: 1,
      marbles: 0,
      lastClaimDate: '',
      claimDays: 0,
      totalPlays: 0,
      totalWins: 0,
      totalInserted: 0,
      totalReturned: 0,
      bestMarbles: 0,
      bestWin: 0,
      lastBet: 5,
      sound: true,
      armed: null,
      recent: [],
    };
  }

  function sanitizeState(raw) {
    const base = defaultState();
    if (!raw || typeof raw !== 'object') return base;
    const int = (v, min, max, fallback) => {
      const n = Number(v);
      return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.floor(n))) : fallback;
    };
    base.marbles = int(raw.marbles, 0, 99999999, 0);
    base.lastClaimDate = typeof raw.lastClaimDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.lastClaimDate) ? raw.lastClaimDate : '';
    base.claimDays = int(raw.claimDays, 0, 100000, 0);
    base.totalPlays = int(raw.totalPlays, 0, 10000000, 0);
    base.totalWins = int(raw.totalWins, 0, 10000000, 0);
    base.totalInserted = int(raw.totalInserted, 0, 1000000000, 0);
    base.totalReturned = int(raw.totalReturned, 0, 1000000000, 0);
    base.bestMarbles = Math.max(base.marbles, int(raw.bestMarbles, 0, 99999999, 0));
    base.bestWin = int(raw.bestWin, 0, 99999999, 0);
    base.lastBet = int(raw.lastBet, 1, 99999, 5);
    base.sound = raw.sound !== false;
    if (raw.armed && typeof raw.armed === 'object') {
      const bet = int(raw.armed.bet, 1, 999999, 0);
      const mult = int(raw.armed.multiplier, 2, 20, 0);
      const holes = Array.isArray(raw.armed.litHoles)
        ? [...new Set(raw.armed.litHoles.map(n => Number(n)).filter(n => Number.isInteger(n) && n >= 0 && n < B.pocketCount))].sort((a, b) => a - b)
        : [];
      const tier = E.TIERS.find(t => t.litCount === holes.length && t.multiplier === mult);
      if (bet > 0 && tier) {
        base.armed = {
          bet,
          litCount: tier.litCount,
          multiplier: tier.multiplier,
          tierName: tier.name,
          tierColor: tier.color,
          litHoles: holes,
        };
      }
    }
    if (Array.isArray(raw.recent)) {
      base.recent = raw.recent.slice(0, 12).filter(item => item && typeof item === 'object').map(item => ({
        bet: int(item.bet, 1, 999999, 1),
        litCount: int(item.litCount, 1, 4, 4),
        multiplier: int(item.multiplier, 2, 9, 2),
        hole: int(item.hole, 0, 9, 0),
        hit: !!item.hit,
        payout: int(item.payout, 0, 9999999, 0),
        at: int(item.at, 0, 9999999999, 0),
      }));
    }
    return base;
  }

  // Synthesized tactile arcade audio (Web Audio API, zero audio assets needed)
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.lastPegAt = 0;
    }
    _ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    }
    tone(freq, dur, type = 'sine', gain = 0.08, endFreq = null, delay = 0) {
      const ac = this._ensure();
      if (!ac) return;
      const now = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gain, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }
    tick(pull) {
      this.tone(240 + pull * 260, 0.04, 'triangle', 0.04);
    }
    arm() {
      this.tone(420, 0.07, 'triangle', 0.07, 660, 0);
      this.tone(660, 0.09, 'sine', 0.07, 880, 0.07);
    }
    launch(pull) {
      this.tone(160, 0.16, 'sawtooth', 0.09, 520 + pull * 240);
      this.tone(310, 0.11, 'triangle', 0.06, 780, 0.03);
    }
    peg(intensity = 0.5) {
      const now = performance.now();
      if (now - this.lastPegAt < 34) return;
      this.lastPegAt = now;
      const base = 760 + Math.random() * 340;
      this.tone(base, 0.055, 'sine', 0.03 + intensity * 0.045, base * 0.72);
    }
    bumper() {
      this.tone(520, 0.12, 'triangle', 0.11, 290);
      this.tone(1040, 0.09, 'sine', 0.06, 720);
    }
    win(mult) {
      const notes = mult >= 5 ? [523, 659, 784, 1046, 1318] : [523, 659, 784, 1046];
      notes.forEach((f, idx) => this.tone(f, 0.16, 'triangle', 0.09, f * 1.02, idx * 0.075));
    }
    miss() {
      this.tone(260, 0.16, 'sine', 0.08, 165);
      this.tone(180, 0.22, 'triangle', 0.06, 120, 0.08);
    }
    claim() {
      [587, 740, 880, 1175].forEach((f, idx) => this.tone(f, 0.14, 'sine', 0.08, null, idx * 0.065));
    }
  }

  let accountStore = null;
  let state = defaultState();
  const sfx = new SoundFX();
  const physics = new E.MarblePhysics();

  // Visual / interaction state
  let phase = 'idle'; // 'idle' | 'armed' | 'flying' | 'result'
  let activeRound = null; // { bet, litCount, multiplier, tierName, tierColor, litHoles }
  let lastResult = null; // { hole, hit, payout, bet, multiplier, litCount, litHoles, tierColor }
  let pullAmount = 0;
  let plungerDisplayPull = 0;
  let draggingCanvas = false;
  let dragStartY = 0;
  let dragPointerId = null;
  let lastTickStep = -1;
  let buttonCharging = false;
  let keyCharging = false;
  let chargeDir = 1;
  let particles = [];
  let floatingText = null;
  let lightRevealTimer = 0;
  let clock = 0;
  let lastFrame = 0;
  let accumulator = 0;
  let storageError = '';

  function persistState() {
    if (!accountStore) return;
    try {
      accountStore.setItem(SAVE_KEY, JSON.stringify(state));
      storageError = '';
    } catch (error) {
      storageError = error.message || '保存失败，请刷新页面后继续。';
      setStatus(storageError);
    }
    renderCloudBadge();
  }

  function loadFromStore() {
    if (!accountStore) return;
    try {
      const text = accountStore.getItem(SAVE_KEY);
      if (text) state = sanitizeState(JSON.parse(text));
      else state = defaultState();
    } catch {
      state = defaultState();
    }
    sfx.enabled = state.sound;
    if (state.armed) {
      activeRound = { ...state.armed };
      phase = 'armed';
      physics.reset();
    } else {
      activeRound = null;
      phase = 'idle';
      physics.reset();
    }
  }

  function setStatus(text) {
    $('game-status').textContent = text;
  }

  function canClaimToday() {
    return state.lastClaimDate !== todayBeijing();
  }

  function getBetInputValue() {
    const raw = Math.floor(Number($('bet-input').value));
    if (!Number.isFinite(raw) || raw < 1) return 1;
    const cap = Math.max(1, state.marbles);
    return Math.min(cap, raw);
  }

  function setBetValue(val) {
    const maxBet = Math.max(1, state.marbles);
    const next = Math.max(1, Math.min(maxBet, Math.floor(val)));
    $('bet-input').value = String(next);
    state.lastBet = next;
    renderControls();
  }

  function renderCloudBadge() {
    const A = window.PetAccount;
    const pill = $('cloud-pill');
    const detail = $('cloud-detail');
    const syncBtn = $('sync-btn');
    if (!A) {
      pill.textContent = '仅存本机';
      pill.dataset.state = 'guest';
      detail.textContent = '当前为本地存档模式。';
      syncBtn.hidden = true;
      return;
    }
    const syncState = A.syncState(MODULE);
    if (!A.session) {
      pill.textContent = '游客模式 · 登录开启云存档';
      pill.dataset.state = 'guest';
      pill.href = '../account.html?from=' + MODULE;
      detail.textContent = '当前为游客模式，弹珠与战绩仅保存在本机。登录后可在多设备间自动云同步。';
      syncBtn.hidden = true;
      return;
    }
    pill.href = '../account.html';
    syncBtn.hidden = false;
    const name = A.profile?.nickname || A.session.user.username;
    const labels = {
      synced: '云存档已同步 · ' + name,
      pending: '正在云同步… · ' + name,
      checking: '连接云存档… · ' + name,
      offline: '离线暂存本机 · ' + name,
      conflict: '存档有冲突 · 点此处理',
      'storage-error': '存储空间不足 · 点此备份',
      expired: '登录已过期 · 点此重登',
    };
    pill.textContent = labels[syncState] || ('云存档 · ' + name);
    pill.dataset.state = syncState;
    const modState = A.read(MODULE);
    const when = modState?.updated ? new Date(modState.updated * 1000).toLocaleString('zh-CN') : '等待首次同步';
    if (storageError) {
      detail.textContent = storageError;
    } else if (syncState === 'conflict') {
      detail.textContent = '检测到多设备存档冲突，请点击右上角前往账号中心选择保留版本。';
    } else {
      detail.textContent = '已登录「' + name + '」· 云存档版本 v' + (modState?.version || 0) + ' · ' + when + '（可在账号页查看与恢复历史版本）';
    }
  }

  function renderControls() {
    $('marble-balance').textContent = state.marbles.toLocaleString('zh-CN');
    const claimable = canClaimToday();
    const claimBtn = $('claim-daily');
    claimBtn.disabled = !claimable;
    claimBtn.classList.toggle('pulse', claimable);
    $('claim-label').textContent = claimable ? '领取今日 +' + E.DAILY_GRANT : '今日已领取';
    $('daily-note').textContent = claimable
      ? '今日（' + todayBeijing() + '）还有 ' + E.DAILY_GRANT + ' 枚免费弹珠未领取，点击立即到账！'
      : '今日 ' + E.DAILY_GRANT + ' 枚已领取（已累计领取 ' + state.claimDays + ' 天），北京时间明日 00:00 刷新。';

    const locked = phase === 'armed' || phase === 'flying';
    const hasMarbles = state.marbles > 0;
    $('bet-hint').textContent = locked && activeRound
      ? '本局已投入 ' + activeRound.bet + ' 枚'
      : '当前可投 1–' + state.marbles + ' 枚';

    const input = $('bet-input');
    input.max = String(Math.max(1, state.marbles));
    if (!locked && hasMarbles && Number(input.value) > state.marbles) {
      input.value = String(state.marbles);
    }
    input.disabled = locked || !hasMarbles;
    $('bet-minus').disabled = locked || !hasMarbles || Number(input.value) <= 1;
    $('bet-plus').disabled = locked || !hasMarbles || Number(input.value) >= state.marbles;

    const currentBet = locked && activeRound ? activeRound.bet : Number(input.value);
    document.querySelectorAll('.mm-presets game-key').forEach(btn => {
      const spec = btn.dataset.bet;
      const target = spec === 'all' ? state.marbles : Number(spec);
      btn.disabled = locked || !hasMarbles || (spec !== 'all' && target > state.marbles);
      btn.setAttribute('aria-pressed', String(!locked && hasMarbles && currentBet === target));
    });

    $('arm-btn').disabled = locked || !hasMarbles;
    $('arm-btn').textContent = phase === 'armed' ? '已亮灯 · 请拉杆发射' : '投入弹珠并亮灯';

    const launchBtn = $('launch-btn');
    const canLaunch = phase === 'armed' || ((phase === 'idle' || phase === 'result') && hasMarbles);
    launchBtn.disabled = phase === 'flying' || !canLaunch;
    if (phase === 'flying') {
      launchBtn.textContent = '弹珠下落中…';
    } else if (!canLaunch) {
      launchBtn.textContent = claimable ? '请先领取今日 100 枚弹珠' : '弹珠已用完 · 明日再来领取';
    } else if (phase === 'armed') {
      launchBtn.textContent = '按住蓄力发射（已投 ' + activeRound.bet + ' 枚）';
    } else {
      launchBtn.textContent = '按住拉杆蓄力 · 松手发射';
    }

    const roundPill = $('round-pill');
    if (activeRound && (phase === 'armed' || phase === 'flying')) {
      roundPill.textContent = '亮 ' + activeRound.litCount + ' 洞 · ×' + activeRound.multiplier + ' 倍';
      roundPill.style.borderColor = activeRound.tierColor;
      roundPill.style.color = activeRound.tierColor;
    } else if (lastResult && phase === 'result') {
      roundPill.textContent = lastResult.hit
        ? '命中 ×' + lastResult.multiplier + ' · +' + lastResult.payout
        : '未中奖 · ' + (lastResult.hole + 1) + ' 号暗洞';
      roundPill.style.borderColor = lastResult.hit ? '#2ec486' : 'rgba(255,255,255,0.16)';
      roundPill.style.color = lastResult.hit ? '#6ee7b7' : '#cbd5e1';
    } else {
      roundPill.textContent = '待投放';
      roundPill.style.borderColor = 'rgba(255,255,255,0.14)';
      roundPill.style.color = '#fde68a';
    }

    // Highlight active tier in rules table
    const activeLit = activeRound && (phase === 'armed' || phase === 'flying') ? activeRound.litCount : null;
    document.querySelectorAll('#tier-tbody tr[data-lit]').forEach(tr => {
      tr.classList.toggle('active', Number(tr.dataset.lit) === activeLit);
    });

    // Stats & recent history
    $('stat-best').textContent = state.bestMarbles.toLocaleString('zh-CN');
    $('stat-best-win').textContent = state.bestWin.toLocaleString('zh-CN');
    $('stat-plays').textContent = String(state.totalPlays);
    const rate = state.totalPlays ? ((state.totalWins / state.totalPlays) * 100).toFixed(1) + '%' : '0%';
    $('stat-rate').textContent = rate;

    const list = $('recent-list');
    if (!state.recent.length) {
      list.innerHTML = '<li class="mm-empty-history">还没有发射过弹珠，拉动拉杆试试手气吧！</li>';
    } else {
      list.replaceChildren(...state.recent.slice(0, 8).map(item => {
        const li = document.createElement('li');
        li.className = item.hit ? 'win' : 'miss';
        const left = document.createElement('span');
        left.textContent = '投 ' + item.bet + ' 枚 · 亮' + item.litCount + '洞(×' + item.multiplier + ') · ' + (item.hole + 1) + '号洞';
        const right = document.createElement('strong');
        right.textContent = item.hit ? '+' + item.payout + ' 枚' : '未中';
        li.append(left, right);
        return li;
      }));
    }

    const soundBtn = $('sound-toggle');
    soundBtn.textContent = sfx.enabled ? '音效开' : '音效关';
    soundBtn.setAttribute('aria-pressed', String(sfx.enabled));
  }

  function updatePowerUI(pull) {
    const pct = Math.round(Math.max(0, Math.min(1, pull)) * 100);
    $('power-text').textContent = pct + '%';
    $('power-fill').style.width = pct + '%';
  }

  function armRound() {
    if (phase === 'armed' && activeRound) return true;
    if (phase === 'flying') return false;
    if (state.marbles <= 0) {
      setStatus(canClaimToday() ? '当前没有弹珠，请先点击右侧「领取今日 +100」！' : '今天弹珠已用完，北京时间明日 00:00 可再领 100 枚。');
      return false;
    }
    const bet = getBetInputValue();
    if (bet > state.marbles) {
      setBetValue(state.marbles);
      return false;
    }
    const rolled = E.rollRound();
    state.marbles -= bet;
    state.lastBet = bet;
    state.armed = { bet, ...rolled };
    activeRound = { ...state.armed };
    lastResult = null;
    phase = 'armed';
    lightRevealTimer = 0.28;
    physics.reset();
    sfx.arm();
    persistState();
    renderControls();
    setStatus('已投入 ' + bet + ' 枚！本局随机点亮 ' + activeRound.litCount + ' 个洞口（×' + activeRound.multiplier + ' 倍），拉下拉杆松手发射！');
    return true;
  }

  function fireMarble(pull) {
    if (phase === 'flying') return;
    if (pull < E.MIN_PULL) {
      pullAmount = 0;
      physics.setPlungerPull(0);
      updatePowerUI(0);
      setStatus('拉杆蓄力太轻，请再往下拉一点再松手发射！');
      return;
    }
    if (phase !== 'armed') {
      if (!armRound()) {
        pullAmount = 0;
        physics.setPlungerPull(0);
        updatePowerUI(0);
        return;
      }
    }
    phase = 'flying';
    plungerDisplayPull = pull;
    physics.launch(pull);
    sfx.launch(pull);
    pullAmount = 0;
    updatePowerUI(0);
    renderControls();
    setStatus('弹珠发射！期待落入亮灯洞口（×' + activeRound.multiplier + ' 倍）…');
  }

  function spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 70 + Math.random() * 210;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 90,
        r: 2.5 + Math.random() * 3.5,
        color,
        life: 0.65 + Math.random() * 0.55,
        maxLife: 1.2,
      });
    }
  }

  function resolveRound(hole) {
    if (!activeRound) return;
    const hit = activeRound.litHoles.includes(hole);
    const payout = hit ? activeRound.bet * activeRound.multiplier : 0;

    state.marbles += payout;
    state.totalPlays += 1;
    state.totalInserted += activeRound.bet;
    state.totalReturned += payout;
    if (hit) state.totalWins += 1;
    if (state.marbles > state.bestMarbles) state.bestMarbles = state.marbles;
    if (payout > state.bestWin) state.bestWin = payout;
    state.recent.unshift({
      bet: activeRound.bet,
      litCount: activeRound.litCount,
      multiplier: activeRound.multiplier,
      hole,
      hit,
      payout,
      at: Math.floor(Date.now() / 1000),
    });
    state.recent = state.recent.slice(0, 12);
    state.armed = null;

    lastResult = {
      hole,
      hit,
      payout,
      bet: activeRound.bet,
      multiplier: activeRound.multiplier,
      litCount: activeRound.litCount,
      litHoles: [...activeRound.litHoles],
      tierColor: activeRound.tierColor,
    };
    phase = 'result';

    const px = B.playLeft + (hole + 0.5) * B.pocketWidth;
    const py = B.pocketTopY + 18;
    if (hit) {
      sfx.win(activeRound.multiplier);
      spawnBurst(px, py, activeRound.tierColor, activeRound.multiplier >= 5 ? 36 : 22);
      spawnBurst(px, py, '#fde68a', 14);
      floatingText = {
        text: '+' + payout + ' 枚 (×' + activeRound.multiplier + ')',
        x: px,
        y: py - 10,
        color: '#fde68a',
        life: 1.8,
        maxLife: 1.8,
      };
      setStatus('🎉 命中 ' + (hole + 1) + ' 号亮灯洞口！投入 ' + activeRound.bet + ' 枚 ×' + activeRound.multiplier + '，返还 ' + payout + ' 枚弹珠！');
    } else {
      sfx.miss();
      spawnBurst(px, py, '#64748b', 8);
      floatingText = {
        text: (hole + 1) + '号暗洞 · 未中',
        x: px,
        y: py - 10,
        color: '#cbd5e1',
        life: 1.35,
        maxLife: 1.35,
      };
      setStatus('弹珠落入 ' + (hole + 1) + ' 号未亮洞口，本局未中奖。' + (state.marbles > 0 ? '再拉一次试试手气！' : (canClaimToday() ? '今天还有 100 枚免费弹珠可以领取！' : '弹珠用完啦，明天再来领取 100 枚！')));
    }

    // Clamp next bet cleanly to remaining balance
    if (state.marbles > 0 && Number($('bet-input').value) > state.marbles) {
      $('bet-input').value = String(Math.min(state.lastBet, state.marbles));
    }
    persistState();
    renderControls();
  }

  // Photorealistic offscreen-cached board + glass layers & live 3D arcade rendering
  let boardCache = null;
  let glassCache = null;

  function makeSeededRand(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function drawScrew(c, x, y, r, angle = 0.65) {
    c.save();
    c.translate(x, y);
    const g = c.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#fff3cf');
    g.addColorStop(0.55, '#b88b3d');
    g.addColorStop(1, '#4b3310');
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = 'rgba(20, 12, 4, 0.7)';
    c.lineWidth = 0.9;
    c.stroke();
    c.rotate(angle);
    c.strokeStyle = 'rgba(35, 21, 7, 0.85)';
    c.lineWidth = Math.max(1, r * 0.28);
    c.beginPath();
    c.moveTo(-r * 0.62, 0);
    c.lineTo(r * 0.62, 0);
    c.stroke();
    c.strokeStyle = 'rgba(255, 244, 210, 0.45)';
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(-r * 0.58, r * 0.22);
    c.lineTo(r * 0.58, r * 0.22);
    c.stroke();
    c.restore();
  }

  function buildBoardCache() {
    const off = document.createElement('canvas');
    off.width = B.width * ratio;
    off.height = B.height * ratio;
    const c = off.getContext('2d');
    c.scale(ratio, ratio);
    const rand = makeSeededRand(2340815);

    // 1. Rich warm varnished maple/walnut wood playfield base
    const woodBase = c.createRadialGradient(195, 195, 25, 220, 360, 470);
    woodBase.addColorStop(0, '#c89252');
    woodBase.addColorStop(0.38, '#a66e37');
    woodBase.addColorStop(0.76, '#7a4921');
    woodBase.addColorStop(1, '#4c2a12');
    c.fillStyle = woodBase;
    c.fillRect(0, 0, B.width, B.height);

    // 2. Organic vertical wood-grain fibers & subtle cathedral rings
    c.save();
    for (let i = 0; i < 210; i++) {
      const baseX = (i / 210) * B.width + (rand() - 0.5) * 3;
      const amp = 1.2 + rand() * 3.8;
      const freq = 0.004 + rand() * 0.009;
      const phaseShift = rand() * Math.PI * 2;
      const dark = rand() > 0.34;
      c.strokeStyle = dark
        ? 'rgba(54, 26, 8, ' + (0.045 + rand() * 0.11).toFixed(3) + ')'
        : 'rgba(255, 220, 165, ' + (0.03 + rand() * 0.075).toFixed(3) + ')';
      c.lineWidth = 0.6 + rand() * 1.9;
      c.beginPath();
      for (let y = 0; y <= B.height; y += 22) {
        const x = baseX + Math.sin(y * freq + phaseShift) * amp;
        if (y === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
    }
    // Fine horizontal lacquer pores / satin wood sheen
    for (let i = 0; i < 90; i++) {
      const y = rand() * B.height;
      const x = rand() * B.width;
      c.fillStyle = 'rgba(42, 18, 5, ' + (0.04 + rand() * 0.06).toFixed(3) + ')';
      c.fillRect(x, y, 1.2, 8 + rand() * 18);
    }
    c.restore();

    // 3. Vintage inlaid pinball playfield artwork painted beneath clearcoat varnish
    c.save();
    // Clip strictly to the interior cabinet dome
    c.beginPath();
    c.moveTo(B.playLeft, B.pocketTopY);
    c.lineTo(B.playLeft, B.archCy);
    c.arc(B.archCx, B.archCy, B.archR, Math.PI, 0, false);
    c.lineTo(B.laneRight, B.pocketTopY);
    c.closePath();
    c.clip();

    // Classic arcade sunburst medallion centered behind top bumper (213, 212)
    const cx = 213, cy = 212;
    const rays = 16;
    for (let i = 0; i < rays; i++) {
      const a0 = (i / rays) * Math.PI * 2;
      const a1 = ((i + 0.45) / rays) * Math.PI * 2;
      c.beginPath();
      c.moveTo(cx, cy);
      c.arc(cx, cy, 178, a0, a1);
      c.closePath();
      c.fillStyle = i % 2 === 0 ? 'rgba(138, 28, 28, 0.14)' : 'rgba(24, 58, 56, 0.16)';
      c.fill();
    }
    // Painted cream & crimson vintage concentric rings
    const ringSpecs = [
      [158, 'rgba(255, 238, 198, 0.24)', 2.5],
      [148, 'rgba(146, 30, 28, 0.30)', 7],
      [139, 'rgba(255, 238, 198, 0.22)', 1.5],
      [82, 'rgba(24, 62, 58, 0.34)', 6],
      [74, 'rgba(255, 236, 192, 0.26)', 1.5],
    ];
    for (const [rad, col, lw] of ringSpecs) {
      c.beginPath();
      c.arc(cx, cy, rad, 0, Math.PI * 2);
      c.strokeStyle = col;
      c.lineWidth = lw;
      c.stroke();
    }

    // Lower painted chevron guide lanes leading toward the 10 slots
    const lowerGrad = c.createLinearGradient(0, 320, 0, B.pocketTopY);
    lowerGrad.addColorStop(0, 'rgba(16, 46, 42, 0.04)');
    lowerGrad.addColorStop(0.55, 'rgba(15, 42, 38, 0.34)');
    lowerGrad.addColorStop(1, 'rgba(10, 26, 24, 0.62)');
    c.fillStyle = lowerGrad;
    c.fillRect(B.playLeft, 320, B.playRight - B.playLeft, B.pocketTopY - 320);

    // Subtle vintage brass pinstripe diamond inlays on lower field
    c.strokeStyle = 'rgba(246, 214, 146, 0.16)';
    c.lineWidth = 1.2;
    for (const y of [369, 415, 461, 507]) {
      c.beginPath();
      c.moveTo(B.playLeft + 26, y);
      c.lineTo(B.playRight - 26, y);
      c.stroke();
    }
    // Subtle overhead warm tungsten spotlight bloom on varnished wood
    const spot = c.createRadialGradient(185, 160, 12, 200, 250, 290);
    spot.addColorStop(0, 'rgba(255, 244, 214, 0.20)');
    spot.addColorStop(0.5, 'rgba(255, 224, 168, 0.05)');
    spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.fillStyle = spot;
    c.fillRect(0, 0, B.width, B.height);
    c.restore();

    // 4. Recessed walnut cabinet outer frame corners above the arch
    c.save();
    const cornerWood = c.createLinearGradient(0, 0, B.width, B.archCy);
    cornerWood.addColorStop(0, '#3e2110');
    cornerWood.addColorStop(0.5, '#2b1509');
    cornerWood.addColorStop(1, '#1c0d05');
    c.fillStyle = cornerWood;
    c.beginPath();
    c.rect(0, 0, B.width, B.archCy + 2);
    // Start a separate closed subpath for the arch cutout so evenodd never draws a diagonal chord
    c.moveTo(B.archCx - B.archR, B.archCy + 2);
    c.lineTo(B.archCx - B.archR, B.archCy);
    c.arc(B.archCx, B.archCy, B.archR, Math.PI, 0, false);
    c.lineTo(B.archCx + B.archR, B.archCy + 2);
    c.closePath();
    c.fill('evenodd');

    // Deep recessed cabinet inner drop shadow cast onto playfield from arch & left/right walls
    c.save();
    c.beginPath();
    c.moveTo(B.playLeft, B.floorY);
    c.lineTo(B.playLeft, B.archCy);
    c.arc(B.archCx, B.archCy, B.archR, Math.PI, 0, false);
    c.lineTo(B.laneRight, B.floorY);
    c.closePath();
    c.clip();
    c.shadowColor = 'rgba(0, 0, 0, 0.72)';
    c.shadowBlur = 18;
    c.shadowOffsetX = 4;
    c.shadowOffsetY = 6;
    c.strokeStyle = 'rgba(0, 0, 0, 0.85)';
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(B.playLeft - 5, B.floorY + 10);
    c.lineTo(B.playLeft - 5, B.archCy);
    c.arc(B.archCx, B.archCy, B.archR + 5, Math.PI, 0, false);
    c.lineTo(B.laneRight + 5, B.floorY + 10);
    c.stroke();
    c.restore();

    // Outer walnut side trim strips (left of playLeft, right of laneRight)
    c.fillStyle = '#2a1509';
    c.fillRect(0, B.archCy, B.playLeft, B.height - B.archCy);
    c.fillRect(B.laneRight, B.archCy, B.width - B.laneRight, B.height - B.archCy);
    c.restore();

    // 5. Machined dark brushed-steel right launch track (clipped inside the curved arch)
    c.save();
    c.beginPath();
    c.moveTo(B.playLeft, B.floorY);
    c.lineTo(B.playLeft, B.archCy);
    c.arc(B.archCx, B.archCy, B.archR - 1, Math.PI, 0, false);
    c.lineTo(B.laneRight, B.floorY);
    c.closePath();
    c.clip();
    const laneGrad = c.createLinearGradient(B.laneLeft, 0, B.laneRight, 0);
    laneGrad.addColorStop(0, '#121819');
    laneGrad.addColorStop(0.28, '#242d30');
    laneGrad.addColorStop(0.55, '#333f43');
    laneGrad.addColorStop(0.85, '#1b2225');
    laneGrad.addColorStop(1, '#0d1213');
    c.fillStyle = laneGrad;
    c.fillRect(B.laneLeft, B.dividerTopY, B.laneRight - B.laneLeft, B.floorY - B.dividerTopY);
    // Subtle vertical brushed-metal track grooves
    c.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    c.lineWidth = 1;
    for (const gx of [B.laneLeft + 6, B.laneCenter, B.laneRight - 6]) {
      c.beginPath();
      c.moveTo(gx, B.dividerTopY + 4);
      c.lineTo(gx, B.floorY - 4);
      c.stroke();
    }
    c.restore();

    // 6. Recessed bottom pocket tray & 10 physical hole openings (behind live LED glow)
    c.save();
    const trayGrad = c.createLinearGradient(0, B.pocketTopY, 0, B.floorY);
    trayGrad.addColorStop(0, '#101818');
    trayGrad.addColorStop(0.35, '#192323');
    trayGrad.addColorStop(1, '#0c1212');
    c.fillStyle = trayGrad;
    c.fillRect(B.playLeft, B.pocketTopY, B.playRight - B.playLeft, B.floorY - B.pocketTopY);

    // Top beveled shadow lip along pocket entrance
    const lipShadow = c.createLinearGradient(0, B.pocketTopY, 0, B.pocketTopY + 14);
    lipShadow.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    lipShadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.fillStyle = lipShadow;
    c.fillRect(B.playLeft, B.pocketTopY, B.playRight - B.playLeft, 14);

    // Machined circular recess hole at bottom of each pocket
    for (let i = 0; i < B.pocketCount; i++) {
      const cxSlot = B.playLeft + (i + 0.5) * B.pocketWidth;
      const holeY = B.floorY - 12;
      const holeG = c.createRadialGradient(cxSlot, holeY + 2, 1, cxSlot, holeY, 12);
      holeG.addColorStop(0, '#020404');
      holeG.addColorStop(0.75, '#070b0b');
      holeG.addColorStop(1, '#263434');
      c.beginPath();
      c.arc(cxSlot, holeY, 11.5, 0, Math.PI * 2);
      c.fillStyle = holeG;
      c.fill();
      c.strokeStyle = 'rgba(255, 224, 158, 0.18)';
      c.lineWidth = 1;
      c.stroke();
    }
    c.restore();

    // 7. Divider wall between playfield and launch chute (3D machined brass with cast shadow)
    c.save();
    c.fillStyle = 'rgba(0, 0, 0, 0.42)';
    c.fillRect(B.playRight - 6, B.dividerTopY + 4, 6, B.floorY - B.dividerTopY);
    const wallGrad = c.createLinearGradient(B.playRight, 0, B.laneLeft, 0);
    wallGrad.addColorStop(0, '#6a4817');
    wallGrad.addColorStop(0.28, '#f4d58a');
    wallGrad.addColorStop(0.58, '#c9963f');
    wallGrad.addColorStop(1, '#4c320d');
    c.fillStyle = wallGrad;
    c.fillRect(B.playRight, B.dividerTopY, B.laneLeft - B.playRight, B.floorY - B.dividerTopY + 2);
    // Rounded brass cap at top of divider
    const capGrad = c.createRadialGradient(B.dividerX - 1.2, B.dividerTopY - 1.2, 0.5, B.dividerX, B.dividerTopY, B.dividerHalf + 0.5);
    capGrad.addColorStop(0, '#fff7dc');
    capGrad.addColorStop(0.6, '#d29e44');
    capGrad.addColorStop(1, '#5b3b10');
    c.beginPath();
    c.arc(B.dividerX, B.dividerTopY, B.dividerHalf + 0.3, 0, Math.PI * 2);
    c.fillStyle = capGrad;
    c.fill();
    c.restore();

    // 8. Outer brushed-brass curved arch guide rail (3-pass metallic highlight)
    c.save();
    const archPath = () => {
      c.beginPath();
      c.moveTo(B.playLeft, B.floorY + 2);
      c.lineTo(B.playLeft, B.archCy);
      c.arc(B.archCx, B.archCy, B.archR, Math.PI, 0, false);
      c.lineTo(B.laneRight, B.floorY + 2);
    };
    archPath();
    c.strokeStyle = '#3b2409';
    c.lineWidth = 7.5;
    c.stroke();
    archPath();
    c.strokeStyle = '#c89742';
    c.lineWidth = 4.6;
    c.stroke();
    archPath();
    c.strokeStyle = 'rgba(255, 245, 212, 0.72)';
    c.lineWidth = 1.4;
    c.stroke();
    c.restore();

    // 9. Static 3D Brass Pachinko Nails/Pegs & Side Deflector Studs (with cast shadows & shafts)
    for (const peg of physics.pegs) {
      c.save();
      if (peg.kind === 'side') {
        // Directional cast shadow
        c.fillStyle = 'rgba(18, 9, 2, 0.52)';
        c.beginPath();
        c.ellipse(peg.x + (peg.x < 100 ? 4 : -2), peg.y + 5, peg.r * 1.15, peg.r * 0.95, 0, 0, Math.PI * 2);
        c.fill();
        // Dark steel mounting collar
        c.beginPath();
        c.arc(peg.x, peg.y, peg.r + 1.2, 0, Math.PI * 2);
        c.fillStyle = '#2d1c0c';
        c.fill();
        // Turned brass dome stud
        const sg = c.createRadialGradient(peg.x - peg.r * 0.35, peg.y - peg.r * 0.38, 1, peg.x, peg.y, peg.r);
        sg.addColorStop(0, '#fff7dc');
        sg.addColorStop(0.32, '#f0c971');
        sg.addColorStop(0.75, '#a87424');
        sg.addColorStop(1, '#4c300a');
        c.beginPath();
        c.arc(peg.x, peg.y, peg.r, 0, Math.PI * 2);
        c.fillStyle = sg;
        c.fill();
      } else {
        // Directional cast shadow on lacquered wood
        c.fillStyle = 'rgba(22, 10, 3, 0.50)';
        c.beginPath();
        c.ellipse(peg.x + 3.2, peg.y + 4.8, peg.r * 1.15, peg.r * 0.85, 0.35, 0, Math.PI * 2);
        c.fill();
        // Short 2.5D cylindrical brass nail shaft underneath head
        c.fillStyle = '#5e3e14';
        c.fillRect(peg.x - 1.7, peg.y + 0.5, 3.4, 3.8);
        // Dark contact rim
        c.beginPath();
        c.arc(peg.x, peg.y, peg.r + 0.7, 0, Math.PI * 2);
        c.fillStyle = 'rgba(38, 22, 6, 0.85)';
        c.fill();
        // Turned hemispherical brass nail head
        const pg = c.createRadialGradient(peg.x - 1.7, peg.y - 1.9, 0.4, peg.x, peg.y, peg.r);
        pg.addColorStop(0, '#ffffff');
        pg.addColorStop(0.28, '#fce4a6');
        pg.addColorStop(0.68, '#c59038');
        pg.addColorStop(1, '#58390f');
        c.beginPath();
        c.arc(peg.x, peg.y, peg.r, 0, Math.PI * 2);
        c.fillStyle = pg;
        c.fill();
      }
      c.restore();
    }

    // 10. Bottom machined brass floor plate & corner rivets
    c.save();
    const plateGrad = c.createLinearGradient(0, B.floorY, 0, B.height);
    plateGrad.addColorStop(0, '#5a3a16');
    plateGrad.addColorStop(0.25, '#3b2410');
    plateGrad.addColorStop(1, '#1d1007');
    c.fillStyle = plateGrad;
    c.fillRect(0, B.floorY, B.width, B.height - B.floorY);
    c.fillStyle = '#d9ab56';
    c.fillRect(B.playLeft - 2, B.floorY - 1, B.laneRight - B.playLeft + 4, 2.5);
    c.fillStyle = 'rgba(255, 246, 215, 0.65)';
    c.fillRect(B.playLeft - 2, B.floorY - 1, B.laneRight - B.playLeft + 4, 0.9);
    // Decorative brass screws along bottom wooden trim
    for (const sx of [32, 130, 230, 330, 396]) {
      drawScrew(c, sx, B.floorY + 10, 3.4, sx * 0.13);
    }
    // Corner screws in top walnut corners
    drawScrew(c, 22, 22, 4.4, 0.5);
    drawScrew(c, B.width - 22, 22, 4.4, 2.1);
    c.restore();

    return off;
  }

  function buildGlassCache() {
    const off = document.createElement('canvas');
    off.width = B.width * ratio;
    off.height = B.height * ratio;
    const c = off.getContext('2d');
    c.scale(ratio, ratio);

    // Subtle realistic tempered-glass diagonal reflection sheen (never obscures playfield)
    c.save();
    const sheen1 = c.createLinearGradient(0, 0, 290, 310);
    sheen1.addColorStop(0, 'rgba(255, 255, 255, 0.085)');
    sheen1.addColorStop(0.28, 'rgba(255, 255, 255, 0.045)');
    sheen1.addColorStop(0.32, 'rgba(255, 255, 255, 0.0)');
    sheen1.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    c.fillStyle = sheen1;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(310, 0);
    c.lineTo(0, 390);
    c.closePath();
    c.fill();

    // Thin secondary softbox glint stripe across lower-right glass
    const sheen2 = c.createLinearGradient(240, 360, 440, 560);
    sheen2.addColorStop(0, 'rgba(255, 255, 255, 0)');
    sheen2.addColorStop(0.45, 'rgba(255, 252, 240, 0.032)');
    sheen2.addColorStop(0.55, 'rgba(255, 252, 240, 0.032)');
    sheen2.addColorStop(1, 'rgba(255, 255, 255, 0)');
    c.fillStyle = sheen2;
    c.fillRect(0, 0, B.width, B.height);

    // Subtle glass edge inner bevel vignette
    const vig = c.createRadialGradient(B.width * 0.5, B.height * 0.48, B.width * 0.36, B.width * 0.5, B.height * 0.5, B.height * 0.62);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(0.84, 'rgba(0, 0, 0, 0.06)');
    vig.addColorStop(1, 'rgba(0, 0, 0, 0.32)');
    c.fillStyle = vig;
    c.fillRect(0, 0, B.width, B.height);

    // Crisp 1px inner glass edge highlight
    c.strokeStyle = 'rgba(255, 248, 230, 0.14)';
    c.lineWidth = 1.5;
    c.strokeRect(1, 1, B.width - 2, B.height - 2);
    c.restore();

    return off;
  }

  function getDisplayedLitInfo() {
    if (activeRound && (phase === 'armed' || phase === 'flying')) {
      return { litHoles: activeRound.litHoles, mult: activeRound.multiplier, color: activeRound.tierColor, demo: false };
    }
    if (lastResult && phase === 'result') {
      return { litHoles: lastResult.litHoles, mult: lastResult.multiplier, color: lastResult.tierColor, demo: false };
    }
    const idx = Math.floor(clock * 2.4) % B.pocketCount;
    return { litHoles: [idx, (idx + 5) % B.pocketCount], mult: null, color: '#38bdf8', demo: true };
  }

  function draw() {
    if (!boardCache) boardCache = buildBoardCache();
    if (!glassCache) glassCache = buildGlassCache();

    ctx.clearRect(0, 0, B.width, B.height);
    // 1. Pre-rendered photorealistic wood/brass/painted board
    ctx.drawImage(boardCache, 0, 0, B.width, B.height);

    // 2. One-way hinged chrome flapper gate at top of launch chute
    ctx.save();
    const archYAtDivider = B.archCy - Math.sqrt(B.archR * B.archR - (B.dividerX - B.archCx) ** 2);
    ctx.lineCap = 'round';
    // Shadow
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    if (physics.gateClosed) {
      ctx.moveTo(B.dividerX + 2, archYAtDivider + 4);
      ctx.lineTo(B.dividerX + 2, B.dividerTopY);
    } else {
      ctx.moveTo(B.dividerX + 2, archYAtDivider + 4);
      ctx.lineTo(B.dividerX - 16, B.dividerTopY - 20);
    }
    ctx.stroke();
    // Chrome flapper arm
    ctx.strokeStyle = physics.gateClosed ? '#f3d182' : '#d8e3e8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (physics.gateClosed) {
      ctx.moveTo(B.dividerX, archYAtDivider + 2);
      ctx.lineTo(B.dividerX, B.dividerTopY - 2);
    } else {
      ctx.moveTo(B.dividerX, archYAtDivider + 2);
      ctx.lineTo(B.dividerX - 18, B.dividerTopY - 22);
    }
    ctx.stroke();
    // Brass hinge pin at arch
    drawScrew(ctx, B.dividerX, archYAtDivider + 3, 3.2, 0.9);
    ctx.restore();

    // 3. Recessed vintage enamel nameplate inside upper arch
    ctx.save();
    const px = B.archCx - 18;
    const py = 58;
    const pw = 212;
    const ph = 26;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    roundRect(ctx, px - pw / 2 + 2, py - ph / 2 + 3, pw, ph, 13);
    ctx.fill();
    const plaqueGrad = ctx.createLinearGradient(0, py - ph / 2, 0, py + ph / 2);
    plaqueGrad.addColorStop(0, '#1f1611');
    plaqueGrad.addColorStop(0.5, '#110c09');
    plaqueGrad.addColorStop(1, '#261a12');
    ctx.fillStyle = plaqueGrad;
    roundRect(ctx, px - pw / 2, py - ph / 2, pw, ph, 13);
    ctx.fill();
    ctx.strokeStyle = '#c99742';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    drawScrew(ctx, px - pw / 2 + 10, py, 2.3, 0.4);
    drawScrew(ctx, px + pw / 2 - 10, py, 2.3, 1.8);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 11.5px "Microsoft YaHei", sans-serif';
    if (activeRound && (phase === 'armed' || phase === 'flying')) {
      ctx.fillStyle = activeRound.tierColor;
      ctx.shadowColor = activeRound.tierColor;
      ctx.shadowBlur = 8;
      ctx.fillText('投入 ' + activeRound.bet + ' 枚 · 亮 ' + activeRound.litCount + ' 洞 · 命中 ×' + activeRound.multiplier, px, py + 0.5);
      ctx.shadowBlur = 0;
    } else {
      ctx.fillStyle = '#f3d9a4';
      ctx.fillText('下拉右侧弹簧拉杆发射钢珠', px, py + 0.5);
    }
    ctx.restore();

    // 4. 10 Bottom Pockets — faceted acrylic jewel lamps & volumetric light spill
    const litInfo = getDisplayedLitInfo();
    const revealing = lightRevealTimer > 0;
    const flashIdx = Math.floor(clock * 28) % B.pocketCount;

    for (let i = 0; i < B.pocketCount; i++) {
      const x0 = B.playLeft + i * B.pocketWidth;
      const cx = x0 + B.pocketWidth / 2;
      const isLit = revealing ? (i === flashIdx || i === (flashIdx + 3) % 10) : litInfo.litHoles.includes(i);
      const isLanded = lastResult && phase === 'result' && lastResult.hole === i;

      ctx.save();
      if (isLit) {
        const pulse = litInfo.demo ? 0.5 : (0.82 + 0.18 * Math.sin(clock * 7.5 + i));
        // Volumetric upward glow spill onto lacquered wood above the lit pocket
        if (!litInfo.demo) {
          const spill = ctx.createRadialGradient(cx, B.pocketTopY + 18, 4, cx, B.pocketTopY + 12, 46);
          spill.addColorStop(0, litInfo.color + '55');
          spill.addColorStop(0.55, litInfo.color + '1c');
          spill.addColorStop(1, litInfo.color + '00');
          ctx.fillStyle = spill;
          ctx.fillRect(x0 - 16, B.pocketTopY - 34, B.pocketWidth + 32, 64);
        }
        // Illuminated pocket recess interior
        const g = ctx.createLinearGradient(0, B.pocketTopY, 0, B.floorY);
        g.addColorStop(0, litInfo.color + (litInfo.demo ? '26' : '64'));
        g.addColorStop(0.55, litInfo.color + (litInfo.demo ? '10' : '2c'));
        g.addColorStop(1, litInfo.color + '08');
        ctx.fillStyle = g;
        ctx.fillRect(x0 + 2.5, B.pocketTopY + 1, B.pocketWidth - 5, B.floorY - B.pocketTopY - 2);

        // Glowing top LED strip
        if (!litInfo.demo) {
          ctx.globalAlpha = pulse;
          ctx.fillStyle = '#fff9e6';
          ctx.shadowColor = litInfo.color;
          ctx.shadowBlur = 10;
          ctx.fillRect(x0 + 6, B.pocketTopY + 2, B.pocketWidth - 12, 3);
          ctx.shadowBlur = 0;
          ctx.globalAlpha = 1;
        }
      } else if (isLanded) {
        ctx.fillStyle = 'rgba(255, 232, 185, 0.10)';
        ctx.fillRect(x0 + 2.5, B.pocketTopY + 1, B.pocketWidth - 5, B.floorY - B.pocketTopY - 2);
      }

      // Faceted acrylic jewel lamp inside chrome bezel
      const bulbY = B.pocketTopY + 22;
      const bulbR = isLit && !litInfo.demo ? 8.2 : 6.6;
      // Chrome bezel ring
      const bezelG = ctx.createLinearGradient(cx - bulbR, bulbY - bulbR, cx + bulbR, bulbY + bulbR);
      bezelG.addColorStop(0, '#eef2f5');
      bezelG.addColorStop(0.5, '#7c878d');
      bezelG.addColorStop(1, '#262d30');
      ctx.beginPath();
      ctx.arc(cx, bulbY, bulbR + 2.2, 0, Math.PI * 2);
      ctx.fillStyle = bezelG;
      ctx.fill();

      if (isLit) {
        const lg = ctx.createRadialGradient(cx - 2, bulbY - 2, 1, cx, bulbY, bulbR);
        lg.addColorStop(0, '#ffffff');
        lg.addColorStop(0.35, litInfo.color);
        lg.addColorStop(1, '#122024');
        ctx.beginPath();
        ctx.arc(cx, bulbY, bulbR, 0, Math.PI * 2);
        ctx.fillStyle = lg;
        ctx.shadowColor = litInfo.color;
        ctx.shadowBlur = litInfo.demo ? 6 : 16;
        ctx.fill();
        ctx.shadowBlur = 0;
      } else {
        // Smoked dark acrylic unlit lens
        const ug = ctx.createRadialGradient(cx - 2, bulbY - 2, 0.5, cx, bulbY, bulbR);
        ug.addColorStop(0, '#445254');
        ug.addColorStop(0.55, '#1d2728');
        ug.addColorStop(1, '#0b1011');
        ctx.beginPath();
        ctx.arc(cx, bulbY, bulbR, 0, Math.PI * 2);
        ctx.fillStyle = ug;
        ctx.fill();
      }
      // Curved glass lens highlight crescent
      ctx.beginPath();
      ctx.arc(cx - bulbR * 0.28, bulbY - bulbR * 0.3, bulbR * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = isLit ? 'rgba(255, 255, 255, 0.78)' : 'rgba(255, 255, 255, 0.24)';
      ctx.fill();

      // Backlit multiplier plaque or metallic slot number
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (isLit && !litInfo.demo && litInfo.mult) {
        ctx.fillStyle = '#fffdf2';
        ctx.shadowColor = litInfo.color;
        ctx.shadowBlur = 8;
        ctx.font = '800 13.5px system-ui, sans-serif';
        ctx.fillText('×' + litInfo.mult, cx, B.pocketTopY + 48);
        ctx.shadowBlur = 0;
      } else {
        ctx.fillStyle = isLit ? 'rgba(241, 236, 222, 0.85)' : 'rgba(182, 166, 138, 0.55)';
        ctx.font = '700 11px system-ui, sans-serif';
        ctx.fillText(String(i + 1), cx, B.pocketTopY + 48);
      }
      ctx.fillStyle = 'rgba(218, 198, 158, 0.45)';
      ctx.font = '600 9.5px system-ui, sans-serif';
      ctx.fillText('#' + (i + 1), cx, B.floorY - 12);
      ctx.restore();
    }

    // 5. Machined 3D brass pocket dividers (drawn over pocket glow for true depth)
    for (const div of physics.dividers) {
      ctx.save();
      // Right-side cast shadow inside slot
      ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
      ctx.fillRect(div.x + div.r - 0.5, div.topY + 2, 4, div.bottomY - div.topY - 2);
      // Beveled brass vertical fin
      const dg = ctx.createLinearGradient(div.x - div.r, 0, div.x + div.r, 0);
      dg.addColorStop(0, '#6a4716');
      dg.addColorStop(0.35, '#f6d88e');
      dg.addColorStop(0.7, '#be8c36');
      dg.addColorStop(1, '#4b300c');
      ctx.fillStyle = dg;
      ctx.fillRect(div.x - div.r + 0.3, div.topY, (div.r - 0.3) * 2, div.bottomY - div.topY);
      // Turned brass rounded tip cap
      const cg = ctx.createRadialGradient(div.x - 1.2, div.topY - 1.2, 0.4, div.x, div.topY, div.r + 0.5);
      cg.addColorStop(0, '#ffffff');
      cg.addColorStop(0.35, '#f7d98f');
      cg.addColorStop(0.8, '#a87524');
      cg.addColorStop(1, '#4d300b');
      ctx.beginPath();
      ctx.arc(div.x, div.topY, div.r + 0.4, 0, Math.PI * 2);
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.restore();
    }

    // 6. Real 3D Translucent Acrylic Pop-Bumpers (mushroom caps with chrome skirts & shadows)
    for (const bm of physics.bumpers) {
      const flash = physics.hitFlashes.find(f => f.x === bm.x && f.y === bm.y);
      const kickPulse = flash ? flash.life / flash.maxLife : 0;
      const r = bm.r * (1 + 0.14 * kickPulse);

      ctx.save();
      // Soft cast shadow onto lacquered wood
      ctx.fillStyle = 'rgba(18, 8, 2, 0.58)';
      ctx.beginPath();
      ctx.ellipse(bm.x + 5, bm.y + 7.5, r * 1.08, r * 1.02, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Glowing light spill onto wood when active/hit
      const haloR = r + 14 + kickPulse * 14;
      const halo = ctx.createRadialGradient(bm.x, bm.y, r * 0.7, bm.x, bm.y, haloR);
      halo.addColorStop(0, bm.color + (kickPulse > 0 ? '88' : '30'));
      halo.addColorStop(1, bm.color + '00');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(bm.x, bm.y, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Chrome mechanical rubber bumper skirt
      const skirtG = ctx.createLinearGradient(bm.x - r, bm.y - r, bm.x + r, bm.y + r);
      skirtG.addColorStop(0, '#ffffff');
      skirtG.addColorStop(0.35, '#bfc7cc');
      skirtG.addColorStop(0.7, '#586268');
      skirtG.addColorStop(1, '#1e2428');
      ctx.beginPath();
      ctx.arc(bm.x, bm.y, r + 1.5, 0, Math.PI * 2);
      ctx.fillStyle = skirtG;
      ctx.fill();

      // Molded translucent acrylic dome
      const domeR = r - 1.5;
      const domeG = ctx.createRadialGradient(bm.x - domeR * 0.3, bm.y - domeR * 0.34, 1.5, bm.x, bm.y, domeR);
      domeG.addColorStop(0, '#ffffff');
      domeG.addColorStop(0.24, kickPulse > 0 ? '#fff6d6' : bm.color);
      domeG.addColorStop(0.68, bm.color);
      domeG.addColorStop(1, '#1c1412');
      ctx.beginPath();
      ctx.arc(bm.x, bm.y, domeR, 0, Math.PI * 2);
      ctx.fillStyle = domeG;
      ctx.fill();

      // Internal scalloped pinball bumper ring
      ctx.beginPath();
      ctx.arc(bm.x, bm.y, domeR * 0.64, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 250, 232, ' + (0.45 + kickPulse * 0.45).toFixed(2) + ')';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Curved acrylic studio glare arc (top-left)
      ctx.beginPath();
      ctx.ellipse(bm.x - domeR * 0.26, bm.y - domeR * 0.32, domeR * 0.34, domeR * 0.19, -0.65, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.fill();

      // Center machined brass cap screw
      drawScrew(ctx, bm.x, bm.y, Math.max(3.6, domeR * 0.24), 0.7);
      ctx.restore();
    }

    // 7. Dynamic spark & ring ripples on peg/bumper hits
    for (const f of physics.hitFlashes) {
      const t = 1 - f.life / f.maxLife;
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.85;
      ctx.strokeStyle = f.kind === 'bumper' ? '#fff3c4' : '#fde68a';
      ctx.lineWidth = f.kind === 'bumper' ? 2.6 : 1.5;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r + 2 + t * (f.kind === 'bumper' ? 16 : 9), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 8. 3D Helical Steel Spring Plunger & Turned Red Bakelite Grip Knob
    const visualPull = phase === 'flying' ? plungerDisplayPull : pullAmount;
    const plungerY = B.plungerRestY + visualPull * B.plungerMaxPull;
    drawPlunger(plungerY, visualPull);

    // 9. Subtle chrome motion sheen trail
    if (physics.active && physics.trail.length > 2) {
      for (let i = 0; i < physics.trail.length - 1; i++) {
        const pt = physics.trail[i];
        const frac = (i + 1) / physics.trail.length;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, B.ballRadius * (0.28 + frac * 0.48), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 245, 220, ' + (frac * 0.16).toFixed(3) + ')';
        ctx.fill();
      }
    }

    // 10. Real Mirror-Polished Chrome Steel Ball Bearing
    const showBall = phase !== 'result' || physics.settled;
    if (showBall) {
      drawSteelMarble(physics.ball);
    }

    // 11. Celebration / spark particles
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 12. Top-most tempered glass cover reflection & vignette
    ctx.drawImage(glassCache, 0, 0, B.width, B.height);

    // 13. Floating payout popup (rendered cleanly above glass)
    if (floatingText && floatingText.life > 0) {
      const prog = 1 - floatingText.life / floatingText.maxLife;
      const fx = Math.max(84, Math.min(B.playRight - 84, floatingText.x));
      const fy = floatingText.y - prog * 52;
      ctx.save();
      ctx.globalAlpha = Math.min(1, floatingText.life * 2.2);
      ctx.font = '800 17px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      const w = ctx.measureText(floatingText.text).width + 24;
      ctx.fillStyle = 'rgba(20, 12, 7, 0.88)';
      roundRect(ctx, fx - w / 2, fy - 16, w, 31, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(235, 190, 96, 0.65)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.fillStyle = floatingText.color;
      ctx.fillText(floatingText.text, fx, fy + 5);
      ctx.restore();
    }
  }

  function drawSteelMarble(b) {
    ctx.save();
    // Realistic directional drop shadow on wooden playfield
    const speedLift = Math.min(3, Math.hypot(b.vx, b.vy) / 550);
    ctx.fillStyle = 'rgba(12, 6, 2, 0.56)';
    ctx.beginPath();
    ctx.ellipse(b.x + 3.6 + speedLift * 0.5, b.y + 5.2 + speedLift, b.r * 0.98, b.r * 0.82, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Base chrome sphere environment map
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.clip();

    const env = ctx.createLinearGradient(b.x - b.r, b.y - b.r, b.x + b.r * 0.8, b.y + b.r);
    env.addColorStop(0, '#f5f8fa');
    env.addColorStop(0.28, '#cdd6dc');
    env.addColorStop(0.52, '#3d4952'); // Crisp horizon band reflection
    env.addColorStop(0.72, '#8b6844'); // Warm wooden playfield bounce reflection!
    env.addColorStop(1, '#1b2227');
    ctx.fillStyle = env;
    ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);

    // Subtle colored reflection if close to a glowing bumper
    for (const bm of physics.bumpers) {
      const d = Math.hypot(b.x - bm.x, b.y - bm.y);
      if (d < 68) {
        const alpha = ((1 - d / 68) * 0.32).toFixed(2);
        const rx = b.x + ((bm.x - b.x) / (d || 1)) * b.r * 0.45;
        const ry = b.y + ((bm.y - b.y) / (d || 1)) * b.r * 0.45;
        const rg = ctx.createRadialGradient(rx, ry, 0.5, rx, ry, b.r * 0.75);
        rg.addColorStop(0, bm.color);
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = Number(alpha);
        ctx.fillStyle = rg;
        ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
        ctx.globalAlpha = 1;
      }
    }

    // Crisp overhead studio softbox window reflection (upper-left)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.beginPath();
    ctx.ellipse(b.x - b.r * 0.34, b.y - b.r * 0.36, b.r * 0.32, b.r * 0.21, -0.55, 0, Math.PI * 2);
    ctx.fill();

    // Warm lower-right bounce rim highlight
    ctx.strokeStyle = 'rgba(255, 214, 152, 0.48)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r - 0.9, 0.2, 1.45);
    ctx.stroke();

    // Outer ambient occlusion edge
    ctx.strokeStyle = 'rgba(10, 14, 18, 0.65)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r - 0.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawPlunger(plungerY, pull) {
    const cx = B.laneCenter;
    const baseBottom = B.floorY - 3;
    const topSpring = plungerY + 11;
    const span = Math.max(14, baseBottom - topSpring);
    const coils = 9;
    const coilHalfW = 8.5;

    ctx.save();
    // 1. Back half of 3D helical coils (darker shaded steel behind central rod)
    ctx.lineCap = 'round';
    for (let i = 0; i < coils; i++) {
      const y1 = topSpring + (i / coils) * span;
      const y2 = topSpring + ((i + 0.5) / coils) * span;
      ctx.strokeStyle = '#3f4950';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx + coilHalfW, y1);
      ctx.lineTo(cx - coilHalfW, y2);
      ctx.stroke();
    }

    // 2. Central brushed chrome plunger shaft
    const rodG = ctx.createLinearGradient(cx - 3.5, 0, cx + 3.5, 0);
    rodG.addColorStop(0, '#3a444a');
    rodG.addColorStop(0.35, '#eef3f7');
    rodG.addColorStop(0.65, '#89969e');
    rodG.addColorStop(1, '#232a2e');
    ctx.fillStyle = rodG;
    ctx.fillRect(cx - 2.6, plungerY + 4, 5.2, B.floorY - plungerY + 12);

    // 3. Front half of 3D helical coils (bright metallic steel crossing in front of rod)
    for (let i = 0; i < coils; i++) {
      const y2 = topSpring + ((i + 0.5) / coils) * span;
      const y3 = topSpring + ((i + 1) / coils) * span;
      const coilG = ctx.createLinearGradient(cx - coilHalfW, y2, cx + coilHalfW, y3);
      coilG.addColorStop(0, '#6a767e');
      coilG.addColorStop(0.45, pull > 0.7 ? '#ffe5a8' : '#f4f8fb');
      coilG.addColorStop(1, '#4c575e');
      ctx.strokeStyle = coilG;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(cx - coilHalfW, y2);
      ctx.lineTo(cx + coilHalfW, y3);
      ctx.stroke();
    }

    // 4. Machined brass striker cylinder + black rubber tip cushion
    ctx.fillStyle = '#1b1d1f';
    roundRect(ctx, B.laneLeft + 3, plungerY, B.laneRight - B.laneLeft - 6, 4.5, 2);
    ctx.fill();
    const headG = ctx.createLinearGradient(B.laneLeft + 2, 0, B.laneRight - 2, 0);
    headG.addColorStop(0, '#6a4716');
    headG.addColorStop(0.35, '#f6db96');
    headG.addColorStop(0.7, '#c08c34');
    headG.addColorStop(1, '#492e0b');
    ctx.fillStyle = headG;
    roundRect(ctx, B.laneLeft + 2, plungerY + 4, B.laneRight - B.laneLeft - 4, 7.5, 2.5);
    ctx.fill();

    // 5. Chrome mounting bushing collar at floor
    const collarG = ctx.createLinearGradient(B.laneLeft + 2, 0, B.laneRight - 2, 0);
    collarG.addColorStop(0, '#364047');
    collarG.addColorStop(0.4, '#e6edf2');
    collarG.addColorStop(1, '#262e33');
    ctx.fillStyle = collarG;
    roundRect(ctx, B.laneLeft + 3, B.floorY - 4, B.laneRight - B.laneLeft - 6, 6, 2);
    ctx.fill();

    // 6. Glossy turned crimson Bakelite spherical handle knob
    const knobY = Math.min(B.height - 11, plungerY + 46);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.ellipse(cx + 2.5, knobY + 3.5, 10.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    const knobG = ctx.createRadialGradient(cx - 3.5, knobY - 3.8, 1, cx, knobY, 10.5);
    knobG.addColorStop(0, '#ffd4dc');
    knobG.addColorStop(0.26, '#e11d48');
    knobG.addColorStop(0.75, '#881337');
    knobG.addColorStop(1, '#3b0717');
    ctx.beginPath();
    ctx.arc(cx, knobY, 10.2, 0, Math.PI * 2);
    ctx.fillStyle = knobG;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 220, 165, 0.55)';
    ctx.lineWidth = 1;
    ctx.stroke();
    // Crisp specular glare dot on knob
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.beginPath();
    ctx.ellipse(cx - 3.4, knobY - 3.8, 3.2, 1.9, -0.55, 0, Math.PI * 2);
    ctx.fill();

    // Gentle brass arrow cue when ready to pull
    if (phase !== 'flying' && pull < 0.05 && (state.marbles > 0 || phase === 'armed')) {
      const bob = Math.sin(clock * 5) * 4;
      ctx.fillStyle = 'rgba(253, 224, 152, 0.92)';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
      ctx.shadowBlur = 4;
      ctx.font = '700 11px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('下拉', cx, plungerY - 26 + bob);
      ctx.fillText('↓', cx, plungerY - 13 + bob);
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  // Canvas drag-to-pull lever interaction
  function canvasCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * B.width,
      y: ((event.clientY - rect.top) / rect.height) * B.height,
    };
  }

  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
    if (phase === 'flying') return;
    const pt = canvasCoords(event);
    // Generous hit area around right lever lane (or anywhere lower-right)
    if (pt.x < 330 && pt.y < 430) return;
    if (phase !== 'armed' && state.marbles <= 0) {
      setStatus(canClaimToday() ? '请先点击「领取今日 +100」领取免费弹珠！' : '今天弹珠已用完，明天再来领取吧！');
      return;
    }
    if (phase === 'result') {
      phase = 'idle';
      physics.reset();
    }
    draggingCanvas = true;
    dragPointerId = event.pointerId;
    dragStartY = pt.y;
    lastTickStep = -1;
    canvas.classList.add('pulling');
    canvas.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  canvas.addEventListener('pointermove', event => {
    if (!draggingCanvas || event.pointerId !== dragPointerId) return;
    const pt = canvasCoords(event);
    const dy = Math.max(0, pt.y - dragStartY);
    pullAmount = Math.min(1, dy / 115);
    physics.setPlungerPull(pullAmount);
    updatePowerUI(pullAmount);
    const step = Math.floor(pullAmount * 8);
    if (step !== lastTickStep && step > 0) {
      lastTickStep = step;
      sfx.tick(pullAmount);
    }
    event.preventDefault();
  });

  function finishCanvasDrag(event) {
    if (!draggingCanvas || event.pointerId !== dragPointerId) return;
    draggingCanvas = false;
    dragPointerId = null;
    canvas.classList.remove('pulling');
    fireMarble(pullAmount);
  }
  canvas.addEventListener('pointerup', finishCanvasDrag);
  canvas.addEventListener('pointercancel', event => {
    if (!draggingCanvas || event.pointerId !== dragPointerId) return;
    draggingCanvas = false;
    dragPointerId = null;
    canvas.classList.remove('pulling');
    pullAmount = 0;
    physics.setPlungerPull(0);
    updatePowerUI(0);
  });

  // Hold-and-release launch button (mouse + touch)
  const launchBtn = $('launch-btn');
  function beginCharge() {
    if (phase === 'flying') return;
    if (phase !== 'armed' && state.marbles <= 0) {
      setStatus(canClaimToday() ? '请先点击「领取今日 +100」领取免费弹珠！' : '今天弹珠已用完，明天再来领取吧！');
      return;
    }
    if (phase === 'result') {
      phase = 'idle';
      physics.reset();
    }
    buttonCharging = true;
    chargeDir = 1;
    pullAmount = Math.max(pullAmount, 0.16);
    lastTickStep = -1;
    launchBtn.classList.add('charging');
  }
  function releaseCharge() {
    if (!buttonCharging) return;
    buttonCharging = false;
    launchBtn.classList.remove('charging');
    fireMarble(pullAmount);
  }
  launchBtn.addEventListener('pointerdown', event => {
    if (!event.isPrimary || launchBtn.disabled) return;
    launchBtn.setPointerCapture(event.pointerId);
    beginCharge();
    event.preventDefault();
  });
  launchBtn.addEventListener('pointerup', releaseCharge);
  launchBtn.addEventListener('pointercancel', () => {
    buttonCharging = false;
    launchBtn.classList.remove('charging');
    pullAmount = 0;
    physics.setPlungerPull(0);
    updatePowerUI(0);
  });

  // Keyboard support: hold Space or ArrowDown to pull lever, release to launch
  window.addEventListener('keydown', event => {
    if (event.repeat) return;
    if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    if (event.code === 'Space' || event.code === 'ArrowDown') {
      if (phase === 'flying' || (phase !== 'armed' && state.marbles <= 0)) return;
      event.preventDefault();
      if (phase === 'result') {
        phase = 'idle';
        physics.reset();
      }
      keyCharging = true;
      chargeDir = 1;
      pullAmount = Math.max(pullAmount, 0.16);
      lastTickStep = -1;
      launchBtn.classList.add('charging');
    }
  });
  window.addEventListener('keyup', event => {
    if ((event.code === 'Space' || event.code === 'ArrowDown') && keyCharging) {
      event.preventDefault();
      keyCharging = false;
      launchBtn.classList.remove('charging');
      fireMarble(pullAmount);
    }
  });

  // Daily 100-marble claim
  $('claim-daily').onclick = () => {
    if (!canClaimToday()) return;
    const today = todayBeijing();
    state.marbles += E.DAILY_GRANT;
    state.lastClaimDate = today;
    state.claimDays += 1;
    if (state.marbles > state.bestMarbles) state.bestMarbles = state.marbles;
    if (Number($('bet-input').value) < 1 || Number($('bet-input').value) > state.marbles) {
      $('bet-input').value = String(Math.min(state.lastBet || 5, state.marbles));
    }
    sfx.claim();
    spawnBurst(B.archCx - 16, 110, '#2ec486', 24);
    spawnBurst(B.archCx - 16, 110, '#fde68a', 16);
    persistState();
    renderControls();
    setStatus('🎁 已领取今日 ' + E.DAILY_GRANT + ' 枚弹珠！选择投放数量，拉杆开玩吧！');
  };

  // Bet controls
  $('bet-minus').onclick = () => setBetValue(getBetInputValue() - 1);
  $('bet-plus').onclick = () => setBetValue(getBetInputValue() + 1);
  $('bet-input').addEventListener('change', () => setBetValue(getBetInputValue()));
  document.querySelectorAll('.mm-presets game-key').forEach(btn => {
    btn.onclick = () => {
      const spec = btn.dataset.bet;
      setBetValue(spec === 'all' ? state.marbles : Number(spec));
    };
  });
  $('arm-btn').onclick = () => armRound();

  // Sound toggle
  $('sound-toggle').onclick = () => {
    sfx.enabled = !sfx.enabled;
    state.sound = sfx.enabled;
    persistState();
    renderControls();
  };

  // Manual cloud sync button
  $('sync-btn').onclick = async () => {
    const btn = $('sync-btn');
    btn.disabled = true;
    btn.textContent = '同步中…';
    try {
      await window.PetAccount.sync();
      loadFromStore();
      renderControls();
      renderCloudBadge();
      setStatus('云存档已同步完成。');
    } catch (error) {
      setStatus(error.message || '同步失败，请稍后重试。');
    } finally {
      btn.disabled = false;
      btn.textContent = '立即同步';
    }
  };

  // Animation & fixed-timestep physics loop
  function frame(now) {
    const dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 1 / 60;
    lastFrame = now;
    clock += dt;

    if (lightRevealTimer > 0) lightRevealTimer = Math.max(0, lightRevealTimer - dt);

    // Charging animation for button or keyboard pull
    if (buttonCharging || keyCharging) {
      pullAmount += chargeDir * dt * 1.15;
      if (pullAmount >= 1) {
        pullAmount = 1;
        chargeDir = -1;
      } else if (pullAmount <= 0.16) {
        pullAmount = 0.16;
        chargeDir = 1;
      }
      physics.setPlungerPull(pullAmount);
      updatePowerUI(pullAmount);
      const step = Math.floor(pullAmount * 8);
      if (step !== lastTickStep) {
        lastTickStep = step;
        sfx.tick(pullAmount);
      }
    }

    // Spring snap-back animation after launch
    if (phase === 'flying' && plungerDisplayPull > 0) {
      plungerDisplayPull = Math.max(0, plungerDisplayPull - dt * 6.5);
    }

    // Step physics at steady 60Hz
    accumulator += dt;
    while (accumulator >= 1 / 60) {
      const landedHole = physics.step(1 / 60, ev => {
        if (ev.kind === 'bumper') sfx.bumper();
        else if (ev.kind === 'peg' || ev.kind === 'side') sfx.peg(ev.intensity);
      });
      if (landedHole !== null && phase === 'flying') {
        resolveRound(landedHole);
      }
      accumulator -= 1 / 60;
    }

    // Update celebration particles & floating text
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.vy += 420 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    if (floatingText) {
      floatingText.life -= dt;
      if (floatingText.life <= 0) floatingText = null;
    }

    draw();
    requestAnimationFrame(frame);
  }

  // Open cloud account storage & bind lifecycle events
  try {
    accountStore = await window.PetAccount.open(MODULE);
    loadFromStore();
  } catch (error) {
    storageError = error.message || '账号存档读取失败';
    setStatus(storageError);
  }

  // Restore sensible bet value on load
  if (state.marbles > 0) {
    $('bet-input').value = String(Math.max(1, Math.min(state.lastBet || 5, state.marbles)));
  } else {
    $('bet-input').value = '5';
  }

  renderControls();
  renderCloudBadge();

  if (phase === 'armed' && activeRound) {
    setStatus('已恢复未发射的弹珠局（已投入 ' + activeRound.bet + ' 枚 · 亮 ' + activeRound.litCount + ' 洞 ×' + activeRound.multiplier + '），请拉杆发射！');
  } else if (state.marbles === 0 && canClaimToday()) {
    setStatus('欢迎来到幸运弹珠机！先点右侧「领取今日 +100」领取免费弹珠即可开始。');
  } else if (state.marbles > 0) {
    setStatus('选择投放弹珠数量，向下拖动右侧拉杆（或按住发射键 / 空格键）蓄力松手发射！');
  }

  window.addEventListener('pet-account-status', renderCloudBadge);
  window.addEventListener('pet-account-profile', () => { renderControls(); renderCloudBadge(); });
  window.addEventListener('pet-account-data', () => {
    if (phase !== 'flying') {
      loadFromStore();
      renderControls();
      renderCloudBadge();
    }
  });
  window.addEventListener('pagehide', () => window.PetAccount?.flushBeforeExit(MODULE));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) window.PetAccount?.flushBeforeExit(MODULE);
    else renderControls();
  });

  requestAnimationFrame(frame);
})();
