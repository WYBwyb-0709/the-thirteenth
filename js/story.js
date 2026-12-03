/* 剧情模式演出引擎：Canvas 场景 + 打字机对话 + 选项/旗标 + 战斗衔接 + 档案存档 */
const STORY_SAVE_KEY = 'pixelmech_story_v1';

/* ---------------- 像素头像（64×64 程序化绘制） ---------------- */
const STORY_PORTRAITS = (() => {
  function r(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }

  function drawAzure(c) {
    c.fillStyle = 'rgba(79,243,255,.10)';
    c.fillRect(8, 6, 48, 54);
    r(c, 6, 50, 52, 12, '#122a63');
    r(c, 8, 47, 48, 11, '#21439c');
    r(c, 10, 47, 44, 3, '#92a8d8');
    r(c, 26, 42, 12, 12, '#122a63');
    r(c, 14, 14, 36, 32, '#122a63');
    r(c, 16, 12, 32, 32, '#2f6dff');
    r(c, 12, 20, 8, 20, '#21439c');
    r(c, 44, 20, 8, 20, '#21439c');
    r(c, 30, 4, 4, 12, '#9dcaff');
    r(c, 27, 8, 10, 4, '#92a8d8');
    r(c, 18, 24, 28, 8, '#05091b');
    r(c, 20, 25, 24, 6, '#4ff3ff');
    r(c, 21, 26, 10, 2, '#eaf4ff');
    r(c, 20, 34, 24, 10, '#21439c');
    r(c, 22, 38, 20, 3, '#05091b');
    r(c, 24, 40, 16, 2, '#92a8d8');
    r(c, 16, 36, 4, 6, '#92a8d8');
    r(c, 44, 36, 4, 6, '#92a8d8');
    r(c, 46, 6, 2, 14, '#9dcaff');
    r(c, 48, 4, 3, 3, '#ffe066');
    r(c, 47, 31, 2, 6, '#ffe066');
  }

  function drawDu(c) {
    c.fillStyle = 'rgba(255,210,120,.10)';
    c.fillRect(2, 8, 60, 52);
    r(c, 10, 46, 44, 18, '#39434f');
    r(c, 14, 48, 6, 16, '#7d8a98');
    r(c, 42, 48, 6, 16, '#7d8a98');
    r(c, 30, 54, 8, 10, '#232a33');
    r(c, 20, 14, 24, 22, '#e0b98f');
    r(c, 22, 18, 4, 2, '#1a1a22');
    r(c, 36, 18, 4, 2, '#1a1a22');
    r(c, 26, 22, 12, 2, '#c99f78');
    r(c, 18, 10, 28, 8, '#c9c9d4');
    r(c, 16, 16, 5, 8, '#c9c9d4');
    r(c, 45, 16, 4, 8, '#c9c9d4');
    r(c, 20, 30, 24, 8, '#d8d8e2');
    r(c, 24, 30, 16, 2, '#b9b9c4');
    r(c, 30, 34, 4, 3, '#a8654f');
    r(c, 10, 24, 6, 10, '#39434f');
    r(c, 50, 45, 8, 8, '#7d8a98');
    r(c, 51, 46, 6, 2, '#c3ccdd');
    r(c, 53, 41, 2, 3, '#ffd79a');
    r(c, 55, 38, 2, 3, '#ffd79a');
    r(c, 57, 35, 1, 2, '#ffd79a');
    r(c, 4, 40, 7, 9, '#2b333c');
    r(c, 2, 42, 4, 5, '#ffd79a');
    r(c, 12, 50, 4, 4, '#232a33');
    r(c, 20, 56, 3, 3, '#232a33');
  }

  function drawBaiya(c) {
    c.fillStyle = 'rgba(255,77,94,.10)';
    c.fillRect(6, 4, 52, 56);
    r(c, 10, 46, 44, 18, '#1a2233');
    r(c, 14, 10, 36, 38, '#dfe6f2');
    r(c, 8, 16, 8, 28, '#c3ccdd');
    r(c, 48, 16, 7, 26, '#c3ccdd');
    r(c, 20, 18, 24, 23, '#0b1120');
    r(c, 15, 44, 34, 4, '#dfe6f2');
    r(c, 32, 24, 10, 7, '#ff4d5e');
    r(c, 34, 26, 6, 3, '#ffd6da');
    r(c, 42, 25, 6, 2, '#8a94a6');
    r(c, 20, 34, 24, 8, '#dfe6f2');
    r(c, 22, 36, 20, 2, '#8a94a6');
    r(c, 24, 48, 8, 2, '#ff4d5e');
    r(c, 27, 45, 2, 8, '#ff4d5e');
    r(c, 48, 44, 8, 18, '#8a94a6');
    r(c, 50, 48, 4, 4, '#ff4d5e');
    r(c, 50, 56, 4, 3, '#ff4d5e');
    r(c, 12, 30, 4, 10, '#dfe6f2');
  }

  function drawZero(c) {
    c.fillStyle = 'rgba(255,77,94,.12)';
    c.fillRect(8, 4, 50, 56);
    r(c, 8, 50, 48, 12, '#1d050b');
    r(c, 10, 47, 44, 10, '#5a1022');
    r(c, 26, 42, 12, 12, '#1d050b');
    r(c, 16, 14, 32, 32, '#5a1022');
    r(c, 18, 12, 28, 30, '#b32633');
    r(c, 14, 18, 6, 18, '#5a1022');
    r(c, 46, 18, 6, 18, '#5a1022');
    r(c, 22, 22, 20, 7, '#1d050b');
    r(c, 24, 23, 14, 5, '#ff4d5e');
    r(c, 26, 24, 5, 3, '#ffd6da');
    r(c, 20, 38, 24, 8, '#1d050b');
    r(c, 24, 40, 2, 5, '#ffb59f');
    r(c, 30, 40, 2, 5, '#ffb59f');
    r(c, 36, 40, 2, 5, '#ffb59f');
    r(c, 46, 6, 2, 16, '#8a94a6');
    r(c, 47, 4, 3, 3, '#ff4d5e');
    r(c, 24, 14, 2, 8, '#1d050b');
    r(c, 34, 18, 2, 9, '#1d050b');
    r(c, 28, 30, 2, 5, '#1d050b');
    r(c, 12, 40, 3, 12, '#5a1022');
    r(c, 16, 16, 4, 4, '#ffb59f');
    r(c, 40, 34, 3, 2, '#ffe066');
  }

  function drawMira(c) {
    c.fillStyle = 'rgba(63,224,192,.10)';
    c.fillRect(4, 8, 56, 52);
    r(c, 18, 12, 28, 12, '#6b4a30');
    r(c, 16, 16, 6, 10, '#6b4a30');
    r(c, 44, 14, 4, 10, '#6b4a30');
    r(c, 20, 18, 24, 20, '#f0c8a0');
    r(c, 16, 20, 32, 5, '#c8d4e6');
    r(c, 21, 19, 9, 9, '#7fe9ff');
    r(c, 35, 19, 9, 9, '#7fe9ff');
    r(c, 22, 20, 3, 3, '#eaf4ff');
    r(c, 36, 20, 3, 3, '#eaf4ff');
    r(c, 20, 20, 2, 9, '#3b4a63');
    r(c, 34, 20, 2, 9, '#3b4a63');
    r(c, 28, 30, 8, 2, '#a8654f');
    r(c, 30, 31, 4, 2, '#8a4a3a');
    r(c, 18, 42, 30, 7, '#3fe0c0');
    r(c, 46, 44, 4, 12, '#2fb89f');
    r(c, 20, 48, 24, 14, '#4a5a68');
    r(c, 44, 38, 12, 22, '#d07a3a');
    r(c, 46, 40, 8, 3, '#e89a58');
    r(c, 22, 48, 4, 12, '#2b333c');
    r(c, 34, 48, 8, 6, '#cfd6e0');
    r(c, 36, 49, 4, 2, '#8a94a6');
    r(c, 12, 46, 6, 4, '#f0c8a0');
  }

  function drawEcho(c) {
    for (let y = 4; y < 62; y += 4) {
      c.fillStyle = y % 8 === 0 ? 'rgba(199,182,255,.14)' : 'rgba(108,92,231,.10)';
      c.fillRect(4, y, 56, 1);
    }
    r(c, 20, 18, 28, 22, '#6c5ce7');
    r(c, 17, 20, 7, 12, '#8a7cf0');
    r(c, 47, 20, 8, 10, '#8a7cf0');
    r(c, 24, 14, 16, 6, '#b9a6ff');
    r(c, 30, 24, 7, 7, '#eaf4ff');
    r(c, 32, 25, 3, 3, '#6c5ce7');
    r(c, 44, 28, 10, 4, '#b9a6ff');
    r(c, 50, 32, 4, 3, '#b9a6ff');
    r(c, 26, 38, 16, 4, '#8a7cf0');
    r(c, 54, 14, 4, 2, '#eaf4ff');
    r(c, 58, 18, 2, 6, '#b9a6ff');
    r(c, 10, 34, 5, 2, '#b9a6ff');
    r(c, 8, 42, 9, 2, '#6c5ce7');
    r(c, 32, 8, 2, 8, '#eaf4ff');
    r(c, 34, 4, 1, 4, '#b9a6ff');
  }

  // 已过审角色优先使用 art/portraits.js 的新版立绘（老渡 / 白鸦 / 拾叁 / 米拉 / 零）；
  // 若 PortraitArt 未加载（如直接打开 story.js 调试），回退到本文件内的旧版。
  // 第三个参数是可选的台词情绪（neutral / tense / break），旧版绘制函数会忽略它。
  const pick = (id, fallback) => (typeof PortraitArt !== 'undefined' && PortraitArt.has(id))
    ? (c, em) => PortraitArt.drawers[id](c, em || 'neutral') : fallback;
  const newDu = pick('du', drawDu);
  const newBaiya = pick('baiya', drawBaiya);
  const newYou = pick('you', drawAzure);
  const newMira = pick('mira', drawMira);
  const newZero = pick('zero', drawZero);

  return {
    azure: newYou, du: newDu, baiya: newBaiya, mira: newMira, zero: newZero,
    echo: drawEcho,
  };
})();

class StoryMode {
  constructor(game) {
    this.game = game;
    this.active = false;
    this.battleActive = false;
    this.node = null;
    this.nodeId = '';
    this.lines = [];
    this.lineIndex = 0;
    this.fullText = '';
    this.shown = 0;
    this.charTime = 0;
    this.typing = false;
    this.afterLines = null;
    this.nodeDone = false;
    this.choicesVisible = false;
    this.cardVisible = false;
    this.endingShown = false;
    this.stage = 'rooftop';
    this.portraitId = null;
    this.time = 0;
    this.advanceLock = 0;
    this.chapterHold = false;
    this.flags = {};
    this.counts = {};
    this.eggs = {};
    this.used = new Set();
    this.log = [];
    this.lastBattle = null;
    this.rel = { du: 0, mira: 0, baiya: 0, zero: 0, echo: 0 };
    this.runReview = [];
    this.echoLog = [];
    this.barkLog = [];
    this.barkState = { seen: {}, timer: 0 };
    this.chapterText = '';
    this.chapterCardTimer = 0;
    this.thinkText = '';
    this.innerOn = false;
    this.codexPage = 0;
    // 保底系统：难度 / 连败计数 / 保底跳过记录 / 自动格挡
    this.difficulty = 'standard';
    this.lossStreak = 0;
    this.bailouts = [];
    this.autoBlock = false;
    this.battleEasy = false;
    this.bailExit = null;
    this.bailNode = null;
    this.bailNodeId = '';
    // 战败节拍：非保底战败先黑屏 6–8 秒，再回到 retry 台词
    this.defeatTimer = 0;
    this.defeatDuration = 0;
    this.defeatBoss = false;
    this.guideKey = 'pixelmech_story_guide_v2';
    this.save = this.loadSave();
    this.toastTimer = null;
    this.pcard = null;

    this.els = {
      screen: document.getElementById('screen-story'),
      chapter: document.getElementById('story-chapter'),
      stage: document.getElementById('story-stage'),
      progress: document.getElementById('story-progress'),
      dialogue: document.getElementById('story-dialogue'),
      portraitFrame: document.getElementById('story-portrait-frame'),
      portrait: document.getElementById('story-portrait'),
      speaker: document.getElementById('story-speaker'),
      role: document.getElementById('story-role'),
      text: document.getElementById('story-text'),
      choices: document.getElementById('story-choices'),
      next: document.getElementById('story-next'),
      signal: document.getElementById('story-signal'),
      battleCard: document.getElementById('story-battle-card'),
      battleTag: document.getElementById('battle-tag'),
      battleTitle: document.getElementById('battle-title'),
      battleStage: document.getElementById('battle-stage'),
      battleIntro: document.getElementById('battle-intro'),
      battleStart: document.getElementById('battle-start'),
      battleSkip: document.getElementById('battle-skip'),
      toast: document.getElementById('story-toast'),
      endScreen: document.getElementById('screen-story-end'),
      endingCanvas: document.getElementById('ending-canvas'),
      endingCode: document.getElementById('ending-code'),
      endingName: document.getElementById('ending-name'),
      endingSub: document.getElementById('ending-sub'),
      endingQuote: document.getElementById('ending-quote'),
      endingDesc: document.getElementById('ending-desc'),
      endingStats: document.getElementById('ending-stats'),
      modal: document.getElementById('story-modal'),
      modalBody: document.getElementById('story-modal-body'),
      confirm: document.getElementById('story-confirm'),
      confirmTitle: document.getElementById('confirm-title'),
      confirmText: document.getElementById('confirm-text'),
      confirmOk: document.getElementById('confirm-exit'),
      confirmCancel: document.getElementById('confirm-cancel'),
      rel: document.getElementById('story-rel'),
      chapterCard: document.getElementById('story-chapter-card'),
      chapterEn: document.getElementById('chapter-card-en'),
      chapterTitle: document.getElementById('chapter-card-title'),
      chapterNote: document.getElementById('chapter-card-note'),
      thinkBtn: document.getElementById('story-think-btn'),
      inner: document.getElementById('story-inner'),
      bark: document.getElementById('battle-bark'),
      barkName: document.getElementById('bark-name'),
      barkText: document.getElementById('bark-text'),
      typingHint: document.getElementById('story-typing-hint'),
      diffChip: document.getElementById('story-difficulty'),
      guide: document.getElementById('story-guide'),
      bail: document.getElementById('story-bail'),
      bailText: document.getElementById('bail-text'),
      bailSkip: document.getElementById('bail-skip'),
      bailRetry: document.getElementById('bail-retry'),
      battleReady: document.getElementById('battle-ready'),
      defeat: document.getElementById('story-defeat'),
      defeatCode: document.getElementById('defeat-code'),
      defeatText: document.getElementById('defeat-text'),
      defeatHint: document.getElementById('defeat-hint'),
    };
    this.pctx = this.els.portrait.getContext('2d');
    this.pctx.imageSmoothingEnabled = false;
    this.ectx = this.els.endingCanvas.getContext('2d');
    this.ectx.imageSmoothingEnabled = false;
    this.endingId = '';
    this.endingTime = 0;
    this.resetDefeatBeat();

    this.bind();
  }

  /* ---------------- 存档 ---------------- */
  loadSave() {
    const empty = {
      version: 2, endings: {}, eggs: {}, runs: 0,
      lastFlags: {}, lastLog: [], lastStats: null,
      lastReview: [], lastRel: {}, resume: null,
      lastDifficulty: 'standard', lastBails: 0,
    };
    try {
      const raw = localStorage.getItem(STORY_SAVE_KEY);
      if (!raw) return empty;
      const parsed = JSON.parse(raw);
      const merged = Object.assign({}, empty, parsed);
      // 版本迁移：v1 老存档只有 endings/eggs/runs/last*，缺失字段按空值补齐
      if (!merged.version || merged.version < 2) {
        merged.version = 2;
        merged.resume = merged.resume || null;
        merged.lastReview = merged.lastReview || [];
        merged.lastRel = merged.lastRel || {};
      }
      return merged;
    } catch (e) {
      return empty;
    }
  }

  persist() {
    try {
      localStorage.setItem(STORY_SAVE_KEY, JSON.stringify(this.save));
    } catch (e) { /* 本地存档不可用时静默 */ }
  }

  /** 彻底删除本地存档并回到全新未开始状态；freshInstall 时连首次指引一起重置 */
  wipeSave(freshInstall = false) {
    try {
      localStorage.removeItem(STORY_SAVE_KEY);
      if (freshInstall) localStorage.removeItem(this.guideKey);
    } catch (e) { /* 本地存档不可用时静默 */ }
    this.save = this.loadSave();
    this.active = false;
    this.battleActive = false;
    this.endingShown = false;
    this.node = null;
    this.nodeId = '';
    this.flags = {};
    this.counts = {};
    this.eggs = {};
    this.used.clear();
    this.log = [];
    this.lastBattle = null;
    this.rel = { du: 0, mira: 0, baiya: 0, zero: 0, echo: 0 };
    this.runReview = [];
    this.echoLog = [];
    this.barkLog = [];
    this.barkState = { seen: {}, timer: 0 };
    this.difficulty = 'standard';
    this.lossStreak = 0;
    this.bailouts = [];
    this.autoBlock = false;
    this.battleEasy = false;
    this.bailExit = null;
    this.bailNode = null;
    this.bailNodeId = '';
    this.closeCodex();
    this.els.screen.classList.add('hidden');
    this.els.endScreen.classList.add('hidden');
    this.els.battleCard.classList.add('hidden');
    this.els.guide.classList.add('hidden');
    this.els.bail.classList.add('hidden');
    this.els.battleReady.classList.add('hidden');
    this.els.bark.classList.add('hidden');
    this.els.toast.classList.add('hidden');
  }

  /* ---------------- 旗标 ---------------- */
  hasFlag(key) { return !!(this.flags[key]); }
  count(key) { return this.flags[key] || 0; }

  addFlag(key, value = 1) {
    if (typeof value === 'number' && value > 1) {
      this.flags[key] = (this.flags[key] || 0) + value;
    } else {
      this.flags[key] = value;
    }
    this.updateProgress();
  }

  addFlags(obj, note) {
    if (!obj) return;
    Object.keys(obj).forEach((k) => this.addFlag(k, obj[k]));
    if (note) this.pushLog(note);
  }

  bumpFlag(key, n = 1) {
    this.flags[key] = (this.flags[key] || 0) + n;
    this.updateProgress();
  }

  setFlag(key, value) {
    this.flags[key] = value;
    this.updateProgress();
  }

  pushLog(text) {
    this.log.push({ chapter: this.node ? this.node.chapter : '', text, t: Date.now() });
  }

  /* ---------------- 关系系统（0–3） ---------------- */
  relOf(who) { return this.rel[who] || 0; }

  relText(map) {
    if (!map) return '';
    return Object.keys(map).map((k) => {
      const meta = (STORY_RELS || []).find((r) => r.id === k);
      return (meta ? meta.name : k) + (map[k] > 0 ? '+' : '') + map[k];
    }).join(' ');
  }

  addRel(who, n, quiet) {
    if (!who || !n) return;
    const meta = (STORY_RELS || []).find((r) => r.id === who);
    const before = this.relOf(who);
    const after = Math.max(0, Math.min(3, before + n));
    if (after === before) return;
    this.rel[who] = after;
    this.renderRel();
    if (!quiet) {
      const label = meta ? meta.levels[after] : String(after);
      this.toast((meta ? meta.name : who) + ' · ' + label + (n > 0 ? ' ↑' : ' ↓'));
    }
    this.pushReview('【关系】' + (meta ? meta.name : who),
      before + ' → ' + after + '（' + (meta ? meta.levels[after] : '') + '）');
    this.snapshot();
  }

  addRelMap(map, quiet) {
    if (!map) return;
    Object.keys(map).forEach((k) => this.addRel(k, map[k], quiet));
  }

  renderRel() {
    if (!this.els.rel) return;
    // 只显示「已经走进你生活里的人」，并且用关系名而不是数值条——
    // 故事在说人不是编号，顶栏就不该把他们做成 0–3 的进度条。
    this.els.rel.innerHTML = (STORY_RELS || []).filter((r) => this.relOf(r.id) > 0).map((r) => {
      const v = this.relOf(r.id);
      return '<span class="rel-chip" style="color:' + r.color + '">' + r.name +
        ' · ' + r.levels[v] + '</span>';
    }).join('');
  }

  pushReview(text, consequence) {
    this.runReview.push({
      chapter: this.node ? this.node.chapter : '',
      text, consequence: consequence || '', t: Date.now(),
    });
    if (this.runReview.length > 80) this.runReview.shift();
  }

  /* ---------------- 继续游玩快照 ---------------- */
  snapshot() {
    if (!this.active || this.endingShown || !this.nodeId) return;
    this.save.resume = {
      nodeId: this.nodeId,
      stage: this.stage,
      flags: Object.assign({}, this.flags),
      counts: Object.assign({}, this.counts),
      eggs: Object.assign({}, this.eggs),
      used: Array.from(this.used),
      log: this.log.slice(-50),
      review: this.runReview.slice(-50),
      rel: Object.assign({}, this.rel),
      lastBattle: this.lastBattle,
      chapter: this.chapterText,
      difficulty: this.difficulty,
      lossStreak: this.lossStreak,
      bailouts: this.bailouts.slice(),
      autoBlock: this.autoBlock,
    };
    this.persist();
  }

  canResume() {
    return !!(this.save && this.save.resume && STORY_NODES[this.save.resume.nodeId]);
  }

  resume() {
    const r = this.save.resume;
    if (!r || !STORY_NODES[r.nodeId]) return false;
    this.active = true;
    this.battleActive = false;
    this.endingShown = false;
    this.node = null;
    this.time = 0;
    this.flags = Object.assign({}, r.flags || {});
    this.counts = Object.assign({}, r.counts || {});
    this.eggs = Object.assign({}, r.eggs || {});
    this.used = new Set(r.used || []);
    this.log = (r.log || []).slice();
    this.runReview = (r.review || []).slice();
    this.rel = Object.assign({ du: 0, mira: 0, baiya: 0, zero: 0, echo: 0 }, r.rel || {});
    this.lastBattle = r.lastBattle || null;
    this.difficulty = r.difficulty === 'easy' ? 'easy' : 'standard';
    this.lossStreak = r.lossStreak || 0;
    this.bailouts = (r.bailouts || []).slice();
    this.autoBlock = !!r.autoBlock;
    this.battleEasy = false;
    this.bailExit = null;
    this.chapterText = '';
    this.innerOn = false;
    this.codexPage = 0;
    this.cardVisible = false;
    this.choicesVisible = false;
    this.advanceLock = 0;
    this.chapterHold = false;
    this.resetDefeatBeat();

    this.els.endScreen.classList.add('hidden');
    this.els.guide.classList.add('hidden');
    this.els.bail.classList.add('hidden');
    this.els.battleReady.classList.add('hidden');
    this.els.modal.classList.add('hidden');
    this.els.confirm.classList.add('hidden');
    this.els.battleCard.classList.add('hidden');
    this.els.screen.classList.remove('hidden');
    this.els.toast.classList.add('hidden');
    this.els.bark.classList.add('hidden');
    this.els.chapterCard.classList.add('hidden');

    this.game.stop();
    this.setStage(r.stage || 'rooftop');
    this.renderRel();
    this.renderDifficulty();
    this.updateProgress();
    this.maybeShowGuide();
    this.enterNode(r.nodeId);
    return true;
  }

  eggCount() { return Object.keys(this.eggs).length; }

  unlockEgg(id) {
    if (this.eggs[id]) return;
    const egg = STORY_EGGS.find((e) => e.id === id);
    if (!egg) return;
    this.eggs[id] = true;
    this.flags['egg_' + id] = 1;
    this.save.eggs[id] = true;
    this.persist();
    this.toast('彩蛋解锁 · ' + egg.name);
    SFX.warp();
    this.updateProgress();
  }

  /* ---------------- 生命周期 ---------------- */
  start(difficulty) {
    this.active = true;
    this.battleActive = false;
    this.endingShown = false;
    this.difficulty = difficulty === 'easy' ? 'easy' : 'standard';
    this.lossStreak = 0;
    this.bailouts = [];
    this.autoBlock = false;
    this.battleEasy = false;
    this.bailExit = null;
    this.bailNode = null;
    this.flags = {};
    this.counts = {};
    this.eggs = {};
    this.used.clear();
    this.log = [];
    this.lastBattle = null;
    this.rel = { du: 0, mira: 0, baiya: 0, zero: 0, echo: 0 };
    this.runReview = [];
    this.echoLog = [];
    this.barkLog = [];
    this.barkState = { seen: {}, timer: 0 };
    this.chapterText = '';
    this.chapterCardTimer = 0;
    this.thinkText = '';
    this.innerOn = false;
    this.codexPage = 0;
    this.node = null;
    this.time = 0;
    this.cardVisible = false;
    this.choicesVisible = false;
    this.advanceLock = 0;
    this.chapterHold = false;
    this.endingId = '';
    this.endingTime = 0;
    this.resetDefeatBeat();

    this.els.endScreen.classList.add('hidden');
    this.els.modal.classList.add('hidden');
    this.els.confirm.classList.add('hidden');
    this.els.battleCard.classList.add('hidden');
    this.els.guide.classList.add('hidden');
    this.els.bail.classList.add('hidden');
    this.els.battleReady.classList.add('hidden');
    this.els.screen.classList.remove('hidden');
    this.els.toast.classList.add('hidden');
    this.els.bark.classList.add('hidden');
    this.els.chapterCard.classList.add('hidden');
    this.els.inner.classList.add('hidden');
    this.els.thinkBtn.classList.add('hidden');

    // 新开一局会覆盖上一次的“继续”快照
    this.save.resume = null;
    this.persist();
    this.renderRel();
    this.renderDifficulty();
    this.updateProgress();

    this.game.stop();
    this.game.stage = 'rooftop';
    this.game.rules = STAGE_RULES['rooftop'];
    this.game.fighters[0].reset(156);
    this.setStage('rooftop');
    this.maybeShowGuide();
    this.enterNode(STORY_START);
  }

  exit() {
    // 退出时保留当前节点的“继续”快照，供标题菜单的「继续」使用
    if (this.active) this.snapshot();
    this.active = false;
    this.battleActive = false;
    this.endingShown = false;
    this.node = null;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.els.screen.classList.add('hidden');
    this.els.endScreen.classList.add('hidden');
    this.els.modal.classList.add('hidden');
    this.els.confirm.classList.add('hidden');
    this.els.battleCard.classList.add('hidden');
    this.els.toast.classList.add('hidden');
    this.els.bark.classList.add('hidden');
    this.els.chapterCard.classList.add('hidden');
    this.els.guide.classList.add('hidden');
    this.els.bail.classList.add('hidden');
    this.els.battleReady.classList.add('hidden');
    this.resetDefeatBeat();
    this.game.stop();
  }

  /* ---------------- 保底 / 难度 ---------------- */
  renderDifficulty() {
    if (!this.els.diffChip) return;
    const easy = this.difficulty === 'easy';
    this.els.diffChip.textContent = easy ? '轻松 · 保底' : '标准';
    this.els.diffChip.style.color = easy ? '#9fe9ff' : '#ffd6a8';
    this.els.diffChip.style.borderColor = easy
      ? 'rgba(120,220,255,.55)' : 'rgba(255,190,120,.4)';
  }

  maybeShowGuide() {
    let seen = false;
    try { seen = localStorage.getItem(this.guideKey) === '1'; } catch (e) { seen = false; }
    this.els.guide.classList.toggle('hidden', seen);
  }

  closeGuide() {
    this.els.guide.classList.add('hidden');
    try { localStorage.setItem(this.guideKey, '1'); } catch (e) { /* 忽略 */ }
    SFX.ui();
  }

  /** 连续战败 3 次后出现的保底面板 */
  showBailout(node) {
    this.bailNode = node;
    this.bailNodeId = this.nodeId;
    const b = node.battle;
    this.els.bailText.textContent = '「' + (b.title || '这一战') + '」已连续失败 ' +
      this.lossStreak + ' 次。可以跳过这场战斗，机体记轻度受损，剧情照常继续。';
    this.els.bail.classList.remove('hidden');
    SFX.bell();
  }

  /** 执行保底跳过：记旗标 → 播战败剧情 → 给一个继续按钮 */
  applyBailout(node) {
    if (!node || !node.battle) return;
    const b = node.battle;
    this.els.bail.classList.add('hidden');
    this.bailouts.push({
      node: this.nodeId,
      title: b.title || '战斗',
      chapter: node.chapter || '',
    });
    this.setFlag('bail_' + this.nodeId, 1);
    this.bumpFlag('bail_total');
    this.pushReview('【保底】' + (b.title || '战斗'), '跳过战斗 · 机体轻度受损 · 主线继续');
    this.pushLog('借助保底跳过「' + (b.title || '战斗') + '」');
    this.lossStreak = 0;
    this.bailExit = {
      from: b.loseNext || b.winNext,
      next: b.bailNext || b.winNext,
    };
    this.toast('保底跳过 · 机体轻度受损，剧情继续');
    this.snapshot();
    this.enterNode(this.bailExit.from);
  }

  /** 暂停面板里随时可用的「降低难度」：只影响当前这场战斗 */
  lowerDifficulty() {
    if (!this.battleActive || !this.game.storyBattle) return false;
    const st = this.game.storyBattle;
    if (st.easy) return false;
    st.easy = true;
    this.battleEasy = true;
    this.game.ai = new AIController('bail');
    const enemy = this.game.fighters[1];
    enemy.hp = Math.max(1, Math.round(enemy.hp * 0.75));
    enemy.hpGhost = Math.max(enemy.hp, Math.min(100, enemy.hpGhost));
    const p = this.game.fighters[0];
    p.guard = Math.min(100, p.guard + 20);
    this.toast('已切换轻松 · 仅本场生效：敌方耐久 -25% / 受伤 -30%');
    this.pushReview('【保底】战斗中降低难度', '切换轻松 · 仅本场生效');
    return true;
  }

  toggleAutoBlock() {
    this.autoBlock = !this.autoBlock;
    if (this.battleActive && this.game.storyBattle) {
      this.game.storyBattle.autoBlock = this.autoBlock;
    }
    this.toast('自动格挡：' + (this.autoBlock ? '开 · 最佳窗口自动防御（攻击节奏略降）' : '关'));
    this.snapshot();
    return this.autoBlock;
  }

  /* ---------------- 节点流程 ---------------- */
  enterNode(id) {
    const node = STORY_NODES[id];
    if (!node) return;
    if (this.bailExit && this.bailExit.from !== id) this.bailExit = null;
    this.node = node;
    this.nodeId = id;
    this.nodeDone = false;
    this.afterLines = null;
    this.choicesVisible = false;
    this.cardVisible = false;
    this.els.choices.innerHTML = '';
    this.els.battleCard.classList.add('hidden');
    this.els.bark.classList.add('hidden');
    this.els.dialogue.classList.remove('hidden');
    this.barkState = { seen: {}, timer: 0 };

    if (node.stage) this.setStage(node.stage);
    if (node.chapter) this.setChapter(node.chapter);
    if (node.flags) this.addFlags(node.flags);
    if (node.rel) this.addRelMap(node.rel);

    // 跨章延迟后果：先播“被复述/被兑现”的回声，再进本章台词
    const echoLines = this.collectEchoes(node);
    const baseLines = this.resolveLines(node);
    this.lines = echoLines.concat(baseLines);
    this.lineIndex = 0;
    this.els.choices.innerHTML = '';
    this.els.next.classList.add('hidden');
    this.updateInner(node);
    this.snapshot();

    if (this.lines.length === 0) {
      this.finishNode();
    } else {
      this.startLine(0);
    }
  }

  /** 台词解析：函数型 lines 或按条件命中的 variants */
  resolveLines(node) {
    if (typeof node.lines === 'function') return node.lines(this) || [];
    if (node.variants) {
      const hit = node.variants.find((v) => !v.cond || v.cond(this));
      if (hit) {
        return typeof hit.lines === 'function' ? (hit.lines(this) || []) : (hit.lines || []);
      }
    }
    return node.lines || [];
  }

  /** 收集本节点的跨章回声（每个节点每条只触发一次） */
  collectEchoes(node) {
    const out = [];
    (node.echoes || []).forEach((e, i) => {
      const key = 'echo:' + this.nodeId + ':' + i;
      if (this.used.has(key)) return;
      if (e.cond && !e.cond(this)) return;
      this.used.add(key);
      if (e.flags) this.addFlags(e.flags);
      if (e.rel) this.addRelMap(e.rel);
      if (e.log) this.pushLog(e.log);
      if (e.tag) {
        this.echoLog.push(e.tag);
        this.toast('延迟后果 · ' + e.tag);
        SFX.bell();
      }
      if (e.lines) out.push.apply(out, e.lines);
    });
    return out;
  }

  /** 章节标题卡 */
  setChapter(chapter) {
    if (!chapter || chapter === this.chapterText) return;
    this.chapterText = chapter;
    this.els.chapter.textContent = chapter;
    const meta = (STORY_CHAPTERS || {})[chapter];
    if (!meta) return;
    this.els.chapterEn.textContent = meta.en;
    this.els.chapterTitle.textContent = chapter;
    this.els.chapterNote.textContent = meta.note;
    this.els.chapterCard.classList.remove('hidden');
    this.els.dialogue.classList.add('hidden');
    this.els.typingHint.classList.add('hidden');
    this.els.next.classList.add('hidden');
    this.chapterCardTimer = 2.6;
    this.chapterHold = true;
    this.advanceLock = 0;
    SFX.bell();
  }

  /** 收起章节卡：点击跳过或计时结束，恢复打字与输入 */
  hideChapterCard() {
    this.chapterCardTimer = 0;
    this.chapterHold = false;
    this.els.chapterCard.classList.add('hidden');
    this.els.dialogue.classList.remove('hidden');
    if (this.typing && this.active) this.els.typingHint.classList.remove('hidden');
  }

  tickChapterCard(dt) {
    if (this.chapterCardTimer <= 0) return;
    this.chapterCardTimer -= dt;
    if (this.chapterCardTimer <= 0) this.hideChapterCard();
  }

  /** 可选心声 / 内心独白 */
  updateInner(node) {
    const think = node && node.think
      ? (Array.isArray(node.think) ? node.think.join(' ') : node.think)
      : '';
    this.thinkText = think;
    this.els.thinkBtn.classList.toggle('hidden', !think);
    this.els.inner.textContent = think;
    this.els.inner.classList.toggle('hidden', !(think && this.innerOn));
  }

  toggleInner() {
    if (!this.thinkText) return;
    this.innerOn = !this.innerOn;
    this.els.thinkBtn.classList.toggle('active', this.innerOn);
    this.els.inner.textContent = this.thinkText;
    this.els.inner.classList.toggle('hidden', !this.innerOn);
    SFX.ui();
  }

  startLines(lines, onDone) {
    this.lines = lines || [];
    this.lineIndex = 0;
    this.afterLines = onDone || null;
    this.nodeDone = false;
    this.choicesVisible = false;
    this.els.choices.innerHTML = '';
    this.els.next.classList.add('hidden');
    this.els.typingHint.classList.add('hidden');
    if (this.lines.length === 0) {
      this.finishNode();
      return;
    }
    this.startLine(0);
  }

  startLine(index) {
    this.lineIndex = index;
    const line = this.lines[index];
    if (!line) return;
    const who = line[0];
    const text = line[1];
    const npc = STORY_NPCS[who] || STORY_NPCS.narrator;
    this.fullText = text;
    this.shown = 0;
    this.charTime = 0;
    this.typing = true;
    this.advanceLock = 0;
    this.choicesVisible = false;
    this.els.text.textContent = '';
    this.els.next.classList.add('hidden');
    this.els.typingHint.classList.toggle('hidden', this.chapterHold);
    this.els.dialogue.classList.add('typing');
    this.els.speaker.textContent = npc.name || '旁白';
    this.els.speaker.style.color = npc.color;
    this.els.role.textContent = npc.role || '';
    this.els.signal.textContent = (who === 'echo' || who === 'system')
      ? 'SIGNAL UNSTABLE' : 'SIGNAL OK';
    this.els.signal.style.color = (who === 'echo' || who === 'system') ? '#c7b6ff' : '#63c9c0';

    const emotion = line[2] || 'neutral';
    if (npc.portrait) {
      this.els.portraitFrame.classList.remove('hidden');
      this.els.portraitFrame.dataset.emotion = emotion;
      this.setPortrait(npc.portrait, emotion);
    } else {
      this.els.portraitFrame.classList.add('hidden');
      this.els.portraitFrame.dataset.emotion = '';
      this.portraitId = null;
      this.portraitEmotion = '';
    }
  }

  setPortrait(id, emotion) {
    const em = emotion || 'neutral';
    if (this.portraitId === id && this.portraitEmotion === em) return;
    this.portraitId = id;
    this.portraitEmotion = em;
    const c = this.pctx;
    c.clearRect(0, 0, 64, 64);
    const fn = STORY_PORTRAITS[id];
    if (fn) fn(c, em);
  }

  setStage(stage) {
    if (!STAGE_LABELS[stage]) return;
    this.stage = stage;
    this.game.stage = stage;
    this.game.rules = STAGE_RULES[stage] || null;
    const rule = STAGE_RULES[stage] ? ' · ' + STAGE_RULES[stage].hud : '';
    this.els.stage.textContent = STAGE_LABELS[stage] + rule;
    const f = this.game.fighters[0];
    f.reset(156);
    f.facing = 1;
  }

  update(dt) {
    this.time += dt;
    if (this.advanceLock > 0) this.advanceLock = Math.max(0, this.advanceLock - dt);
    if (this.defeatTimer > 0) {
      this.tickDefeat(dt);
      return;
    }
    this.tickChapterCard(dt);
    if (this.chapterHold) return;
    if (!this.game.running) {
      const f = this.game.fighters[0];
      f.animTime += dt;
      f.x = 156;
      f.y = PHYS.GROUND_Y;
      f.vx = 0;
      f.facing = 1;
      f.blocking = false;
      f.meleeTimer = 0;
      f.shootTimer = 0;
      f.superTimer = 0;
      f.ko = false;
      f.victory = false;
    }
    if (this.endingShown) {
      this.endingTime += dt;
      this.drawEndingScene(this.endingId, this.endingTime);
      return;
    }
    if (!this.active || this.battleActive) return;

    if (this.typing) {
      this.charTime += dt * 38;
      const target = Math.floor(this.charTime);
      if (target > this.shown) {
        this.shown = Math.min(this.fullText.length, target);
        this.renderText();
        if (this.shown >= this.fullText.length) this.completeLine();
      }
    }
  }

  renderText() {
    this.els.text.textContent = this.fullText.slice(0, this.shown);
    this.els.text.classList.toggle('typing', this.typing);
  }

  completeLine() {
    this.shown = this.fullText.length;
    this.typing = false;
    // 刚补全整句时给一个很短的输入锁，避免连点直接跳掉下一句
    this.advanceLock = 0.35;
    this.renderText();
    this.els.text.classList.remove('typing');
    this.els.typingHint.classList.add('hidden');
    const isLast = this.lineIndex >= this.lines.length - 1;
    if (isLast && !this.afterLines && this.node && (this.node.choices || this.node.investigate)) {
      this.showChoices();
    } else {
      this.els.next.classList.remove('hidden');
    }
  }

  advance() {
    if (this.defeatTimer > 0) {
      this.endDefeatBeat();
      return;
    }
    if (!this.active || this.battleActive || this.endingShown) return;
    if (this.cardVisible || !this.els.confirm.classList.contains('hidden') ||
        !this.els.modal.classList.contains('hidden') ||
        !this.els.guide.classList.contains('hidden') ||
        !this.els.bail.classList.contains('hidden')) return;
    if (this.chapterHold) {
      this.hideChapterCard();
      return;
    }
    if (this.advanceLock > 0) return;
    if (this.choicesVisible) return;
    if (this.typing) {
      this.completeLine();
      return;
    }
    if (this.lineIndex < this.lines.length - 1) {
      this.startLine(this.lineIndex + 1);
      return;
    }
    this.finishNode();
  }

  finishNode() {
    if (!this.active || this.nodeDone) return;
    if (this.afterLines) {
      const cb = this.afterLines;
      this.afterLines = null;
      this.nodeDone = true;
      cb();
      return;
    }
    this.nodeDone = true;
    const node = this.node;
    if (!node) return;
    if (node.end) {
      this.showEnding(node.end);
      return;
    }
    if (node.battle) {
      this.showBattleCard(node);
      return;
    }
    if (node.choices || node.investigate) {
      this.showChoices();
      return;
    }
    if (node.next) {
      this.enterNode(node.next);
    }
  }

  /* ---------------- 选项 ---------------- */
  showChoices() {
    if (!this.active || !this.node) return;
    this.choicesVisible = true;
    this.els.next.classList.add('hidden');
    this.els.typingHint.classList.add('hidden');
    this.els.choices.innerHTML = '';

    const node = this.node;
    const nodeKey = this.nodeId;

    // 保底跳过：战败剧情播完后，只给一个明确的“继续前进”按钮
    if (this.bailExit && this.nodeId === this.bailExit.from) {
      this.els.choices.appendChild(this.makeChoiceButton({
        kind: 'bail', item: { next: this.bailExit.next },
        text: '带着残损机体，继续前进',
        cls: 'bail-exit', marker: '➜',
      }));
      return;
    }

    (node.investigate || []).forEach((item) => {
      const key = 'inv:' + nodeKey + ':' + item.id;
      if (item.once && this.used.has(key)) return;
      const ok = item.cond ? !!item.cond(this) : true;
      if (!ok && !item.showLocked) return;
      this.els.choices.appendChild(this.makeChoiceButton({
        kind: 'investigate', item, key,
        text: item.label,
        cls: 'investigate' + (ok ? '' : ' locked'),
        marker: ok ? '◇' : '×',
        ok,
        lockedHint: item.lockHint,
      }));
    });

    (node.choices || []).forEach((item, idx) => {
      if (item.once && this.used.has('choice:' + item.once)) return;
      const ok = item.cond ? !!item.cond(this) : true;
      if (!ok && !item.showLocked) return;
      this.els.choices.appendChild(this.makeChoiceButton({
        kind: 'choice', item, ok,
        text: item.text,
        lockedHint: item.lockHint,
        cls: ok ? '' : 'locked',
        marker: ok ? (idx + 1) + '.' : '×',
      }));
    });
  }

  makeChoiceButton({ kind, item, key, text, cls, marker, ok = true, lockedHint }) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'story-choice ' + (cls || '');
    btn.dataset.kind = kind;
    if (!ok) btn.disabled = true;
    const num = document.createElement('span');
    num.className = 'choice-marker';
    num.textContent = marker;
    const label = document.createElement('span');
    label.className = 'choice-label';
    label.textContent = text;
    btn.appendChild(num);
    btn.appendChild(label);
    if (!ok && lockedHint) {
      const hint = document.createElement('span');
      hint.className = 'choice-lock';
      hint.textContent = lockedHint;
      btn.appendChild(hint);
    }
    if (ok) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.pickChoice(kind, item, key);
      });
    }
    return btn;
  }

  pickChoice(kind, item, key) {
    if (!this.active || this.cardVisible) return;
    SFX.ui();
    if (kind === 'bail') {
      this.bailExit = null;
      this.els.bail.classList.add('hidden');
      this.pushReview('【保底】继续前进', '跳过战斗后仍在主线');
      this.snapshot();
      this.enterNode(item.next);
      return;
    }
    if (kind === 'investigate') {
      if (item.once) this.used.add(key);
      if (item.counts) {
        Object.keys(item.counts).forEach((k) => {
          this.counts[k] = (this.counts[k] || 0) + item.counts[k];
          this.flags[k] = this.counts[k];
        });
      }
      if (item.apply) item.apply(this);
      if (item.flags) this.addFlags(item.flags);
      if (item.rel) this.addRelMap(item.rel);
      if (item.log) this.pushLog(item.log);
      if (item.egg) this.unlockEgg(item.egg);
      this.pushReview('【调查】' + (item.label || ''),
        (item.log || '') + (item.rel ? ' · ' + this.relText(item.rel) : ''));
      const lines = typeof item.lines === 'function' ? item.lines(this) : item.lines;
      this.startLines(lines, () => this.showChoices());
      this.snapshot();
      return;
    }

    const choice = item;
    if (choice.once) this.used.add('choice:' + choice.once);
    if (choice.flags) this.addFlags(choice.flags);
    if (choice.apply) choice.apply(this);
    if (choice.rel) this.addRelMap(choice.rel);
    if (choice.log) this.pushLog(choice.log);
    this.pushReview(choice.text,
      (choice.log || '') + (choice.rel ? ' · ' + this.relText(choice.rel) : ''));
    this.snapshot();
    if (choice.end) {
      this.showEnding(choice.end);
      return;
    }
    if (choice.next) this.enterNode(choice.next);
  }

  /* ---------------- 战斗 ---------------- */
  showBattleCard(node) {
    const b = node.battle;
    this.cardVisible = true;
    this.els.dialogue.classList.add('hidden');
    this.els.battleCard.classList.remove('hidden');
    this.els.battleTag.textContent = b.tag || 'COMBAT';
    this.els.battleTitle.textContent = b.title || '遭遇战';
    const rule = STAGE_RULES[b.stage] ? ' · ' + STAGE_RULES[b.stage].hud : '';
    this.els.battleStage.textContent = (STAGE_LABELS[b.stage] || b.stage) + rule +
      ' · ' + (this.difficulty === 'easy' ? '轻松（保底）' : '标准');
    this.els.battleIntro.textContent = (b.intro || '') +
      (this.difficulty === 'easy'
        ? '\n\n【轻松（保底）】敌方耐久 -25% · 你受到的伤害 -30% · 护盾缓慢回复 · AI 反应变慢 · 战败无额外惩罚。'
        : '');
    this.els.battleStart.textContent = b.boss ? '迎 战' : '出 战';
    this.els.battleSkip.classList.toggle('hidden', !b.optional);
    this.els.battleStart.onclick = (e) => {
      e.stopPropagation();
      this.startBattle(node);
    };
    this.els.battleSkip.onclick = (e) => {
      e.stopPropagation();
      this.cardVisible = false;
      this.els.battleCard.classList.add('hidden');
      this.els.dialogue.classList.remove('hidden');
      this.enterNode(b.skipNext || b.winNext);
    };
  }

  startBattle(node) {
    const b = node.battle;
    this.battleNode = node;
    this.battleActive = true;
    this.cardVisible = false;
    this.els.battleCard.classList.add('hidden');
    this.els.screen.classList.add('hidden');
    this.els.toast.classList.add('hidden');
    this.els.bark.classList.add('hidden');
    this.els.chapterCard.classList.add('hidden');
    this.els.battleReady.classList.add('hidden');
    this.barkState = { seen: {}, timer: 0 };
    this.barkLog = [];
    const easy = this.difficulty === 'easy';
    this.battleEasy = easy;
    let enemyHp = 100;
    if (b.allyZero) {
      // 关系与“提前说破”都会让零在开战前犹豫
      if (this.hasFlag('early_truth_zero')) enemyHp = 70;
      else if (this.relOf('zero') >= 2) enemyHp = 78;
    }
    if (easy) enemyHp = Math.round(enemyHp * 0.75);
    this.game.startStoryBattle({
      name: b.enemyName,
      stage: b.stage,
      diff: b.diff,
      enemyStartHp: enemyHp,
      boss: !!b.boss,
      easy,
      autoBlock: this.autoBlock,
    });
  }

  /** 战斗中的叙事事件：血量阈值触发战吼 / NPC 插话 */
  updateBattle(dt) {
    this.tickChapterCard(dt);
    if (!this.battleActive || !this.battleNode) return;
    // 必杀可用提示
    const p = this.game.fighters[0];
    const ready = !this.game.paused && this.game.phase === 'fight' && !p.ko &&
      p.superCd <= 0 && p.energy >= p.stats.superCost;
    this.els.battleReady.classList.toggle('hidden', !ready);
    if (this.barkState.timer > 0) {
      this.barkState.timer -= dt;
      if (this.barkState.timer <= 0) this.els.bark.classList.add('hidden');
    }
    if (this.game.paused) return;
    const b = this.battleNode.battle;
    if (!b || !b.barks) return;
    const playerHp = this.game.fighters[0].hp / 100;
    const enemyHp = this.game.fighters[1].hp / 100;
    b.barks.forEach((bark, i) => {
      if (this.barkState.seen[i]) return;
      const value = bark.side === 'ally' ? playerHp : enemyHp;
      if (value > bark.at) return;
      if (bark.cond && !bark.cond(this)) return;
      this.barkState.seen[i] = true;
      this.showBark(bark);
    });
  }

  showBark(bark) {
    const npc = STORY_NPCS[bark.who] || STORY_NPCS.narrator;
    this.els.barkName.textContent = npc.name;
    this.els.barkName.style.color = npc.color;
    this.els.barkText.textContent = bark.text;
    this.els.bark.classList.remove('hidden');
    this.barkState.timer = 3.8;
    this.barkLog.push({ who: npc.name, text: bark.text, at: bark.at });
    this.pushReview('【战中】' + npc.name, bark.text);
  }

  retryBattle() {
    if (!this.battleNode) return;
    this.startBattle(this.battleNode);
  }

  handleMatchEnd(result) {
    if (!this.battleActive) return false;
    const node = this.battleNode;
    const b = node.battle;
    const hp = Math.round(this.game.fighters[0].hp);
    const win = result.winner === 0;
    this.battleActive = false;
    this.lastBattle = { title: b.title, win, hp };
    this.game.stop();
    this.els.screen.classList.remove('hidden');
    this.els.dialogue.classList.remove('hidden');
    this.els.toast.classList.add('hidden');
    this.els.battleReady.classList.add('hidden');
    this.els.bark.classList.add('hidden');
    if (win) {
      this.lossStreak = 0;
      if (b.winFlag) this.addFlag(b.winFlag);
      if (b.winRel) this.addRelMap(b.winRel);
      this.bumpFlag('battles_won');
      if (b.perf && hp >= 60) {
        this.addFlag('perf_clean');
        this.toast('机体完整度 ' + hp + '% · 真结局条件达成');
      } else if (b.perf) {
        this.toast('机体完整度 ' + hp + '% · 未达到 60%');
      }
      this.setFlag('last_battle_hp', hp);
      this.pushReview('【战斗】' + (b.title || '战斗'), '胜利 · 完整度 ' + hp + '%');
      let next = b.winNext;
      if (b.winNextBy) {
        const hit = b.winNextBy.find((x) => !x.cond || x.cond(this));
        if (hit) next = hit.next;
      }
      this.enterNode(next);
    } else {
      this.bumpFlag('battles_lost');
      this.lossStreak += 1;
      if (!this.battleEasy && b.loseRel) this.addRelMap(b.loseRel);
      this.setFlag('last_battle_hp', hp);
      this.pushReview('【战斗】' + (b.title || '战斗'), '战败 · 完整度 ' + hp + '%');
      // 连续 3 败：保底跳过入口（不阻塞主线）
      if (this.lossStreak >= 3) {
        this.showBailout(node);
        return true;
      }
      let next = b.loseNext || b.winNext;
      if (b.loseNextBy) {
        const hit = b.loseNextBy.find((x) => !x.cond || x.cond(this));
        if (hit) next = hit.next;
      }
      // 先让失败落地，再进 retry；节点仍立即写入，继续存档/测试不受影响
      this.beginDefeatBeat(!!b.boss);
      this.enterNode(next);
    }
    return true;
  }

  /* ---------------- 战败节拍 ---------------- */
  beginDefeatBeat(boss) {
    if (!this.els.defeat) return;
    this.defeatBoss = !!boss;
    this.defeatDuration = boss ? 8 : 6;
    this.defeatTimer = this.defeatDuration;
    this.els.defeatCode.textContent = boss ? 'SIGNAL LOST · XII' : 'SIGNAL LOST';
    this.els.defeatText.textContent = '';
    this.els.defeatHint.classList.add('hidden');
    this.els.defeat.classList.remove('hidden');
  }

  tickDefeat(dt) {
    this.defeatTimer = Math.max(0, this.defeatTimer - dt);
    const elapsed = this.defeatDuration - this.defeatTimer;
    let text = '';
    if (elapsed >= 1.1 && elapsed < 3.2) {
      text = '机体熄屏。';
    } else if (elapsed >= 3.2 && elapsed < 5.1) {
      text = '频道里的声音一层层退远，只剩冷却泵在空转。';
    } else if (elapsed >= 5.1) {
      text = this.defeatBoss ? '钟声没有停。' : '……';
    }
    this.els.defeatText.textContent = text;
    this.els.defeatHint.classList.toggle('hidden', elapsed < 2.2);
    if (this.defeatTimer <= 0) this.endDefeatBeat();
  }

  endDefeatBeat() {
    if (this.defeatTimer <= 0 && this.els.defeat.classList.contains('hidden')) return;
    this.defeatTimer = 0;
    this.els.defeat.classList.add('hidden');
    this.els.defeatHint.classList.add('hidden');
    this.els.defeatText.textContent = '';
    // 「轻松不惩罚」属于重试时的提示，不放在战败瞬间
    if (this.difficulty === 'easy' && this.active && !this.endingShown) {
      this.toast('轻松模式 · 重试不扣关系，这一场可以重来');
    }
  }

  resetDefeatBeat() {
    this.defeatTimer = 0;
    this.defeatDuration = 0;
    this.defeatBoss = false;
    if (!this.els || !this.els.defeat) return;
    this.els.defeat.classList.add('hidden');
    this.els.defeatHint.classList.add('hidden');
    this.els.defeatText.textContent = '';
  }

  /* ---------------- 结局 ---------------- */
  showEnding(id) {
    const ending = STORY_ENDINGS.find((e) => e.id === id);
    if (!ending) return;
    this.endingShown = true;
    this.choicesVisible = false;
    this.els.next.classList.add('hidden');
    this.els.screen.classList.add('hidden');
    this.els.endScreen.classList.remove('hidden');
    this.els.endingCode.textContent = ending.code;
    this.els.endingName.textContent = ending.name;
    this.els.endingSub.textContent = ending.sub;
    this.els.endingQuote.textContent = ending.quote || '';
    this.els.endingDesc.textContent = ending.desc;
    this.endingId = id;
    this.endingTime = 0;
    this.drawEndingScene(id, 0);
    const frags = this.fragCount();
    const hp = this.lastBattle ? this.lastBattle.hp : '-';
    const hpText = this.lastBattle ? hp + '%' : '未交战';
    const relLine = (STORY_RELS || []).map((r) =>
      r.name + ' ' + this.relOf(r.id) + '/3').join(' · ');
    const bails = this.count('bail_total');
    this.els.endingStats.textContent =
      '彩蛋 ' + this.eggCount() + '/3 · 记忆碎片 ' + frags +
      ' · 战斗胜利 ' + this.count('battles_won') +
      ' · 最终机体完整度 ' + hpText + '\n关系 ' + relLine +
      (bails ? '\n本局借过频道 ' + bails + ' 次 · 机体带着旧伤' : '');
    // 五个结局平权：只用各自的主题色标记边框与光晕，不再给某个结局「TRUE / 金色」的正确答案暗示。
    const accents = {
      ash: '#9aa6c8', dawn: '#ffb36b', thirteen: '#ff9a9f',
      reconcile: '#ffb0b8', true: '#c7b6ff',
    };
    this.els.endScreen.style.setProperty('--ending-accent', accents[id] || '#9aa6c8');
    this.els.endingName.style.color = '#f2f6ff';
    this.els.endingCode.textContent = ending.code;
    this.els.bark.classList.add('hidden');
    this.els.chapterCard.classList.add('hidden');

    this.save.endings[id] = true;
    this.save.runs = (this.save.runs || 0) + 1;
    this.save.lastFlags = Object.assign({}, this.flags);
    this.save.lastLog = this.log.slice(-40);
    this.save.lastReview = this.runReview.slice(-50);
    this.save.lastRel = Object.assign({}, this.rel);
    this.save.lastStats = {
      eggs: this.eggCount(), frags, hp,
      wins: this.count('battles_won'), losses: this.count('battles_lost'),
      bails,
    };
    this.save.lastBails = bails;
    this.save.lastDifficulty = this.difficulty;
    this.save.resume = null;
    this.persist();
    this.updateProgress();
    if (typeof this.onRunEnd === 'function') this.onRunEnd();
    if (id === 'true') SFX.win(); else SFX.bell();
  }

  fragCount() {
    return Object.keys(this.flags).filter((k) => k.indexOf('frag_') === 0 && this.flags[k]).length;
  }

  updateProgress() {
    const frags = this.fragCount();
    const eggs = this.eggCount();
    this.els.progress.textContent = '记忆碎片 ' + frags + ' · 彩蛋 ' + eggs + '/3';
  }

  /* ---------------- 档案终端 ---------------- */
  openCodex(tab = 'endings') {
    this.codexPage = 0;
    this.els.modal.classList.remove('hidden');
    this.renderCodex(tab);
    SFX.ui();
  }

  closeCodex() {
    this.els.modal.classList.add('hidden');
  }

  /** 人物档案三态（只读取既有旗标与关系值，不改任何解锁/关系逻辑）
   *  unseen   = 还没遇到：只给姓名代号 + 一句谜语
   *  seen     = 见过了但没交底：只给表面身份
   *  confessed= 已交底：完整档案
   */
  bioStage(id) {
    if (id === 'you') return 'confessed';
    const flags = this.active ? this.flags : (this.save.lastFlags || {});
    const rels = this.active ? this.rel : (this.save.lastRel || {});
    const eggs = this.active ? this.eggs : (this.save.eggs || {});
    const f = (k) => !!flags[k];
    const rel = (k) => rels[k] || 0;
    if (id === 'du') {
      if (f('du_dead') || f('du_father')) return 'confessed';
      if (f('trust_du') || f('asked_forget') || f('frag_calendar') || f('frag_tea') || rel('du') > 0) return 'seen';
    } else if (id === 'baiya') {
      if (f('baiya_sister') || f('frag_log') || rel('baiya') >= 3) return 'confessed';
      if (f('signed_reset') || f('refuse_baiya') || f('deceive_baiya') || f('frag_baiya_slip') || rel('baiya') > 0) return 'seen';
    } else if (id === 'zero') {
      if (f('met_zero_body') || rel('zero') >= 2) return 'confessed';
      if (f('heard_zero') || f('trust_zero') || f('deny_zero') || f('zero_hint') ||
        f('frag_record') || f('bypass_zero') || rel('zero') > 0) return 'seen';
    } else if (id === 'mira') {
      if (f('trust_mira') || f('frag_mira') || rel('mira') >= 2) return 'confessed';
      if (f('frag_tag_item') || rel('mira') > 0) return 'seen';
    } else if (id === 'echo') {
      if (!!eggs.echo || f('frag_log') || f('baiya_sister') || rel('echo') >= 2) return 'confessed';
      if (f('frag_echo') || rel('echo') > 0) return 'seen';
    }
    return 'unseen';
  }

  renderCodex(tab) {
    const body = this.els.modalBody;
    body.innerHTML = '';
    document.querySelectorAll('.codex-tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });

    if (tab === 'endings') {
      STORY_ENDINGS.forEach((e) => {
        const got = !!this.save.endings[e.id];
        const card = document.createElement('div');
        card.className = 'codex-entry' + (got ? '' : ' locked');
        card.innerHTML =
          '<div class="codex-entry-head">' +
            '<span class="codex-code">' + (got || !e.hidden ? e.code : 'ENDING · ???') + '</span>' +
            '<span class="codex-name">' + (got ? e.name : '未归档') + '</span>' +
          '</div>' +
          '<p class="codex-desc">' + (got ? e.desc : (e.hint || '尚未抵达。')) + '</p>' +
          (got ? '<p class="codex-quote">' + e.quote + '</p>' : '');
        body.appendChild(card);
      });
      return;
    }

    if (tab === 'eggs') {
      STORY_EGGS.forEach((egg) => {
        const got = !!this.save.eggs[egg.id] || !!this.eggs[egg.id];
        const card = document.createElement('div');
        card.className = 'codex-entry' + (got ? '' : ' locked');
        card.innerHTML =
          '<div class="codex-entry-head">' +
            '<span class="codex-code">EGG · ' + egg.icon + '</span>' +
            '<span class="codex-name">' + (got ? egg.name : '???') + '</span>' +
          '</div>' +
          '<p class="codex-desc">' + (got ? egg.desc : egg.hint) + '</p>' +
          (got ? '<p class="codex-quote">效果：' + egg.effect + '</p>' : '');
        body.appendChild(card);
      });
      return;
    }

    if (tab === 'fragments') {
      const per = 4;
      const total = Math.max(1, Math.ceil(STORY_FRAGS.length / per));
      this.codexPage = Math.max(0, Math.min(total - 1, this.codexPage || 0));
      const start = this.codexPage * per;
      STORY_FRAGS.slice(start, start + per).forEach((f) => {
        const got = this.active ? this.hasFlag(f.id) : !!(this.save.lastFlags && this.save.lastFlags[f.id]);
        const card = document.createElement('div');
        card.className = 'codex-entry' + (got ? '' : ' locked');
        card.innerHTML =
          '<div class="codex-entry-head">' +
            '<span class="codex-code">FRAG · ' + (start + STORY_FRAGS.indexOf(f) + 1) + '</span>' +
            '<span class="codex-name">' + (got ? f.name : '未记录碎片') + '</span>' +
          '</div>' +
          '<p class="codex-desc">' + (got ? '来源：' + f.from : '线索：' + f.hint) + '</p>';
        body.appendChild(card);
      });
      const pager = document.createElement('div');
      pager.className = 'codex-pager';
      pager.innerHTML =
        '<button class="codex-page-btn" data-dir="-1"' + (this.codexPage <= 0 ? ' disabled' : '') + '>上一页</button>' +
        '<span class="codex-page-label">第 ' + (this.codexPage + 1) + ' / ' + total + ' 页</span>' +
        '<button class="codex-page-btn" data-dir="1"' + (this.codexPage >= total - 1 ? ' disabled' : '') + '>下一页</button>';
      pager.querySelectorAll('.codex-page-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.codexPage += parseInt(btn.dataset.dir, 10);
          this.renderCodex('fragments');
        });
      });
      body.appendChild(pager);
      return;
    }

    if (tab === 'review') {
      const rows = this.active ? this.runReview : (this.save.lastReview || []);
      const head = document.createElement('div');
      head.className = 'codex-entry';
      const relNow = this.active ? this.rel : (this.save.lastRel || {});
      const relText = (STORY_RELS || []).map((r) =>
        r.name + ' ' + (relNow[r.id] || 0) + '/3').join(' · ');
      head.innerHTML =
        '<div class="codex-entry-head"><span class="codex-code">RUN REVIEW</span>' +
        '<span class="codex-name">本轮关键选择 ' + rows.length + ' 条</span></div>' +
        '<p class="codex-desc">' + (rows.length ? relText : '还没有记录。做出选择后，这里会列出选择与它带来的后果。') + '</p>';
      body.appendChild(head);
      const list = document.createElement('div');
      list.className = 'review-list';
      rows.slice(-40).forEach((r) => {
        const row = document.createElement('div');
        row.className = 'review-row';
        row.innerHTML =
          '<span class="review-ch">' + (r.chapter || '') + '</span>' +
          '<span class="review-tx">' + r.text + '</span>' +
          (r.consequence ? '<span class="review-cq">→ ' + r.consequence + '</span>' : '');
        list.appendChild(row);
      });
      body.appendChild(list);
      return;
    }

    if (tab === 'npcs') {
      STORY_BIOS.forEach((n) => {
        const stage = this.bioStage(n.id);
        const card = document.createElement('div');
        card.className = 'codex-entry npc-entry' + (stage === 'unseen' ? ' locked' : '');
        let html =
          '<div class="codex-entry-head">' +
            '<span class="codex-code">' + n.code + '</span>' +
            '<span class="codex-name" style="color:' + n.color + '">' + n.name + '</span>' +
          '</div>';
        if (stage === 'confessed') {
          html +=
            '<p class="codex-desc"><b>身份</b>：' + n.identity + '</p>' +
            '<p class="codex-desc"><b>性格</b>：' + n.trait + '</p>' +
            '<p class="codex-desc"><b>动机</b>：' + n.motive + '</p>' +
            '<p class="codex-desc"><b>口吻</b>：' + n.speech + '</p>' +
            (n.arc ? '<p class="codex-quote">' + n.arc + '</p>' : '');
        } else if (stage === 'seen') {
          html +=
            '<p class="codex-desc"><b>表面身份</b>：' + n.surface + '</p>' +
            '<p class="codex-desc">尚未交底。继续推进剧情，或在对话里问到底。</p>';
        } else {
          html += '<p class="codex-desc">' + n.mystery + '</p>';
        }
        card.innerHTML = html;
        body.appendChild(card);
      });
      return;
    }

    const flags = this.active ? this.flags : (this.save.lastFlags || {});
    const logs = this.active ? this.log : (this.save.lastLog || []);
    const keys = Object.keys(flags).filter((k) => flags[k]);
    const summary = document.createElement('div');
    summary.className = 'codex-entry';
    summary.innerHTML =
      '<div class="codex-entry-head"><span class="codex-code">RUN DATA</span>' +
      '<span class="codex-name">本轮旗标 ' + keys.length + ' 项</span></div>' +
      '<p class="codex-desc">' + (keys.length
        ? keys.map((k) => '<span class="flag-chip">' + k + (flags[k] > 1 ? ' ×' + flags[k] : '') + '</span>').join('')
        : '还没有记录。开始一局剧情模式后，这里会实时记录你的选择。') + '</p>';
    body.appendChild(summary);

    const logTitle = document.createElement('div');
    logTitle.className = 'codex-subtitle';
    logTitle.textContent = '旗标记录';
    body.appendChild(logTitle);
    const list = document.createElement('div');
    list.className = 'codex-log';
    if (!logs.length) {
      list.innerHTML = '<p class="codex-desc">暂无记录。</p>';
    } else {
      logs.slice(-24).forEach((entry) => {
        const row = document.createElement('div');
        row.className = 'codex-log-row';
        row.innerHTML = '<span class="codex-log-ch">' + (entry.chapter || '') + '</span>' +
          '<span class="codex-log-tx">' + entry.text + '</span>';
        list.appendChild(row);
      });
    }
    body.appendChild(list);
  }

  /* ---------------- 通用确认（退出 / 开新档覆盖） ---------------- */
  showConfirm(mode) {
    // mode: 'exit'（默认，退出=自动保存）| 'newgame'（开新档会覆盖继续点）
    const m = mode || 'exit';
    if (m === 'newgame') {
      this.els.confirmTitle.textContent = '从序章重开？';
      this.els.confirmText.textContent = '当前的「继续」存档点会被覆盖。已解锁的结局和彩蛋不会丢失。';
      this.els.confirmOk.textContent = '确认重开';
      this.els.confirmCancel.textContent = '返回菜单';
    } else {
      this.els.confirmTitle.textContent = '退出剧情？';
      this.els.confirmText.textContent = '已自动保存当前进度，可在标题画面「继续」；已解锁的结局和彩蛋会保留在本地。';
      this.els.confirmOk.textContent = '退出到标题';
      this.els.confirmCancel.textContent = '继续剧情';
    }
    this._confirmMode = m;
    this.els.confirm.classList.remove('hidden');
  }

  hideConfirm() {
    this.els.confirm.classList.add('hidden');
  }

  /* ---------------- 提示 ---------------- */
  toast(text) {
    const el = this.els.toast;
    el.textContent = text;
    el.classList.remove('hidden');
    el.classList.add('show');
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      el.classList.remove('show');
      el.classList.add('hidden');
    }, 3400);
  }

  /* ---------------- 结局演出（五个结局各有一段可跳过的像素过场） ---------------- */
  drawEndingScene(id, t) {
    const ctx = this.ectx;
    if (!ctx) return;
    const W = 480, H = 270;
    const time = t || 0;
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = false;
    switch (id) {
      case 'dawn': this.endingDawn(ctx, time, W, H); break;
      case 'thirteen': this.endingThirteen(ctx, time, W, H); break;
      case 'reconcile': this.endingReconcile(ctx, time, W, H); break;
      case 'true': this.endingTrue(ctx, time, W, H); break;
      default: this.endingAsh(ctx, time, W, H); break;
    }
    // 统一暗角 + 细颗粒，把演出压进 CRT 质感里
    const vig = ctx.createRadialGradient(W / 2, H / 2, 90, W / 2, H / 2, 300);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,.72)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 42; i++) {
      const gx = (i * 97 + Math.floor(time * 14) * 31) % W;
      const gy = (i * 53 + Math.floor(time * 9) * 17) % H;
      ctx.globalAlpha = 0.035 + (i % 3) * 0.012;
      ctx.fillStyle = i % 5 === 0 ? '#9fd8ff' : '#ffffff';
      ctx.fillRect(gx, gy, 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  endingDisc(ctx, cx, cy, r, color, step) {
    const s = step || 2;
    ctx.fillStyle = color;
    for (let y = -r; y <= r; y += s) {
      const half = Math.floor(Math.sqrt(Math.max(0, r * r - y * y)));
      if (half > 0) ctx.fillRect(Math.round(cx - half), Math.round(cy + y), half * 2, s);
    }
  }

  endingTint(ctx, W, H, color, alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }

  /* 灰烬归档：回收舱合拢，第三根灯管熄灭 */
  endingAsh(ctx, t, W, H) {
    ctx.fillStyle = '#06060d';
    ctx.fillRect(0, 0, W, H);
    for (let y = 18; y < H; y += 26) {
      ctx.fillStyle = 'rgba(30,32,52,.55)';
      ctx.fillRect(0, y, W, 1);
    }
    for (let x = 40; x < W; x += 88) {
      ctx.fillStyle = 'rgba(20,22,38,.7)';
      ctx.fillRect(x, 0, 1, H);
    }
    // 屋顶三根灯管：第三根先闪，然后熄灭
    const third = t < 1.2 ? 1 : (t < 2.8 ? (Math.sin(t * 17) > 0 ? 0.55 : 0.12) : 0.04);
    const lamps = [{ x: 272, lit: 1 }, { x: 356, lit: 0.86 }, { x: 440, lit: third }];
    lamps.forEach((l) => {
      ctx.fillStyle = '#161a28';
      ctx.fillRect(l.x - 44, 18, 88, 7);
      ctx.fillStyle = 'rgba(190,235,255,' + (0.16 * l.lit) + ')';
      ctx.fillRect(l.x - 40, 25, 80, 3);
      const flick = 0.55 + 0.45 * Math.sin(t * 13 + l.x);
      ctx.fillStyle = 'rgba(210,240,255,' + (0.85 * l.lit * flick) + ')';
      ctx.fillRect(l.x - 34, 24, 68, 2);
      ctx.fillStyle = 'rgba(150,210,255,' + (0.10 * l.lit) + ')';
      ctx.beginPath();
      ctx.moveTo(l.x - 34, 26);
      ctx.lineTo(l.x + 34, 26);
      ctx.lineTo(l.x + 64, 150);
      ctx.lineTo(l.x - 64, 150);
      ctx.closePath();
      ctx.fill();
    });
    // 回收舱：金属外壳 + 逐渐合拢的舱口
    const cx = 345, cy = 150;
    this.endingDisc(ctx, cx, cy, 92, '#1a1d2b');
    this.endingDisc(ctx, cx, cy, 86, '#2b3042');
    this.endingDisc(ctx, cx, cy, 78, '#3c435a');
    this.endingDisc(ctx, cx, cy, 70, '#202532');
    const close = Math.min(1, Math.max(0, (t - 1.4) / 6.4));
    const open = Math.max(5, Math.round(66 - close * 60));
    this.endingDisc(ctx, cx, cy, open, '#070810');
    this.endingDisc(ctx, cx, cy, Math.max(2, Math.round(open * 0.55)), 'rgba(140,220,255,' + (0.55 * (1 - close)) + ')');
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = 'rgba(126,148,196,.42)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, open + 6 + i * 9, 0, Math.PI * 2);
      ctx.stroke();
    }
    // 舱门夹钳
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const px = cx + Math.cos(a) * 80;
      const py = cy + Math.sin(a) * 80;
      ctx.fillStyle = '#59627d';
      ctx.fillRect(Math.round(px) - 3, Math.round(py) - 2, 6, 4);
    }
    // 灰烬
    for (let i = 0; i < 46; i++) {
      const x = (i * 83 + Math.sin(i * 2.1) * 40 + t * 12 * (1 + (i % 3))) % (W + 30) - 15;
      const y = (i * 47 + t * (10 + (i % 5) * 6)) % (H + 20) - 10;
      ctx.globalAlpha = 0.16 + (i % 4) * 0.06;
      ctx.fillStyle = i % 6 === 0 ? '#ffb0a0' : '#9aa6c8';
      ctx.fillRect(Math.round(x), Math.round(y), 2, 1);
    }
    ctx.globalAlpha = 1;
    this.endingTint(ctx, W, H, '#ff9a9f', 0.05 * (1 - close));
    if (typeof PixelFont !== 'undefined') {
      PixelFont.drawText(ctx, 'RECOVERY XIII', cx, cy + 108, { scale: 2, color: 'rgba(150,170,210,.55)', align: 'center' });
    }
    if (close > 0.92) this.endingTint(ctx, W, H, '#000000', (close - 0.92) * 5);
  }

  /* 铁锈黎明：断塔之后，第一次真正的日出 */
  endingDawn(ctx, t, W, H) {
    const warm = Math.min(1, 0.38 + t / 12);
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, 'rgb(' + Math.round(10 + 40 * warm) + ',' + Math.round(8 + 18 * warm) + ',' + Math.round(28 + 18 * warm) + ')');
    sky.addColorStop(0.55, 'rgb(' + Math.round(36 + 150 * warm) + ',' + Math.round(18 + 66 * warm) + ',' + Math.round(60 + 20 * warm) + ')');
    sky.addColorStop(1, 'rgb(' + Math.round(70 + 150 * warm) + ',' + Math.round(30 + 90 * warm) + ',' + Math.round(52 + 30 * warm) + ')');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    // 星屑退场
    for (let i = 0; i < 26; i++) {
      const x = (i * 71) % W;
      const y = (i * 37) % 130;
      ctx.globalAlpha = Math.max(0, 0.5 - warm * 0.6);
      ctx.fillStyle = '#cfe6ff';
      ctx.fillRect(x, y, 1, 1);
    }
    ctx.globalAlpha = 1;
    // 太阳
    const sunY = Math.round(176 - 52 * Math.min(1, t / 9));
    const sunX = 312;
    const glow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 110);
    glow.addColorStop(0, 'rgba(255,235,190,' + (0.55 * warm) + ')');
    glow.addColorStop(0.45, 'rgba(255,170,110,' + (0.28 * warm) + ')');
    glow.addColorStop(1, 'rgba(255,120,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 110, sunY - 110, 220, 220);
    this.endingDisc(ctx, sunX, sunY, 34, 'rgba(255,242,214,' + (0.9 * warm) + ')');
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = 'rgba(255,214,160,' + (0.10 * warm) + ')';
      ctx.fillRect(sunX - 34, sunY + 6 + i * 7, 68, 2);
    }
    // 断塔：两截
    ctx.fillStyle = '#0b0914';
    ctx.fillRect(178, 96, 104, 156);
    ctx.fillRect(342, 112, 96, 140);
    ctx.fillStyle = '#141022';
    ctx.fillRect(178, 96, 12, 156);
    ctx.fillRect(342, 112, 10, 140);
    // 断口锯齿
    ctx.fillStyle = '#0b0914';
    for (let i = 0; i < 8; i++) {
      const y = 96 + i * 9;
      ctx.fillRect(178 + 104, y, 8 + (i % 3) * 7, 6);
      ctx.fillRect(342 - (6 + (i % 2) * 8), 112 + i * 9, 10, 4);
    }
    // 塔顶红灯
    const blink = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.4));
    ctx.globalAlpha = blink;
    ctx.fillStyle = '#ff4d5e';
    ctx.fillRect(224, 88, 5, 5);
    ctx.fillRect(384, 104, 5, 5);
    ctx.globalAlpha = 1;
    // 地平线废墟
    ctx.fillStyle = '#080610';
    for (let x = 0; x < W; x += 22) {
      const h = 8 + ((x * 7) % 22);
      ctx.fillRect(x, 236 - h, 18, h + 34);
    }
    // 米拉：小绿点 + 挥手
    ctx.fillStyle = '#0a1014';
    ctx.fillRect(452, 192, 14, 44);
    ctx.fillStyle = '#d8b58e';
    ctx.fillRect(455, 184, 8, 9);
    ctx.fillStyle = '#a8ff9e';
    ctx.fillRect(455, 187, 8, 2);
    const wave = Math.round(Math.sin(t * 5) * 4);
    ctx.fillStyle = '#0a1014';
    ctx.fillRect(466, 194 + wave, 4, 14);
    // 光尘
    for (let i = 0; i < 34; i++) {
      const x = (i * 67 + t * (4 + i % 4)) % W;
      const y = (i * 43 - t * (2 + i % 3) + H) % H;
      ctx.globalAlpha = 0.12 + warm * 0.18;
      ctx.fillStyle = '#ffe3b0';
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    ctx.globalAlpha = 1;
    this.endingTint(ctx, W, H, '#ff9a5e', 0.05 + warm * 0.06);
  }

  /* 第十三个名字：两具骨架的齿轮咬合 */
  endingThirteen(ctx, t, W, H) {
    ctx.fillStyle = '#05060e';
    ctx.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 12) {
      ctx.fillStyle = 'rgba(24,26,44,.6)';
      ctx.fillRect(0, y, W, 1);
    }
    const cx = 344, cy = 136;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    // 广播波纹
    for (let i = 0; i < 4; i++) {
      const r = 54 + ((t * 26 + i * 34) % 120);
      ctx.globalAlpha = Math.max(0, 0.24 * (1 - r / 190));
      ctx.strokeStyle = '#c7b6ff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // 齿轮
    const drawGear = (gx, gy, r, teeth, ang, ring, hollow) => {
      this.endingDisc(ctx, gx, gy, r, ring);
      this.endingDisc(ctx, gx, gy, Math.round(r * 0.62), hollow);
      for (let i = 0; i < teeth; i++) {
        const a = ang + (i / teeth) * Math.PI * 2;
        const tx = gx + Math.cos(a) * (r + 4);
        const ty = gy + Math.sin(a) * (r + 4);
        ctx.fillStyle = ring;
        ctx.fillRect(Math.round(tx) - 3, Math.round(ty) - 3, 6, 6);
      }
      this.endingDisc(ctx, gx, gy, Math.round(r * 0.2), '#0b0c16');
    };
    drawGear(cx - 30, cy, 42, 12, t * 0.5, '#2f6dff', '#111a33');
    drawGear(cx + 34, cy + 8, 34, 10, -t * 0.62 + 0.3, '#b32633', '#2a0b13');
    ctx.globalAlpha = 0.5 + pulse * 0.5;
    this.endingDisc(ctx, cx, cy + 4, 12, '#ffe066');
    ctx.globalAlpha = 1;
    // 两具机体剪影
    const drawMech = (x, color, dark) => {
      ctx.fillStyle = dark;
      ctx.fillRect(x - 20, 178, 40, 62);
      ctx.fillRect(x - 15, 162, 30, 20);
      ctx.fillStyle = color;
      ctx.fillRect(x - 6, 168, 12, 5);
      ctx.fillRect(x - 16, 184, 8, 26);
      ctx.fillRect(x + 8, 184, 8, 26);
      ctx.fillStyle = dark;
      ctx.fillRect(x - 14, 240, 10, 16);
      ctx.fillRect(x + 4, 240, 10, 16);
    };
    drawMech(258, '#4ff3ff', '#0c1b30');
    drawMech(432, '#ff4d5e', '#2a0b13');
    // 中间握手的光
    const handY = 212 - Math.round(Math.min(1, t / 4) * 18);
    ctx.globalAlpha = 0.5 + Math.sin(t * 3) * 0.2;
    ctx.fillStyle = '#ffe066';
    ctx.fillRect(300, handY, 90, 2);
    ctx.fillRect(338, handY - 5, 12, 12);
    ctx.globalAlpha = 1;
    // 火花
    for (let i = 0; i < 30; i++) {
      const x = cx + Math.sin(i * 2.7 + t) * (30 + (i % 5) * 14);
      const y = cy + 40 - ((t * (18 + i % 7) + i * 13) % 120);
      ctx.globalAlpha = 0.4 + (i % 3) * 0.2;
      ctx.fillStyle = i % 4 === 0 ? '#4ff3ff' : '#ffd79a';
      ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
    ctx.globalAlpha = 1;
    this.endingTint(ctx, W, H, '#ff9a9f', 0.04);
  }

  /* 空白铭牌：一块没有字的牌子，终于被刻上名字 */
  endingReconcile(ctx, t, W, H) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#05060f');
    grad.addColorStop(0.7, '#0b1020');
    grad.addColorStop(1, '#111a2e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    // 雪
    for (let i = 0; i < 80; i++) {
      const x = (i * 61 + t * (6 + i % 5) + Math.sin(t * 0.7 + i) * 12) % (W + 20) - 10;
      const y = (i * 37 + t * (12 + i % 7)) % (H + 20) - 10;
      ctx.globalAlpha = 0.18 + (i % 4) * 0.08;
      ctx.fillStyle = '#dbe9ff';
      ctx.fillRect(Math.round(x), Math.round(y), 1 + (i % 2), 1 + (i % 2));
    }
    ctx.globalAlpha = 1;
    // 链子
    for (let i = 0; i < 12; i++) {
      const y = 24 + i * 9;
      const sway = Math.round(Math.sin(t * 1.2 + i * 0.5) * 4);
      ctx.strokeStyle = 'rgba(140,158,196,.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(344 + sway, y, 4, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // 铭牌
    const px = 284, py = 108, pw = 120, ph = 130;
    ctx.fillStyle = '#0a0c16';
    ctx.fillRect(px - 4, py - 4, pw + 8, ph + 8);
    ctx.fillStyle = '#6f7d96';
    ctx.fillRect(px, py, pw, ph);
    ctx.fillStyle = '#8d9ab0';
    ctx.fillRect(px, py, pw, 4);
    ctx.fillStyle = '#4c566b';
    ctx.fillRect(px, py + ph - 5, pw, 5);
    ctx.fillStyle = '#5a657c';
    ctx.fillRect(px + 6, py + 6, 3, ph - 12);
    ctx.fillStyle = '#9fb0c9';
    ctx.fillRect(px + pw - 9, py + 6, 3, ph - 12);
    // 第一次刻痕（鸟），第二次刻 XIII
    const stage1 = Math.min(1, Math.max(0, (t - 1.2) / 1.6));
    const stage2 = Math.min(1, Math.max(0, (t - 3.2) / 1.6));
    ctx.globalAlpha = stage1;
    ctx.fillStyle = '#2a3040';
    // 一只很小的鸟：两翼 + 身体
    ctx.fillRect(336, 150, 16, 3);
    ctx.fillRect(330, 146, 6, 3);
    ctx.fillRect(352, 146, 6, 3);
    ctx.fillRect(342, 143, 4, 10);
    ctx.fillRect(345, 155, 3, 4);
    ctx.globalAlpha = stage2;
    if (typeof PixelFont !== 'undefined') {
      PixelFont.drawText(ctx, 'XIII', 344, 186, { scale: 3, color: '#2a3040', align: 'center' });
    }
    ctx.globalAlpha = 1;
    // 白鸦碎掉的目镜
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = '#5a1022';
    ctx.fillRect(430, 214, 34, 18);
    ctx.fillStyle = '#ff4d5e';
    ctx.fillRect(432, 216, 30, 14);
    ctx.fillStyle = '#2a0b13';
    ctx.fillRect(444, 216, 2, 14);
    ctx.fillRect(432, 222, 30, 2);
    ctx.globalAlpha = 1;
    // 雪落在铭牌下沿
    ctx.fillStyle = 'rgba(220,235,255,.35)';
    ctx.fillRect(px, py + ph, pw, 3);
    this.endingTint(ctx, W, H, '#8fc4ff', 0.04);
  }

  /* 归零之后：广播的噪点一条条停下 */
  endingTrue(ctx, t, W, H) {
    ctx.fillStyle = '#02030a';
    ctx.fillRect(0, 0, W, H);
    const quiet = Math.min(1, Math.max(0, (t - 1.5) / 6));
    // 中央光柱
    const beamW = 18 + Math.round(quiet * 46);
    const beam = ctx.createLinearGradient(0, 0, 0, H);
    beam.addColorStop(0, 'rgba(199,182,255,0)');
    beam.addColorStop(0.5, 'rgba(199,182,255,' + (0.06 + quiet * 0.14) + ')');
    beam.addColorStop(1, 'rgba(199,182,255,0)');
    ctx.fillStyle = beam;
    ctx.fillRect(350 - beamW / 2, 0, beamW, H);
    // 噪点竖条：随安静度减少
    const bands = Math.round(34 * (1 - quiet));
    for (let i = 0; i < bands; i++) {
      const x = (i * 37 + Math.floor(t * 30) * 11) % W;
      const w = 1 + (i % 3);
      const h = 20 + ((i * 53) % 90);
      const y = (i * 71 + Math.floor(t * 40)) % (H - h);
      ctx.globalAlpha = 0.04 + (i % 5) * 0.012;
      ctx.fillStyle = i % 4 === 0 ? '#8fc4ff' : '#c7b6ff';
      ctx.fillRect(x, y, w, h);
    }
    ctx.globalAlpha = 1;
    // 广播波形：振幅逐渐归零
    const amp = 20 * (1 - quiet);
    ctx.strokeStyle = 'rgba(120,224,255,' + (0.35 + 0.4 * (1 - quiet)) + ')';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 3) {
      const y = 148 + Math.sin(x * 0.055 + t * 9) * amp * Math.sin(x * 0.012 + 0.6);
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    if (quiet > 0.9) {
      ctx.fillStyle = 'rgba(160,235,255,.55)';
      ctx.fillRect(0, 148, W, 1);
    }
    // 三道退场的影子
    const fade = Math.max(0, 1 - t / 6);
    if (fade > 0) {
      ctx.globalAlpha = fade * 0.55;
      ctx.fillStyle = '#ffd79a';
      ctx.fillRect(258, 120, 42, 68);
      ctx.fillRect(268, 104, 24, 18);
      ctx.fillRect(254, 100, 52, 6);
      ctx.fillStyle = '#dfe6f2';
      ctx.fillRect(334, 114, 34, 80);
      ctx.fillRect(340, 98, 22, 18);
      ctx.fillStyle = '#b32633';
      ctx.fillRect(424, 118, 40, 74);
      ctx.fillRect(430, 100, 28, 20);
      ctx.globalAlpha = 1;
    }
    // 狗牌：XIII
    const tagY = 210 + Math.round(Math.sin(t * 1.4) * 2);
    ctx.fillStyle = '#0a0c16';
    ctx.fillRect(319, tagY - 3, 62, 44);
    ctx.fillStyle = '#6f7d96';
    ctx.fillRect(321, tagY, 58, 38);
    ctx.fillStyle = '#9fb0c9';
    ctx.fillRect(321, tagY, 58, 3);
    if (typeof PixelFont !== 'undefined') {
      PixelFont.drawText(ctx, 'XIII', 350, tagY + 13, { scale: 2, color: '#2a3040', align: 'center' });
    }
    // 最后一粒光
    const dot = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.7));
    ctx.globalAlpha = dot;
    ctx.fillStyle = '#8fc4ff';
    ctx.fillRect(348, tagY + 30, 4, 4);
    ctx.globalAlpha = 1;
  }

  /* ---------------- 场景渲染 ---------------- */
  /** 剧情场景的统一气氛层：按场景轻微调色 + 镜头前尘埃 + 主角身后的柔光 */
  drawStoryAtmosphere(ctx) {
    const t = this.time;
    const grade = {
      rooftop: '#ff3f9a', factory: '#3fe0c0', graveyard: '#b9a6ff',
      clocktower: '#ffd79a', sakura: '#ff9ec4', matrix: '#57ff9a',
      orbit: '#6fa8ff', volcano: '#ff8a4d',
    }[this.stage] || '#8fc4ff';

    // 场景色偏：让每个章节有自己的空气颜色
    ctx.globalAlpha = 0.07;
    ctx.fillStyle = grade;
    ctx.fillRect(0, 0, 480, 270);
    ctx.globalAlpha = 1;

    // 主角身后的柔光，把对话主体从背景里托出来
    const f = this.game.fighters[0];
    const sx = Math.round(f.x) + 4;
    const sy = Math.round(f.y) - 18;
    const halo = ctx.createRadialGradient(sx, sy, 6, sx, sy, 92);
    halo.addColorStop(0, this.rgba(grade, 0.16));
    halo.addColorStop(1, this.rgba(grade, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(sx - 92, sy - 92, 184, 184);

    // 镜头前尘埃：比背景颗粒更大、更快，制造纵深
    for (let i = 0; i < 26; i++) {
      const speed = 5 + (i % 4) * 3;
      const x = (i * 71 + Math.sin(t * 0.5 + i * 1.7) * 26 + t * speed) % (480 + 40) - 20;
      const y = (i * 43 - t * (3 + (i % 3) * 2) + 270 + 40) % (270 + 40) - 20;
      const size = i % 5 === 0 ? 2 : 1;
      ctx.globalAlpha = 0.12 + (i % 4) * 0.05;
      ctx.fillStyle = i % 7 === 0 ? grade : '#dfe8ff';
      ctx.fillRect(Math.round(x), Math.round(y), size, size);
    }
    ctx.globalAlpha = 1;
  }

  render() {
    const ctx = this.game.ctx;
    ctx.clearRect(0, 0, 480, 270);
    drawBackground(ctx, this.time, this.stage);
    this.drawStoryAtmosphere(ctx);

    // 底部渐暗，压住对话层
    const grad = ctx.createLinearGradient(0, 150, 0, 270);
    grad.addColorStop(0, 'rgba(4,5,14,0)');
    grad.addColorStop(0.55, 'rgba(4,5,14,.45)');
    grad.addColorStop(1, 'rgba(4,5,14,.85)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 150, 480, 120);

    // 主角机甲
    const f = this.game.fighters[0];
    drawFighter(ctx, f);

    // 说话人立绘
    if (this.portraitId) {
      const npc = Object.keys(STORY_NPCS).find((k) => STORY_NPCS[k].portrait === this.portraitId);
      const color = npc ? STORY_NPCS[npc].color : '#8fc4ff';
      const glow = ctx.createRadialGradient(368, 108, 10, 368, 108, 95);
      glow.addColorStop(0, this.rgba(color, 0.22));
      glow.addColorStop(1, this.rgba(color, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(258, 8, 220, 200);

      const bob = Math.round(Math.sin(this.time * 1.6) * 2);
      ctx.drawImage(this.els.portrait, 298, 34 + bob, 148, 148);

      ctx.strokeStyle = this.rgba(color, 0.65);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(288, 30); ctx.lineTo(288, 44); ctx.lineTo(302, 30);
      ctx.moveTo(458, 30); ctx.lineTo(458, 44); ctx.lineTo(444, 30);
      ctx.stroke();
    }

    // 章节转场条
    ctx.fillStyle = 'rgba(5,6,16,.55)';
    ctx.fillRect(0, 0, 480, 24);
    ctx.fillStyle = 'rgba(56,244,255,.35)';
    ctx.fillRect(0, 23, 480, 1);
  }

  rgba(hex, alpha) {
    const h = hex.replace('#', '');
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  /* ---------------- 事件绑定 ---------------- */
  bind() {
    this.els.next.addEventListener('click', (e) => {
      e.stopPropagation();
      this.advance();
    });
    this.els.screen.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      if (e.target.closest('.story-choices')) return;
      this.advance();
    });

    this.els.thinkBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleInner();
    });
    document.getElementById('story-codex-btn').addEventListener('click', () => this.openCodex('endings'));
    document.getElementById('story-exit-btn').addEventListener('click', () => this.showConfirm());
    document.getElementById('story-modal-close').addEventListener('click', () => this.closeCodex());
    // 清除存档：两次点击确认（4 秒内不确认自动取消）
    const wipeBtn = document.getElementById('codex-wipe');
    let wipeTimer = null;
    wipeBtn.addEventListener('click', () => {
      if (!wipeBtn.classList.contains('armed')) {
        wipeBtn.classList.add('armed');
        wipeBtn.textContent = '确认清除？';
        clearTimeout(wipeTimer);
        wipeTimer = setTimeout(() => {
          wipeBtn.classList.remove('armed');
          wipeBtn.textContent = '清除存档';
        }, 4000);
        SFX.ui();
        return;
      }
      clearTimeout(wipeTimer);
      wipeBtn.classList.remove('armed');
      wipeBtn.textContent = '清除存档';
      this.wipeSave();
      if (typeof this.onRunEnd === 'function') this.onRunEnd();
      if (typeof this.onExit === 'function') this.onExit();
    });
    document.querySelectorAll('.codex-tab').forEach((btn) => {
      btn.addEventListener('click', () => this.renderCodex(btn.dataset.tab));
    });
    this.els.modal.addEventListener('click', (e) => {
      if (e.target === this.els.modal) this.closeCodex();
    });

    this.els.confirmOk.addEventListener('click', () => {
      const mode = this._confirmMode || 'exit';
      this.hideConfirm();
      if (mode === 'newgame') {
        if (typeof this.onNewGameConfirm === 'function') this.onNewGameConfirm();
      } else {
        if (typeof this.onExit === 'function') this.onExit();
      }
    });
    this.els.confirmCancel.addEventListener('click', () => this.hideConfirm());

    document.getElementById('guide-close').addEventListener('click', () => this.closeGuide());
    // 指引浮层：点空白处也算「一键关闭」，避免首次进入时点了没反应
    this.els.guide.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      this.closeGuide();
    });
    this.els.bailSkip.addEventListener('click', () => this.applyBailout(this.bailNode));
    this.els.bailRetry.addEventListener('click', () => {
      this.els.bail.classList.add('hidden');
      if (this.bailNodeId) this.enterNode(this.bailNodeId);
    });

    document.getElementById('ending-review').addEventListener('click', () => this.openCodex('review'));
    document.getElementById('ending-codex').addEventListener('click', () => this.openCodex('endings'));
    document.getElementById('ending-restart').addEventListener('click', () => {
      this.els.endScreen.classList.add('hidden');
      this.start(this.difficulty);
    });
    document.getElementById('ending-menu').addEventListener('click', () => {
      if (typeof this.onExit === 'function') this.onExit();
    });

    window.addEventListener('keydown', (e) => {
      if (!this.active) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const modalOpen = !this.els.modal.classList.contains('hidden');
      const confirmOpen = !this.els.confirm.classList.contains('hidden');

      if (modalOpen) {
        if (e.code === 'Escape') this.closeCodex();
        return;
      }
      if (confirmOpen) {
        if (e.code === 'Escape') this.hideConfirm();
        return;
      }
      if (!this.els.guide.classList.contains('hidden')) {
        if (e.code === 'Escape' || e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.closeGuide();
        }
        return;
      }
      if (!this.els.bail.classList.contains('hidden')) return;
      if (this.battleActive) return;
      if (this.endingShown) return;

      if (e.code === 'Escape') {
        this.showConfirm();
        return;
      }
      if (this.cardVisible) return;
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        this.advance();
        return;
      }
      if (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3' ||
          e.code === 'Digit4' || e.code === 'Digit5') {
        const idx = parseInt(e.code.slice(5), 10) - 1;
        const buttons = Array.from(this.els.choices.querySelectorAll('.story-choice'))
          .filter((b) => !b.disabled);
        if (buttons[idx]) {
          e.preventDefault();
          buttons[idx].click();
        }
      }
    });
  }
}
