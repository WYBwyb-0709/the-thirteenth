/* 剧情模式无头验证：真实 Chrome 中点击选项、推进对话、打 Boss
 * 覆盖：菜单收敛 / 关系分级 / 4+ 组延迟后果 / 提前识别真相 / 战中台词 /
 *       5 个结局（ash / dawn / thirteen / reconcile / true）/ 通关回顾 / 图鉴分页 / 对战回归
 */
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9400 + Math.floor(Math.random() * 80);
const ROOT = 'F:\\wyb\\像素小游戏';
const URL = 'file:///F:/wyb/' + encodeURIComponent('像素小游戏') + '/index.html';
const SHOT_DIR = path.join(ROOT, '.screenshots');
// Chrome 用户目录放到系统临时盘：F 盘空间紧张时 Chrome 会启动失败
const PROFILE = path.join('C:\\Users\\win10\\AppData\\Local\\Temp', 'verify-profile-' + Date.now());

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function spawnChrome() {
  if (!fs.existsSync(path.join(ROOT, '.tmp'))) fs.mkdirSync(path.join(ROOT, '.tmp'), { recursive: true });
  const args = [
    '--headless=new',
    '--remote-debugging-port=' + PORT,
    '--user-data-dir=' + PROFILE,
    '--allow-file-access-from-files',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--hide-scrollbars',
    '--window-size=1280,800',
    URL,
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
  const child = spawnChrome();
  let ws;
  let nextId = 1;
  const pending = new Map();
  let shots = 0;

  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });

  try {
    const target = await findTarget();
    ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.onopen = resolve;
      ws.onerror = reject;
    });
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

    async function evalExpr(expression) {
      const r = await send('Runtime.evaluate', {
        expression, returnByValue: true, awaitPromise: true, userGesture: true,
      });
      if (r.exceptionDetails) {
        throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) ||
          r.exceptionDetails.text || 'eval error');
      }
      return r.result.value;
    }

    async function waitFor(expr, timeout = 10000) {
      const t0 = Date.now();
      while (Date.now() - t0 < timeout) {
        const v = await evalExpr(expr);
        if (v) return true;
        await sleep(120);
      }
      return false;
    }

    async function shot(name) {
      const r = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
      const file = path.join(SHOT_DIR, name + '.png');
      fs.writeFileSync(file, Buffer.from(r.data, 'base64'));
      shots++;
      return file;
    }

    await waitFor('typeof storyMode !== "undefined" && typeof window.mechGame !== "undefined"');
    await sleep(400);
    await evalExpr('window.requestAnimationFrame = () => 0; 0');

    const results = { menu: {}, migration: {}, continueTest: {}, scenarios: {}, checks: {}, screenshots: [] };
    const shotList = (name) => results.screenshots.push(name + '.png');

    /* ================= 1. 标题菜单收敛 ================= */
    console.log('[1] 菜单收敛');
    const menuInfo = await evalExpr('(function(){' +
      ' var menu = document.getElementById("screen-menu");' +
      ' var btns = Array.from(menu.querySelectorAll(".mode-btn"));' +
      ' return {' +
      '  modeButtons: btns.map(function(b){ return { id: b.id, text: b.textContent.replace(/\\s+/g," ").trim(), disabled: b.disabled }; }),' +
      '  dataModeButtons: btns.filter(function(b){ return b.dataset.mode; }).length,' +
      '  stageButtons: menu.querySelectorAll(".stage-btn").length,' +
      '  p2Cards: menu.querySelectorAll(".ctrl-card.p2").length,' +
      '  startVisible: !!document.getElementById("menu-start"),' +
      '  continueVisible: !!document.getElementById("menu-continue"),' +
      '  codexVisible: !!document.getElementById("menu-codex") }; })()');
    results.menu = menuInfo;
    if (menuInfo.modeButtons.length !== 3) throw new Error('菜单入口不是 3 个：' + JSON.stringify(menuInfo));
    if (menuInfo.dataModeButtons !== 0) throw new Error('菜单仍有单人 / 双人入口');
    if (menuInfo.stageButtons !== 0 || menuInfo.p2Cards !== 0) throw new Error('菜单仍残留场景 / P2 控件');
    await shot('story-20-menu-story-only');
    shotList('story-20-menu-story-only');

    // 菜单里的档案终端可以打开
    await evalExpr('document.getElementById("menu-codex").click(); 0');
    await sleep(200);
    const menuCodexOpen = await evalExpr('!document.getElementById("story-modal").classList.contains("hidden")');
    if (!menuCodexOpen) throw new Error('菜单档案终端无法打开');
    await evalExpr('document.getElementById("story-modal-close").click(); 0');

    /* ================= 2. 老存档 v1 → v2 迁移 ================= */
    console.log('[2] 老存档迁移');
    await evalExpr(
      'localStorage.setItem("pixelmech_story_v1", JSON.stringify({' +
      ' endings: { ash: true }, eggs: { tea: true }, runs: 3, lastFlags: { frag_calendar: 1 }, lastLog: [] }));' +
      ' storyMode.save = storyMode.loadSave(); 0');
    results.migration = await evalExpr('(function(){ var s = storyMode.save; return {' +
      ' version: s.version, keptEnding: !!s.endings.ash, resume: s.resume,' +
      ' lastReviewIsArray: Array.isArray(s.lastReview), lastRelIsObject: !!s.lastRel }; })()');
    if (results.migration.version !== 2 || !results.migration.lastReviewIsArray) {
      throw new Error('v1 老存档迁移失败：' + JSON.stringify(results.migration));
    }
    await evalExpr('localStorage.removeItem("pixelmech_story_v1"); storyMode.save = storyMode.loadSave(); 0');

    /* ================= 2b. 提前说破需要多线索 ================= */
    console.log('[2b] 提前说破线索门槛');
    const earlyGate = await evalExpr('(function(){' +
      ' function fake(counts){ return { count: function(k){ return counts[k] || 0; },' +
      '   hasFlag: function(k){ return !!counts[k]; }, relOf: function(){ return 0; } }; }' +
      ' function pick(nodeId, next){ return STORY_NODES[nodeId].choices.filter(function(c){ return c.next === next; })[0]; }' +
      ' var c0 = pick("c0", "early_baiya"), s0 = pick("s0", "early_zero");' +
      ' return {' +
      '  c0SerialOnly: !!(c0 && c0.cond(fake({ frag_serial: 1 }))),' +
      '  c0SerialNine: !!(c0 && c0.cond(fake({ frag_serial: 1, frag_nine: 1 }))),' +
      '  s0SerialOnly: !!(s0 && s0.cond(fake({ frag_serial: 1 }))),' +
      '  s0SerialTag: !!(s0 && s0.cond(fake({ frag_serial: 1, frag_tag_item: 1 }))) }; })()');
    results.checks.earlyGate = earlyGate;
    if (earlyGate.c0SerialOnly || earlyGate.s0SerialOnly) {
      throw new Error('提前说破仍可由单一序章线索解锁：' + JSON.stringify(earlyGate));
    }
    if (!earlyGate.c0SerialNine || !earlyGate.s0SerialTag) {
      throw new Error('提前说破多线索解锁失效：' + JSON.stringify(earlyGate));
    }

    /* ================= 通用驱动 ================= */
    async function stepStory(n = 8) {
      await evalExpr('(function(){ for (let i=0;i<' + n + ';i++) storyMode.update(0.05); storyMode.render(); return 0; })()');
    }

    async function storyState() {
      return evalExpr('(function(){ const s = storyMode; if (s.endingShown) return "end";' +
        ' if (s.cardVisible) return "card"; if (s.battleActive) return "battle";' +
        ' if (s.choicesVisible) return "choices"; return "line"; })()');
    }

    async function driveToStop(max = 420) {
      for (let i = 0; i < max; i++) {
        const st = await storyState();
        if (st !== 'line') {
          await stepStory(1);
          return st;
        }
        await stepStory(8);
        await evalExpr('document.getElementById("screen-story").click(); 0');
        await sleep(10);
      }
      throw new Error('对话推进超时，当前节点 ' + await evalExpr('storyMode.nodeId'));
    }

    async function listChoices() {
      return evalExpr('(function(){ return Array.from(document.querySelectorAll("#story-choices .story-choice"))' +
        '.map(function(b){ return { text: b.textContent.replace(/\\s+/g, " ").trim(), disabled: !!b.disabled }; }); })()');
    }

    async function clickChoice(keyword) {
      const idx = await evalExpr('(function(){ const bs = Array.from(document.querySelectorAll("#story-choices .story-choice"));' +
        ' const k = ' + JSON.stringify(keyword) + ';' +
        ' for (let i=0;i<bs.length;i++){ if (!bs[i].disabled && bs[i].textContent.indexOf(k) >= 0) return i; } return -1; })()');
      if (idx < 0) {
        const choices = await listChoices();
        throw new Error('找不到可点击选项：' + keyword + '\n可用：' + JSON.stringify(choices));
      }
      await evalExpr('document.querySelectorAll("#story-choices .story-choice")[' + idx + '].click(); 0');
      await sleep(25);
    }

    async function choiceState() {
      return evalExpr('(function(){ const bs = Array.from(document.querySelectorAll("#story-choices .story-choice"));' +
        ' return bs.map(function(b,i){ return (b.disabled ? "LOCKED " : "") + b.textContent.replace(/\\s+/g," ").trim(); }); })()');
    }

    async function relState() {
      return evalExpr('(function(){ var s = storyMode; var chips = document.querySelectorAll("#story-rel .rel-chip");' +
        ' return { rel: Object.assign({}, s.rel), chips: Array.from(chips).map(function(c){ return c.textContent.replace(/\\s+/g," ").trim(); }) }; })()');
    }

    async function startBattleFromCard() {
      const st = await storyState();
      if (st !== 'card') throw new Error('战斗卡片未出现：' + st);
      // 每场战斗重置测试用 AI，避免沿用上一场的决策计时
      await evalExpr('window.__storyAI = new AIController("hard"); 0');
      await evalExpr('document.getElementById("battle-start").click(); 0');
      await sleep(120);
    }

    // 玩家侧用困难 AI 自动操作（仅测试脚本），并叠加“见招格挡”的防守策略；
    // 同时推进剧情层的战中台词
    async function fightChunk(maxFrames, stopOnBark) {
      return evalExpr('(function(){ var G = window.mechGame, S = storyMode;' +
        ' if (!window.__storyAI) window.__storyAI = new AIController("hard");' +
        ' G.playerControls = function(i){' +
        '   if (i === 0) {' +
        '     var me = this.fighters[0], en = this.fighters[1];' +
        '     var c = window.__storyAI.update(1/60, me, en, this);' +
        '     var near = Math.abs(en.x - me.x) < 88;' +
        '     if (me.guard > 18 && ((en.meleeTimer > 0 && near) || en.shootTimer > 0)) {' +
        '       c.block = true; c.melee = false; c.shoot = false;' +
        '     }' +
        '     return c;' +
        '   }' +
        '   return this.emptyControls(); };' +
        ' var n = 0;' +
        ' for (; n < ' + maxFrames + '; n++) {' +
        '   G.update(1/60); S.updateBattle(1/60);' +
        '   if (!S.battleActive) break;' +
        '   if (' + (stopOnBark ? 'true' : 'false') + ' && S.barkLog.length > 0) break;' +
        ' }' +
        ' G.render(); return { frames: n, active: S.battleActive, barks: S.barkLog.length }; })()');
    }

    async function fightToEnd() {
      const chunks = [];
      let total = 0;
      for (let i = 0; i < 12; i++) {
        const r = await fightChunk(420, false);
        chunks.push(r);
        total += r.frames;
        if (!r.active) break;
      }
      if (chunks[chunks.length - 1].active) throw new Error('战斗未在限定帧内结束');
      await sleep(150);
      await stepStory(4);
      return total;
    }

    async function resetStory() {
      await evalExpr('document.getElementById("screen-menu").classList.add("hidden"); storyMode.start(); 0');
      await sleep(120);
      // 首次操作指引浮层会挡住对话点击，测试里先关掉（同时写入 localStorage，后续不再出现）
      await evalExpr('if (!document.getElementById("story-guide").classList.contains("hidden")) ' +
        'document.getElementById("guide-close").click(); 0');
    }

    async function runSummary(extra) {
      return evalExpr('(function(){ var s = storyMode; return {' +
        ' node: s.nodeId, ending: document.getElementById("ending-name").textContent,' +
        ' endingCode: document.getElementById("ending-code").textContent,' +
        ' rel: Object.assign({}, s.rel), echoLog: s.echoLog.slice(),' +
        ' review: s.runReview.length, eggs: s.eggCount(), frags: s.fragCount(),' +
        ' finalChoices: Array.from(document.querySelectorAll("#story-choices .story-choice")).map(function(b){' +
        '   return (b.disabled ? "LOCKED " : "") + b.textContent.replace(/\\s+/g," ").trim(); }),' +
        ' stats: document.getElementById("ending-stats").textContent }; })()');
    }

    /* ================= 3. 继续存档 / 关系即时反馈 / 章节卡 ================= */
    console.log('[3] 继续存档 + 章节卡 + 关系反馈');
    await resetStory();
    await evalExpr('storyMode.render(); 0');
    const cardVisible = await evalExpr('!document.getElementById("story-chapter-card").classList.contains("hidden")');
    results.checks.chapterCardShown = cardVisible;
    await stepStory(4);
    await shot('story-21-chapter-card');
    shotList('story-21-chapter-card');

    // 心声按钮
    const thinkAvailable = await evalExpr('!document.getElementById("story-think-btn").classList.contains("hidden")');
    if (thinkAvailable) {
      await evalExpr('document.getElementById("story-think-btn").click(); 0');
      await sleep(80);
    }
    const innerVisible = await evalExpr('!document.getElementById("story-inner").classList.contains("hidden")');
    results.checks.innerThought = { thinkAvailable, innerVisible };
    await stepStory(60);
    await shot('story-22-dialogue-rel-inner');
    shotList('story-22-dialogue-rel-inner');

    // 推进到序章外部事件，先做一次有代价的选择
    await driveToStop();
    await clickChoice('把老渡拽进阴影');
    await driveToStop();
    const relBefore = await relState();
    await clickChoice('先问他是谁');
    await sleep(60);
    const relAfter = await relState();
    const toastNow = await evalExpr('(function(){ var t = document.getElementById("story-toast");' +
      ' return { text: t.textContent, visible: !t.classList.contains("hidden") }; })()');
    results.checks.relFeedback = { before: relBefore, after: relAfter, toast: toastNow };
    await stepStory(20);
    await shot('story-23-rel-feedback');
    shotList('story-23-rel-feedback');

    // 退出 → 菜单「继续」可用 → 恢复存档点
    await driveToStop();
    const savedNode = await evalExpr('storyMode.nodeId');
    await evalExpr('storyMode.onExit(); 0'); // 等价于确认退出 → backToMenu → refreshMenu
    await sleep(100);
    const menuAfterExit = await evalExpr('(function(){ var b = document.getElementById("menu-continue");' +
      ' return { disabled: b.disabled, desc: document.getElementById("menu-continue-desc").textContent,' +
      ' menuVisible: !document.getElementById("screen-menu").classList.contains("hidden"),' +
      ' resumeNode: storyMode.save.resume && storyMode.save.resume.nodeId }; })()');
    results.continueTest.menu = menuAfterExit;
    if (menuAfterExit.disabled || !menuAfterExit.resumeNode) throw new Error('退出后「继续」不可用：' + JSON.stringify(menuAfterExit));
    await evalExpr('document.getElementById("menu-continue").click(); 0');
    await sleep(120);
    results.continueTest.restored = await evalExpr('(function(){ return { active: storyMode.active,' +
      ' node: storyMode.nodeId, du: storyMode.relOf("du"), flags: Object.keys(storyMode.flags).length }; })()');
    results.continueTest.savedNode = savedNode;
    await evalExpr('storyMode.onExit(); 0');
    await sleep(100);

    /* ================= 4. 结局 01 · 灰烬归档 ================= */
    console.log('[4] 结局 01 灰烬归档');
    await resetStory();
    await driveToStop();
    await clickChoice('把老渡拽进阴影');
    await driveToStop();
    await clickChoice('先问他是谁');
    await driveToStop();
    await clickChoice('跟上老渡');
    await driveToStop();
    await clickChoice('绕过巡逻机');
    await driveToStop();
    await clickChoice('直接去幽灵墓地');
    await driveToStop();
    await clickChoice('直接去钟楼街区');
    await driveToStop();
    await clickChoice('签下回收协议');
    await driveToStop();
    const ash = await runSummary();
    results.scenarios.ash = ash;
    if (!ash.stats || ash.ending !== '灰烬归档') throw new Error('灰烬归档未达成：' + JSON.stringify(ash));
    await shot('story-24-ending-ash');
    shotList('story-24-ending-ash');

    /* ================= 5. 结局 02 · 铁锈黎明（关系 / 米拉 / 共存） ================= */
    console.log('[5] 结局 02 铁锈黎明');
    await resetStory();
    await driveToStop();
    await clickChoice('把老渡拽进阴影');
    await driveToStop();
    await clickChoice('先问他是谁');
    await driveToStop();
    await clickChoice('跟上老渡');
    await driveToStop();
    await clickChoice('绕过巡逻机');
    await driveToStop();
    await clickChoice('直接去幽灵墓地');
    await driveToStop();
    await clickChoice('调查 · 第九块无字铭牌');
    await driveToStop();
    await clickChoice('帮米拉把螺栓袋背上');
    await driveToStop();
    await clickChoice('拒绝，问她凭什么');
    await driveToStop();
    await clickChoice('问他为什么还活着');
    await driveToStop();
    await clickChoice('前往轨道空间站');
    await driveToStop();
    await clickChoice('沉默地接过钥匙');
    await driveToStop();
    await clickChoice('切断感应');
    await driveToStop();
    const dawnPre = await choiceState();
    await shot('story-25-final-choices');
    shotList('story-25-final-choices');
    await clickChoice('启动起爆器');
    await driveToStop();
    const dawn = await runSummary();
    results.scenarios.dawn = dawn;
    results.scenarios.dawn.lockedHints = dawnPre.filter((x) => x.indexOf('LOCKED') === 0);
    if (dawn.ending !== '铁锈黎明') throw new Error('铁锈黎明未达成：' + JSON.stringify(dawn));
    await shot('story-26-ending-dawn');
    shotList('story-26-ending-dawn');

    /* ================= 6. 结局 03 · 第十三个名字 ================= */
    console.log('[6] 结局 03 第十三个名字');
    await resetStory();
    await driveToStop();
    await clickChoice('把老渡拽进阴影');
    await driveToStop();
    await clickChoice('先问他是谁');
    await driveToStop();
    await clickChoice('跟上老渡');
    await driveToStop();
    await clickChoice('绕过巡逻机');
    await driveToStop();
    await clickChoice('直接去幽灵墓地');
    await driveToStop();
    await clickChoice('直接去钟楼街区');
    await driveToStop();
    await clickChoice('拒绝，问她凭什么');
    await driveToStop();
    await clickChoice('问他为什么还活着');
    await driveToStop();
    await clickChoice('前往轨道空间站');
    await driveToStop();
    await clickChoice('沉默地接过钥匙');
    await driveToStop();
    await clickChoice('切断感应');
    await driveToStop();
    const thirteenPre = await choiceState();
    const thirteenZero = await evalExpr('storyMode.relOf("zero")');
    await clickChoice('接过零的核');
    await driveToStop();
    const thirteen = await runSummary();
    results.scenarios.thirteen = thirteen;
    results.scenarios.thirteen.finalChoices = thirteenPre;
    results.scenarios.thirteen.zeroRel = thirteenZero;
    if (thirteen.ending !== '第十三个名字') throw new Error('第十三个名字未达成：' + JSON.stringify(thirteen));
    await shot('story-27-ending-thirteen');
    shotList('story-27-ending-thirteen');

    /* ================= 7. 结局 05 · 空白铭牌（白鸦和解线） ================= */
    console.log('[7] 结局 05 空白铭牌（关系触发的变体结局）');
    await resetStory();
    await driveToStop();
    await clickChoice('把老渡拽进阴影');
    await driveToStop();
    await clickChoice('问他：我为什么会忘'); // 延迟后果 #1 埋点
    await driveToStop();
    await clickChoice('跟上老渡');
    await driveToStop();
    await clickChoice('绕过巡逻机');
    await driveToStop();
    await clickChoice('追问第九号是谁'); // 延迟后果 #2 埋点
    await driveToStop();
    await clickChoice('调查 · 第九块无字铭牌');
    await driveToStop();
    await clickChoice('直接去钟楼街区');
    await driveToStop();
    await clickChoice('假装签字'); // 延迟后果 #3 埋点
    await driveToStop();
    await clickChoice('问他为什么还活着');
    await driveToStop();
    // 数据矩阵：终端两次 + 白鸦日志 + 提前说破姐姐真相
    for (let i = 0; i < 2; i++) {
      await clickChoice('再次接入终端');
      await driveToStop();
    }
    await clickChoice('读取白鸦的日志');
    await driveToStop();
    const reconcileEarly = await choiceState();
    results.checks.earlySisterOptionReconcile = reconcileEarly.filter((x) => x.indexOf('推到她面前') >= 0);
    await clickChoice('把那行手写推到她面前');
    await driveToStop(); // early_sister → o0
    await clickChoice('沉默地接过钥匙');
    await driveToStop();
    const reconcileBaiya = await evalExpr('storyMode.relOf("baiya")');
    await clickChoice('切断感应');
    await driveToStop();
    const reconcilePre = await choiceState();
    if (reconcileBaiya < 2) throw new Error('白鸦关系未达到 2：' + reconcileBaiya);
    const reconcileFinal = await evalExpr('(function(){ var s = storyMode; return {' +
      ' rel: Object.assign({}, s.rel), echoLog: s.echoLog.slice(), review: s.runReview.length, node: s.nodeId }; })()');
    results.scenarios.reconcile = {
      baiyaRel: reconcileBaiya,
      finalChoices: reconcilePre,
      preEnding: reconcileFinal,
    };
    // 走完和解节点
    await clickChoice('把空白铭牌递给她');
    await driveToStop();
    const reconcileEnd = await runSummary();
    results.scenarios.reconcile.ending = reconcileEnd.ending;
    results.scenarios.reconcile.rel = reconcileEnd.rel;
    results.scenarios.reconcile.echoLog = reconcileEnd.echoLog;
    results.scenarios.reconcile.stats = reconcileEnd.stats;
    if (reconcileEnd.ending !== '空白铭牌') throw new Error('空白铭牌结局未达成：' + JSON.stringify(reconcileEnd));
    await shot('story-28-ending-reconcile');
    shotList('story-28-ending-reconcile');

    /* ================= 8. 真结局 · 归零之后（提前识别 + Boss 战叙事） ================= */
    console.log('[8] 真结局 归零之后');
    await resetStory();
    await driveToStop();
    await clickChoice('把老渡拽进阴影'); // 序章外部事件
    await driveToStop();
    await clickChoice('先问他是谁'); // XII 刻痕改为事件后强制发现
    await driveToStop();
    await clickChoice('调查 · 锈蚀的日历牌');
    await driveToStop();
    await clickChoice('调查 · 冒热气的保温杯');
    await driveToStop();
    await clickChoice('跟上老渡');
    await driveToStop();
    await clickChoice('绕过巡逻机');
    await driveToStop();
    await clickChoice('追问第九号是谁');
    await driveToStop();
    await clickChoice('调查 · 第九块无字铭牌');
    await driveToStop();
    await clickChoice('帮米拉把螺栓袋背上');
    await driveToStop();
    // 提前识别选项：白鸦在拼一个人（需要 frag_serial）
    const baiyaChoices = await choiceState();
    results.checks.earlyBaiyaOption = baiyaChoices.filter((x) => x.indexOf('盯着她的目镜') >= 0);
    await clickChoice('盯着她的目镜，不签');
    await driveToStop();
    await clickChoice('亮出装甲内侧的刻痕'); // 提前识别：零的真相，并降低 Boss 初始耐久
    await driveToStop();
    // 数据矩阵：终端三次 + 白鸦日志
    for (let i = 0; i < 3; i++) {
      await clickChoice('再次接入终端');
      await driveToStop();
    }
    await clickChoice('读取白鸦的日志');
    await driveToStop();
    const earlyTruthCount = await evalExpr('storyMode.count("early_truth")');
    results.checks.earlyTruth = {
      count: earlyTruthCount,
      flags: await evalExpr('Object.keys(storyMode.flags).filter(function(k){ return k.indexOf("early_truth") === 0 && storyMode.flags[k]; })'),
    };
    const sisterOption = await choiceState();
    results.checks.earlySisterOption = sisterOption.filter((x) => x.indexOf('推到她面前') >= 0);
    await clickChoice('前往轨道空间站');
    await driveToStop();
    await clickChoice('沉默地接过钥匙');
    await driveToStop();
    await clickChoice('迎战零');
    await driveToStop();
    await shot('story-29-boss-card');
    shotList('story-29-boss-card');
    await startBattleFromCard();

    // 先打到第一句战吼出现，截图
    const barkChunk = await fightChunk(260, true);
    const barks = await evalExpr('storyMode.barkLog.slice()');
    results.checks.battleBarks = barks;
    if (barks.length === 0) throw new Error('Boss 战未触发战中台词');
    await shot('story-30-battle-bark');
    shotList('story-30-battle-bark');
    console.log('    战吼：' + barks.map((b) => b.who + '：' + b.text).join(' | '));

    // 打完剩余部分（若已经结束则直接继续）
    let battleFrames = barkChunk.frames;
    if (await evalExpr('storyMode.battleActive')) {
      battleFrames += await fightToEnd();
    } else {
      await sleep(150);
      await stepStory(4);
    }

    let bossAttempts = 1;
    let perf = await evalExpr('storyMode.hasFlag("perf_clean")');
    const bossHpLog = [await evalExpr('storyMode.lastBattle')];
    const bossLog = await evalExpr('(function(){ var s = storyMode; return {' +
      ' lastBattle: s.lastBattle, node: s.nodeId, hp: s.count("last_battle_hp"),' +
      ' wins: s.count("battles_won"), baiyaRel: s.relOf("baiya"), zeroRel: s.relOf("zero") }; })()');
    // 若完整度不足 60，测试脚本直接回到 Boss 节点重打（对应玩家可重开本轮）
    for (let attempt = 2; attempt <= 6 && !perf; attempt++) {
      console.log('    完整度不足，重打 Boss（第 ' + attempt + ' 次）');
      await evalExpr('storyMode.enterNode("b_zero"); 0');
      await sleep(60);
      await driveToStop();
      await startBattleFromCard();
      battleFrames += await fightToEnd();
      bossAttempts = attempt;
      bossHpLog.push(await evalExpr('storyMode.lastBattle'));
      perf = await evalExpr('storyMode.hasFlag("perf_clean")');
    }
    results.checks.bossHpLog = bossHpLog;
    if (!perf) throw new Error('Boss 战未能在 6 次内达成 ≥60% 完整度：' + JSON.stringify({ bossLog, bossHpLog }));

    await driveToStop();
    const finalChoices = await choiceState();
    results.checks.finalChoices = finalChoices;
    results.scenarios.trueBoss = {
      attempts: bossAttempts, frames: battleFrames,
      lastBattle: await evalExpr('storyMode.lastBattle'),
      baiyaRel: await evalExpr('storyMode.relOf("baiya")'),
      zeroRel: await evalExpr('storyMode.relOf("zero")'),
      winRelApplied: await evalExpr('storyMode.relOf("zero") >= 2'),
    };
    const trueIdx = await evalExpr('(function(){ const bs = Array.from(document.querySelectorAll("#story-choices .story-choice"));' +
      ' for (let i=0;i<bs.length;i++){ if (!bs[i].disabled && bs[i].textContent.indexOf("叫出她的名字") >= 0) return i; } return -1; })()');
    if (trueIdx < 0) throw new Error('真结局隐藏选项不可用：' + JSON.stringify(finalChoices));
    await shot('story-31-final-true-choice');
    shotList('story-31-final-true-choice');
    await clickChoice('叫出她的名字');
    await driveToStop();
    const trueRun = await runSummary();
    results.scenarios.true = trueRun;
    if (trueRun.ending !== '归零之后') throw new Error('真结局未达成：' + JSON.stringify(trueRun));
    await shot('story-32-ending-true');
    shotList('story-32-ending-true');

    /* ================= 9. 通关回顾 / 图鉴分页 / 档案 ================= */
    console.log('[9] 通关回顾与图鉴分页');
    await evalExpr('document.getElementById("ending-review").click(); 0');
    await sleep(200);
    const reviewInfo = await evalExpr('(function(){ var rows = document.querySelectorAll(".review-list .review-row");' +
      ' return { rows: rows.length, sample: Array.from(rows).slice(0, 4).map(function(r){ return r.textContent.replace(/\\s+/g," ").trim(); }),' +
      ' hasBattle: document.getElementById("story-modal-body").textContent.indexOf("【战斗】") >= 0,' +
      ' hasRel: document.getElementById("story-modal-body").textContent.indexOf("【关系】") >= 0,' +
      ' relLine: document.querySelector(".codex-body .codex-desc") ? document.querySelector(".codex-body .codex-desc").textContent : "" }; })()');
    results.checks.review = reviewInfo;
    if (reviewInfo.rows < 6 || !reviewInfo.hasRel) throw new Error('通关回顾不完整：' + JSON.stringify(reviewInfo));
    await shot('story-33-ending-review');
    shotList('story-33-ending-review');

    await evalExpr('document.querySelector(".codex-tab[data-tab=\\"fragments\\"]").click(); 0');
    await sleep(120);
    const fragPage1 = await evalExpr('(function(){ return { label: document.querySelector(".codex-page-label") ? document.querySelector(".codex-page-label").textContent : "",' +
      ' entries: document.querySelectorAll(".codex-entry").length, first: document.querySelector(".codex-entry") ? document.querySelector(".codex-entry").textContent.replace(/\\s+/g," ").trim().slice(0,80) : "" }; })()');
    results.checks.fragmentPage1 = fragPage1;
    await shot('story-34-codex-fragments-1');
    shotList('story-34-codex-fragments-1');
    const nextBtn = await evalExpr('(function(){ var b = document.querySelector(".codex-page-btn[data-dir=\\"1\\"]"); if (b) b.click(); return 0; })()');
    await sleep(120);
    const fragPage2 = await evalExpr('(function(){ return { label: document.querySelector(".codex-page-label") ? document.querySelector(".codex-page-label").textContent : "",' +
      ' entries: document.querySelectorAll(".codex-entry").length }; })()');
    results.checks.fragmentPage2 = fragPage2;
    await shot('story-35-codex-fragments-2');
    shotList('story-35-codex-fragments-2');
    if (!/第 2 \/ 3 页/.test(fragPage2.label)) throw new Error('图鉴分页未生效：' + JSON.stringify(fragPage2));

    await evalExpr('document.querySelector(".codex-tab[data-tab=\\"npcs\\"]").click(); 0');
    const npcInfo = await evalExpr('(function(){ var body = document.getElementById("story-modal-body");' +
      ' return { cards: body.querySelectorAll(".npc-entry").length, hasArc: body.textContent.indexOf("弧光") >= 0 }; })()');
    results.checks.npcArc = npcInfo;
    await evalExpr('document.querySelector(".codex-tab[data-tab=\\"endings\\"]").click(); 0');
    const endingCodex = await evalExpr('(function(){ return { text: document.getElementById("story-modal-body").innerText.slice(0, 500),' +
      ' unlocked: Object.keys(storyMode.save.endings).filter(function(k){ return storyMode.save.endings[k]; }) }; })()');
    results.checks.endingCodex = endingCodex;
    results.checks.save = JSON.parse(await evalExpr('localStorage.getItem("pixelmech_story_v1")'));
    await evalExpr('document.getElementById("story-modal-close").click(); 0');

    /* ================= 10. 对战逻辑回归（内部接口，不经过菜单） ================= */
    console.log('[10] 对战逻辑回归');
    await evalExpr('storyMode.exit(); 0');
    const versusInfo = await evalExpr('(function(){ var G = window.mechGame;' +
      ' G.startMatch("versus","normal","rooftop");' +
      ' var before = { mode: G.mode, roundsToWin: G.roundsToWin, p1: G.fighters[0].name, p2: G.fighters[1].name,' +
      '   running: G.running, stage: G.stage, rules: STAGE_RULES[G.stage] ? STAGE_RULES[G.stage].hud : null,' +
      '   ai: typeof AIController, stages: Object.keys(STAGE_RULES).length };' +
      ' for (var i=0;i<6;i++) G.update(1/60);' +
      ' return { before: before, phase: G.phase, fighters: G.fighters.length }; })()');
    results.checks.versus = versusInfo;
    if (versusInfo.before.mode !== 'versus' || versusInfo.before.roundsToWin !== 2) {
      throw new Error('对战模式内部接口失效：' + JSON.stringify(versusInfo));
    }
    if (versusInfo.before.stages !== 12) throw new Error('STAGE_RULES 地图数量异常：' + versusInfo.before.stages);
    const singleInfo = await evalExpr('(function(){ var G = window.mechGame; G.startMatch("single","hard","factory");' +
      ' return { mode: G.mode, roundsToWin: G.roundsToWin, stage: G.stage, running: G.running }; })()');
    results.checks.single = singleInfo;
    await evalExpr('window.mechGame.stop(); storyMode.exit(); 0');

    console.log(JSON.stringify(results, null, 2));
    console.log('SHOTS=' + shots);
  } catch (err) {
    console.error('VERIFY_FAILED:', err.message);
    process.exitCode = 1;
  } finally {
    try { if (ws) ws.close(); } catch (e) { /* ignore */ }
    try {
      cp.execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' });
    } catch (e) {
      try { child.kill(); } catch (e2) { /* ignore */ }
    }
    await sleep(300);
    try { fs.rmSync(PROFILE, { recursive: true, force: true }); } catch (e) { /* ignore */ }
    process.exit(process.exitCode || 0);
  }
})();
