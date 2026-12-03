/* 剧情保底 / 可推进性专项无头验证
 * 覆盖：难度选择 · 首次指引 · 打字机继续提示 · 交互高亮/锁定原因
 *       轻松第一战取胜 · 标准连败 3 次保底跳过 · 结局标注
 *       格挡窗口提示 · 自动格挡 · 暂停面板降低难度
 */
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9500 + Math.floor(Math.random() * 80);
const ROOT = 'F:\\wyb\\像素小游戏';
const URL = 'file:///F:/wyb/' + encodeURIComponent('像素小游戏') + '/index.html';
const SHOT_DIR = path.join(ROOT, '.screenshots');
// Chrome 用户目录放到系统临时盘：F 盘空间紧张时 Chrome 会启动失败
const PROFILE = path.join('C:\\Users\\win10\\AppData\\Local\\Temp', 'verify-bail-profile-' + Date.now());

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
        if (await evalExpr(expr)) return true;
        await sleep(120);
      }
      return false;
    }

    async function shot(name) {
      const r = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
      fs.writeFileSync(path.join(SHOT_DIR, name + '.png'), Buffer.from(r.data, 'base64'));
      shots++;
    }

    await waitFor('typeof storyMode !== "undefined" && typeof window.mechGame !== "undefined"');
    await sleep(400);
    await evalExpr('window.requestAnimationFrame = () => 0; 0');
    await evalExpr('localStorage.clear(); storyMode.save = storyMode.loadSave(); 0');

    const results = { checks: {}, easyBattle: {}, bailout: {}, assist: {}, screenshots: [] };
    const mark = (name) => results.screenshots.push(name + '.png');

    /* ---------------- 通用驱动 ---------------- */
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
    async function clickChoice(keyword) {
      const idx = await evalExpr('(function(){ const bs = Array.from(document.querySelectorAll("#story-choices .story-choice"));' +
        ' const k = ' + JSON.stringify(keyword) + ';' +
        ' for (let i=0;i<bs.length;i++){ if (!bs[i].disabled && bs[i].textContent.indexOf(k) >= 0) return i; } return -1; })()');
      if (idx < 0) {
        const list = await evalExpr('Array.from(document.querySelectorAll("#story-choices .story-choice")).map(function(b){return b.textContent.replace(/\\s+/g," ").trim();})');
        throw new Error('找不到可点击选项：' + keyword + '\n可用：' + JSON.stringify(list));
      }
      await evalExpr('document.querySelectorAll("#story-choices .story-choice")[' + idx + '].click(); 0');
      await sleep(25);
    }
    async function startBattleFromCard() {
      const st = await storyState();
      if (st !== 'card') throw new Error('战斗卡片未出现：' + st);
      await evalExpr('window.__bailAI = new AIController("hard"); 0');
      await evalExpr('document.getElementById("battle-start").click(); 0');
      await sleep(120);
    }
    async function fightChunk(maxFrames) {
      return evalExpr('(function(){ var G = window.mechGame, S = storyMode;' +
        ' if (!window.__bailAI) window.__bailAI = new AIController("hard");' +
        ' G.playerControls = function(i){' +
        '   if (i === 0) {' +
        '     var me = this.fighters[0], en = this.fighters[1];' +
        '     var c = window.__bailAI.update(1/60, me, en, this);' +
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
        ' }' +
        ' G.render(); return { frames: n, active: S.battleActive }; })()');
    }
    async function fightToEnd() {
      let total = 0;
      for (let i = 0; i < 14; i++) {
        const r = await fightChunk(400);
        total += r.frames;
        if (!r.active) break;
      }
      if (await evalExpr('storyMode.battleActive')) throw new Error('战斗未在限定帧内结束');
      await sleep(120);
      await stepStory(4);
      return total;
    }
    async function forceLoss() {
      return evalExpr('(function(){ var G = window.mechGame, S = storyMode;' +
        ' G.fighters[0].applyDamage(G, 500, { dir: 1, spark: "#fff" });' +
        ' for (var i = 0; i < 300; i++) { G.update(1/60); S.updateBattle(1/60); if (!S.battleActive) break; }' +
        ' return { active: S.battleActive, bail: !document.getElementById("story-bail").classList.contains("hidden"),' +
        '   defeat: !document.getElementById("story-defeat").classList.contains("hidden"),' +
        '   defeatCode: document.getElementById("defeat-code").textContent, defeatLeft: S.defeatTimer,' +
        '   node: S.nodeId, streak: S.lossStreak }; })()');
    }
    async function routeToPatrolBattle() {
      await driveToStop();
      await clickChoice('把老渡拽进阴影');
      await driveToStop();
      await clickChoice('先问他是谁');
      await driveToStop();
      await clickChoice('跟上老渡');
      await driveToStop();
      await clickChoice('拆掉巡逻机');
      await driveToStop();
    }

    /* ================= 1. 难度选择 ================= */
    console.log('[1] 难度选择');
    await evalExpr('storyMode.exit(); document.getElementById("screen-menu").classList.remove("hidden"); 0');
    await evalExpr('document.getElementById("menu-start").click(); 0');
    await sleep(150);
    const diffUi = await evalExpr('(function(){ var d = document.getElementById("screen-diff");' +
      ' return { visible: !d.classList.contains("hidden"),' +
      '   easy: document.getElementById("diff-easy").textContent.trim(),' +
      '   standard: document.getElementById("diff-standard").textContent.trim(),' +
      '   note: d.querySelector(".diff-note").textContent.replace(/\\s+/g," ").trim() }; })()');
    results.checks.difficultyUi = diffUi;
    if (!diffUi.visible) throw new Error('难度选择弹层未出现');
    await shot('story-40-difficulty');
    mark('story-40-difficulty');

    /* ================= 2. 首次指引 ================= */
    console.log('[2] 首次操作指引');
    await evalExpr('document.getElementById("diff-easy").click(); 0');
    await sleep(200);
    const guide = await evalExpr('(function(){ return { visible: !document.getElementById("story-guide").classList.contains("hidden"),' +
      ' stored: localStorage.getItem(storyMode.guideKey),' +
      ' difficulty: storyMode.difficulty, chip: document.getElementById("story-difficulty").textContent }; })()');
    results.checks.guide = guide;
    if (!guide.visible || guide.difficulty !== 'easy') throw new Error('轻松开档或指引缺失：' + JSON.stringify(guide));
    await shot('story-41-guide');
    mark('story-41-guide');
    await evalExpr('document.getElementById("guide-close").click(); 0');
    await sleep(100);
    const guideClosed = await evalExpr('(function(){ return { visible: !document.getElementById("story-guide").classList.contains("hidden"),' +
      ' stored: localStorage.getItem(storyMode.guideKey) }; })()');
    results.checks.guideClosed = guideClosed;
    if (guideClosed.visible || guideClosed.stored !== '1') throw new Error('指引未正确关闭 / 未写入 localStorage');

    /* ================= 3. 打字机 + 继续提示 ================= */
    console.log('[3] 打字机与继续提示');
    await evalExpr('storyMode.hideChapterCard(); 0');
    await sleep(50);
    const typingBefore = await evalExpr('(function(){ return { typing: storyMode.typing,' +
      ' hint: !document.getElementById("story-typing-hint").classList.contains("hidden"),' +
      ' nextHidden: document.getElementById("story-next").classList.contains("hidden"),' +
      ' text: document.getElementById("story-text").textContent.length }; })()');
    await evalExpr('document.getElementById("screen-story").click(); 0');
    await sleep(30);
    const typingAfter = await evalExpr('(function(){ return { typing: storyMode.typing,' +
      ' hint: !document.getElementById("story-typing-hint").classList.contains("hidden"),' +
      ' nextHidden: document.getElementById("story-next").classList.contains("hidden"),' +
      ' full: document.getElementById("story-text").textContent.length === storyMode.fullText.length }; })()');
    results.checks.typing = { before: typingBefore, after: typingAfter };
    if (!typingBefore.hint || !typingBefore.nextHidden) throw new Error('打字中提示不正确：' + JSON.stringify(typingBefore));
    if (typingAfter.typing || typingAfter.hint || typingAfter.nextHidden || !typingAfter.full) {
      throw new Error('点击未补全文本 / 继续指示未出现：' + JSON.stringify(typingAfter));
    }
    await shot('story-42-typing-continue');
    mark('story-42-typing-continue');

    /* ================= 4. 交互高亮 / 锁定原因 ================= */
    console.log('[4] 交互高亮与锁定原因');
    await driveToStop();
    const choiceUi = await evalExpr('(function(){ var b = document.querySelector("#story-choices .story-choice");' +
      ' var lock = storyMode.makeChoiceButton({ kind:"choice", ok:false, text:"测试锁定项", lockedHint:"需要前置线索", cls:"locked", marker:"×" });' +
      ' document.getElementById("story-choices").appendChild(lock);' +
      ' var s = getComputedStyle(b), l = getComputedStyle(lock);' +
      ' var out = { count: document.querySelectorAll("#story-choices .story-choice").length,' +
      '   pointer: s.cursor, border: s.borderTopColor, glow: s.boxShadow,' +
      '   lockedCursor: l.cursor, lockedHint: lock.querySelector(".choice-lock") ? lock.querySelector(".choice-lock").textContent : "",' +
      '   lockedDisabled: lock.disabled };' +
      ' lock.remove(); return out; })()');
    results.checks.choiceUi = choiceUi;
    if (choiceUi.pointer !== 'pointer' || choiceUi.lockedCursor !== 'not-allowed' ||
        !choiceUi.lockedHint || !choiceUi.lockedDisabled) {
      throw new Error('交互高亮 / 锁定原因未生效：' + JSON.stringify(choiceUi));
    }

    /* ================= 5. 轻松模式第一战 ================= */
    console.log('[5] 轻松模式第一战（遗迹工厂巡逻机）');
    await evalExpr('storyMode.toggleAutoBlock(); 0');
    await clickChoice('把老渡拽进阴影');
    await driveToStop();
    await clickChoice('先问他是谁');
    await driveToStop();
    await clickChoice('跟上老渡');
    await driveToStop();
    await clickChoice('拆掉巡逻机');
    await driveToStop();
    const easyCard = await evalExpr('(function(){ return { visible: !document.getElementById("story-battle-card").classList.contains("hidden"),' +
      ' stage: document.getElementById("battle-stage").textContent,' +
      ' intro: document.getElementById("battle-intro").textContent.replace(/\\s+/g," ").trim() }; })()');
    results.easyBattle.card = easyCard;
    if (!/轻松/.test(easyCard.stage)) throw new Error('战斗卡未标注轻松：' + JSON.stringify(easyCard));
    await startBattleFromCard();
    const easyStart = await evalExpr('(function(){ var G = window.mechGame; return { enemyHp: G.fighters[1].hp,' +
      ' easy: !!G.storyBattle.easy, aiThink: G.ai.cfg.think, autoBlock: !!G.storyBattle.autoBlock }; })()');
    results.easyBattle.start = easyStart;
    if (easyStart.enemyHp !== 75 || !easyStart.easy) throw new Error('轻松参数未生效：' + JSON.stringify(easyStart));
    const parrySeenEasy = await evalExpr('window.mechGame.parrySeen');
    results.easyBattle.parrySeenDuringFight = parrySeenEasy;
    const easyFrames = await fightToEnd();
    const easyEnd = await evalExpr('(function(){ var S = storyMode; return { win: !!(S.lastBattle && S.lastBattle.win),' +
      ' hp: S.lastBattle ? S.lastBattle.hp : -1, node: S.nodeId, losses: S.count("battles_lost") }; })()');
    results.easyBattle.result = { frames: easyFrames, ...easyEnd };
    if (!easyEnd.win) throw new Error('轻松模式第一战未取胜：' + JSON.stringify(easyEnd));
    await shot('story-43-easy-victory');
    mark('story-43-easy-victory');

    /* ================= 6. 标准连败 3 次 → 保底跳过 ================= */
    console.log('[6] 标准连败 3 次 → 保底跳过');
    await evalExpr('storyMode.start("standard"); 0');
    await sleep(100);
    if (await evalExpr('!document.getElementById("story-guide").classList.contains("hidden")')) {
      throw new Error('指引应只出现一次');
    }
    await routeToPatrolBattle();
    await startBattleFromCard();
    let loss = await forceLoss();
    results.bailout.loss1 = loss;
    if (loss.node !== 'f_retry') throw new Error('第一败后未进入战败剧情：' + JSON.stringify(loss));
    if (!loss.defeat || loss.defeatLeft <= 0) throw new Error('战败后未出现失败节拍：' + JSON.stringify(loss));
    await stepStory(30); // 1.5 秒：黑屏上出现第一句沉默
    const beat = await evalExpr('(function(){ return { visible: !document.getElementById("story-defeat").classList.contains("hidden"),' +
      ' text: document.getElementById("defeat-text").textContent, timer: storyMode.defeatTimer,' +
      ' node: storyMode.nodeId, hint: !document.getElementById("defeat-hint").classList.contains("hidden") }; })()');
    results.defeatBeat = beat;
    if (!beat.visible || !beat.text || beat.node !== 'f_retry') {
      throw new Error('战败节拍未按预期播放：' + JSON.stringify(beat));
    }
    await sleep(650); // 等 CSS 淡入结束，截图确认黑屏真正盖住整层
    await shot('story-44b-defeat');
    mark('story-44b-defeat');
    if (beat.hint) throw new Error('跳过提示出现得过早');
    await evalExpr('document.getElementById("screen-story").click(); 0');
    await sleep(40);
    const beatSkipped = await evalExpr('(function(){ return { hidden: document.getElementById("story-defeat").classList.contains("hidden"),' +
      ' timer: storyMode.defeatTimer, node: storyMode.nodeId }; })()');
    results.defeatBeat.skipped = beatSkipped;
    if (!beatSkipped.hidden || beatSkipped.timer !== 0) {
      throw new Error('点击未能跳过战败节拍：' + JSON.stringify(beatSkipped));
    }
    await driveToStop();
    await clickChoice('再拆一次巡逻机');
    await driveToStop();
    await startBattleFromCard();
    loss = await forceLoss();
    results.bailout.loss2 = loss;
    await driveToStop();
    await clickChoice('再拆一次巡逻机');
    await driveToStop();
    await startBattleFromCard();
    loss = await forceLoss();
    results.bailout.loss3 = loss;
    if (!loss.bail) throw new Error('连败 3 次后保底面板未出现：' + JSON.stringify(loss));
    const bailUi = await evalExpr('(function(){ return { text: document.getElementById("bail-text").textContent.replace(/\\s+/g," ").trim(),' +
      ' skip: document.getElementById("bail-skip").textContent.trim(),' +
      ' retry: document.getElementById("bail-retry").textContent.trim() }; })()');
    results.bailout.ui = bailUi;
    await shot('story-44-bailout');
    mark('story-44-bailout');

    await evalExpr('document.getElementById("bail-skip").click(); 0');
    await sleep(80);
    const afterSkip = await evalExpr('(function(){ var S = storyMode; return { node: S.nodeId,' +
      ' bailExit: S.bailExit, flag: S.hasFlag("bail_b_patrol"), total: S.count("bail_total"),' +
      ' review: S.runReview.filter(function(r){ return r.text.indexOf("保底") >= 0; }).length }; })()');
    results.bailout.afterSkip = afterSkip;
    if (!afterSkip.flag || afterSkip.node !== 'f_retry' || afterSkip.total !== 1) {
      throw new Error('保底跳过未正确落盘：' + JSON.stringify(afterSkip));
    }
    await driveToStop();
    const bailChoices = await evalExpr('Array.from(document.querySelectorAll("#story-choices .story-choice")).map(function(b){ return b.textContent.replace(/\\s+/g," ").trim(); })');
    results.bailout.choices = bailChoices;
    await shot('story-45-bail-exit');
    mark('story-45-bail-exit');
    if (bailChoices.length !== 1 || bailChoices[0].indexOf('带着残损机体') < 0) {
      throw new Error('保底跳过后未给出主线继续按钮：' + JSON.stringify(bailChoices));
    }
    await clickChoice('带着残损机体');
    await driveToStop();
    const continued = await evalExpr('(function(){ return { node: storyMode.nodeId, flag: storyMode.hasFlag("bail_b_patrol"),' +
      ' chapter: storyMode.chapterText }; })()');
    results.bailout.continued = continued;
    if (continued.node !== 'f1') throw new Error('保底跳过后未推进到下一章：' + JSON.stringify(continued));

    /* ================= 7. 结局标注 ================= */
    console.log('[7] 结局演出标注');
    await evalExpr('storyMode.showEnding("ash"); 0');
    await sleep(60);
    const bailEnd = await evalExpr('(function(){ var t=document.getElementById("ending-stats").textContent;' +
      ' return { stats: t,' +
      ' hasBail: t.indexOf("本局借过频道") >= 0,' +
      ' hasWarning: (t.match(/⚠/g)||[]).length > 0,' +
      ' saveBails: storyMode.save.lastBails }; })()');
    results.bailout.ending = bailEnd;
    if (!bailEnd.hasBail || bailEnd.hasWarning || bailEnd.saveBails !== 1) throw new Error('结局未中性标注保底：' + JSON.stringify(bailEnd));
    await evalExpr('document.getElementById("ending-review").click(); 0');
    await sleep(160);
    const bailReview = await evalExpr('(function(){ return { rows: document.querySelectorAll(".review-list .review-row").length,' +
      ' text: document.getElementById("story-modal-body").textContent, hasBail: document.getElementById("story-modal-body").textContent.indexOf("【保底】") >= 0 }; })()');
    results.bailout.review = { rows: bailReview.rows, hasBail: bailReview.hasBail };
    if (!bailReview.hasBail) throw new Error('通关回顾未标注保底');
    await shot('story-46-ending-bail');
    mark('story-46-ending-bail');
    await evalExpr('document.getElementById("story-modal-close").click(); 0');

    /* ================= 8. 格挡窗口 / 自动格挡 / 暂停降难度 ================= */
    console.log('[8] 格挡窗口 + 自动格挡 + 暂停面板');
    await evalExpr('storyMode.start("standard"); storyMode.enterNode("b_patrol"); 0');
    await sleep(80);
    await driveToStop();
    await startBattleFromCard();
    await evalExpr('(function(){ var G = window.mechGame; for (var i=0;i<120 && G.phase!=="fight";i++) G.update(1/60); return G.phase; })()');
    const battlePhase = await evalExpr('window.mechGame.phase');
    if (battlePhase !== 'fight') throw new Error('战斗未进入 fight 阶段：' + battlePhase);

    // 暂停面板：自动格挡开关
    await evalExpr('document.getElementById("btn-autoblock").click(); 0');
    await sleep(60);
    const autoOn = await evalExpr('(function(){ var G = window.mechGame; return { auto: storyMode.autoBlock,' +
      ' battleAuto: !!G.storyBattle.autoBlock, label: document.getElementById("btn-autoblock").textContent,' +
      ' easyLabel: document.getElementById("btn-easy").textContent,' +
      ' easyHidden: document.getElementById("btn-easy").classList.contains("hidden") }; })()');
    results.assist.autoBlockOn = autoOn;
    if (!autoOn.auto || !autoOn.battleAuto || !/开/.test(autoOn.label) || autoOn.easyHidden) {
      throw new Error('自动格挡开关未生效：' + JSON.stringify(autoOn));
    }

    // 制造一次敌方近战威胁，验证窗口提示 + 自动格挡确实按下
    const windowInfo = await evalExpr('(function(){ var G = window.mechGame;' +
      ' G.fighters[1].x = G.fighters[0].x + 40;' +
      ' G.fighters[1].meleeTimer = G.fighters[1].stats.meleeTotal;' +
      ' G.fighters[1].airMelee = false;' +
      ' var before = G.parryWindow;' +
      ' G.fighters[0].blocking = false;' +
      ' G.update(1/60);' +
      ' var w = G.computeParryWindow(); G.parryWindow = w; G.render();' +
      ' return { before: before, window: w, blocking: G.fighters[0].blocking,' +
      '   blockTime: G.fighters[0].blockTime, seen: G.parrySeen }; })()');
    results.assist.blockWindow = windowInfo;
    if (!(windowInfo.window > 0) || !windowInfo.blocking) {
      throw new Error('格挡窗口 / 自动格挡未生效：' + JSON.stringify(windowInfo));
    }
    await shot('story-47-block-window');
    mark('story-47-block-window');

    // 暂停面板截图（含自动格挡 / 降低难度）
    await evalExpr('document.getElementById("screen-pause").classList.remove("hidden"); 0');
    await sleep(60);
    await shot('story-48-pause-assist');
    mark('story-48-pause-assist');
    await evalExpr('document.getElementById("screen-pause").classList.add("hidden"); 0');

    // 暂停面板降低难度：只影响本场
    const lower = await evalExpr('(function(){ var G = window.mechGame;' +
      ' var enemyHpBefore = G.fighters[1].hp;' +
      ' document.getElementById("btn-easy").click();' +
      ' return { ok: !!G.storyBattle.easy, enemyHpBefore: enemyHpBefore, enemyHpAfter: G.fighters[1].hp,' +
      '   runDifficulty: storyMode.difficulty, label: document.getElementById("btn-easy").textContent,' +
      '   disabled: document.getElementById("btn-easy").disabled }; })()');
    results.assist.lowerDifficulty = lower;
    if (!lower.ok || lower.runDifficulty !== 'standard') throw new Error('暂停降难度未即时生效：' + JSON.stringify(lower));

    // 必杀就绪提示：把能量拉满后推进一帧
    await evalExpr('(function(){ var G = window.mechGame; G.fighters[0].energy = 100; G.fighters[0].superCd = 0;' +
      ' storyMode.updateBattle(1/60); return 0; })()');
    const ready = await evalExpr('!document.getElementById("battle-ready").classList.contains("hidden")');
    results.assist.superReady = ready;
    await shot('story-49-super-ready');
    mark('story-49-super-ready');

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
