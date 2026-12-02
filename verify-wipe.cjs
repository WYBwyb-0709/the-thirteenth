/* 清档验证：档案终端二次确认 + ?reset=1 + 清空后重新开档
 * 复现：node verify-wipe.cjs  （期望最后一行 WIPE_PASS，退出码 0）
 * 说明：脚本使用系统 Temp 下的临时 Chrome profile，不会读写用户真实浏览器的 localStorage。 */
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9950 + Math.floor(Math.random() * 40);
// 以脚本所在目录为项目根，避免硬编码盘符
const BASE = 'file:///' + __dirname.split(path.sep).map(encodeURIComponent).join('/') + '/index.html';
const PROFILE = path.join('C:\\Users\\win10\\AppData\\Local\\Temp', 'mech-wipe-' + Date.now());
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const child = cp.spawn(CHROME, [
    '--headless=new', '--remote-debugging-port=' + PORT, '--user-data-dir=' + PROFILE,
    '--allow-file-access-from-files', '--disable-gpu', '--no-first-run',
    '--no-default-browser-check', '--hide-scrollbars', '--window-size=1280,800', BASE,
  ], { stdio: 'ignore' });
  let ws;
  try {
    let target = null;
    for (let i = 0; i < 120 && !target; i++) {
      try {
        const list = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json();
        target = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      } catch (e) { /* retry */ }
      if (!target) await sleep(250);
    }
    if (!target) throw new Error('CDP 未就绪');
    ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    let id = 0;
    const pending = new Map();
    const send = (method, params = {}) => new Promise((res, rej) => {
      const n = ++id; pending.set(n, { res, rej });
      ws.send(JSON.stringify({ id: n, method, params }));
    });
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) {
        const p = pending.get(m.id); pending.delete(m.id);
        if (m.error) p.rej(new Error(JSON.stringify(m.error))); else p.res(m.result);
      }
    };
    await send('Runtime.enable');
    await send('Page.enable');
    const evalExpr = async (expression) => {
      const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception
        ? r.exceptionDetails.exception.description : r.exceptionDetails.text);
      return r.result.value;
    };
    async function booted() {
      for (let i = 0; i < 100; i++) {
        try { if (await evalExpr('typeof storyMode !== "undefined"')) return true; } catch (e) { /* loading */ }
        await sleep(150);
      }
      return false;
    }
    async function reload() {
      await send('Page.reload', { ignoreCache: true });
      await sleep(300);
      if (!await booted()) throw new Error('重载后未就绪');
      await sleep(300);
    }
    if (!await booted()) throw new Error('页面未就绪');
    await sleep(300);

    const KEY = 'pixelmech_story_v1';
    const GUIDE = 'pixelmech_story_guide_v2';
    const seed = {
      version: 2,
      endings: { ash: true, dawn: true, thirteen: true, reconcile: true, true: true },
      eggs: { tea: true, tag: true, echo: true }, runs: 3,
      lastFlags: { frag_calendar: 1, frag_nine: 1, frag_serial: 1 },
      lastLog: ['测试日志'], lastStats: { wheels: 1 }, lastReview: [{ title: '测试', text: '内容' }],
      lastRel: { du: 2 }, lastDifficulty: 'easy', lastBails: 1,
      resume: { nodeId: 'p3', chapter: '序章 · 醒在霓虹屋顶', flags: { frag_calendar: 1 }, rel: { du: 1 } },
    };
    const results = {};

    /* --- 1. 预置存档 → 菜单显示已解锁 --- */
    await evalExpr('localStorage.clear(); localStorage.setItem(' + JSON.stringify(KEY) + ',' + JSON.stringify(JSON.stringify(seed)) + '); 0');
    await reload();
    results.before = await evalExpr('(function(){ var c=document.getElementById("menu-continue");' +
      ' return { continueDisabled:c.disabled, desc:c.textContent.trim(),' +
      ' codexDesc:document.getElementById("menu-codex-desc").textContent.trim(),' +
      ' keyExists:!!localStorage.getItem("pixelmech_story_v1") }; })()');

    /* --- 2. 档案终端：第一次点击进入待确认，第二次才真正删除 --- */
    await evalExpr('document.getElementById("menu-codex").click(); 0');
    await sleep(200);
    results.codexOpen = await evalExpr('!document.getElementById("story-modal").classList.contains("hidden")');
    await evalExpr('document.getElementById("codex-wipe").click(); 0');
    await sleep(100);
    results.armed = await evalExpr('(function(){ var b=document.getElementById("codex-wipe");' +
      ' return { text:b.textContent.trim(), armed:b.classList.contains("armed"),' +
      ' keyExists:!!localStorage.getItem("pixelmech_story_v1") }; })()');
    await evalExpr('document.getElementById("codex-wipe").click(); 0');
    await sleep(250);
    results.afterWipe = await evalExpr('(function(){ var c=document.getElementById("menu-continue");' +
      ' return { keyExists:!!localStorage.getItem("pixelmech_story_v1"),' +
      ' guideKey:!!localStorage.getItem("pixelmech_story_guide_v2"),' +
      ' menuVisible:!document.getElementById("screen-menu").classList.contains("hidden"),' +
      ' codexHidden:document.getElementById("story-modal").classList.contains("hidden"),' +
      ' continueDisabled:c.disabled, desc:c.textContent.trim(),' +
      ' codexDesc:document.getElementById("menu-codex-desc").textContent.trim(),' +
      ' saveEndings:Object.keys(storyMode.save.endings).length, saveResume:!!storyMode.save.resume, runs:storyMode.save.runs }; })()');

    /* --- 3. 清空后重新开档：新档归零并可继续 --- */
    await evalExpr('document.getElementById("menu-start").click(); 0');
    await sleep(150);
    await evalExpr('document.getElementById("diff-easy").click(); 0');
    await sleep(300);
    results.freshRun = await evalExpr('(function(){ var S=storyMode;' +
      ' return { node:S.nodeId, difficulty:S.difficulty, flags:Object.keys(S.flags).length,' +
      ' eggs:S.eggCount(), rel:S.rel, saveEndings:Object.keys(S.save.endings).length,' +
      ' saveRuns:S.save.runs, keyExists:!!localStorage.getItem("pixelmech_story_v1") }; })()');
    // 推进一句，确认新档会正常写入 resume
    await evalExpr('for(var i=0;i<6;i++){ storyMode.update(0.05); } document.getElementById("screen-story").click(); 0');
    await sleep(150);
    results.freshPersist = await evalExpr('(function(){ var raw=localStorage.getItem("pixelmech_story_v1");' +
      ' if(!raw) return {key:false}; var o=JSON.parse(raw);' +
      ' return { key:true, version:o.version, resume:!!o.resume, endings:Object.keys(o.endings||{}).length }; })()');

    /* --- 4. ?reset=1 直接清档（含首次指引标记） --- */
    await evalExpr('localStorage.setItem(' + JSON.stringify(KEY) + ',' + JSON.stringify(JSON.stringify(seed)) +
      '); localStorage.setItem(' + JSON.stringify(GUIDE) + ',"1"); 0');
    await send('Page.navigate', { url: BASE + '?reset=1' });
    await sleep(600);
    if (!await booted()) throw new Error('reset 页面未就绪');
    await sleep(300);
    results.resetParam = await evalExpr('(function(){ var c=document.getElementById("menu-continue");' +
      ' return { keyExists:!!localStorage.getItem("pixelmech_story_v1"),' +
      ' guideKey:!!localStorage.getItem("pixelmech_story_guide_v2"),' +
      ' continueDisabled:c.disabled, desc:c.textContent.trim(),' +
      ' codexDesc:document.getElementById("menu-codex-desc").textContent.trim(),' +
      ' saveEndings:Object.keys(storyMode.save.endings).length }; })()');
    await evalExpr('document.getElementById("menu-start").click(); 0');
    await sleep(150);
    await evalExpr('document.getElementById("diff-standard").click(); 0');
    await sleep(300);
    results.resetGuide = await evalExpr('!document.getElementById("story-guide").classList.contains("hidden")');

    console.log(JSON.stringify(results, null, 2));
    const ok =
      results.before.continueDisabled === false &&
      results.armed.armed === true && results.armed.keyExists === true &&
      results.afterWipe.keyExists === false && results.afterWipe.continueDisabled === true &&
      results.afterWipe.desc.indexOf('暂无存档') >= 0 && results.afterWipe.desc.indexOf('回到「') < 0 &&
      results.afterWipe.codexDesc.indexOf('结局 0/') === 0 &&
      results.afterWipe.saveEndings === 0 && results.afterWipe.runs === 0 &&
      results.freshRun.node === 'p0' && results.freshRun.flags === 0 && results.freshRun.eggs === 0 &&
      results.freshRun.saveEndings === 0 &&
      results.freshPersist.key === true && results.freshPersist.resume === true &&
      results.resetParam.keyExists === false && results.resetParam.guideKey === false &&
      results.resetParam.continueDisabled === true && results.resetParam.saveEndings === 0 &&
      results.resetGuide === true;
    console.log(ok ? 'WIPE_PASS' : 'WIPE_FAIL');
    process.exitCode = ok ? 0 : 1;
  } catch (err) {
    console.error('WIPE_ERROR:', err.message);
    process.exitCode = 1;
  } finally {
    try { ws && ws.close(); } catch (e) { /* ignore */ }
    try { cp.execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) { /* ignore */ }
    await sleep(200);
    try { fs.rmSync(PROFILE, { recursive: true, force: true }); } catch (e) { /* ignore */ }
    process.exit(process.exitCode || 0);
  }
})();
