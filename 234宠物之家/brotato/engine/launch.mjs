import {prepareBrotato, registerBrotatoOffline, startBrotatoBackground} from '../cache/stream.mjs';

const engineBase = new URL('godot', import.meta.url).href;
const touchView = new URL('touch_view.gd', import.meta.url).href;
let template;

function loadEngine() {
  if (!template) {
    template = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = engineBase + '.js';
      script.onload = () => resolve(window.Engine);
      script.onerror = () => { template = null; reject(new Error('网页引擎未能加载，请检查网络后重试。')); };
      document.head.append(script);
    });
  }
  return template;
}

export async function startBrotato({canvas, cloud, onProgress, onError}) {
  await registerBrotatoOffline();
  const Engine = await loadEngine();
  if (!Engine.isWebGLAvailable(1)) throw new Error('无法开启 WebGL 图形加速，请检查浏览器设置。');
  const engine = new Engine({
    canvas, canvasResizePolicy: 0, persistentPaths: [], locale: 'zh_CN',
    onPrintError: line => console.error(line),
    onExit: code => {
      if (code) onError?.(new Error('游戏已中断，可重新打开以继续存档。'));
      else window.dispatchEvent(new Event('brotato-exit'));
    }
  });
  const [, bytes] = await Promise.all([engine.init(engineBase), prepareBrotato(onProgress)]);
  const filesystem = engine.rtenv.FS;
  // Let Godot draw the extra field on wide screens while keeping sprites proportional.
  filesystem.writeFile('/override.cfg', `[display]
window/stretch/aspect="expand"

[autoload]
BrotatoTouchView="*/brotato_touch_view.gd"
`);
  filesystem.mkdirTree('/userfs');
  await cloud.attachFS(filesystem);
  filesystem.mkdirTree('/userfs/logs');
  // The pack already has a dedicated buffer. Let MEMFS keep it for the lifetime of the game.
  filesystem.writeFile('/Brotato.pck', bytes, {canOwn:true});
  await engine.preloadFile(touchView, '/brotato_touch_view.gd');
  window.addEventListener('brotato-menu-ready', () => {
    Promise.resolve(startBrotatoBackground(engine, onProgress)).catch(error => console.warn(error));
  }, {once:true});
  await engine.start({args:['--main-pack','/Brotato.pck']});
  canvas.focus({preventScroll:true});
  return engine;
}
