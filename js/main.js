/* 启动入口：菜单、暂停、结算与主循环 */
(() => {
  const canvas = document.getElementById('game');
  const game = new Game(canvas);
  window.mechGame = game; // 便于控制台调试
  const kb = game.keyboard;
  const storyMode = new StoryMode(game);
  window.storyMode = storyMode;
  storyMode.onExit = () => backToMenu();
  // 开新档覆盖确认通过后，真正开始新局
  let pendingDifficulty = null;
  storyMode.onNewGameConfirm = () => {
    if (pendingDifficulty) startStoryNow(pendingDifficulty);
  };

  const screenMenu = document.getElementById('screen-menu');
  const screenPause = document.getElementById('screen-pause');
  const screenResult = document.getElementById('screen-result');
  const screenStoryEnd = document.getElementById('screen-story-end');
  const screenDiff = document.getElementById('screen-diff');
  const btnEasy = document.getElementById('btn-easy');
  const btnAutoBlock = document.getElementById('btn-autoblock');
  const resultTitle = document.getElementById('result-title');
  const resultScore = document.getElementById('result-score');
  const menuStart = document.getElementById('menu-start');
  const menuContinue = document.getElementById('menu-continue');
  const menuContinueDesc = document.getElementById('menu-continue-desc');
  const menuCodex = document.getElementById('menu-codex');
  const menuCodexDesc = document.getElementById('menu-codex-desc');

  // 对战入口已从 UI 移除；以下变量仅供内部接口 / 调试开关（?play=）使用
  let lastMode = 'single';
  let lastDiff = 'normal';
  let lastStage = 'rooftop';
  let selectedStage = 'rooftop';

  const show = (el) => el.classList.remove('hidden');
  const hide = (el) => el.classList.add('hidden');
  const resultVisible = () => !screenResult.classList.contains('hidden');
  const menuVisible = () => !screenMenu.classList.contains('hidden');

  document.addEventListener('pointerdown', () => SFX.init(), { once: true });

  /* ---------- 模式选择 ---------- */
  function startMatch(mode, diff, stage) {
    lastMode = mode;
    lastDiff = diff;
    lastStage = stage || selectedStage;
    hide(screenMenu);
    hide(screenPause);
    hide(screenResult);
    hide(screenStoryEnd);
    game.startMatch(mode, diff, lastStage);
  }

  function startStory(difficulty) {
    // 若已有「继续」存档点，先弹覆盖确认；确认后通过 onNewGameConfirm 回调进入 startStoryNow
    if (storyMode.save && storyMode.save.resume) {
      pendingDifficulty = difficulty;
      storyMode.showConfirm('newgame');
      return;
    }
    startStoryNow(difficulty);
  }

  function startStoryNow(difficulty) {
    hide(screenMenu);
    hide(screenPause);
    hide(screenResult);
    hide(screenStoryEnd);
    hide(screenDiff);
    SFX.init();
    game.stop();
    storyMode.start(difficulty === 'easy' ? 'easy' : 'standard');
  }

  /** 「开始剧情」先弹难度选择（标准 / 轻松保底） */
  function openDifficulty() {
    hide(screenPause);
    hide(screenResult);
    hide(screenStoryEnd);
    show(screenDiff);
    SFX.ui();
  }

  /** 从标题菜单读取存档快照继续剧情 */
  function continueStory() {
    if (!storyMode.canResume()) {
      refreshMenu();
      return;
    }
    hide(screenMenu);
    hide(screenPause);
    hide(screenResult);
    hide(screenStoryEnd);
    SFX.init();
    game.stop();
    storyMode.resume();
  }

  /** 刷新标题菜单：继续可用性 / 已解锁结局与碎片 */
  function refreshMenu() {
    const can = storyMode.canResume();
    menuContinue.disabled = !can;
    menuContinue.setAttribute('aria-disabled', can ? 'false' : 'true');
    if (can) {
      const r = storyMode.save.resume;
      menuContinueDesc.textContent = '回到「' + (r.chapter || r.nodeId || '存档点') + '」';
    } else {
      menuContinueDesc.textContent = '暂无存档';
    }

    const endings = storyMode.save.endings || {};
    const unlocked = Object.keys(endings).filter((k) => endings[k]).length;
    const flags = storyMode.save.lastFlags || {};
    const frags = Object.keys(flags).filter((k) => k.indexOf('frag_') === 0 && flags[k]).length;
    menuCodexDesc.textContent = '结局 ' + unlocked + '/' + STORY_ENDINGS.length +
      ' · 记忆碎片 ' + frags + ' · 人物';
  }

  menuStart.addEventListener('click', () => {
    SFX.init();
    openDifficulty();
  });
  document.getElementById('diff-easy').addEventListener('click', () => startStory('easy'));
  document.getElementById('diff-standard').addEventListener('click', () => startStory('standard'));
  document.getElementById('diff-back').addEventListener('click', () => {
    hide(screenDiff);
    SFX.ui();
  });
  menuContinue.addEventListener('click', () => {
    SFX.ui();
    continueStory();
  });
  menuCodex.addEventListener('click', () => {
    SFX.init();
    storyMode.openCodex('endings');
  });
  storyMode.onRunEnd = refreshMenu;
  refreshMenu();

  game.onMatchEnd = ({ winner, wins }) => {
    if (storyMode.handleMatchEnd({ winner, wins })) return;
    const p1 = 'AZURE-7';
    const p2 = 'CRIMSON-X';
    if (winner === 0) {
      resultTitle.textContent = p1 + ' 胜利';
      resultTitle.style.color = '#8fc4ff';
      resultTitle.style.textShadow = '0 0 18px rgba(56,244,255,.65)';
    } else if (winner === 1) {
      resultTitle.textContent = p2 + ' 胜利';
      resultTitle.style.color = '#ff9a9f';
      resultTitle.style.textShadow = '0 0 18px rgba(255,63,154,.65)';
    } else {
      resultTitle.textContent = '平 局';
      resultTitle.style.color = '#ffe066';
      resultTitle.style.textShadow = '0 0 18px rgba(255,224,102,.55)';
    }
    resultScore.textContent = wins[0] + ' : ' + wins[1];
    show(screenResult);
  };

  /* ---------- 暂停 / 返回 ---------- */
  function refreshPauseTools() {
    const inBattle = storyMode.active && storyMode.battleActive;
    btnEasy.classList.toggle('hidden', !inBattle);
    btnAutoBlock.classList.toggle('hidden', !inBattle);
    if (!inBattle) return;
    const easy = !!(game.storyBattle && game.storyBattle.easy);
    btnEasy.textContent = easy ? '难度：轻松（仅本场）' : '降低难度（轻松）';
    btnEasy.disabled = easy;
    btnAutoBlock.textContent = '自动格挡：' + (storyMode.autoBlock ? '开' : '关');
    btnAutoBlock.classList.toggle('active', storyMode.autoBlock);
  }

  function setPaused(value) {
    if (!game.running || game.phase === 'over') return;
    if (resultVisible()) return;
    game.paused = value;
    if (value) {
      refreshPauseTools();
      show(screenPause);
    } else {
      hide(screenPause);
    }
    SFX.ui();
  }

  btnEasy.addEventListener('click', () => {
    storyMode.lowerDifficulty();
    refreshPauseTools();
  });
  btnAutoBlock.addEventListener('click', () => {
    storyMode.toggleAutoBlock();
    refreshPauseTools();
  });

  function backToMenu() {
    storyMode.exit();
    storyMode.closeCodex();
    game.stop();
    hide(screenPause);
    hide(screenResult);
    hide(screenStoryEnd);
    hide(screenDiff);
    show(screenMenu);
    refreshMenu();
    SFX.ui();
  }

  function retry() {
    hide(screenPause);
    hide(screenResult);
    hide(screenStoryEnd);
    if (storyMode.battleActive) {
      storyMode.retryBattle();
      return;
    }
    if (storyMode.active) {
      storyMode.start(storyMode.difficulty);
      return;
    }
    game.startMatch(lastMode, lastDiff, lastStage);
  }

  document.getElementById('btn-resume').addEventListener('click', () => setPaused(false));
  document.getElementById('btn-restart').addEventListener('click', retry);
  document.getElementById('btn-menu').addEventListener('click', backToMenu);
  document.getElementById('btn-again').addEventListener('click', retry);
  document.getElementById('btn-result-menu').addEventListener('click', backToMenu);

  /* ---------- 全局快捷键 ---------- */
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (storyMode.active) {
      if (storyMode.battleActive) {
        if (e.code === 'Escape') setPaused(!game.paused);
        else if (e.code === 'KeyR') retry();
      }
      return;
    }

    // 标题菜单只剩剧情入口：Enter / Space 开新档，S 保留旧习惯
    if (menuVisible()) {
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyS') {
        e.preventDefault();
        SFX.init();
        openDifficulty();
      }
      return;
    }

    if (e.code === 'Escape') {
      if (resultVisible()) {
        backToMenu();
        return;
      }
      if (game.running && game.phase !== 'over') {
        setPaused(!game.paused);
      }
      return;
    }

    if (e.code === 'KeyR') {
      if (resultVisible()) {
        retry();
        return;
      }
      if (game.running) {
        retry();
      }
      return;
    }
  });

  /* 调试 / 截图用开关：UI 已收敛为剧情模式，但 ?play=single|versus 仍可直接开局，
     便于回归验证对战逻辑（startMatch / ai.js / STAGE_RULES 均未删除）。 */
  const params = new URLSearchParams(location.search);
  // ?reset=1：彻底清除本地存档（含首次指引标记），回到全新未开始状态
  if (params.get('reset') === '1') {
    storyMode.wipeSave(true);
    refreshMenu();
  }
  const autoPlay = params.get('play');
  if (autoPlay) {
    startMatch(
      autoPlay === 'versus' ? 'versus' : 'single',
      params.get('diff') || 'normal',
      params.get('stage') || 'rooftop'
    );
  }
  if (params.get('story')) {
    // ?story=easy 可直接以轻松保底开档（调试 / 验证用）
    startStory(params.get('story') === 'easy' ? 'easy' : 'standard');
  }

  /* ---------- 主循环 ---------- */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (storyMode.active && !storyMode.battleActive) {
      storyMode.update(dt);
      storyMode.render();
    } else {
      // Boss 战中的血量阈值台词 / NPC 插话由剧情层驱动
      if (storyMode.active && storyMode.battleActive) storyMode.updateBattle(dt);
      game.update(dt);
      game.render();
    }
    kb.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
