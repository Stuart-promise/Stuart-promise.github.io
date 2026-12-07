const status = document.getElementById('lesson-status');
const retry = status.querySelector('button');
retry.addEventListener('click', () => location.reload());

async function readScript(response) {
  if (typeof DecompressionStream === 'function') {
    return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).text();
  }
  await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL('../../../creative-codec/fflate-0.8.2.js', import.meta.url);
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
  const bytes = new Uint8Array(await response.arrayBuffer());
  return new TextDecoder().decode(window.fflate.gunzipSync(bytes));
}

async function start() {
  const file = new URL(location.href);
  file.pathname = file.pathname.replace(/\.html$/, '.lesson.bin');
  file.search = '';
  file.hash = '';
  const response = await fetch(file);
  if (!response.ok) throw new Error('课件下载失败');
  const script = await readScript(response);
  const moduleURL = URL.createObjectURL(new Blob([script], { type: 'text/javascript' }));
  try {
    await import(moduleURL);
    status.remove();
  } finally {
    URL.revokeObjectURL(moduleURL);
  }
}

try {
  await start();
} catch (error) {
  console.error('物理课件加载失败', error);
  status.querySelector('span').textContent = '3D 实验未能打开，请检查网络并确认浏览器支持 WebGL。';
  retry.hidden = false;
}
