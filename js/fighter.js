/* 机甲角色：差异化属性 / 移动 / 跳跃 / 空中攻击 / 能量炮 / 格挡反击 / 专属必杀 */
const PHYS = {
  GROUND_Y: 232,
  MIN_X: 30,
  MAX_X: 450,
  W: 24,
  H: 38,
  GRAVITY: 620,
};

/* 两名机甲的差异化数值与专属必杀 */
const PROFILES = [
  {
    name: 'AZURE-7',
    speed: 104, airSpeed: 88, jump: -238,
    meleeTotal: 0.34, meleeCd: 0.44, meleeActive: [0.10, 0.22],
    meleeRange: 44, meleeDmg: 10, meleeGuardCost: 18, meleeKb: 12,
    airTotal: 0.30, airActive: [0.08, 0.24], airDmg: 8, airCd: 0.46, airKb: 10,
    shootTotal: 0.24, shootCd: 0.48, shootDelay: 0.13,
    boltCost: 18, boltDmg: 7, boltGuardCost: 12, boltKb: 8, boltSpeed: 232,
    // 必杀：离子超载斩（前冲三连斩）
    superKind: 'dash',
    superCost: 58, superTotal: 0.56, superDmg: 6,
    superRange: 54, superGuardCost: 14, superKb: 5,
    superHitWindows: [[0.14, 0.20], [0.24, 0.30], [0.34, 0.40]],
    superDash: [0.12, 0.32, 270],
  },
  {
    name: 'CRIMSON-X',
    speed: 84, airSpeed: 68, jump: -226,
    meleeTotal: 0.50, meleeCd: 0.72, meleeActive: [0.15, 0.31],
    meleeRange: 52, meleeDmg: 16, meleeGuardCost: 26, meleeKb: 17,
    airTotal: 0.36, airActive: [0.10, 0.28], airDmg: 13, airCd: 0.62, airKb: 14,
    shootTotal: 0.30, shootCd: 0.66, shootDelay: 0.17,
    boltCost: 24, boltDmg: 10, boltGuardCost: 16, boltKb: 11, boltSpeed: 196,
    // 必杀：熔核崩击（蓄力重炮）
    superKind: 'bolt',
    superCost: 66, superTotal: 0.80, superDmg: 24,
    superGuardCost: 40, superKb: 20,
    superRelease: 0.36, superSpeed: 150, superRadius: 8,
  },
];

class Fighter {
  constructor(index, name) {
    this.index = index;
    this.name = name;
    this.stats = PROFILES[index];
    this.animTime = 0;
    this.reset(index === 0 ? 128 : 352);
  }

  reset(x) {
    this.x = x;
    this.y = PHYS.GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.onGround = true;
    this.facing = this.index === 0 ? 1 : -1;

    this.hp = 100;
    this.hpGhost = 100;
    this.ghostDelay = 0;
    this.guard = 100;
    this.energy = 100;

    this.blocking = false;
    this.blockTime = 0;
    this.meleeTimer = 0;
    this.meleeCd = 0;
    this.meleeHit = false;
    this.airMelee = false;
    this.shootTimer = 0;
    this.shootCd = 0;
    this.fireDelay = 0;
    this.muzzleTimer = 0;
    this.superTimer = 0;
    this.superCd = 0;
    this.superHits = 0;
    this.superFired = false;

    this.hurtTimer = 0;
    this.stunTimer = 0;
    this.flashTimer = 0;
    this.invuln = 0;

    this.ko = false;
    this.koTimer = 0;
    this.victory = false;
    this.guardBroken = false;
    this.moving = false;
  }

  get box() {
    return {
      x: this.x - PHYS.W / 2,
      y: this.y - PHYS.H,
      w: PHYS.W,
      h: PHYS.H,
    };
  }

  canAct() {
    return !this.ko && this.hurtTimer <= 0 && this.stunTimer <= 0 && this.superTimer <= 0;
  }

  get superElapsed() {
    return this.superTimer > 0 ? this.stats.superTotal - this.superTimer : -1;
  }

  get meleeProgress() {
    const total = this.airMelee ? this.stats.airTotal : this.stats.meleeTotal;
    return 1 - this.meleeTimer / total;
  }

  get isMeleeActive() {
    if (this.meleeTimer <= 0) return false;
    const st = this.stats;
    const total = this.airMelee ? st.airTotal : st.meleeTotal;
    const win = this.airMelee ? st.airActive : st.meleeActive;
    const elapsed = total - this.meleeTimer;
    return elapsed >= win[0] && elapsed <= win[1];
  }

  /** 消耗能量进入必杀状态 */
  startSuper(game) {
    const st = this.stats;
    this.energy -= st.superCost;
    this.superTimer = st.superTotal;
    this.superHits = 0;
    this.superFired = false;
    this.meleeTimer = 0;
    this.shootTimer = 0;
    this.fireDelay = 0;
    this.meleeHit = false;
    this.airMelee = false;
    this.blocking = false;
    this.invuln = Math.max(this.invuln, 0.18);
    this.vx = 0;
    if (game) {
      game.fx.addFlash(0.1, PAL[this.index].glow);
      game.fx.addShake(2.5, 0.15);
      game.fx.popText(this.x, this.y - 58, 'SUPER!', PAL[this.index].accent, 2);
    }
    SFX.super();
  }

  update(dt, opp, ctl, game) {
    this.animTime += dt;
    const st = this.stats;

    // 计时器
    this.meleeCd = Math.max(0, this.meleeCd - dt);
    this.shootCd = Math.max(0, this.shootCd - dt);
    this.superCd = Math.max(0, this.superCd - dt);
    this.muzzleTimer = Math.max(0, this.muzzleTimer - dt);
    this.hurtTimer = Math.max(0, this.hurtTimer - dt);
    this.stunTimer = Math.max(0, this.stunTimer - dt);
    this.flashTimer = Math.max(0, this.flashTimer - dt);
    this.invuln = Math.max(0, this.invuln - dt);

    if (this.ghostDelay > 0) this.ghostDelay -= dt;
    else this.hpGhost += (this.hp - this.hpGhost) * Math.min(1, dt * 5);

    if (this.ko) {
      this.koTimer += dt;
      this.blocking = false;
      return;
    }

    if (this.stunTimer <= 0 && this.guard < 40 && this.guardBroken) {
      this.guard = 40;
      this.guardBroken = false;
    }

    // 自动面向对手
    if (opp && !opp.ko) this.facing = (opp.x >= this.x) ? 1 : -1;

    // 必杀计时
    if (this.superTimer > 0) {
      this.superTimer = Math.max(0, this.superTimer - dt);
      if (this.superTimer === 0) {
        this.superCd = 0.5;
        this.superFired = false;
      }
    }

    if (this.meleeTimer > 0) {
      this.meleeTimer = Math.max(0, this.meleeTimer - dt);
      if (this.meleeTimer === 0) {
        this.meleeHit = false;
        this.airMelee = false;
      }
    }
    if (this.shootTimer > 0) this.shootTimer = Math.max(0, this.shootTimer - dt);

    const inSuper = this.superTimer > 0;

    // 防御（记录持续时长，用于判定完美格挡）
    const blockHold = !!(ctl && ctl.block);
    this.blocking = blockHold && this.canAct() && this.onGround &&
      this.meleeTimer <= 0 && this.shootTimer <= 0 && !this.ko;
    if (this.blocking) this.blockTime += dt;
    else this.blockTime = 0;

    // 移动
    let dir = 0;
    if (!inSuper && ctl && this.canAct()) {
      if (ctl.left) dir -= 1;
      if (ctl.right) dir += 1;
    }

    const rules = game ? game.rules : null;
    let speed = this.onGround ? st.speed : st.airSpeed;
    if (this.blocking) speed *= 0.28;
    if (this.meleeTimer > 0) speed *= 0.42;
    if (this.shootTimer > 0) speed *= 0.55;
    if (rules && rules.speedMul) speed *= rules.speedMul;

    const targetVx = dir * speed;
    if (rules && rules.kind === 'ice' && this.onGround) {
      // 冰面：起步与刹车都很慢，松手后继续滑行
      const rate = dir !== 0 ? (rules.slipAccel || 6) : (rules.slipFriction || 1.5);
      this.vx += (targetVx - this.vx) * Math.min(1, dt * rate);
    } else {
      this.vx = targetVx;
    }
    this.moving = dir !== 0 && this.onGround;
    if (!this.canAct() && !inSuper) this.vx = 0;

    // 必杀位移与释放
    if (inSuper) {
      const elapsed = st.superTotal - this.superTimer;
      this.vx = 0;
      if (st.superKind === 'dash') {
        const dash = st.superDash;
        if (elapsed >= dash[0] && elapsed <= dash[1]) {
          this.vx = this.facing * dash[2];
          if (game) {
            game.fx.dust(this.x - this.facing * 6, this.y - 4, 2, PAL[this.index].glow);
          }
        }
      } else if (st.superKind === 'bolt' && !this.superFired && elapsed >= st.superRelease) {
        this.superFired = true;
        if (game) {
          game.spawnSuperBolt(this);
          game.fx.addShake(4.5, 0.3);
        }
        this.x -= this.facing * 4;
        SFX.superShot();
      }
    }

    // 攻击输入
    if (!inSuper && ctl && this.canAct() && !this.blocking) {
      if (ctl.super && this.onGround && this.superCd <= 0 && this.energy >= st.superCost) {
        this.startSuper(game);
      } else {
        if (ctl.melee && this.meleeCd <= 0) {
          if (this.onGround) {
            this.meleeTimer = st.meleeTotal;
            this.meleeCd = st.meleeCd;
            this.airMelee = false;
          } else {
            // 空中下劈
            this.meleeTimer = st.airTotal;
            this.meleeCd = st.airCd;
            this.airMelee = true;
            this.vy = Math.max(this.vy, 170);
          }
          this.meleeHit = false;
          this.shootTimer = 0;
          SFX.melee();
        }
        if (ctl.shoot && this.shootCd <= 0 && this.energy >= st.boltCost) {
          this.energy -= st.boltCost;
          this.shootTimer = st.shootTotal;
          this.shootCd = st.shootCd;
          this.fireDelay = st.shootDelay;
          this.meleeTimer = 0;
          this.meleeHit = false;
          this.airMelee = false;
        }
      }
    }

    if (this.fireDelay > 0) {
      this.fireDelay -= dt;
      if (this.fireDelay <= 0 && game) {
        this.fireDelay = 0;
        this.muzzleTimer = 0.12;
        game.spawnBolt(this);
        SFX.shoot();
        this.x -= this.facing * 2;
      }
    }

    // 跳跃
    if (ctl && ctl.jump && this.onGround && this.canAct() && !this.blocking) {
      this.vy = st.jump * (rules && rules.jumpMul ? rules.jumpMul : 1);
      this.onGround = false;
      if (game) game.fx.dust(this.x, this.y - 1, 6, '#7d6fa8');
      SFX.jump();
    }

    // 物理（地图风场会额外推动机甲）
    const wind = game ? game.stageWind : 0;
    this.x += (this.vx + wind) * dt;
    if (this.x < PHYS.MIN_X) this.x = PHYS.MIN_X;
    if (this.x > PHYS.MAX_X) this.x = PHYS.MAX_X;

    if (!this.onGround) {
      this.vy += PHYS.GRAVITY * (rules && rules.gravityMul ? rules.gravityMul : 1) * dt;
      this.y += this.vy * dt;
      if (this.y >= PHYS.GROUND_Y) {
        if (this.vy > 80) {
          SFX.land();
          if (game) game.fx.dust(this.x, PHYS.GROUND_Y, 8, '#6b5c96');
        }
        this.y = PHYS.GROUND_Y;
        this.vy = 0;
        this.onGround = true;
        this.airMelee = false;
        if (game) game.fx.addShake(1.2, 0.12);
      }
    }

    // 资源恢复
    if (!this.blocking && this.stunTimer <= 0) {
      this.guard = Math.min(100, this.guard + 15 * dt);
    }
    this.energy = Math.min(100, this.energy + 17 * dt);
  }

  /** 受到伤害；opts: {dir, guardCost, kb, spark, attacker} */
  applyDamage(game, amount, opts = {}) {
    if (this.ko || this.invuln > 0) return;
    const dir = opts.dir || 1;
    // 剧情「轻松（保底）」：玩家受到的伤害 -30%
    const scale = (game && game.storyBattle && game.storyBattle.easy && this.index === 0) ? 0.7 : 1;
    let finalDmg = amount;

    if (this.blocking && this.guard > 0) {
      // 完美格挡：起手 0.18s 内被击中 → 零伤害并让对手硬直
      if (opts.attacker && this.blockTime < 0.18) {
        this.energy = Math.min(100, this.energy + 14);
        this.guard = Math.min(100, this.guard + 8);
        this.invuln = 0.1;
        this.x += dir * 2;
        this.x = Math.min(PHYS.MAX_X, Math.max(PHYS.MIN_X, this.x));

        const at = opts.attacker;
        at.stunTimer = 0.6;
        at.hurtTimer = 0.24;
        at.flashTimer = 0.12;
        at.meleeTimer = 0;
        at.shootTimer = 0;
        at.fireDelay = 0;
        at.meleeHit = false;
        at.superTimer = 0;
        at.superFired = false;

        SFX.parry();
        game.fx.burst(this.x + this.facing * 12, this.y - 26, {
          count: 14, color: '#fff6b0', speed: 130, size: 2,
        });
        game.fx.popText(this.x, this.y - 52, 'PARRY!', '#fff6b0', 2);
        game.fx.addFlash(0.12, '#fff6c0');
        game.fx.addShake(3.5, 0.18);
        return;
      }

      finalDmg = Math.max(1, Math.round(amount * 0.2 * scale));
      this.guard -= opts.guardCost != null ? opts.guardCost : 18;
      this.hp -= finalDmg;
      this.hpGhost = Math.max(this.hpGhost, this.hp);
      this.ghostDelay = 0.35;
      this.x += dir * Math.max(2, (opts.kb || 10) * 0.35);
      this.invuln = 0.08;

      if (this.guard <= 0) {
        this.guard = 0;
        this.blocking = false;
        this.guardBroken = true;
        this.stunTimer = 1.15;
        this.hurtTimer = 0.3;
        this.flashTimer = 0.2;
        SFX.guardBreak();
        game.fx.burst(this.x + this.facing * 10, this.y - 26, {
          count: 16, color: '#7fe9ff', speed: 120, size: 2,
        });
        game.fx.popText(this.x, this.y - 54, 'GUARD BREAK', '#7fe9ff', 1);
        game.fx.addShake(5, 0.3);
        game.fx.addFlash(0.16, '#8ff6ff');
      } else {
        SFX.block();
        game.fx.burst(this.x + this.facing * 14, this.y - 24, {
          count: 7, color: '#9fe9ff', speed: 70, size: 2, spread: 1.4,
        });
        game.fx.addShake(2, 0.15);
      }
    } else {
      finalDmg = Math.max(1, Math.round(amount * scale));
      this.hp -= finalDmg;
      this.hpGhost = Math.max(this.hpGhost, this.hp + finalDmg);
      this.ghostDelay = 0.45;
      this.hurtTimer = 0.26;
      this.flashTimer = 0.18;
      this.invuln = 0.12;
      this.x += dir * (opts.kb || 12);
      this.meleeTimer = 0;
      this.shootTimer = 0;
      this.fireDelay = 0;
      this.blocking = false;
      this.airMelee = false;
      this.superTimer = 0;
      this.superFired = false;

      SFX.hit();
      game.fx.burst(this.x - dir * 4, this.y - 26, {
        count: 12, color: opts.spark || '#ffe0a8', speed: 115, size: 2, lift: 20,
      });
      game.fx.addShake(5.5, 0.22);
    }

    this.x = Math.min(PHYS.MAX_X, Math.max(PHYS.MIN_X, this.x));
    this.hp = Math.max(0, this.hp);

    if (this.hp <= 0) {
      this.ko = true;
      this.koTimer = 0;
      this.blocking = false;
      this.stunTimer = 0;
      this.superTimer = 0;
      this.victory = false;
      SFX.ko();
      game.fx.addShake(9, 0.45);
      game.fx.addFlash(0.3, '#ffffff');
      game.fx.burst(this.x, this.y - 26, {
        count: 26, color: '#ffcf70', speed: 160, size: 3,
      });
    }
  }
}
