/* 文案/门控硬伤的无头验证
 * 1. 难度页不再声称「真结局必须标准」
 * 2. 结局统计不再用 ⚠ 标注保底（中性「本局借过频道」）
 * 3. 档案终端未解锁的结局/碎片/彩蛋只给编号与谜语提示
 * 4. 人物档案三态：未见（谜语）/ 已见面（表面身份）/ 已交底（完整档案）
 * 复现：node verify-critique-fixes.cjs （期望最后一行 COPY_PASS，退出码 0）
 * 注：使用临时 Chrome profile，不触碰用户真实浏览器的存档。
 */
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9950 + Math.floor(Math.random() * 40);
const ROOT = __dirname;
const BASE = 'file:///' + __dirname.split(path.sep).map(encodeURIComponent).join('/') + '/index.html';
const SHOT_DIR = path.join(ROOT, '.screenshots');
const PROFILE = path.join('C:\\Users\\win10\\AppData\\Local\\Temp', 'verify-copy-' + Date.now());
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  if (!fs.existsSync(SHOT_DIR)) fs.mkdirSync(SHOT_DIR, { recursive: true });
  const child = cp.spawn(CHROME, [
    '--headless=new', '--remote-debugging-port=' + PORT, '--user-data-dir=' + PROFILE,
    '--allow-file-access-from-files', '--disable-gpu', '--no-first-run',
    '--no-default-browser-check', '--hide-scrollbars', '--window-size=1280,800', BASE,
  ], { stdio: 'ignore' });
  let ws;
  let nextId = 1;
  const pending = new Map();
  try {
    let target = null;
    for (let i = 0; i < 160 && !target; i++) {
      try {
        const list = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json();
        target = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      } catch (e) { /* retry */ }
      if (!target) await sleep(250);
    }
    if (!target) throw new Error('CDP 未就绪');
    ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    const send = (method, params = {}) => new Promise((res, rej) => {
      const n = ++nextId; pending.set(n, { res, rej });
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
    const shot = async (name) => {
      const r = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
      fs.writeFileSync(path.join(SHOT_DIR, name + '.png'), Buffer.from(r.data, 'base64'));
      return name + '.png';
    };
    async function booted() {
      for (let i = 0; i < 100; i++) {
        try { if (await evalExpr('typeof storyMode !== "undefined"')) return true; } catch (e) { /* loading */ }
        await sleep(150);
      }
      return false;
    }
    if (!await booted()) throw new Error('页面未就绪');
    await sleep(300);
    await evalExpr('window.requestAnimationFrame = () => 0; 0');

    const results = { checks: {}, shots: [] };

    /* ---------- 1. 难度页文案 ---------- */
    const diffText = await evalExpr('document.querySelector("#screen-diff .codex-note").textContent.trim()');
    results.checks.diff = {
      text: diffText,
      hasMustStandard: diffText.indexOf('标准强度') >= 0 || diffText.indexOf('必须标准') >= 0,
      hasNoJudgementNote: diffText.indexOf('不影响任何判定') >= 0,
    };
    await evalExpr('document.getElementById("menu-start").click(); 0');
    await sleep(200);
    results.shots.push(await shot('critique-01-diff'));

    /* ---------- 2. 空档时档案终端的门控 ---------- */
    await evalExpr('localStorage.clear(); storyMode.save = storyMode.loadSave(); ' +
      'storyMode.flags = {}; storyMode.eggs = {}; ' +
      'document.getElementById("diff-back").click(); 0');
    await sleep(200);
    await evalExpr('document.getElementById("menu-codex").click(); 0');
    await sleep(200);
    await evalExpr('document.querySelector(".codex-tab[data-tab=endings]").click(); 0');
    await sleep(150);
    results.checks.codexEndings = await evalExpr('(function(){ var body=document.getElementById("story-modal-body");' +
      ' var t=body.textContent; var names=STORY_ENDINGS.map(function(e){return e.name;});' +
      ' var reqs=STORY_ENDINGS.map(function(e){return e.requirement;});' +
      ' return { cards:body.querySelectorAll(".codex-entry").length,' +
      ' leakedNames:names.filter(function(n){return t.indexOf(n)>=0;}),' +
      ' leakedReqs:reqs.filter(function(r){return t.indexOf(r)>=0;}),' +
      ' unknownCount:(t.match(/未归档/g)||[]).length,' +
      ' hiddenMasked:t.indexOf("ENDING · ???")>=0, text:t.trim().slice(0,220) }; })()');
    results.shots.push(await shot('critique-02-codex-endings'));

    await evalExpr('document.querySelector(".codex-tab[data-tab=eggs]").click(); 0');
    await sleep(120);
    results.checks.codexEggs = await evalExpr('(function(){ var t=document.getElementById("story-modal-body").textContent;' +
      ' var names=STORY_EGGS.map(function(e){return e.name;});' +
      ' return { leaked:names.filter(function(n){return t.indexOf(n)>=0;}), masked:(t.match(/\\?\\?\\?/g)||[]).length, text:t.trim().slice(0,180) }; })()');

    await evalExpr('document.querySelector(".codex-tab[data-tab=fragments]").click(); 0');
    await sleep(120);
    results.checks.codexFrags = await evalExpr('(function(){ var t=document.getElementById("story-modal-body").textContent;' +
      ' var names=STORY_FRAGS.map(function(f){return f.name;});' +
      ' return { leaked:names.filter(function(n){return t.indexOf(n)>=0;}), text:t.trim().slice(0,160) }; })()');

    /* ---------- 2b. 人物档案三态门控：未见 / 已见面 / 已交底 ---------- */
    await evalExpr('storyMode.save.lastFlags = {}; storyMode.save.lastRel = {}; ' +
      'document.querySelector(".codex-tab[data-tab=npcs]").click(); 0');
    await sleep(150);
    results.checks.npcUnseen = await evalExpr('(function(){ var body=document.getElementById("story-modal-body");' +
      ' var t=body.textContent; var others=STORY_BIOS.filter(function(b){return b.id!=="you";});' +
      ' return { cards:body.querySelectorAll(".npc-entry").length, locked:body.querySelectorAll(".npc-entry.locked").length,' +
      ' leakedIdentities:others.filter(function(b){return t.indexOf(b.identity)>=0;}).map(function(b){return b.id;}),' +
      ' leakedTraits:others.filter(function(b){return t.indexOf(b.trait)>=0;}).length,' +
      ' mysteryShown:others.filter(function(b){return t.indexOf(b.mystery)>=0;}).length }; })()');
    results.shots.push(await shot('critique-04-npc-unseen'));

    await evalExpr('storyMode.save.lastFlags = {trust_du:1}; storyMode.save.lastRel = {du:1};' +
      ' storyMode.renderCodex("npcs"); 0');
    await sleep(150);
    results.checks.npcSeen = await evalExpr('(function(){ var body=document.getElementById("story-modal-body");' +
      ' var t=body.textContent; var du=STORY_BIOS.filter(function(b){return b.id==="du";})[0];' +
      ' return { locked:body.querySelectorAll(".npc-entry.locked").length,' +
      ' duSurface:t.indexOf(du.surface)>=0, duIdentityLeaked:t.indexOf(du.identity)>=0,' +
      ' duMysteryShown:t.indexOf(du.mystery)>=0 }; })()');
    results.shots.push(await shot('critique-05-npc-seen'));

    await evalExpr('storyMode.save.lastFlags = {du_dead:1,baiya_sister:1,met_zero_body:1,frag_mira:1,frag_log:1};' +
      ' storyMode.save.lastRel = {mira:2}; storyMode.renderCodex("npcs"); 0');
    await sleep(150);
    results.checks.npcConfessed = await evalExpr('(function(){ var body=document.getElementById("story-modal-body");' +
      ' var t=body.textContent; return { locked:body.querySelectorAll(".npc-entry.locked").length,' +
      ' identities:STORY_BIOS.filter(function(b){return t.indexOf(b.identity)>=0;}).map(function(b){return b.id;}).sort() }; })()');
    results.shots.push(await shot('critique-06-npc-confessed'));

    await evalExpr('document.getElementById("story-modal-close").click(); 0');
    await sleep(150);

    /* ---------- 3. 结局统计不再用 ⚠ ---------- */
    await evalExpr('(function(){ storyMode.flags = {}; storyMode.bumpFlag("bail_total"); storyMode.bumpFlag("bail_total");' +
      ' storyMode.showEnding("ash"); return 0; })()');
    await sleep(250);
    results.checks.ending = await evalExpr('(function(){ var t=document.getElementById("ending-stats").textContent;' +
      ' return { text:t, hasWarning:(t.match(/⚠/g)||[]).length,' +
      ' neutral:t.indexOf("本局借过频道")>=0, penaltyWording:t.indexOf("受损")>=0,' +
      ' unlocked:!!storyMode.save.endings.ash, globalWarn:(document.body.textContent.match(/⚠/g)||[]).length }; })()');
    results.shots.push(await shot('critique-03-ending'));

    /* ---------- 4. 已解锁内容仍正常显示 ---------- */
    await evalExpr('document.getElementById("ending-codex").click(); 0');
    await sleep(250);
    results.checks.unlocked = await evalExpr('(function(){ var t=document.getElementById("story-modal-body").textContent;' +
      ' return { showsAshName:t.indexOf("灰烬归档")>=0, showsAshCode:t.indexOf("ENDING 01")>=0,' +
      ' lockedStillMasked:(t.match(/未归档/g)||[]).length, unlockedCount:Object.keys(storyMode.save.endings).length }; })()');

    console.log(JSON.stringify(results, null, 2));
    const c = results.checks;
    const ok =
      c.diff.hasMustStandard === false && c.diff.hasNoJudgementNote === true &&
      c.codexEndings.cards === 5 &&
      c.codexEndings.leakedNames.length === 0 && c.codexEndings.leakedReqs.length === 0 &&
      c.codexEndings.unknownCount === 5 && c.codexEndings.hiddenMasked === true &&
      c.codexEggs.leaked.length === 0 && c.codexEggs.masked >= 3 &&
      c.codexFrags.leaked.length === 0 &&
      c.npcUnseen.cards === 6 && c.npcUnseen.locked === 5 &&
      c.npcUnseen.leakedIdentities.length === 0 && c.npcUnseen.leakedTraits === 0 &&
      c.npcUnseen.mysteryShown === 5 &&
      c.npcSeen.locked === 4 && c.npcSeen.duSurface === true &&
      c.npcSeen.duIdentityLeaked === false && c.npcSeen.duMysteryShown === false &&
      c.npcConfessed.locked === 0 && c.npcConfessed.identities.length === 6 &&
      c.ending.hasWarning === 0 && c.ending.neutral === true &&
      c.ending.penaltyWording === false && c.ending.globalWarn === 0 &&
      c.ending.unlocked === true &&
      c.unlocked.showsAshName === true && c.unlocked.showsAshCode === true &&
      c.unlocked.lockedStillMasked === 4;
    console.log(ok ? 'COPY_PASS' : 'COPY_FAIL');
    process.exitCode = ok ? 0 : 1;
  } catch (err) {
    console.error('COPY_ERROR:', err.message);
    process.exitCode = 1;
  } finally {
    try { ws && ws.close(); } catch (e) { /* ignore */ }
    try { cp.execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) { /* ignore */ }
    await sleep(150);
    try { fs.rmSync(PROFILE, { recursive: true, force: true }); } catch (e) { /* ignore */ }
    process.exit(process.exitCode || 0);
  }
})();
