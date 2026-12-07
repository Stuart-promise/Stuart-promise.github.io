(() => {
  'use strict';
  // The original Fish Joy classes capture this shared game object when loaded.
  const fish = Q.use('fish');
  const game = fish.game = {fps: 60, params: {}, events: []};
  const byId = id => document.getElementById(id);
  const sea = byId('sea');
  const canvas = sea.querySelector('canvas');
  const balance = byId('balance');
  const level = byId('power');
  const pauseButton = byId('pause');
  const action = byId('continue');
  const format = new Intl.NumberFormat('zh-CN');
  let phase = 'loading';
  let lastShot = -Infinity;

  function setPhase(next, message = '') {
    phase = next;
    window.FishJoyMusic.setPlaying(next === 'playing');
    byId('panel').hidden = next === 'playing';
    byId('message').textContent = message;
    const paused = next === 'paused';
    const ended = next === 'ended';
    action.hidden = !paused && !ended && next !== 'error';
    action.textContent = ended ? '重新开局' : paused ? '继续捕鱼' : '重新载入';
    pauseButton.textContent = paused ? '继续' : '暂停';
    pauseButton.disabled = next !== 'playing' && !paused;
    byId('up').disabled = byId('down').disabled = next !== 'playing';
    if (game.timer) {
      if (next === 'playing') game.timer.resume();
      else game.timer.pause();
    }
  }

  function updateHud(store) {
    const {coin, cannon} = game.player;
    balance.textContent = format.format(coin);
    level.textContent = String(cannon.power);
    if (store) FishJoySave.record({coin, power: cannon.power});
  }

  function setPower(delta) {
    if (phase !== 'playing') return;
    game.player.cannon.setPower(delta, true);
    updateHud(true);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const scale = Math.min(rect.width / 765, rect.height / 430, 1.25);
    const width = Math.round(rect.width / scale);
    const height = Math.round(rect.height / scale);
    if (width === game.width && height === game.height) return;
    const oldWidth = game.width, oldHeight = game.height;
    game.width = canvas.width = width;
    game.height = canvas.height = height;
    if (!game.stage) return;
    for (const object of [game.stage, game.fishContainer]) {
      object.width = width;
      object.height = height;
    }
    for (const object of [...game.fishContainer.children, ...game.stage.children.filter(item => item instanceof fish.Bullet)]) {
      object.x *= width / oldWidth;
      object.y *= height / oldHeight;
    }
    layoutSprites();
    game.stage._render(game.context);
  }

  function layoutSprites() {
    const image = fish.R.mainbg;
    const zoom = Math.max(game.width / image.width, game.height / image.height);
    game.bg.scaleX = game.bg.scaleY = zoom;
    game.bg.x = (game.width - image.width * zoom) / 2;
    game.bg.y = (game.height - image.height * zoom) / 2;
    game.bottom.x = Math.round((game.width - game.bottom.width) / 2);
    game.bottom.y = game.height - game.bottom.height + 2;
    const player = game.player;
    player.cannon.x = game.bottom.x + 425;
    player.cannon.y = game.height - 10;
    player.cannonMinus.x = game.bottom.x + 340;
    player.cannonPlus.x = player.cannonMinus.x + 140;
    player.cannonMinus.y = player.cannonPlus.y = game.bottom.y + 36;
    player.coinNum.x = game.bottom.x + 20;
    player.coinNum.y = game.bottom.y + 44;
  }

  function tick() {
    game.fishManager.update();
    if (game.player.coin === 0 && !game.stage.children.some(item => item instanceof fish.Bullet)
        && !game.fishContainer.children.some(item => item.captured)) {
      setPhase('ended', '游戏币已用完，可用 10,000 枚游戏币重新开局。');
    }
  }

  function start(images, saved) {
    resize();
    fish.R.init(images);
    game.context = new Q.CanvasContext({canvas});
    game.stage = new Q.Stage({width: game.width, height: game.height, context: game.context, update: tick});
    game.bg = new Q.Bitmap({image: fish.R.mainbg});
    game.fishContainer = new Q.DisplayObjectContainer({width: game.width, height: game.height});
    game.bottom = new Q.Bitmap(fish.R.bottombar);
    game.stage.addChild(game.bg, game.fishContainer, game.bottom);
    game.player = new fish.Player({id: 'player', coin: saved?.coin ?? 10000});
    game.player.cannon.setPower(saved?.power ?? 1);
    layoutSprites();
    updateHud(false);
    const originalUpdate = game.player.updateCoin;
    game.player.updateCoin = function (amount, relative) {
      originalUpdate.call(this, amount, relative);
      updateHud(true);
    };
    game.fishManager = new fish.FishManager(game.fishContainer);
    // Place the opening schools in view. Later waves enter through the original spawn rules.
    for (const [x, y] of [[.26, .30], [.72, .46], [.45, .66]]) {
      const startIndex = game.fishManager.fishes.length;
      game.fishManager.makeFish();
      const school = game.fishManager.fishes.slice(startIndex);
      if (school.length) {
        const offsetX = game.width * x - school[0].x;
        const offsetY = game.height * y - school[0].y;
        for (const item of school) {
          item.x += offsetX;
          item.y += offsetY;
        }
      }
    }
    game.timer = new Q.Timer(1000 / game.fps);
    game.timer.addListener(game.stage);
    game.timer.addListener(Q.Tween);
    setPhase('playing');
    game.timer.start();
    if (document.hidden) setPhase('paused', '游戏已暂停');
    new ResizeObserver(resize).observe(sea);
  }

  function shoot(x, y) {
    if (phase !== 'playing' || performance.now() - lastShot < 500) return;
    if (game.player.coin < game.player.cannon.power) {
      setPhase('paused', '游戏币不足以发射这一炮，请继续后降低炮台档位。');
      return;
    }
    lastShot = performance.now();
    game.player.fire({x, y});
  }

  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || phase !== 'playing') return;
    event.preventDefault();
    canvas.focus({preventScroll: true});
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * game.width / rect.width;
    const y = (event.clientY - rect.top) * game.height / rect.height;
    for (const [button, delta] of [[game.player.cannonMinus, -1], [game.player.cannonPlus, 1]]) {
      if (x >= button.x && x <= button.x + button.width && y >= button.y && y <= button.y + button.height) {
        setPower(delta);
        return;
      }
    }
    shoot(x, y);
  });
  canvas.addEventListener('keydown', event => {
    if (phase !== 'playing' || !['ArrowLeft', 'ArrowRight', ' '].includes(event.key)) return;
    event.preventDefault();
    const cannon = game.player.cannon;
    if (event.key === ' ') {
      const angle = cannon.rotation * Math.PI / 180;
      shoot(cannon.x + 300 * Math.sin(angle), cannon.y - 300 * Math.cos(angle));
    } else {
      cannon.rotation = Math.max(-85, Math.min(85, cannon.rotation + (event.key === 'ArrowLeft' ? -5 : 5)));
    }
  });
  byId('down').addEventListener('click', () => setPower(-1));
  byId('up').addEventListener('click', () => setPower(1));
  pauseButton.addEventListener('click', () => {
    if (phase === 'paused') setPhase('playing');
    else { setPhase('paused', '游戏已暂停'); FishJoySave.flush(); }
  });
  action.addEventListener('click', () => {
    if (phase === 'error') { location.reload(); return; }
    if (phase === 'ended') {
      game.player.cannon.setPower(1);
      game.player.updateCoin(10000);
      if (phase === 'error') return;
    }
    setPhase('playing');
    canvas.focus({preventScroll: true});
  });
  window.addEventListener('fishjoy-save-error', event => setPhase('error', event.detail));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && phase === 'playing') setPhase('paused', '游戏已暂停');
  });

  async function loadImages() {
    const entries = await Promise.all(fish.R.sources.map(async source => {
      const image = new Image();
      const path = source.src.split('?')[0];
      const loaded = new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () => reject(new Error('海底渔场图片加载失败，请重新载入。'));
      });
      image.src = path;
      await loaded;
      return [source.id, {image}];
    }));
    return Object.fromEntries(entries);
  }
  const assets = Promise.all([loadImages(), FishJoySave.ready]);
  document.addEventListener('DOMContentLoaded', async () => {
    try {
      const [images] = await assets;
      start(images, FishJoySave.get());
    } catch (error) {
      setPhase('error', error.message || '渔场暂时无法载入，请重试。');
    }
  });
  // A storage or image error may arrive while the deferred game classes are loading.
  assets.catch(() => {});
})();
