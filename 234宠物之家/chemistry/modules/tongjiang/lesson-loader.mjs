// The upstream bundles use different minified identifiers. Only identical
// shader and interface strings are shared between independently loaded lessons.
const status = document.getElementById("lesson-status");
const retry = status.querySelector("button");
retry.addEventListener("click", () => location.reload());

async function unpack(response) {
  if (typeof DecompressionStream === "function") {
    return new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).text();
  }
  // The site already distributes fflate for browsers without native gzip streams.
  await new Promise((resolve, reject) => {
    const helper = document.createElement("script");
    helper.src = new URL("../../../creative-codec/fflate-0.8.2.js", import.meta.url);
    helper.onload = resolve;
    helper.onerror = reject;
    document.head.append(helper);
  });
  const compressed = new Uint8Array(await response.arrayBuffer());
  return new TextDecoder().decode(window.fflate.gunzipSync(compressed));
}

async function start() {
  const file = new URL(location.href);
  file.pathname = file.pathname.replace(/\.html$/, ".lesson.bin");
  file.search = "";
  file.hash = "";
  const response = await fetch(file);
  if (!response.ok) throw Error("课件下载失败");
  const code = await unpack(response);
  const shared = new URL("shared-strings.mjs", import.meta.url);
  const imports = "import { sharedStrings as TJ_shared_strings } from " + JSON.stringify(shared.href) + ";\n";
  const moduleURL = URL.createObjectURL(new Blob([imports, code], { type: "text/javascript" }));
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
  console.error("铜匠课件加载失败", error);
  status.querySelector("span").textContent = "3D 实验未能打开，请检查网络及浏览器的 WebGL 支持。";
  retry.hidden = false;
}
