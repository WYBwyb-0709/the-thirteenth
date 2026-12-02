/* art/shot.cjs — 无头 Chrome 截取立绘审阅台（仅用于 art/ 目录审阅）
 * 用法：node art/shot.cjs 1 du baiya
 *       node art/shot.cjs gallery
 *       node art/shot.cjs silhouette
 * 输出：art/shots/{char}-r{round}.png / art/portrait-gallery.png
 *       art/shots/silhouette-32px.png / art/shots/emotion-silhouette-32px.png
 */
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ROOT = path.resolve(__dirname, '..');
const LAB = 'file:///' + path.join(__dirname, 'portrait-lab.html').replace(/\\/g, '/');
const SHOT_DIR = path.join(__dirname, 'shots');
const PORT = 9500 + Math.floor(Math.random() * 60);
const PROFILE = path.join('C:\\Users\\win10\\AppData\\Local\\Temp', 'portrait-lab-' + Date.now());

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

function spawnChrome() {
  const args = [
    '--headless=new',
    '--remote-debugging-port=' + PORT,
    '--user-data-dir=' + PROFILE,
    '--allow-file-access-from-files',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=1120,720',
    LAB,
  ];
  return cp.spawn(CHROME, args, { stdio: 'ignore' });
}

async function findTarget() {
  for (let i = 0; i < 160; i++) {
    try {
      const res = await fetch('http://127.0.0.1:' + PORT + '/json/list');
      const list = await res.json();
      const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) return page;
    } catch (e) { /* not ready */ }
    await sleep(250);
  }
  throw new Error('Chrome CDP 未就绪');
}

(async () => {
  if (!fs.existsSync(SHOT_DIR)) fs.mkdirSync(SHOT_DIR, { recursive: true });
  const arg = process.argv[2] || '1';
  const chars = process.argv.slice(3);
  const gallery = arg === 'gallery';
  const silhouette = arg === 'silhouette';

  const child = spawnChrome();
  let ws;
  let nextId = 1;
  const pending = new Map();
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });

  const list = [];
  try {
    const target = await findTarget();
    ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const p = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) p.reject(new Error(JSON.stringify(msg.error)));
        else p.resolve(msg.result);
      }
    };
    await send('Page.enable');
    await send('Runtime.enable');

    async function evaluate(expression) {
      const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || 'eval error');
      return r.result.value;
    }

    async function waitReady() {
      for (let i = 0; i < 80; i++) {
        if (await evaluate('!!window.__labReady')) return;
        await sleep(120);
      }
      throw new Error('lab 未就绪');
    }

    async function capture(file) {
      await evaluate('window.scrollTo(0,0); 0');
      await sleep(120);
      const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
      fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
      list.push(path.relative(ROOT, file).replace(/\\/g, '/'));
    }

    async function captureClip(file, rect) {
      await evaluate('window.scrollTo(0,0); 0');
      await sleep(120);
      const shot = await send('Page.captureScreenshot', {
        format: 'png',
        fromSurface: true,
        clip: { x: rect.x, y: rect.y, width: rect.width, height: rect.height, scale: 1 },
      });
      fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
      list.push(path.relative(ROOT, file).replace(/\\/g, '/'));
    }

    if (silhouette) {
      await send('Emulation.setDeviceMetricsOverride', { width: 1800, height: 1200, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: LAB + '?mode=silhouette' });
      await sleep(500);
      await waitReady();
      const rectOf = (id) => evaluate(
        '(() => { const el = document.getElementById("' + id + '"); if (!el) return null;' +
        ' const r = el.getBoundingClientRect();' +
        ' return { x: r.left, y: r.top, width: r.width, height: r.height }; })()'
      );
      const strip = await rectOf('sil-strip');
      if (!strip) throw new Error('sil-strip 未渲染');
      await captureClip(path.join(SHOT_DIR, 'silhouette-32px.png'), strip);
      const emotion = await rectOf('sil-emotions');
      if (!emotion) throw new Error('sil-emotions 未渲染');
      await captureClip(path.join(SHOT_DIR, 'emotion-silhouette-32px.png'), emotion);
    } else if (gallery) {
      await send('Emulation.setDeviceMetricsOverride', { width: 1120, height: 900, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: LAB + '?mode=gallery' });
      await sleep(500);
      await waitReady();
      const fullH = await evaluate('document.documentElement.scrollHeight');
      await send('Emulation.setDeviceMetricsOverride', {
        width: 1120, height: Math.min(Math.max(fullH, 900), 4000), deviceScaleFactor: 1, mobile: false,
      });
      await evaluate('window.scrollTo(0,0); 0');
      await sleep(250);
      const file = path.join(__dirname, 'portrait-gallery.png');
      await capture(file);
    } else {
      const targets = chars.length ? chars : ['du', 'baiya'];
      for (const id of targets) {
        await send('Page.navigate', { url: LAB + '?char=' + id + '&r=' + encodeURIComponent(arg) });
        await sleep(450);
        await waitReady();
        await capture(path.join(SHOT_DIR, id + '-r' + arg + '.png'));
      }
    }
    console.log('已截图：\n' + list.join('\n'));
  } finally {
    try { ws && ws.close(); } catch (e) { /* ignore */ }
    try { child.kill(); } catch (e) { /* ignore */ }
    try { fs.rmSync(PROFILE, { recursive: true, force: true }); } catch (e) { /* ignore */ }
  }
  process.exit(0);
})().catch((err) => {
  console.error('截图失败：', err.message);
  process.exit(1);
});
