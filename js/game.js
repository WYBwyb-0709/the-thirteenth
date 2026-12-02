/* ---------- 地图特殊玩法配置 ---------- */
const STAGE_RULES = {
  // 霓虹屋顶：两处霓虹电涌，预警后放电
  rooftop: {
    hud: 'ELECTRIC SURGE', kind: 'zone', zoneType: 'shock',
    zones: [{ x: 92, w: 62 }, { x: 326, w: 62 }],
    warn: 1.1, active: 0.9, gap: 2.4,
    dmg: 6, guardCost: 8, kb: 8, stun: 0.35, lift: 0, color: '#66f4ff', sfx: 'zap',
  },
  // 遗迹工厂：蒸汽喷口，把机甲冲上天
  factory: {
    hud: 'STEAM VENTS', kind: 'zone', zoneType: 'steam',
    zones: [{ x: 150, w: 42 }, { x: 288, w: 42 }],
    warn: 0.85, active: 0.85, gap: 1.9,
    dmg: 5, guardCost: 8, kb: 26, stun: 0.4, lift: 155, color: '#ffd79a', sfx: 'steam',
  },
  // 熔岩地窟：随机位置熔岩喷发
  lava: {
    hud: 'RANDOM ERUPTION', kind: 'zone', zoneType: 'lava',
    zoneCount: 2, zoneW: 58,
    warn: 0.9, active: 0.7, gap: 2.1,
    dmg: 8, guardCost: 12, kb: 8, stun: 0.35, lift: 170, color: '#ff9a3d', sfx: 'erupt',
  },
  // 极光冰原：冰面滑行
  glacier: {
    hud: 'SLIPPERY ICE', kind: 'ice',
    speedMul: 1.12, slipAccel: 6.5, slipFriction: 1.5,
  },
  // 黄沙废墟：周期沙尘暴推挤
  desert: {
    hud: 'SANDSTORM', kind: 'wind',
    speedMul: 0.9, calm: 2.4, windDur: 3.0, windSpeed: 50, color: '#ffc978', sfx: 'wind',
  },
  // 深海基地：低重力浮力
  ocean: {
    hud: 'LOW GRAVITY', kind: 'lowgrav',
    gravityMul: 0.55, jumpMul: 1.3, speedMul: 0.94,
  },
  // 轨道空间站：周期性减压气流
  orbit: {
    hud: 'DECOMPRESSION', kind: 'pull',
    speedMul: 0.94, calm: 3.0, windDur: 2.2, windSpeed: 62, color: '#8fe6ff', sfx: 'wind',
  },
  // 樱花庭院：中央结界回血回能
  sakura: {
    hud: 'SANCTUARY', kind: 'aura',
    auraX: 180, auraW: 120, heal: 2.2, energy: 10, guard: 6,
  },
  // 数据矩阵：两端传送门
  matrix: {
    hud: 'WARP GATES', kind: 'warp',
    portals: [{ x: 72 }, { x: 408 }], cooldown: 0.9,
  },
  // 钟楼街区：钟声全场硬直
  clocktower: {
    hud: 'BELL TOLL', kind: 'bell',
    period: 8.0, warn: 1.5, stun: 0.45,
  },
  // 幽灵墓地：横穿场地的幽灵
  graveyard: {
    hud: 'HAUNTING', kind: 'ghost',
    spawn: 2.6, ghostSpeed: 68,
    dmg: 6, guardCost: 10, kb: 22, stun: 0.25, color: '#b9a6ff', sfx: 'ghost',
  },
  // 火山天桥：三处喷口同时喷发
  volcano: {
    hud: 'TRIPLE ERUPTION', kind: 'zone', zoneType: 'lava',
    zones: [{ x: 88, w: 52 }, { x: 214, w: 52 }, { x: 340, w: 52 }],
    warn: 1.0, active: 0.8, gap: 2.3,
    dmg: 9, guardCost: 12, kb: 6, stun: 0.35, lift: 200, color: '#ff6a2a', sfx: 'erupt',
  },
};

/* 对局控制：回合流程、碰撞、弹丸、胜负判定 */
class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;

    this.keyboard = new KeyboardState();
    this.keyboard.attach();
    this.keyboard.onFirstGesture = () => SFX.init();

    this.fighters = [
      new Fighter(0, 'AZURE-7'),
      new Fighter(1, 'CRIMSON-X'),
    ];
    this.bolts = [];
    this.fx = new Effects();
    this.ai = new AIController('normal');

    this.time = 0;
    this.roundTimeLimit = 60;
    this.roundTimer = this.roundTimeLimit;
    this.round = 1;
    this.wins = [0, 0];

    this.mode = 'single';
    this.difficulty = 'normal';
    this.stage = 'rooftop';
    this.rules = STAGE_RULES[this.stage] || null;
    this.stageWind = 0;
    this.roundsToWin = 2;
    this.storyBattle = null;
    // 格挡窗口提示（0–1，越大越接近命中）与自动格挡节奏
    this.parryWindow = 0;
    this.parrySeen = false;
    this.autoBlockCd = 0;
    this.resetHazard();
    this.running = false;
    this.paused = false;
    this.phase = 'idle';
    this.readyTimer = 0;
    this.koTimer = 0;
    this.pendingWinner = -1;
    this.matchWinner = -1;
    this.banner = null;
    this.onMatchEnd = null;
  }

  startMatch(mode, difficulty, stage) {
    this.mode = mode;
    this.difficulty = difficulty || 'normal';
    this.stage = STAGE_LABELS[stage] ? stage : 'rooftop';
    this.rules = STAGE_RULES[this.stage] || null;
    this.stageWind = 0;
    this.roundsToWin = 2;
    this.storyBattle = null;
    this.fighters[0].name = 'AZURE-7';
    this.fighters[1].name = 'CRIMSON-X';
    this.ai = new AIController(this.difficulty);

    this.wins = [0, 0];
    this.round = 1;
    this.matchWinner = -1;
    this.pendingWinner = -1;
    this.running = true;
    this.paused = false;
    this.bolts = [];
    this.fx = new Effects();
    this.resetRound();
    SFX.start();
  }

  /** 剧情模式战斗：单回合决胜，敌方可以改名 / 调整初始耐久 */
  startStoryBattle(cfg = {}) {
    this.startMatch('story', cfg.diff || 'normal', cfg.stage || 'rooftop');
    this.roundsToWin = 1;
    this.storyBattle = cfg;
    const enemy = this.fighters[1];
    enemy.name = cfg.name || 'CRIMSON-X';
    if (cfg.enemyStartHp && cfg.enemyStartHp < 100) {
      enemy.hp = cfg.enemyStartHp;
      enemy.hpGhost = cfg.enemyStartHp;
    }
    // 轻松（保底）：AI 反应与出手节奏再放缓一档
    if (cfg.easy) this.ai = new AIController('bail');
    this.autoBlockCd = 0;
    this.parryWindow = 0;
    this.parrySeen = false;
    const p = this.fighters[0];
    p.hp = 100;
    p.hpGhost = 100;
    if (cfg.boss) this.showBanner('BOSS', '#ff5a6e', 4, 1.1, 92);
    else this.showBanner('DUEL', '#ffe066', 3, 1.1, 92);
  }

  stop() {
    this.running = false;
    this.paused = false;
    this.phase = 'idle';
    this.banner = null;
    this.bolts = [];
    this.stageWind = 0;
    this.fighters.forEach((f, i) => f.reset(i === 0 ? 128 : 352));
    this.resetHazard();
  }

  resetRound() {
    this.fighters.forEach((f, i) => f.reset(i === 0 ? 128 : 352));
    this.resetHazard();
    this.bolts.length = 0;
    this.fx.particles.length = 0;
    this.fx.texts.length = 0;
    this.roundTimer = this.roundTimeLimit;
    this.phase = 'ready';
    this.readyTimer = 1.5;
    this.koTimer = 0;
    this.pendingWinner = -1;
    this.ai.reset();
    this.showBanner('ROUND ' + this.round, '#eaf4ff', 3, 1.1, 92);
  }

  showBanner(text, color = '#ffffff', scale = 3, duration = 0.9, y = 92) {
    this.banner = { text, color, scale, timer: duration, duration, y };
  }

  /* ---------- 输入映射 ---------- */
  playerControls(index) {
    const kb = this.keyboard;
    if (index === 0) {
      return {
        left: kb.isDown('KeyA'),
        right: kb.isDown('KeyD'),
        jump: kb.pressed('KeyW'),
        melee: kb.pressed('KeyF'),
        shoot: kb.pressed('KeyG'),
        block: kb.isDown('KeyH'),
        super: kb.pressed('Space'),
      };
    }
    return {
      left: kb.isDown('ArrowLeft'),
      right: kb.isDown('ArrowRight'),
      jump: kb.pressed('ArrowUp'),
      melee: kb.pressed('Comma'),
      shoot: kb.pressed('Period'),
      block: kb.isDown('Slash'),
      super: kb.pressed('Enter'),
    };
  }

  emptyControls() {
    return {
      left: false, right: false, jump: false,
      melee: false, shoot: false, block: false, super: false,
    };
  }

  /** 敌方攻击命中前 0.3 秒内返回 0–1 的接近度，用于格挡窗口提示 */
  computeParryWindow() {
    const p = this.fighters[0];
    const e = this.fighters[1];
    if (!p || !e || p.ko || e.ko || !p.canAct()) return 0;
    let t = Infinity;

    if (e.meleeTimer > 0) {
      const st = e.stats;
      const total = e.airMelee ? st.airTotal : st.meleeTotal;
      const win = e.airMelee ? st.airActive : st.meleeActive;
      const reach = (e.airMelee ? 44 : st.meleeRange) + 22;
      if (Math.abs(e.x - p.x) <= reach) {
        const elapsed = total - e.meleeTimer;
        if (elapsed < win[0]) t = Math.min(t, win[0] - elapsed);
        else if (elapsed <= win[1] + 0.05) t = 0;
      }
    }

    for (const b of this.bolts) {
      if (b.ownerIndex !== 1 || b.vx === 0) continue;
      if ((p.x - b.x) * b.vx <= 0) continue;
      const dist = Math.abs(p.x - b.x) - (b.radius || 4) - 12;
      if (dist <= 0) { t = 0; break; }
      t = Math.min(t, dist / Math.abs(b.vx));
    }

    if (t === Infinity || t > 0.3) return 0;
    this.parrySeen = true;
    return Math.min(1, Math.max(0, 1 - Math.max(0, t) / 0.3));
  }

  /** 自动格挡：在最佳窗口按下防御；代价是攻击输入被节流 */
  applyAutoBlock(c1) {
    const p = this.fighters[0];
    if (!p || p.ko) return;
    // 窗口过半（约命中前 0.15s）才按下，模拟“最佳窗口”，可触发完美格挡
    if (this.parryWindow >= 0.5 && p.guard > 8 && p.canAct()) c1.block = true;
    if (c1.melee || c1.shoot) {
      if (this.autoBlockCd > 0) {
        c1.melee = false;
        c1.shoot = false;
      } else {
        this.autoBlockCd = 0.6;
      }
    }
  }

  /* ---------- 更新 ---------- */
  update(dt) {
    this.time += dt;
    this.fx.update(dt);
    if (this.banner) {
      this.banner.timer -= dt;
      if (this.banner.timer <= 0) this.banner = null;
    }
    this.autoBlockCd = Math.max(0, this.autoBlockCd - dt);
    if (this.paused || this.phase !== 'fight') this.parryWindow = 0;
    if (this.paused) return;

    this.stageWind = 0;

    if (!this.running) {
      this.updateFighters(dt, null, null);
      return;
    }

    if (this.phase === 'ready') {
      this.readyTimer -= dt;
      this.updateFighters(dt, null, null);
      if (this.readyTimer <= 0) {
        this.phase = 'fight';
        this.showBanner('FIGHT!', '#ffe066', 4, 0.85, 92);
        SFX.fight();
      }
      return;
    }

    if (this.phase === 'fight') {
      this.parryWindow = this.computeParryWindow();
      const c1 = this.playerControls(0);
      if (this.storyBattle && this.storyBattle.autoBlock) this.applyAutoBlock(c1);
      const c2 = (this.mode === 'single' || this.mode === 'story')
        ? this.ai.update(dt, this.fighters[1], this.fighters[0], this)
        : this.playerControls(1);
      // 轻松（保底）：玩家护盾缓慢自动回复
      if (this.storyBattle && this.storyBattle.easy) {
        const p = this.fighters[0];
        if (!p.ko) p.guard = Math.min(100, p.guard + 3.5 * dt);
      }
      // 先结算地图机制（风场/危险区），机甲再用最新的场效应移动
      this.updateStageRules(dt);
      this.updateFighters(dt, c1, c2);
      this.updateBolts(dt);
      this.checkMelee(this.fighters[0], this.fighters[1]);
      this.checkMelee(this.fighters[1], this.fighters[0]);
      this.checkSuper(this.fighters[0], this.fighters[1]);
      this.checkSuper(this.fighters[1], this.fighters[0]);

      this.roundTimer -= dt;
      if (this.fighters[0].ko || this.fighters[1].ko) {
        this.resolveKO();
      } else if (this.roundTimer <= 0) {
        this.roundTimer = 0;
        this.resolveTimeUp();
      }
      return;
    }

    if (this.phase === 'ko') {
      this.koTimer -= dt;
      this.updateFighters(dt, null, null);
      if (this.koTimer <= 0) this.advanceRound();
      return;
    }

    if (this.phase === 'over') {
      this.updateFighters(dt, null, null);
    }
  }

  updateFighters(dt, c1, c2) {
    const [p1, p2] = this.fighters;
    p1.update(dt, p2, c1, this);
    p2.update(dt, p1, c2, this);
    this.separate();
  }

  separate() {
    const [a, b] = this.fighters;
    const minDist = 26;
    const dx = b.x - a.x;
    if (Math.abs(dx) < minDist) {
      const push = (minDist - Math.abs(dx)) * 0.5;
      if (dx >= 0) { a.x -= push; b.x += push; }
      else { a.x += push; b.x -= push; }
      a.x = Math.min(PHYS.MAX_X, Math.max(PHYS.MIN_X, a.x));
      b.x = Math.min(PHYS.MAX_X, Math.max(PHYS.MIN_X, b.x));
    }
  }

  /* ---------- 地图特殊玩法 ---------- */
  resetHazard() {
    this.hazard = {
      phase: 'idle', timer: 0, zones: [], ghosts: [],
      portalCd: [0, 0], windDir: 1,
    };
    const r = this.rules;
    if (!r) return;
    switch (r.kind) {
      case 'zone':
        this.hazard.timer = r.gap;
        break;
      case 'wind':
      case 'pull':
        this.hazard.phase = 'calm';
        this.hazard.timer = r.calm;
        this.hazard.windDir = Math.random() < 0.5 ? -1 : 1;
        break;
      case 'bell':
        this.hazard.timer = r.period - r.warn;
        break;
      case 'ghost':
        this.hazard.timer = r.spawn;
        break;
      default:
        break;
    }
  }

  updateStageRules(dt) {
    const r = this.rules;
    if (!r) return;
    switch (r.kind) {
      case 'zone': this.updateZoneHazard(dt); break;
      case 'wind':
      case 'pull': this.updateWindHazard(dt); break;
      case 'aura': this.updateAuraHazard(dt); break;
      case 'warp': this.updateWarpHazard(dt); break;
      case 'bell': this.updateBellHazard(dt); break;
      case 'ghost': this.updateGhostHazard(dt); break;
      default: break;
    }
  }

  rollHazardZones() {
    const r = this.rules;
    if (r.zones) {
      return r.zones.map((z) => ({ x: z.x, w: z.w, hit: [false, false] }));
    }
    const count = r.zoneCount || 2;
    const w = r.zoneW || 54;
    const zones = [];
    for (let i = 0; i < count; i++) {
      let x = 42;
      for (let tries = 0; tries < 12; tries++) {
        x = 42 + Math.random() * (396 - w);
        if (!zones.some((z) => Math.abs(z.x - x) < w + 24)) break;
      }
      zones.push({ x: Math.round(x), w, hit: [false, false] });
    }
    return zones;
  }

  hazardStrike(f, zone, idx) {
    const r = this.rules;
    if (!zone.hit || zone.hit[idx] || f.ko) return;
    const halfW = PHYS.W / 2;
    if (f.x + halfW < zone.x || f.x - halfW > zone.x + zone.w) return;
    // 跳到空中可以躲开地面喷发
    if (f.y < PHYS.GROUND_Y - 16) return;

    zone.hit[idx] = true;
    const cx = zone.x + zone.w / 2;
    const dir = f.x >= cx ? 1 : -1;
    const hpBefore = f.hp;
    f.applyDamage(this, r.dmg, {
      dir, guardCost: r.guardCost, kb: r.kb, spark: r.color,
    });
    this.fx.burst(f.x, PHYS.GROUND_Y - 8, {
      count: 8, color: r.color, speed: 90, size: 2, lift: 26,
    });
    if (f.ko) return;
    if (f.hp < hpBefore) {
      if (r.stun) f.stunTimer = Math.max(f.stunTimer, r.stun);
      if (r.lift) { f.vy = -r.lift; f.onGround = false; }
    }
  }

  updateZoneHazard(dt) {
    const h = this.hazard;
    const r = this.rules;
    h.timer -= dt;

    if (h.phase === 'idle') {
      if (h.timer <= 0) {
        h.phase = 'warn';
        h.timer = r.warn;
        h.zones = this.rollHazardZones();
      }
      return;
    }

    if (h.phase === 'warn') {
      if (h.timer <= 0) {
        h.phase = 'active';
        h.timer = r.active;
        this.fx.addShake(r.zoneType === 'steam' ? 2 : 3.5, 0.18);
        this.fx.addFlash(0.06, r.color);
        if (r.sfx && typeof SFX[r.sfx] === 'function') SFX[r.sfx]();
      }
      return;
    }

    // active：区域伤害（每名机甲每轮只吃一次）
    for (let i = 0; i < 2; i++) {
      for (const z of h.zones) this.hazardStrike(this.fighters[i], z, i);
    }
    // 喷发粒子
    if (h.zones.length && Math.random() < dt * 16) {
      const z = h.zones[Math.floor(Math.random() * h.zones.length)];
      this.fx.burst(z.x + Math.random() * z.w, PHYS.GROUND_Y - 4, {
        count: 1, color: r.color, speed: 12, size: 2, gravity: -90,
      });
    }

    if (h.timer <= 0) {
      h.phase = 'idle';
      h.timer = r.gap;
      h.zones = [];
    }
  }

  updateWindHazard(dt) {
    const h = this.hazard;
    const r = this.rules;
    h.timer -= dt;

    if (h.phase === 'calm') {
      if (h.timer <= 0) {
        h.phase = 'blast';
        h.timer = r.windDur;
        h.windDir = Math.random() < 0.5 ? -1 : 1;
        if (r.sfx && typeof SFX[r.sfx] === 'function') SFX[r.sfx]();
      }
      return;
    }

    this.stageWind = h.windDir * r.windSpeed;
    if (h.timer <= 0) {
      h.phase = 'calm';
      h.timer = r.calm;
      this.stageWind = 0;
    }
  }

  updateAuraHazard(dt) {
    const r = this.rules;
    for (let i = 0; i < 2; i++) {
      const f = this.fighters[i];
      if (f.ko) continue;
      const inZone = f.x > r.auraX && f.x < r.auraX + r.auraW &&
        f.y >= PHYS.GROUND_Y - 18;
      if (!inZone) continue;
      f.hp = Math.min(100, f.hp + r.heal * dt);
      f.energy = Math.min(100, f.energy + r.energy * dt);
      f.guard = Math.min(100, f.guard + r.guard * dt);
      if (Math.random() < dt * 4) {
        this.fx.burst(f.x + (Math.random() - 0.5) * 20, PHYS.GROUND_Y - 6, {
          count: 1, color: '#ffd6f2', speed: 18, size: 2, gravity: -45,
        });
      }
    }
  }

  updateWarpHazard(dt) {
    const h = this.hazard;
    const r = this.rules;
    h.portalCd[0] = Math.max(0, h.portalCd[0] - dt);
    h.portalCd[1] = Math.max(0, h.portalCd[1] - dt);

    for (let i = 0; i < 2; i++) {
      const f = this.fighters[i];
      if (f.ko || h.portalCd[i] > 0) continue;
      for (let p = 0; p < r.portals.length; p++) {
        const portalX = r.portals[p].x;
        if (Math.abs(f.x - portalX) > 14 || f.y < PHYS.GROUND_Y - 8) continue;

        const otherX = r.portals[1 - p].x;
        f.x = otherX + Math.sign(240 - otherX) * 22;
        f.vx = 0;
        h.portalCd[i] = r.cooldown;
        f.invuln = Math.max(f.invuln, 0.2);
        this.fx.burst(f.x, f.y - 24, {
          count: 20, color: '#a8ff5e', speed: 90, size: 2, gravity: 0,
        });
        this.fx.popText(f.x, f.y - 56, 'WARP', '#a8ff5e', 1);
        this.fx.addFlash(0.08, '#a8ff5e');
        SFX.warp();
        break;
      }
    }
  }

  updateBellHazard(dt) {
    const h = this.hazard;
    const r = this.rules;
    h.timer -= dt;

    if (h.phase === 'idle') {
      if (h.timer <= 0) {
        h.phase = 'warn';
        h.timer = r.warn;
        SFX.bellWarn();
      }
      return;
    }
    if (h.timer > 0) return;

    // 钟声响起：全场短暂硬直
    h.phase = 'idle';
    h.timer = r.period - r.warn;
    for (const f of this.fighters) {
      if (f.ko) continue;
      f.stunTimer = Math.max(f.stunTimer, r.stun);
      f.vx = 0;
    }
    this.fx.addShake(5, 0.35);
    this.fx.addFlash(0.1, '#ffe4a8');
    this.fx.popText(240, 84, 'BELL TOLL', '#ffe4a8', 2);
    SFX.bell();
  }

  updateGhostHazard(dt) {
    const h = this.hazard;
    const r = this.rules;
    h.timer -= dt;
    if (h.timer <= 0) {
      h.timer = r.spawn;
      const dir = Math.random() < 0.5 ? 1 : -1;
      h.ghosts.push({
        x: dir > 0 ? -20 : 500,
        y: PHYS.GROUND_Y - 16,
        vx: dir * r.ghostSpeed,
        hit: [false, false],
        phase: Math.random() * 6.28,
      });
      SFX.ghost();
    }

    for (let i = h.ghosts.length - 1; i >= 0; i--) {
      const g = h.ghosts[i];
      g.x += g.vx * dt;
      g.phase += dt * 5;
      if (g.x < -36 || g.x > 516) {
        h.ghosts.splice(i, 1);
        continue;
      }
      for (let k = 0; k < 2; k++) {
        const f = this.fighters[k];
        if (g.hit[k] || f.ko) continue;
        const tb = f.box;
        const gb = { x: g.x - 14, y: g.y - 20, w: 28, h: 34 };
        if (gb.x < tb.x + tb.w && gb.x + gb.w > tb.x &&
            gb.y < tb.y + tb.h && gb.y + gb.h > tb.y) {
          g.hit[k] = true;
          const hpBefore = f.hp;
          f.applyDamage(this, r.dmg, {
            dir: Math.sign(g.vx) || 1, guardCost: r.guardCost, kb: r.kb, spark: r.color,
          });
          if (!f.ko && f.hp < hpBefore) {
            f.stunTimer = Math.max(f.stunTimer, r.stun);
          }
          this.fx.burst(g.x, g.y, {
            count: 10, color: r.color, speed: 80, size: 2, gravity: 0,
          });
        }
      }
    }
  }

  checkMelee(attacker, target) {
    if (!attacker.isMeleeActive || attacker.meleeHit || attacker.ko || target.ko) return;
    const st = attacker.stats;
    const airborne = attacker.airMelee;
    const reach = airborne ? 44 : st.meleeRange;
    const box = {
      x: attacker.facing > 0 ? attacker.x + 2 : attacker.x - reach - 2,
      y: attacker.y - (airborne ? 22 : 34),
      w: reach,
      h: airborne ? 26 : 30,
    };
    const tb = target.box;
    const overlap = box.x < tb.x + tb.w && box.x + box.w > tb.x &&
                    box.y < tb.y + tb.h && box.y + box.h > tb.y;
    if (!overlap) return;

    attacker.meleeHit = true;
    if (airborne) attacker.vy = -115; // 空中命中后轻微回弹
    target.applyDamage(this, airborne ? st.airDmg : st.meleeDmg, {
      dir: attacker.facing,
      attacker,
      guardCost: airborne ? Math.round(st.meleeGuardCost * 0.8) : st.meleeGuardCost,
      kb: airborne ? st.airKb : st.meleeKb,
      spark: PAL[attacker.index].glow,
    });
  }

  /** 前冲型必杀的多段判定 */
  checkSuper(attacker, target) {
    const st = attacker.stats;
    if (st.superKind !== 'dash' || attacker.superTimer <= 0 || attacker.ko || target.ko) return;
    const idx = attacker.superHits;
    if (idx >= st.superHitWindows.length) return;
    const e = st.superTotal - attacker.superTimer;
    const win = st.superHitWindows[idx];
    if (e < win[0]) return;
    // 帧间隔可能直接跨过窗口末尾，留少量宽限避免漏段
    if (e > win[1] + 0.06) {
      attacker.superHits = idx + 1;
      return;
    }
    // 目标处于受击无敌帧时不消耗本段，等无敌结束后继续判定
    if (target.invuln > 0) return;

    // 前冲会穿过目标，判定左右对称，保证三段都能命中
    const reach = st.superRange;
    const box = {
      x: attacker.x - reach,
      y: attacker.y - 34,
      w: reach * 2,
      h: 30,
    };
    const tb = target.box;
    attacker.superHits = idx + 1;
    const overlap = box.x < tb.x + tb.w && box.x + box.w > tb.x &&
                    box.y < tb.y + tb.h && box.y + box.h > tb.y;
    if (!overlap) return;

    target.applyDamage(this, st.superDmg, {
      dir: attacker.facing,
      attacker,
      guardCost: st.superGuardCost,
      kb: st.superKb,
      spark: '#ffffff',
    });
    this.fx.burst(attacker.x + attacker.facing * 30, attacker.y - 24, {
      count: 8, color: PAL[attacker.index].glow, speed: 100, size: 2,
    });
    this.fx.addShake(2.5, 0.12);
  }

  spawnBolt(f) {
    const st = f.stats;
    const dir = f.facing;
    this.bolts.push({
      x: f.x + dir * 26,
      y: f.y - 26,
      vx: dir * st.boltSpeed,
      life: 2.2,
      radius: 4,
      dmg: st.boltDmg,
      guardCost: st.boltGuardCost,
      kb: st.boltKb,
      ownerIndex: f.index,
    });
    this.fx.muzzle(f.x + dir * 28, f.y - 26, PAL[f.index].glow);
    this.fx.addShake(1.2, 0.1);
  }

  spawnSuperBolt(f) {
    const st = f.stats;
    const dir = f.facing;
    this.bolts.push({
      x: f.x + dir * 30,
      y: f.y - 24,
      vx: dir * st.superSpeed,
      life: 3.0,
      radius: st.superRadius,
      dmg: st.superDmg,
      guardCost: st.superGuardCost,
      kb: st.superKb,
      ownerIndex: f.index,
      super: true,
    });
    this.fx.burst(f.x + dir * 32, f.y - 24, {
      count: 18, color: PAL[f.index].glow, speed: 150, size: 3,
    });
    this.fx.addShake(5, 0.35);
    this.fx.addFlash(0.14, PAL[f.index].glow);
  }

  updateBolts(dt) {
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i];
      b.x += b.vx * dt;
      b.life -= dt;

      if (b.super) {
        this.fx.burst(b.x, b.y, {
          count: 1, color: PAL[b.ownerIndex].glow, speed: 24, gravity: 0, size: 2,
        });
      }

      const owner = this.fighters[b.ownerIndex];
      const target = this.fighters[1 - b.ownerIndex];
      const r = b.radius || 4;
      const tb = target.box;
      const hit = b.x + r > tb.x && b.x - r < tb.x + tb.w &&
                  b.y + r > tb.y && b.y - r < tb.y + tb.h;
      if (hit && !target.ko) {
        target.applyDamage(this, b.dmg, {
          dir: Math.sign(b.vx) || 1,
          attacker: owner,
          guardCost: b.guardCost,
          kb: b.kb,
          spark: PAL[b.ownerIndex].glow,
        });
        this.fx.burst(b.x, b.y, {
          count: b.super ? 20 : 9,
          color: PAL[b.ownerIndex].glow,
          speed: b.super ? 150 : 85,
          size: b.super ? 3 : 2,
        });
        if (b.super) this.fx.addShake(6, 0.3);
        this.bolts.splice(i, 1);
        continue;
      }
      if (b.life <= 0 || b.x < -24 || b.x > 504) {
        this.bolts.splice(i, 1);
      }
    }
  }

  /* ---------- 回合结算 ---------- */
  resolveKO() {
    if (this.phase !== 'fight') return;
    const [p1, p2] = this.fighters;
    let winner = -1;
    if (p1.ko && p2.ko) winner = -1;
    else winner = p1.ko ? 1 : 0;

    this.pendingWinner = winner;
    this.stageWind = 0;
    this.phase = 'ko';
    this.koTimer = 2.0;
    if (winner >= 0) {
      this.wins[winner]++;
      this.fighters[winner].victory = true;
    }
    this.showBanner(winner === -1 ? 'DOUBLE KO' : 'KO!', '#ff6b7c', 5, 1.5, 98);
    if (winner === -1) SFX.ko();
  }

  resolveTimeUp() {
    if (this.phase !== 'fight') return;
    const [p1, p2] = this.fighters;
    let winner = -1;
    if (p1.hp > p2.hp) winner = 0;
    else if (p2.hp > p1.hp) winner = 1;

    this.pendingWinner = winner;
    this.phase = 'ko';
    this.koTimer = 1.8;
    if (winner >= 0) {
      this.wins[winner]++;
      this.fighters[winner].victory = true;
      this.showBanner('TIME UP', '#9fe9ff', 3, 1.3, 92);
    } else {
      this.showBanner('DRAW', '#ffe066', 4, 1.3, 92);
    }
  }

  advanceRound() {
    if (this.wins[0] >= this.roundsToWin || this.wins[1] >= this.roundsToWin) {
      this.endMatch();
      return;
    }
    this.round++;
    if (this.round > 5) {
      const w = this.wins[0] === this.wins[1] ? -1 : (this.wins[0] > this.wins[1] ? 0 : 1);
      this.endMatch(w);
      return;
    }
    this.resetRound();
  }

  endMatch(forcedWinner) {
    let winner = forcedWinner;
    if (winner == null) {
      if (this.wins[0] >= this.roundsToWin) winner = 0;
      else if (this.wins[1] >= this.roundsToWin) winner = 1;
      else winner = -1;
    }
    this.matchWinner = winner;
    this.phase = 'over';
    this.pendingWinner = -1;
    SFX.win();
    if (this.onMatchEnd) {
      this.onMatchEnd({
        winner: this.matchWinner,
        wins: [this.wins[0], this.wins[1]],
      });
    }
  }

  /* ---------- 渲染 ---------- */
  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, 480, 270);
    drawBackground(ctx, this.time, this.stage);

    let sx = 0, sy = 0;
    if (this.fx.shakeTime > 0 && this.fx.shakeMag > 0) {
      sx = (Math.random() - 0.5) * this.fx.shakeMag;
      sy = (Math.random() - 0.5) * this.fx.shakeMag;
    }

    ctx.save();
    ctx.translate(Math.round(sx), Math.round(sy));

    // 地图机制（危险区、传送门、结界等）
    if (this.running) drawStageHazards(ctx, this);

    // 按 x 排序绘制，靠前的机甲覆盖靠后的
    const order = this.fighters.slice().sort((a, b) => a.x - b.x);
    for (const f of order) drawFighter(ctx, f);
    for (const b of this.bolts) drawBolt(ctx, b);

    // 格挡窗口提示：轻微闪红 + 收缩光圈（仅剧情战斗）
    if (this.storyBattle && this.parryWindow > 0) {
      const p = this.fighters[0];
      const k = this.parryWindow;
      const cy = p.y - 20;
      ctx.save();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,90,110,' + (0.35 + 0.55 * k) + ')';
      ctx.beginPath();
      ctx.arc(p.x, cy, 12 + 22 * k, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255,214,218,' + (0.18 + 0.4 * k) + ')';
      ctx.beginPath();
      ctx.arc(p.x, cy, 17 + 22 * k, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = 'rgba(255,60,80,' + (0.04 + 0.07 * k) + ')';
      ctx.fillRect(0, 0, 480, 270);
    }

    this.fx.draw(ctx);
    ctx.restore();

    // 受击/爆炸白闪
    if (this.fx.flash > 0) {
      ctx.globalAlpha = this.fx.flash;
      ctx.fillStyle = this.fx.flashColor;
      ctx.fillRect(0, 0, 480, 270);
      ctx.globalAlpha = 1;
    }

    if (this.running) {
      drawHud(ctx, this);
      drawBanner(ctx, this);
    }
  }
}
