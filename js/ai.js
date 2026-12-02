/* 单人模式 AI：距离控制 + 格挡/跳跃闪避 + 近战/远程/空中攻击/必杀 */
const AI_CFG = {
  // 剧情保底：反应更慢、出手更犹豫，让任何玩家都能撑过关键战
  bail:   { think: 0.70, react: 0.66, aggr: 0.16, block: 0.55, dodge: 0.42, shoot: 0.22, idle: 0.34, gap: 1.60, super: 0.08 },
  easy:   { think: 0.34, react: 0.40, aggr: 0.30, block: 0.35, dodge: 0.32, shoot: 0.40, idle: 0.24, gap: 1.0, super: 0.25 },
  normal: { think: 0.24, react: 0.24, aggr: 0.55, block: 0.60, dodge: 0.52, shoot: 0.60, idle: 0.10, gap: 0.8, super: 0.50 },
  hard:   { think: 0.16, react: 0.12, aggr: 0.80, block: 0.80, dodge: 0.72, shoot: 0.80, idle: 0.04, gap: 0.55, super: 0.75 },
};

class AIController {
  constructor(difficulty = 'normal') {
    this.cfg = AI_CFG[difficulty] || AI_CFG.normal;
    this.reset();
  }

  reset() {
    this.plan = 'approach';
    this.planTimer = 0.3;
    this.blockUntil = -1;
    this.reactCd = 0;
    this.dodgeCd = 0.4;
    this.nextAttack = 0;
    this.nextSuper = 0;
  }

  update(dt, self, opp, game) {
    const out = {
      left: false, right: false, jump: false,
      melee: false, shoot: false, block: false, super: false,
    };
    if (!self.canAct() || opp.ko || game.phase !== 'fight') return out;

    const now = game.time;
    const dist = opp.x - self.x;
    const adist = Math.abs(dist);
    const dir = dist >= 0 ? 1 : -1;
    const cfg = this.cfg;

    this.reactCd -= dt;
    this.dodgeCd -= dt;

    // 对手近战威胁 → 格挡或后跳
    if (opp.meleeTimer > 0 && adist < 88 && this.reactCd <= 0) {
      this.reactCd = cfg.react;
      if (self.guard > 22 && Math.random() < cfg.block) {
        this.blockUntil = now + 0.45;
      }
    }

    // 对手开炮/能量弹来袭 → 跳跃或格挡
    const incoming = game.bolts.find((b) =>
      b.ownerIndex !== self.index &&
      (self.x - b.x) * b.vx > 0 &&
      Math.abs(self.x - b.x) < 150
    );
    if (incoming && this.dodgeCd <= 0) {
      this.dodgeCd = 0.5;
      if (Math.random() < cfg.dodge) {
        out.jump = true;
      } else if (self.guard > 22) {
        this.blockUntil = now + 0.32;
      }
    }

    // 定期选择行为
    this.planTimer -= dt;
    if (this.planTimer <= 0) {
      this.planTimer = cfg.think + Math.random() * 0.22;
      if (Math.random() < cfg.idle) {
        this.plan = 'wait';
      } else if (adist > 160) {
        this.plan = (Math.random() < 0.82 || self.energy < 24) ? 'approach' : 'shoot';
      } else if (adist > 74) {
        const r = Math.random();
        this.plan = r < 0.46 ? 'approach' : (r < 0.78 ? 'shoot' : 'retreat');
      } else if (adist > 44) {
        this.plan = Math.random() < cfg.aggr ? 'melee' : 'retreat';
      } else {
        this.plan = Math.random() < cfg.aggr * 1.1 ? 'melee' : 'retreat';
      }
    }

    const blocking = now < this.blockUntil && self.guard > 18;
    out.block = blocking;

    if (!blocking) {
      let move = 0;
      switch (this.plan) {
        case 'approach': move = dir; break;
        case 'retreat': move = -dir; break;
        case 'melee': move = adist > 48 ? dir : 0; break;
        case 'shoot':
          if (adist > 235) move = dir;
          else if (adist < 96) move = -dir;
          break;
        default: move = 0;
      }

      // 地图危险区：预警/喷发时尽快离开
      const hz = game.hazard;
      if (hz && hz.zones && hz.zones.length &&
          (hz.phase === 'warn' || hz.phase === 'active')) {
        for (const z of hz.zones) {
          if (self.x > z.x - 20 && self.x < z.x + z.w + 20) {
            const cx = z.x + z.w / 2;
            move = self.x < cx ? -1 : 1;
            if (hz.phase === 'warn' && Math.random() < dt * 3) out.jump = true;
            break;
          }
        }
      }
      if (move > 0) out.right = true;
      if (move < 0) out.left = true;

      // 近战出手
      if (now > this.nextAttack && adist < 58 && self.meleeCd <= 0 &&
          Math.random() < cfg.aggr) {
        out.melee = true;
        this.nextAttack = now + cfg.gap + Math.random() * 0.35;
      }
      // 空中下劈
      if (!self.onGround && adist < 74 && self.meleeCd <= 0 &&
          Math.random() < cfg.aggr * 0.9) {
        out.melee = true;
      }
      // 远程出手
      if (now > this.nextAttack && adist > 82 && adist < 300 &&
          self.energy >= self.stats.boltCost && self.shootCd <= 0 &&
          Math.random() < cfg.shoot) {
        out.shoot = true;
        this.nextAttack = now + cfg.gap + Math.random() * 0.4;
      }
      // 专属必杀
      if (self.energy >= self.stats.superCost && self.superCd <= 0 && now > this.nextSuper) {
        const inRange = self.stats.superKind === 'dash'
          ? adist < 96
          : (adist > 84 && adist < 340);
        if (inRange && Math.random() < cfg.super) {
          out.super = true;
          this.nextSuper = now + 3.2;
        }
      }
    }

    // 血量低时更谨慎
    if (self.hp < 28 && adist < 100 && Math.random() < dt * 0.8) {
      out.left = !out.right;
      out.right = false;
      if (Math.random() < 0.5) out.block = true;
    }

    return out;
  }
}
