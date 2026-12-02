/* 像素粒子、飘字与屏幕震动 */
class Effects {
  constructor() {
    this.particles = [];
    this.texts = [];
    this.shakeMag = 0;
    this.shakeTime = 0;
    this.flash = 0;
    this.flashColor = '#ffffff';
  }

  addShake(mag, time = 0.25) {
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeTime = Math.max(this.shakeTime, time);
  }

  addFlash(alpha, color = '#ffffff') {
    this.flash = Math.max(this.flash, alpha);
    this.flashColor = color;
  }

  burst(x, y, opts = {}) {
    const count = opts.count || 10;
    const color = opts.color || '#ffe066';
    const speed = opts.speed || 90;
    const gravity = opts.gravity || 160;
    const size = opts.size || 2;
    const spread = opts.spread || Math.PI * 2;
    const dir = opts.dir != null ? opts.dir : 0;
    for (let i = 0; i < count; i++) {
      const a = (spread >= Math.PI * 2)
        ? Math.random() * Math.PI * 2
        : dir + (Math.random() - 0.5) * spread;
      const v = speed * (0.35 + Math.random() * 0.9);
      const life = 0.22 + Math.random() * 0.35;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - (opts.lift || 0),
        g: gravity,
        life, maxLife: life,
        size: size + (Math.random() < 0.3 ? 1 : 0),
        color,
      });
    }
  }

  dust(x, y, count = 5, color = '#6a5b8f') {
    for (let i = 0; i < count; i++) {
      const life = 0.25 + Math.random() * 0.3;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 16,
        y,
        vx: (Math.random() - 0.5) * 38,
        vy: -6 - Math.random() * 22,
        g: 20,
        life, maxLife: life,
        size: 1 + Math.floor(Math.random() * 2),
        color,
      });
    }
  }

  muzzle(x, y, color) {
    this.burst(x, y, { count: 7, color, speed: 70, gravity: 0, size: 2, spread: 1.1, dir: 0 });
  }

  /** 世界坐标飘字（如 PARRY! / SUPER!） */
  popText(x, y, text, color = '#ffffff', scale = 1) {
    this.texts.push({ x, y, text, color, scale, life: 0.85, maxLife: 0.85 });
  }

  update(dt) {
    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      if (this.shakeTime <= 0) this.shakeMag = 0;
    }
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 2.6);

    for (let i = this.texts.length - 1; i >= 0; i--) {
      const t = this.texts[i];
      t.life -= dt;
      t.y -= dt * 26;
      if (t.life <= 0) this.texts.splice(i, 1);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  draw(ctx, ox = 0, oy = 0) {
    for (const p of this.particles) {
      const a = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x + ox), Math.round(p.y + oy), p.size, p.size);
    }
    ctx.globalAlpha = 1;

    for (const t of this.texts) {
      const a = Math.max(0, Math.min(1, t.life / t.maxLife));
      PixelFont.drawText(ctx, t.text, Math.round(t.x + ox), Math.round(t.y + oy), {
        scale: t.scale, align: 'center', color: t.color, shadow: '#05040c', alpha: a,
      });
    }
  }
}
