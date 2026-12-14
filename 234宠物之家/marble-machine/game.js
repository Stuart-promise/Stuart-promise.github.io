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
    document.querySelectorAll('.mm-presets button').forEach(btn => {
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

  // Canvas drawing
  function getDisplayedLitInfo() {
    if (activeRound && (phase === 'armed' || phase === 'flying')) {
      return { litHoles: activeRound.litHoles, mult: activeRound.multiplier, color: activeRound.tierColor, demo: false };
    }
    if (lastResult && phase === 'result') {
      return { litHoles: lastResult.litHoles, mult: lastResult.multiplier, color: lastResult.tierColor, demo: false };
    }
    // Gentle idle chase animation across the 10 holes before first bet
    const idx = Math.floor(clock * 2.4) % B.pocketCount;
    return { litHoles: [idx, (idx + 5) % B.pocketCount], mult: null, color: '#38bdf8', demo: true };
  }

  function draw() {
    ctx.clearRect(0, 0, B.width, B.height);

    // Cabinet interior background
    const bgGrad = ctx.createRadialGradient(210, 220, 30, 210, 360, 420);
    bgGrad.addColorStop(0, '#16352f');
    bgGrad.addColorStop(0.65, '#0d221e');
    bgGrad.addColorStop(1, '#081512');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, B.width, B.height);

    // Subtle arcade geometric grid glow on felt
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 241, 200, 0.035)';
    ctx.lineWidth = 1;
    for (let y = 180; y < 560; y += 46) {
      ctx.beginPath();
      ctx.moveTo(B.playLeft, y);
      ctx.lineTo(B.playRight, y);
      ctx.stroke();
    }
    ctx.restore();

    // Top arch recessed frame
    ctx.save();
    ctx.fillStyle = '#071210';
    ctx.beginPath();
    ctx.rect(0, 0, B.width, B.archCy);
    ctx.arc(B.archCx, B.archCy, B.archR, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill('evenodd');

    // Outer metallic arch & side rails
    ctx.strokeStyle = '#c89b4b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(B.playLeft, B.floorY + 2);
    ctx.lineTo(B.playLeft, B.archCy);
    ctx.arc(B.archCx, B.archCy, B.archR, Math.PI, 0, false);
    ctx.lineTo(B.laneRight, B.floorY + 2);
    ctx.stroke();

    // Launch lane background
    ctx.fillStyle = 'rgba(6, 17, 15, 0.72)';
    ctx.fillRect(B.laneLeft, B.dividerTopY, B.laneRight - B.laneLeft, B.floorY - B.dividerTopY);

    // Divider wall between playfield and launch lane
    const wallGrad = ctx.createLinearGradient(B.playRight, 0, B.laneLeft, 0);
    wallGrad.addColorStop(0, '#9a7230');
    wallGrad.addColorStop(0.5, '#e8c474');
    wallGrad.addColorStop(1, '#7c5922');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(B.playRight, B.dividerTopY, B.laneLeft - B.playRight, B.floorY - B.dividerTopY + 2);
    ctx.beginPath();
    ctx.arc(B.dividerX, B.dividerTopY, B.dividerHalf, 0, Math.PI * 2);
    ctx.fill();

    // One-way spring gate at launch exit
    const archYAtDivider = B.archCy - Math.sqrt(B.archR * B.archR - (B.dividerX - B.archCx) ** 2);
    ctx.strokeStyle = physics.gateClosed ? '#f59e0b' : 'rgba(148, 163, 184, 0.55)';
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
    ctx.restore();

    // Top inner info badge inside the dome
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255, 241, 200, 0.78)';
    ctx.font = '700 12px "Microsoft YaHei", sans-serif';
    if (activeRound && (phase === 'armed' || phase === 'flying')) {
      ctx.fillStyle = activeRound.tierColor;
      ctx.fillText(
        '本局投入 ' + activeRound.bet + ' 枚 · 亮 ' + activeRound.litCount + ' 洞 · 命中 ×' + activeRound.multiplier,
        B.archCx - 16,
        66
      );
    } else {
      ctx.fillText('向下拖动右侧拉杆发射弹珠', B.archCx - 16, 66);
    }
    ctx.restore();

    // Draw 10 bottom pockets & lights
    const litInfo = getDisplayedLitInfo();
    const revealing = lightRevealTimer > 0;
    const flashIdx = Math.floor(clock * 28) % B.pocketCount;

    for (let i = 0; i < B.pocketCount; i++) {
      const x0 = B.playLeft + i * B.pocketWidth;
      const cx = x0 + B.pocketWidth / 2;
      const isLit = revealing ? (i === flashIdx || i === (flashIdx + 3) % 10) : litInfo.litHoles.includes(i);
      const isLanded = lastResult && phase === 'result' && lastResult.hole === i;

      // Pocket cavity background
      ctx.save();
      if (isLit) {
        const g = ctx.createLinearGradient(0, B.pocketTopY, 0, B.floorY);
        const alphaTop = litInfo.demo ? '22' : '58';
        const alphaBot = litInfo.demo ? '0c' : '22';
        g.addColorStop(0, litInfo.color + alphaTop);
        g.addColorStop(1, litInfo.color + alphaBot);
        ctx.fillStyle = g;
        ctx.fillRect(x0 + 2, B.pocketTopY, B.pocketWidth - 4, B.floorY - B.pocketTopY);

        // Glow halo above lit pocket
        if (!litInfo.demo) {
          const pulse = 0.72 + 0.28 * Math.sin(clock * 7 + i);
          ctx.globalAlpha = pulse;
          ctx.fillStyle = litInfo.color;
          ctx.fillRect(x0 + 4, B.pocketTopY + 1, B.pocketWidth - 8, 4);
          ctx.globalAlpha = 1;
        }
      } else {
        ctx.fillStyle = isLanded ? 'rgba(148, 163, 184, 0.16)' : 'rgba(7, 16, 14, 0.6)';
        ctx.fillRect(x0 + 2, B.pocketTopY, B.pocketWidth - 4, B.floorY - B.pocketTopY);
      }

      // LED lamp bulb inside pocket
      const bulbY = B.pocketTopY + 20;
      ctx.beginPath();
      ctx.arc(cx, bulbY, isLit && !litInfo.demo ? 7.5 : 5.5, 0, Math.PI * 2);
      if (isLit) {
        ctx.fillStyle = litInfo.color;
        ctx.shadowColor = litInfo.color;
        ctx.shadowBlur = litInfo.demo ? 6 : 14;
        ctx.fill();
        ctx.shadowBlur = 0;
      } else {
        ctx.fillStyle = '#243a35';
        ctx.fill();
        ctx.strokeStyle = '#38544e';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Multiplier or hole number label
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (isLit && !litInfo.demo && litInfo.mult) {
        ctx.fillStyle = '#fff9e6';
        ctx.font = '800 13px system-ui, sans-serif';
        ctx.fillText('×' + litInfo.mult, cx, B.pocketTopY + 46);
      } else {
        ctx.fillStyle = isLit ? 'rgba(226, 232, 240, 0.75)' : 'rgba(148, 163, 184, 0.55)';
        ctx.font = '600 11px system-ui, sans-serif';
        ctx.fillText(String(i + 1), cx, B.pocketTopY + 46);
      }
      // Small bottom slot index
      ctx.fillStyle = 'rgba(163, 184, 176, 0.55)';
      ctx.font = '600 10px system-ui, sans-serif';
      ctx.fillText('#' + (i + 1), cx, B.floorY - 12);
      ctx.restore();
    }

    // Pocket dividers
    for (const div of physics.dividers) {
      ctx.fillStyle = '#b98f43';
      ctx.fillRect(div.x - div.r + 0.5, div.topY, (div.r - 0.5) * 2, div.bottomY - div.topY);
      ctx.beginPath();
      ctx.arc(div.x, div.topY, div.r, 0, Math.PI * 2);
      ctx.fillStyle = '#f2d388';
      ctx.fill();
    }

    // Floor plate
    ctx.fillStyle = '#29443d';
    ctx.fillRect(B.playLeft - 2, B.floorY, B.laneRight - B.playLeft + 4, B.height - B.floorY);
    ctx.strokeStyle = '#c89b4b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(B.playLeft, B.floorY);
    ctx.lineTo(B.laneRight, B.floorY);
    ctx.stroke();

    // Draw bumpers
    for (const bm of physics.bumpers) {
      const flash = physics.hitFlashes.find(f => f.x === bm.x && f.y === bm.y);
      const scale = flash ? 1 + 0.16 * (flash.life / flash.maxLife) : 1;
      const r = bm.r * scale;

      ctx.save();
      ctx.beginPath();
      ctx.arc(bm.x, bm.y, r + 4, 0, Math.PI * 2);
      ctx.fillStyle = bm.color + (flash ? '55' : '22');
      ctx.fill();

      const grad = ctx.createRadialGradient(bm.x - r * 0.3, bm.y - r * 0.3, 2, bm.x, bm.y, r);
      grad.addColorStop(0, '#fff7df');
      grad.addColorStop(0.45, bm.color);
      grad.addColorStop(1, '#1a2d29');
      ctx.beginPath();
      ctx.arc(bm.x, bm.y, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(bm.x, bm.y, r * 0.42, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // Draw pegs & side deflectors
    for (const peg of physics.pegs) {
      ctx.save();
      const grad = ctx.createRadialGradient(peg.x - 1.5, peg.y - 1.5, 0.5, peg.x, peg.y, peg.r);
      if (peg.kind === 'side') {
        grad.addColorStop(0, '#fde68a');
        grad.addColorStop(1, '#926320');
      } else {
        grad.addColorStop(0, '#fff4cf');
        grad.addColorStop(0.6, '#d6aa55');
        grad.addColorStop(1, '#6f4f1c');
      }
      ctx.beginPath();
      ctx.arc(peg.x, peg.y, peg.r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    }

    // Hit flash ripples
    for (const f of physics.hitFlashes) {
      const t = 1 - f.life / f.maxLife;
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.85;
      ctx.strokeStyle = f.color;
      ctx.lineWidth = f.kind === 'bumper' ? 3 : 2;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r + t * (f.kind === 'bumper' ? 18 : 10), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw plunger & coiled spring in right launch tube
    const visualPull = phase === 'flying' ? plungerDisplayPull : pullAmount;
    const plungerY = B.plungerRestY + visualPull * B.plungerMaxPull;
    drawPlunger(plungerY, visualPull);

    // Draw marble trail
    if (physics.active && physics.trail.length > 1) {
      for (let i = 0; i < physics.trail.length; i++) {
        const pt = physics.trail[i];
        const alpha = ((i + 1) / physics.trail.length) * 0.32;
        const tr = B.ballRadius * (0.35 + (0.55 * (i + 1)) / physics.trail.length);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, tr, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(253, 230, 138, ' + alpha.toFixed(3) + ')';
        ctx.fill();
      }
    }

    // Draw the marble
    const showBall = phase !== 'result' || physics.settled;
    if (showBall) {
      const b = physics.ball;
      ctx.save();
      ctx.shadowColor = 'rgba(253, 230, 138, 0.45)';
      ctx.shadowBlur = 10;
      const ballGrad = ctx.createRadialGradient(b.x - 3.2, b.y - 3.4, 1.2, b.x, b.y, b.r);
      ballGrad.addColorStop(0, '#ffffff');
      ballGrad.addColorStop(0.28, '#e2f1f8');
      ballGrad.addColorStop(0.7, '#7ca5b8');
      ballGrad.addColorStop(1, '#263a47');
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = ballGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    // Draw celebration / miss particles
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating payout popup
    if (floatingText && floatingText.life > 0) {
      const prog = 1 - floatingText.life / floatingText.maxLife;
      const fx = Math.max(82, Math.min(B.playRight - 82, floatingText.x));
      const fy = floatingText.y - prog * 48;
      ctx.save();
      ctx.globalAlpha = Math.min(1, floatingText.life * 2.2);
      ctx.font = '800 18px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(7, 18, 16, 0.82)';
      const w = ctx.measureText(floatingText.text).width + 20;
      roundRect(ctx, fx - w / 2, fy - 16, w, 30, 10);
      ctx.fill();
      ctx.fillStyle = floatingText.color;
      ctx.fillText(floatingText.text, fx, fy + 5);
      ctx.restore();
    }
  }

  function drawPlunger(plungerY, pull) {
    const cx = B.laneCenter;
    const baseBottom = B.floorY - 2;

    // Spring coils between plunger head and floor
    ctx.save();
    const coils = 8;
    const topSpring = plungerY + 8;
    const span = Math.max(12, baseBottom - topSpring);
    ctx.strokeStyle = pull > 0.65 ? '#f59e0b' : '#b8c7c2';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx, topSpring);
    for (let i = 0; i < coils; i++) {
      const y1 = topSpring + ((i + 0.25) / coils) * span;
      const y2 = topSpring + ((i + 0.75) / coils) * span;
      ctx.lineTo(cx - 9, y1);
      ctx.lineTo(cx + 9, y2);
    }
    ctx.lineTo(cx, baseBottom);
    ctx.stroke();

    // Central steel rod
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, plungerY + 4);
    ctx.lineTo(cx, B.floorY + 14);
    ctx.stroke();

    // Plunger striker plate
    ctx.fillStyle = '#e8c474';
    roundRect(ctx, B.laneLeft + 2, plungerY, B.laneRight - B.laneLeft - 4, 9, 3);
    ctx.fill();

    // Red arcade lever grip knob at bottom
    const knobY = Math.min(B.height - 10, plungerY + 42);
    const knobGrad = ctx.createRadialGradient(cx - 3, knobY - 3, 1, cx, knobY, 11);
    knobGrad.addColorStop(0, '#fda4af');
    knobGrad.addColorStop(0.55, '#e11d48');
    knobGrad.addColorStop(1, '#881337');
    ctx.beginPath();
    ctx.arc(cx, knobY, 10, 0, Math.PI * 2);
    ctx.fillStyle = knobGrad;
    ctx.fill();
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Helpful pull cue arrow when ready
    if (phase !== 'flying' && pull < 0.05 && (state.marbles > 0 || phase === 'armed')) {
      const bob = Math.sin(clock * 5) * 4;
      ctx.fillStyle = 'rgba(253, 230, 138, 0.85)';
      ctx.font = '700 11px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('拉', cx, plungerY - 26 + bob);
      ctx.fillText('↓', cx, plungerY - 13 + bob);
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
  document.querySelectorAll('.mm-presets button').forEach(btn => {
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
