/* 像素渲染：赛博背景 / 机甲 / 弹丸 / HUD / 战斗横幅 */
const PAL = [
  {
    main: '#2f6dff', light: '#9dcaff', dark: '#122a63', deep: '#05091b',
    metal: '#92a8d8', glow: '#4ff3ff', accent: '#ffe066', trim: '#21439c',
  },
  {
    main: '#ff4d5e', light: '#ffb59f', dark: '#5a1022', deep: '#1d050b',
    metal: '#d7a29f', glow: '#ffb347', accent: '#ffe066', trim: '#a3293e',
  },
];
const WHITE_PAL = {
  main: '#ffffff', light: '#ffffff', dark: '#eef6ff', deep: '#dbe6ff',
  metal: '#ffffff', glow: '#ffffff', accent: '#ffffff', trim: '#ffffff',
};

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------- 背景静态数据 ---------------- */
const BG = (() => {
  const rand = mulberry32(7331);
  const stars = [];
  for (let i = 0; i < 80; i++) {
    stars.push({
      x: Math.floor(rand() * 480),
      y: Math.floor(rand() * 178),
      phase: rand() * Math.PI * 2,
      size: rand() < 0.22 ? 2 : 1,
      bright: rand(),
    });
  }

  const farRidge = [];
  for (let x = -4; x <= 484; x += 4) {
    const h = 20 + Math.sin(x * 0.028) * 12 + Math.sin(x * 0.009 + 2) * 16 + rand() * 10;
    farRidge.push({ x, h });
  }
  const nearRidge = [];
  for (let x = -4; x <= 484; x += 4) {
    const h = 8 + Math.sin(x * 0.021 + 1.4) * 7 + Math.sin(x * 0.006 + 0.4) * 11 + rand() * 6;
    nearRidge.push({ x, h });
  }

  const buildings = [];
  let bx = -8;
  while (bx < 496) {
    const w = 16 + Math.floor(rand() * 26);
    const h = 26 + Math.floor(rand() * 62);
    const lights = [];
    const cols = Math.floor(w / 7);
    const rows = Math.floor(h / 9);
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        if (rand() < 0.28) {
          lights.push({
            x: 3 + c * 7,
            y: 4 + r * 9,
            color: rand() < 0.6 ? 'rgba(79,243,255,.5)' : 'rgba(255,63,154,.45)',
            phase: rand() * 6.28,
          });
        }
      }
    }
    buildings.push({ x: bx, w, h, lights, antenna: rand() < 0.3, top: rand() < 0.4 ? 2 : 0 });
    bx += w + 4 + Math.floor(rand() * 9);
  }

  const dust = [];
  for (let i = 0; i < 46; i++) {
    dust.push({
      x: rand() * 480,
      y: 236 + rand() * 40,
      size: rand() < 0.3 ? 2 : 1,
      speed: 3 + rand() * 9,
      phase: rand() * 6.28,
      color: rand() < 0.5 ? 'rgba(120,200,255,.35)' : 'rgba(255,110,190,.28)',
    });
  }

  return { stars, farRidge, nearRidge, buildings, dust };
})();

/* 遗迹工厂的静态数据 */
const FACTORY = (() => {
  const rand = mulberry32(4242);
  const girders = [];
  for (let x = -10; x < 490; x += 62) {
    girders.push({ x, w: 8 + Math.floor(rand() * 6), phase: rand() * 6.28 });
  }
  const panels = [];
  for (let i = 0; i < 6; i++) {
    panels.push({
      x: rand() * 430, y: 120 + rand() * 70,
      w: 22 + rand() * 30, h: 34 + rand() * 54,
      green: rand() < 0.5,
    });
  }
  const lamps = [];
  for (let i = 0; i < 4; i++) {
    lamps.push({
      x: 70 + i * 128 + rand() * 15,
      y: 16 + rand() * 10,
      len: 34 + rand() * 26,
      phase: rand() * 6.28,
      dead: rand() < 0.25,
    });
  }
  const specks = [];
  for (let i = 0; i < 40; i++) {
    specks.push({
      x: rand() * 480, y: 30 + rand() * 160,
      phase: rand() * 6.28, amber: rand() < 0.55,
    });
  }
  const steam = [];
  for (let i = 0; i < 34; i++) {
    steam.push({
      x: rand() * 480, y: rand() * 220,
      speed: 7 + rand() * 14, phase: rand() * 6.28, size: rand() < 0.3 ? 2 : 1,
    });
  }
  return { girders, panels, lamps, specks, steam };
})();

const STAGE_LABELS = {
  rooftop: 'NEON ROOFTOP',
  factory: 'RUIN FACTORY',
  lava: 'LAVA CAVERN',
  glacier: 'AURORA GLACIER',
  desert: 'DESERT RUINS',
  ocean: 'DEEP SEA BASE',
  orbit: 'ORBITAL STATION',
  sakura: 'SAKURA SHRINE',
  matrix: 'DATA MATRIX',
  clocktower: 'CLOCKTOWER ST',
  graveyard: 'HAUNTED GRAVEYARD',
  volcano: 'VOLCANO BRIDGE',
};

/* 稳定伪随机：用于每帧重建静态装饰 */
function hash1(i, seed) {
  const n = Math.sin(i * 127.1 + (seed || 0) * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

/* ---------------- 背景 ---------------- */
function drawBackground(ctx, time, stage) {
  switch (stage) {
    case 'factory': drawFactoryBackground(ctx, time); break;
    case 'lava': drawLavaBackground(ctx, time); break;
    case 'glacier': drawGlacierBackground(ctx, time); break;
    case 'desert': drawDesertBackground(ctx, time); break;
    case 'ocean': drawOceanBackground(ctx, time); break;
    case 'orbit': drawOrbitBackground(ctx, time); break;
    case 'sakura': drawSakuraBackground(ctx, time); break;
    case 'matrix': drawMatrixBackground(ctx, time); break;
    case 'clocktower': drawClocktowerBackground(ctx, time); break;
    case 'graveyard': drawGraveyardBackground(ctx, time); break;
    case 'volcano': drawVolcanoBackground(ctx, time); break;
    default: drawRooftopBackground(ctx, time); break;
  }
}

function drawRooftopBackground(ctx, time) {
  const W = 480, H = 270;

  // 天空
  const sky = ctx.createLinearGradient(0, 0, 0, 232);
  sky.addColorStop(0, '#060311');
  sky.addColorStop(0.45, '#170a30');
  sky.addColorStop(0.78, '#2f0f42');
  sky.addColorStop(1, '#4b1247');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 232);

  // 星星
  for (const s of BG.stars) {
    const tw = 0.45 + 0.55 * Math.sin(time * 1.6 + s.phase);
    const a = 0.25 + s.bright * 0.5 * tw;
    ctx.globalAlpha = a;
    ctx.fillStyle = s.bright > 0.6 ? '#bff4ff' : '#8f9dff';
    ctx.fillRect(s.x, s.y, s.size, s.size);
  }
  ctx.globalAlpha = 1;

  // 落日
  const sunX = 320, sunY = 92, R = 42;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, R * 2.1);
  sunGlow.addColorStop(0, 'rgba(255,90,150,.30)');
  sunGlow.addColorStop(0.5, 'rgba(255,70,140,.12)');
  sunGlow.addColorStop(1, 'rgba(255,70,140,0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(sunX - R * 2.1, sunY - R * 2.1, R * 4.2, R * 4.2);

  for (let dy = -R; dy <= R; dy++) {
    const half = Math.floor(Math.sqrt(R * R - dy * dy));
    if (half <= 0) continue;
    const k = (dy + R) / (R * 2);
    const r = Math.round(255 - 10 * k);
    const g = Math.round(214 - 120 * k);
    const b = Math.round(80 + 80 * k);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(sunX - half, sunY + dy, half * 2, 1);
  }
  // 扫描条
  ctx.fillStyle = 'rgba(30,8,48,.55)';
  for (let dy = 2; dy <= R; dy += 7) {
    const half = Math.floor(Math.sqrt(Math.max(0, R * R - dy * dy)));
    ctx.fillRect(sunX - half, sunY + dy, half * 2, 2);
  }

  // 远山
  ctx.fillStyle = '#1d1040';
  for (const c of BG.farRidge) {
    ctx.fillRect(c.x, 205 - c.h, 4, c.h + 30);
  }
  // 近山
  ctx.fillStyle = '#120a29';
  for (const c of BG.nearRidge) {
    ctx.fillRect(c.x, 218 - c.h, 4, c.h + 20);
  }

  // 城市剪影
  for (const b of BG.buildings) {
    const base = 232;
    ctx.fillStyle = '#0b071c';
    ctx.fillRect(b.x, base - b.h, b.w, b.h);
    ctx.fillStyle = '#150d2d';
    ctx.fillRect(b.x, base - b.h, 2, b.h);
    if (b.antenna) {
      ctx.fillStyle = '#241542';
      ctx.fillRect(b.x + Math.floor(b.w / 2), base - b.h - 9, 1, 9);
      ctx.fillStyle = 'rgba(255,63,154,.8)';
      ctx.fillRect(b.x + Math.floor(b.w / 2), base - b.h - 10, 1, 1);
    }
    for (const l of b.lights) {
      const flick = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.9 + l.phase));
      ctx.globalAlpha = flick;
      ctx.fillStyle = l.color;
      ctx.fillRect(b.x + l.x, base - b.h + l.y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  // 地平线霓虹
  const haze = ctx.createLinearGradient(0, 196, 0, 236);
  haze.addColorStop(0, 'rgba(255,63,154,0)');
  haze.addColorStop(1, 'rgba(255,63,154,.22)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, 196, W, 40);

  // 地面
  ctx.fillStyle = '#070411';
  ctx.fillRect(0, 232, W, H - 232);
  ctx.fillStyle = '#ff3f9a';
  ctx.globalAlpha = 0.9;
  ctx.fillRect(0, 232, W, 1);
  ctx.globalAlpha = 0.35;
  ctx.fillRect(0, 233, W, 2);
  ctx.globalAlpha = 1;

  // 透视网格
  ctx.strokeStyle = 'rgba(79,243,255,.15)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let gy = 240; gy < H; gy += 10) {
    ctx.moveTo(0, gy + 0.5);
    ctx.lineTo(W, gy + 0.5);
  }
  for (let gx = -120; gx <= 600; gx += 40) {
    ctx.moveTo(W / 2 + (gx - W / 2) * 0.22, 232);
    ctx.lineTo(gx, H);
  }
  ctx.stroke();

  // 屋顶装饰
  drawRooftopProps(ctx, time);

  // 场地边界柱
  drawPylon(ctx, 24, time, '#4ff3ff');
  drawPylon(ctx, 456, time, '#ff3f9a');

  // 漂浮尘埃
  for (const d of BG.dust) {
    const y = 236 + ((d.y - 236 - time * d.speed) % 40 + 40) % 40;
    ctx.globalAlpha = 0.18 + 0.18 * Math.sin(time * 1.3 + d.phase);
    ctx.fillStyle = d.color;
    ctx.fillRect(Math.round(d.x + Math.sin(time * 0.7 + d.phase) * 4), Math.round(y), d.size, d.size);
  }
  ctx.globalAlpha = 1;
}

function drawPylon(ctx, x, time, color) {
  ctx.fillStyle = '#120b26';
  ctx.fillRect(x - 3, 182, 6, 50);
  ctx.fillStyle = '#241742';
  ctx.fillRect(x - 3, 182, 2, 50);
  const pulse = 0.5 + 0.5 * Math.sin(time * 3 + x);
  ctx.globalAlpha = 0.5 + pulse * 0.5;
  ctx.fillStyle = color;
  ctx.fillRect(x - 1, 196, 2, 18);
  ctx.fillRect(x - 3, 194, 6, 2);
  ctx.globalAlpha = 0.25;
  ctx.fillRect(x - 8, 228, 16, 2);
  ctx.globalAlpha = 1;
  // 顶部灯
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.7;
  ctx.fillRect(x - 2, 180, 4, 2);
  ctx.globalAlpha = 1;
}

/* 屋顶小道具：空调外机 + 霓虹招牌 */
function drawRooftopProps(ctx, time) {
  const acs = [{ x: 56, y: 206 }, { x: 398, y: 200 }];
  for (const a of acs) {
    px(ctx, a.x, a.y, 24, 18, '#0d0821');
    px(ctx, a.x, a.y, 24, 2, '#23164a');
    px(ctx, a.x + 2, a.y + 3, 20, 12, '#150e30');
    const spin = Math.sin(time * 6 + a.x) * 3;
    px(ctx, a.x + 7 + spin, a.y + 6, 10, 2, '#3a2a66');
    px(ctx, a.x + 7, a.y + 6 - spin, 2, 10, '#3a2a66');
    px(ctx, a.x + 10, a.y + 7, 4, 4, '#6a4fb0');
    px(ctx, a.x + 20, a.y + 2, 2, 2, 'rgba(255,63,154,.85)');
  }
  const sx = 338, sy = 180;
  px(ctx, sx, sy, 46, 16, '#0d0821');
  px(ctx, sx, sy, 46, 1, 'rgba(79,243,255,.7)');
  const colors = ['#4ff3ff', '#ff3f9a', '#ffe066'];
  for (let i = 0; i < 3; i++) {
    const on = Math.sin(time * 2 + i * 1.4) > -0.4;
    px(ctx, sx + 4 + i * 13, sy + 4, 10, 8, on ? colors[i] : '#23164a');
  }
}

/* 遗迹工厂：立柱、管道、吊灯与蒸汽 */
function drawFactoryBackground(ctx, time) {
  const W = 480, H = 270;

  const wall = ctx.createLinearGradient(0, 0, 0, 232);
  wall.addColorStop(0, '#03070a');
  wall.addColorStop(0.55, '#08161a');
  wall.addColorStop(1, '#0d2422');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 232);

  // 墙板分缝
  ctx.strokeStyle = 'rgba(120,255,210,.05)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let y = 30; y < 232; y += 34) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
  }
  ctx.stroke();

  // 立柱 + 警示条
  for (const g of FACTORY.girders) {
    px(ctx, g.x, 0, g.w, 232, '#061014');
    px(ctx, g.x, 0, 2, 232, '#123034');
    px(ctx, g.x + g.w - 2, 0, 2, 232, '#020608');
    for (let y = 150; y < 200; y += 8) {
      px(ctx, g.x + 1, y, g.w - 2, 3, '#a0742a');
    }
  }

  // 两层管道
  for (let row = 0; row < 2; row++) {
    const py = 64 + row * 46;
    px(ctx, 0, py, W, 9, '#0a1c1f');
    px(ctx, 0, py, W, 2, '#1c4044');
    px(ctx, 0, py + 7, W, 2, '#04090b');
    for (let x = 14; x < W; x += 46) {
      px(ctx, x, py - 2, 3, 13, '#204a4c');
      const on = Math.sin(time * 1.6 + x * 0.2) > 0;
      px(ctx, x, py + 3, 3, 3, on ? '#7dffb0' : '#10282a');
    }
  }

  // 大型机柜 / 储罐
  for (const p of FACTORY.panels) {
    const h = Math.min(p.h, 232 - p.y);
    px(ctx, p.x, p.y, p.w, h, '#071417');
    px(ctx, p.x, p.y, p.w, 2, p.green ? '#1f6b52' : '#5a3f1c');
    px(ctx, p.x, p.y + 2, 2, h - 2, '#10262a');
    for (let y = p.y + 8; y < p.y + h; y += 10) {
      px(ctx, p.x + 4, y, p.w - 8, 1, 'rgba(120,255,210,.08)');
    }
  }

  // 吊灯 + 光锥
  for (const l of FACTORY.lamps) {
    px(ctx, l.x, 0, 1, l.y + 4, '#123034');
    const flick = l.dead ? 0.12 : 0.5 + 0.5 * Math.abs(Math.sin(time * 5 + l.phase));
    px(ctx, l.x - 4, l.y + 4, 9, 4, '#1a3a3c');
    px(ctx, l.x - 3, l.y + 7, 7, 2, `rgba(255,214,120,${0.25 + flick * 0.55})`);
    const grad = ctx.createLinearGradient(l.x, l.y + 8, l.x, l.y + 8 + l.len + 40);
    grad.addColorStop(0, `rgba(255,210,110,${0.10 + flick * 0.10})`);
    grad.addColorStop(1, 'rgba(255,210,110,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(l.x - 3, l.y + 8);
    ctx.lineTo(l.x + 4, l.y + 8);
    ctx.lineTo(l.x + 26, l.y + 8 + l.len + 40);
    ctx.lineTo(l.x - 24, l.y + 8 + l.len + 40);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.07 + flick * 0.07;
    ctx.fillStyle = '#ffd670';
    ctx.fillRect(l.x - 20, 226, 40, 6);
    ctx.globalAlpha = 1;
  }

  // 指示灯
  for (const s of FACTORY.specks) {
    const a = 0.2 + 0.5 * Math.abs(Math.sin(time * 2.2 + s.phase));
    ctx.globalAlpha = a;
    ctx.fillStyle = s.amber ? '#ffb347' : '#7dffb0';
    ctx.fillRect(Math.round(s.x), Math.round(s.y), 2, 2);
  }
  ctx.globalAlpha = 1;

  // 地平线雾气
  const haze = ctx.createLinearGradient(0, 190, 0, 236);
  haze.addColorStop(0, 'rgba(60,255,180,0)');
  haze.addColorStop(1, 'rgba(60,255,180,.12)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, 190, W, 46);

  // 金属地板
  ctx.fillStyle = '#04090a';
  ctx.fillRect(0, 232, W, H - 232);
  for (let x = 0; x < W; x += 60) {
    px(ctx, x, 232, 2, H - 232, '#0b1a1b');
  }
  ctx.fillStyle = '#7dffb0';
  ctx.globalAlpha = 0.7;
  ctx.fillRect(0, 232, W, 1);
  ctx.globalAlpha = 1;

  // 地面网格（暖色）
  ctx.strokeStyle = 'rgba(255,179,71,.10)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let gy = 240; gy < H; gy += 10) {
    ctx.moveTo(0, gy + 0.5);
    ctx.lineTo(W, gy + 0.5);
  }
  for (let gx = -120; gx <= 600; gx += 40) {
    ctx.moveTo(W / 2 + (gx - W / 2) * 0.22, 232);
    ctx.lineTo(gx, H);
  }
  ctx.stroke();

  // 边缘警示斜纹
  for (let i = 0; i < 6; i++) {
    px(ctx, 4 + i * 8, 233, 4, 5, i % 2 ? '#a0742a' : '#1a1206');
    px(ctx, 432 + i * 8, 233, 4, 5, i % 2 ? '#a0742a' : '#1a1206');
  }

  // 蒸汽
  for (const s of FACTORY.steam) {
    const y = 236 - ((s.y + time * s.speed) % 236);
    const a = 0.08 + 0.10 * Math.sin(time * 1.5 + s.phase);
    ctx.globalAlpha = Math.max(0, a);
    ctx.fillStyle = '#96dcc8';
    ctx.fillRect(
      Math.round(s.x + Math.sin(time * 0.6 + s.phase) * 6),
      Math.round(y), s.size, s.size
    );
  }
  ctx.globalAlpha = 1;

  // 警示信标
  drawPylon(ctx, 24, time, '#ffcf5a');
  drawPylon(ctx, 456, time, '#7dffb0');
}

/* ---------------- 熔岩地窟 ---------------- */
function drawLavaBackground(ctx, time) {
  const W = 480, H = 270;
  const sky = ctx.createLinearGradient(0, 0, 0, 232);
  sky.addColorStop(0, '#080203');
  sky.addColorStop(0.55, '#1b0605');
  sky.addColorStop(1, '#411006');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 232);

  // 洞顶钟乳石
  for (let x = -8; x < W + 12; x += 14) {
    const h = 12 + Math.abs(Math.sin(x * 0.05)) * 26 + Math.abs(Math.sin(x * 0.011 + 1)) * 20;
    ctx.fillStyle = '#1d0806';
    for (let y = 0; y < h; y += 3) {
      const w = Math.max(2, Math.round((h - y) / h * 12));
      ctx.fillRect(x + Math.round((12 - w) / 2), y, w, 3);
    }
    ctx.fillStyle = '#3d140c';
    ctx.fillRect(x + 5, Math.max(0, h - 3), 2, 3);
  }

  // 岩壁
  ctx.fillStyle = '#2b0b06';
  for (let x = -10; x < W + 12; x += 24) {
    const h = 44 + Math.sin(x * 0.031 + 1.2) * 24 + Math.sin(x * 0.008) * 34;
    ctx.fillRect(x, 232 - h, 24, h);
    ctx.fillStyle = '#421508';
    ctx.fillRect(x, 232 - h, 24, 2);
    ctx.fillStyle = '#2b0b06';
  }

  // 熔岩湖光
  const lake = ctx.createLinearGradient(0, 176, 0, 232);
  lake.addColorStop(0, 'rgba(255,90,20,0)');
  lake.addColorStop(0.55, 'rgba(255,120,30,.20)');
  lake.addColorStop(1, 'rgba(255,180,60,.45)');
  ctx.fillStyle = lake;
  ctx.fillRect(0, 176, W, 56);
  const pulse = 0.5 + 0.5 * Math.sin(time * 1.8);
  ctx.fillStyle = 'rgba(255,150,40,' + (0.25 + pulse * 0.3) + ')';
  for (let x = 0; x < W; x += 8) {
    const w = 3 + Math.round(Math.abs(Math.sin(x * 0.08 + time * 0.5)) * 4);
    ctx.fillRect(x, 214 + Math.round(Math.sin(x * 0.05 + time) * 3), w, 2);
  }
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = '#ffb347';
  ctx.fillRect(0, 231, W, 1);
  ctx.globalAlpha = 1;

  // 上升余烬
  for (let i = 0; i < 30; i++) {
    const x = hash1(i, 1) * W;
    const y = 232 - ((hash1(i, 2) * 232 + time * (16 + hash1(i, 3) * 26)) % 232);
    const a = 0.2 + 0.45 * Math.abs(Math.sin(time * 2 + i));
    ctx.globalAlpha = a;
    ctx.fillStyle = i % 3 ? '#ff8a3c' : '#ffd27a';
    ctx.fillRect(Math.round(x + Math.sin(time * 0.8 + i) * 6), Math.round(y), 2, 2);
  }
  ctx.globalAlpha = 1;

  // 玄武岩地板
  ctx.fillStyle = '#0a0404';
  ctx.fillRect(0, 232, W, H - 232);
  ctx.fillStyle = '#140807';
  for (let x = 0; x < W; x += 48) ctx.fillRect(x + 6, 232, 1, H - 232);
  for (let x = 0; x < W; x += 26) {
    const flick = 0.3 + 0.45 * Math.abs(Math.sin(time * 2 + x * 0.1));
    ctx.globalAlpha = flick;
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(x + 4, 240, 13, 1);
    ctx.fillRect(x + 8, 250, 8, 1);
    ctx.fillRect(x + 2, 260, 16, 1);
  }
  ctx.globalAlpha = 1;
}

/* ---------------- 极光冰原 ---------------- */
function drawGlacierBackground(ctx, time) {
  const W = 480, H = 270;
  const sky = ctx.createLinearGradient(0, 0, 0, 232);
  sky.addColorStop(0, '#040a18');
  sky.addColorStop(0.6, '#071c33');
  sky.addColorStop(1, '#0d3550');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 232);

  for (const s of BG.stars) {
    const tw = 0.4 + 0.6 * Math.sin(time * 1.4 + s.phase);
    ctx.globalAlpha = 0.2 + s.bright * 0.45 * tw;
    ctx.fillStyle = '#cfeeff';
    ctx.fillRect(s.x, s.y, s.size, s.size);
  }
  ctx.globalAlpha = 1;

  // 极光带
  const cols = ['rgba(90,255,190,', 'rgba(90,180,255,', 'rgba(180,120,255,'];
  for (let b = 0; b < 3; b++) {
    for (let x = 0; x < W; x += 4) {
      const cy = 52 + b * 17 + Math.sin(x * 0.02 + time * (0.6 + b * 0.2) + b) * 13 +
        Math.sin(x * 0.055 + time * 0.9) * 5;
      const h = 18 + Math.sin(x * 0.03 + time * 0.5 + b) * 10;
      const a = 0.08 + 0.09 * Math.abs(Math.sin(x * 0.011 + time * 0.7 + b));
      ctx.fillStyle = cols[b] + a + ')';
      ctx.fillRect(x, Math.round(cy - h / 2), 4, Math.round(h));
    }
  }

  // 冰峰
  for (let x = -10; x < W + 12; x += 26) {
    const h = 34 + Math.sin(x * 0.028 + 2) * 34 + Math.sin(x * 0.009) * 40;
    ctx.fillStyle = '#0c2b46';
    ctx.fillRect(x, 232 - h, 26, h);
  }
  for (let x = -10; x < W + 12; x += 40) {
    const h = 18 + Math.sin(x * 0.036) * 18 + Math.sin(x * 0.012 + 1) * 22;
    ctx.fillStyle = '#12405f';
    ctx.fillRect(x, 232 - h, 40, h);
  }
  ctx.globalAlpha = 0.4;
  ctx.fillStyle = '#bfeaff';
  for (let x = -10; x < W + 12; x += 26) {
    const h = 34 + Math.sin(x * 0.028 + 2) * 34 + Math.sin(x * 0.009) * 40;
    ctx.fillRect(x, 232 - h, 26, 1);
  }
  ctx.globalAlpha = 1;

  // 雪地
  ctx.fillStyle = '#08182a';
  ctx.fillRect(0, 232, W, H - 232);
  ctx.globalAlpha = 0.75;
  ctx.fillStyle = '#bfeaff';
  ctx.fillRect(0, 232, W, 1);
  ctx.globalAlpha = 0.1;
  for (let y = 240; y < H; y += 9) ctx.fillRect(0, y, W, 1);
  ctx.globalAlpha = 1;

  // 飘雪
  for (let i = 0; i < 44; i++) {
    const x = (hash1(i, 4) * W + Math.sin(time * 0.8 + i) * 12 + W) % W;
    const y = (hash1(i, 5) * 270 + time * (10 + hash1(i, 6) * 16)) % 270;
    ctx.globalAlpha = 0.3 + 0.4 * hash1(i, 7);
    ctx.fillStyle = '#dff4ff';
    ctx.fillRect(Math.round(x), Math.round(y), 1, 2);
  }
  ctx.globalAlpha = 1;
}

/* ---------------- 黄沙废墟 ---------------- */
function drawDesertBackground(ctx, time) {
  const W = 480, H = 270;
  const sky = ctx.createLinearGradient(0, 0, 0, 232);
  sky.addColorStop(0, '#1a0a20');
  sky.addColorStop(0.45, '#75282c');
  sky.addColorStop(1, '#e08a3e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 232);

  // 落日
  const sx = 356, sy = 96, R = 30;
  const glow = ctx.createRadialGradient(sx, sy, 6, sx, sy, R * 2.4);
  glow.addColorStop(0, 'rgba(255,190,110,.35)');
  glow.addColorStop(1, 'rgba(255,150,80,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sx - R * 2.4, sy - R * 2.4, R * 4.8, R * 4.8);
  for (let dy = -R; dy <= R; dy++) {
    const half = Math.floor(Math.sqrt(R * R - dy * dy));
    if (half <= 0) continue;
    const k = (dy + R) / (R * 2);
    ctx.fillStyle = 'rgb(' + Math.round(255) + ',' + Math.round(196 - 70 * k) + ',' + Math.round(120 - 30 * k) + ')';
    ctx.fillRect(sx - half, sy + dy, half * 2, 1);
  }

  // 远沙丘
  ctx.fillStyle = '#55251f';
  for (let x = -10; x < W + 12; x += 8) {
    const h = 26 + Math.sin(x * 0.026 + 1) * 16 + Math.sin(x * 0.008) * 20;
    ctx.fillRect(x, 232 - h, 8, h);
  }
  // 近沙丘
  ctx.fillStyle = '#35150f';
  for (let x = -10; x < W + 12; x += 8) {
    const h = 12 + Math.sin(x * 0.04 + 2) * 10 + Math.sin(x * 0.013 + 1) * 12;
    ctx.fillRect(x, 232 - h, 8, h);
  }

  // 废墟石柱
  const pillars = [{ x: 40, w: 14, h: 68 }, { x: 118, w: 10, h: 42 }, { x: 330, w: 16, h: 88 }, { x: 404, w: 10, h: 52 }];
  for (const p of pillars) {
    ctx.fillStyle = '#2c1710';
    ctx.fillRect(p.x, 232 - p.h, p.w, p.h);
    ctx.fillStyle = '#44261a';
    ctx.fillRect(p.x, 232 - p.h, 2, p.h);
    ctx.fillStyle = '#20100b';
    ctx.fillRect(p.x + p.w - 2, 232 - p.h, 2, p.h);
    // 断裂顶
    ctx.fillStyle = '#44261a';
    ctx.fillRect(p.x - 2, 232 - p.h - 4, p.w + 4, 4);
    ctx.fillStyle = '#1a0d08';
    for (let y = 232 - p.h + 14; y < 226; y += 18) {
      ctx.fillRect(p.x + 3, y, p.w - 6, 1);
    }
  }
  // 半埋石门
  px(ctx, 158, 196, 44, 36, '#2c1710');
  px(ctx, 158, 196, 44, 3, '#4a2a1c');
  px(ctx, 170, 214, 20, 18, '#120806');

  // 沙尘
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#ffd9a0';
  for (let i = 0; i < 18; i++) {
    const x = (hash1(i, 8) * W + time * (20 + hash1(i, 9) * 30)) % W;
    const y = 190 + hash1(i, 10) * 40;
    ctx.fillRect(Math.round(x), Math.round(y), 6, 1);
  }
  ctx.globalAlpha = 1;

  // 沙地
  ctx.fillStyle = '#1b0d08';
  ctx.fillRect(0, 232, W, H - 232);
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = '#f2b263';
  ctx.fillRect(0, 232, W, 1);
  ctx.globalAlpha = 0.12;
  for (let y = 239; y < H; y += 7) {
    ctx.fillRect(0, y, W, 1);
  }
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = '#ffcf8a';
  for (let x = 0; x < W; x += 34) {
    ctx.fillRect(x, 246 + Math.round(Math.sin(x * 0.1) * 3), 22, 1);
    ctx.fillRect(x + 8, 258, 16, 1);
  }
  ctx.globalAlpha = 1;
}

/* ---------------- 深海基地 ---------------- */
function drawOceanBackground(ctx, time) {
  const W = 480, H = 270;
  const sea = ctx.createLinearGradient(0, 0, 0, 232);
  sea.addColorStop(0, '#01101c');
  sea.addColorStop(0.55, '#04293e');
  sea.addColorStop(1, '#0a4650');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, W, 232);

  // 水下光柱
  for (let i = 0; i < 5; i++) {
    const x = 30 + i * 96 + Math.sin(time * 0.25 + i) * 14;
    const a = 0.05 + 0.05 * Math.abs(Math.sin(time * 0.4 + i));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#8ff0ff';
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 28, 0);
    ctx.lineTo(x + 74, 232);
    ctx.lineTo(x + 20, 232);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 远景礁石
  ctx.fillStyle = '#03202b';
  for (let x = -10; x < W + 12; x += 22) {
    const h = 30 + Math.sin(x * 0.04 + 2) * 18 + Math.sin(x * 0.012) * 26;
    ctx.fillRect(x, 232 - h, 22, h);
  }

  // 游过的鱼群
  for (let i = 0; i < 4; i++) {
    const dir = i % 2 ? -1 : 1;
    const x = ((hash1(i, 11) * W + time * (16 + i * 5) * dir) % (W + 80) + W + 80) % (W + 80) - 40;
    const y = 90 + hash1(i, 12) * 90 + Math.sin(time * 1.2 + i) * 4;
    ctx.fillStyle = 'rgba(120,220,230,.10)';
    ctx.fillRect(x, y, 10, 2);
    ctx.fillRect(x + (dir > 0 ? 9 : -3), y - 2, 3, 2);
    ctx.fillRect(x + (dir > 0 ? 9 : -3), y + 2, 3, 2);
  }

  // 气泡
  for (let i = 0; i < 26; i++) {
    const x = hash1(i, 13) * W + Math.sin(time * 1.1 + i) * 8;
    const y = 240 - ((hash1(i, 14) * 240 + time * (14 + hash1(i, 15) * 22)) % 240);
    const s = i % 4 === 0 ? 3 : 1;
    ctx.globalAlpha = 0.18 + 0.3 * hash1(i, 16);
    ctx.fillStyle = '#bff6ff';
    ctx.fillRect(Math.round(x), Math.round(y), s, s);
  }
  ctx.globalAlpha = 1;

  // 海底岩床
  ctx.fillStyle = '#021018';
  ctx.fillRect(0, 232, W, H - 232);
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = '#46e0d0';
  ctx.fillRect(0, 232, W, 1);
  ctx.globalAlpha = 0.14;
  for (let x = 0; x < W; x += 12) {
    const h = 3 + Math.round(Math.abs(Math.sin(x * 0.08 + time * 0.4)) * 5);
    ctx.fillStyle = '#2ac8b8';
    ctx.fillRect(x, 248 + Math.round(Math.sin(x * 0.05) * 3), 1, h);
  }
  ctx.globalAlpha = 1;
}

/* ---------------- 轨道空间站 ---------------- */
function drawOrbitBackground(ctx, time) {
  const W = 480, H = 270;
  ctx.fillStyle = '#01030a';
  ctx.fillRect(0, 0, W, 232);

  // 星海
  for (let i = 0; i < 90; i++) {
    const x = hash1(i, 17) * W;
    const y = hash1(i, 18) * 232;
    const a = 0.2 + 0.5 * Math.abs(Math.sin(time * 1.2 + i));
    ctx.globalAlpha = a;
    ctx.fillStyle = i % 7 === 0 ? '#9fd4ff' : '#dfe9ff';
    ctx.fillRect(Math.round(x), Math.round(y), i % 11 === 0 ? 2 : 1, 1);
  }
  ctx.globalAlpha = 1;

  // 行星
  const pcx = 392, pcy = 178, PR = 118;
  const halo = ctx.createRadialGradient(pcx, pcy, PR * 0.72, pcx, pcy, PR * 1.45);
  halo.addColorStop(0, 'rgba(70,170,255,.16)');
  halo.addColorStop(1, 'rgba(70,170,255,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(pcx - PR * 1.5, pcy - PR * 1.5, PR * 3, PR * 3);
  for (let dy = -PR; dy <= PR; dy++) {
    const y = pcy + dy;
    if (y >= 232) continue;
    const half = Math.floor(Math.sqrt(PR * PR - dy * dy));
    if (half <= 0) continue;
    const k = (dy + PR) / (PR * 2);
    const band = Math.sin(dy * 0.16 + time * 0.5) > 0.4 ? 8 : 0;
    ctx.fillStyle = 'rgb(' + Math.round(18 + k * 16 + band) + ',' +
      Math.round(48 + k * 62 + band) + ',' + Math.round(92 + k * 54) + ')';
    ctx.fillRect(pcx - half, y, half * 2, 1);
  }

  // 舱体桁架
  px(ctx, 0, 0, W, 7, '#0a1320');
  px(ctx, 0, 7, W, 2, '#1d2c44');
  for (let x = 0; x < W; x += 48) px(ctx, x, 0, 2, 9, '#263b58');
  px(ctx, 0, 0, 10, 232, '#07101a');
  px(ctx, 8, 0, 2, 232, '#16263c');
  for (let y = 18; y < 224; y += 30) px(ctx, 0, y, 9, 2, '#2a4060');
  px(ctx, 460, 0, 20, 232, '#07101a');
  px(ctx, 462, 0, 2, 232, '#16263c');

  // 舱内指示灯
  for (let y = 40; y < 220; y += 34) {
    const on = Math.sin(time * 2.4 + y) > 0;
    px(ctx, 4, y, 2, 2, on ? '#4ff3ff' : '#123142');
  }

  // 金属甲板
  ctx.fillStyle = '#070c12';
  ctx.fillRect(0, 232, W, H - 232);
  for (let x = 0; x < W; x += 48) px(ctx, x, 232, 1, H - 232, '#16202c');
  ctx.strokeStyle = 'rgba(79,243,255,.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let gy = 240; gy < H; gy += 9) {
    ctx.moveTo(0, gy + 0.5);
    ctx.lineTo(W, gy + 0.5);
  }
  for (let gx = -120; gx <= 600; gx += 40) {
    ctx.moveTo(W / 2 + (gx - W / 2) * 0.22, 232);
    ctx.lineTo(gx, H);
  }
  ctx.stroke();
  ctx.globalAlpha = 0.75;
  ctx.fillStyle = '#4ff3ff';
  ctx.fillRect(0, 232, W, 1);
  ctx.globalAlpha = 1;
}

/* ---------------- 樱花庭院 ---------------- */
function drawSakuraBackground(ctx, time) {
  const W = 480, H = 270;
  const sky = ctx.createLinearGradient(0, 0, 0, 232);
  sky.addColorStop(0, '#241028');
  sky.addColorStop(0.5, '#7a3052');
  sky.addColorStop(1, '#f0a3b0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 232);

  // 远山
  ctx.fillStyle = '#2a1330';
  for (let x = -10; x < W + 12; x += 8) {
    const h = 34 + Math.sin(x * 0.024 + 1) * 20 + Math.sin(x * 0.007) * 26;
    ctx.fillRect(x, 232 - h, 8, h);
  }
  ctx.fillStyle = '#3a1b3c';
  for (let x = -10; x < W + 12; x += 8) {
    const h = 16 + Math.sin(x * 0.04 + 2) * 10 + Math.sin(x * 0.011) * 12;
    ctx.fillRect(x, 232 - h, 8, h);
  }

  // 鸟居
  const tx = 300;
  ctx.fillStyle = '#55202f';
  ctx.fillRect(tx - 34, 150, 6, 82);
  ctx.fillRect(tx + 34, 150, 6, 82);
  ctx.fillRect(tx - 48, 140, 102, 7);
  ctx.fillRect(tx - 40, 155, 84, 5);
  ctx.fillRect(tx - 52, 136, 14, 5);
  ctx.fillRect(tx + 44, 136, 14, 5);
  ctx.fillStyle = '#7a3145';
  ctx.fillRect(tx - 48, 140, 102, 2);
  ctx.fillRect(tx - 34, 150, 2, 82);
  ctx.fillRect(tx + 34, 150, 2, 82);

  // 石灯笼
  const lamps = [{ x: 54, y: 198 }, { x: 430, y: 192 }];
  for (const l of lamps) {
    px(ctx, l.x - 4, l.y, 8, 34, '#2b1a26');
    px(ctx, l.x - 7, l.y - 4, 14, 4, '#3d2736');
    px(ctx, l.x - 5, l.y - 12, 10, 8, '#3d2736');
    const flick = 0.45 + 0.4 * Math.abs(Math.sin(time * 3 + l.x));
    px(ctx, l.x - 3, l.y - 10, 6, 5, 'rgba(255,214,140,' + (0.35 + flick * 0.4) + ')');
    ctx.globalAlpha = 0.10 + flick * 0.06;
    ctx.fillStyle = '#ffd670';
    ctx.beginPath();
    ctx.arc(l.x, l.y + 4, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // 飘落花瓣
  for (let i = 0; i < 40; i++) {
    const x = (hash1(i, 19) * W + Math.sin(time * 1.1 + i) * 18 + W) % W;
    const y = (hash1(i, 20) * 270 + time * (8 + hash1(i, 21) * 14)) % 270;
    ctx.globalAlpha = 0.4 + 0.4 * hash1(i, 22);
    ctx.fillStyle = i % 5 === 0 ? '#ffd7e2' : '#ff9fbc';
    ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
  }
  ctx.globalAlpha = 1;

  // 木地板
  ctx.fillStyle = '#1c0f16';
  ctx.fillRect(0, 232, W, H - 232);
  for (let x = 0; x < W; x += 40) px(ctx, x, 232, 1, H - 232, '#2e1a24');
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = '#ffb0c6';
  ctx.fillRect(0, 232, W, 1);
  ctx.globalAlpha = 0.3;
  for (let i = 0; i < 14; i++) {
    ctx.fillRect(Math.round(hash1(i, 23) * W), 240 + Math.round(hash1(i, 24) * 26), 2, 1);
  }
  ctx.globalAlpha = 1;
}

/* ---------------- 数据矩阵 ---------------- */
function drawMatrixBackground(ctx, time) {
  const W = 480, H = 270;
  const bg = ctx.createLinearGradient(0, 0, 0, 232);
  bg.addColorStop(0, '#010704');
  bg.addColorStop(0.6, '#02130a');
  bg.addColorStop(1, '#032016');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, 232);

  // 数据雨
  for (let col = 0; col < 30; col++) {
    const x = col * 16 + 4;
    const speed = 26 + hash1(col, 1) * 44;
    const offset = hash1(col, 2) * 300;
    for (let k = 0; k < 14; k++) {
      const y = ((offset + time * speed + k * 20) % 300) - 30;
      if (y < -8 || y > 228) continue;
      const r = hash1(col * 14 + k, 3);
      const a = 0.07 + r * 0.3;
      const w = r > 0.6 ? 9 : 5;
      // 竖向拖尾
      ctx.globalAlpha = a * 0.45;
      ctx.fillStyle = '#0b5a2c';
      ctx.fillRect(x + 1, Math.round(y) - 14, 2, 14);
      ctx.globalAlpha = a;
      ctx.fillStyle = r > 0.86 ? '#c2ffd8' : '#35ff8a';
      ctx.fillRect(x, Math.round(y), w, 2);
    }
  }
  ctx.globalAlpha = 1;

  // 网格
  ctx.strokeStyle = 'rgba(53,255,138,.06)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 24) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, 232); }
  for (let y = 0; y <= 232; y += 24) { ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); }
  ctx.stroke();

  // 扫描线
  const sy = (time * 40) % 240;
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = '#9dffc0';
  ctx.fillRect(0, sy, W, 2);
  ctx.globalAlpha = 1;

  // 地面
  ctx.fillStyle = '#010806';
  ctx.fillRect(0, 232, W, H - 232);
  ctx.strokeStyle = 'rgba(53,255,138,.16)';
  ctx.beginPath();
  for (let gy = 240; gy < H; gy += 9) {
    ctx.moveTo(0, gy + 0.5);
    ctx.lineTo(W, gy + 0.5);
  }
  for (let gx = -120; gx <= 600; gx += 40) {
    ctx.moveTo(W / 2 + (gx - W / 2) * 0.22, 232);
    ctx.lineTo(gx, H);
  }
  ctx.stroke();
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = '#35ff8a';
  ctx.fillRect(0, 232, W, 1);
  ctx.globalAlpha = 1;
}

/* ---------------- 钟楼街区 ---------------- */
function drawClocktowerBackground(ctx, time) {
  const W = 480, H = 270;
  const sky = ctx.createLinearGradient(0, 0, 0, 232);
  sky.addColorStop(0, '#050a1a');
  sky.addColorStop(0.65, '#101a3a');
  sky.addColorStop(1, '#2a2450');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 232);

  for (const s of BG.stars) {
    ctx.globalAlpha = 0.2 + s.bright * 0.4 * (0.5 + 0.5 * Math.sin(time * 1.3 + s.phase));
    ctx.fillStyle = '#dfe9ff';
    ctx.fillRect(s.x, s.y, s.size, s.size);
  }
  ctx.globalAlpha = 1;

  // 楼群
  for (const b of BG.buildings) {
    const base = 232;
    ctx.fillStyle = '#0a0e1e';
    ctx.fillRect(b.x, base - b.h, b.w, b.h);
    for (const l of b.lights) {
      const on = Math.sin(time * 1.6 + l.phase) > -0.2;
      if (!on) continue;
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#ffd27a';
      ctx.fillRect(b.x + l.x, base - b.h + l.y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  // 钟楼
  const cx = 372, cw = 34, top = 62;
  px(ctx, cx - cw / 2, top, cw, 232 - top, '#101326');
  px(ctx, cx - cw / 2, top, 2, 232 - top, '#232a48');
  px(ctx, cx + cw / 2 - 2, top, 2, 232 - top, '#070a14');
  px(ctx, cx - cw / 2 - 4, top - 6, cw + 8, 6, '#1a2040');
  px(ctx, cx - 12, top + 10, 24, 4, '#1a2040');
  // 钟面
  const cy = top + 62, R = 19;
  for (let dy = -R; dy <= R; dy++) {
    const half = Math.floor(Math.sqrt(R * R - dy * dy));
    ctx.fillStyle = dy < -R * 0.4 ? '#202744' : '#e8e2c8';
    ctx.fillRect(cx - half, cy + dy, half * 2, 1);
  }
  // 刻度
  ctx.fillStyle = '#3b3550';
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    const ix = Math.round(cx + Math.sin(a) * (R - 4));
    const iy = Math.round(cy - Math.cos(a) * (R - 4));
    ctx.fillRect(ix, iy, 1, 1);
  }
  // 指针
  const ha = -time * 0.02, ma = -time * 0.12;
  ctx.strokeStyle = '#2b2338';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(ha) * 9, cy - Math.cos(ha) * 9);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(ma) * 14, cy - Math.cos(ma) * 14);
  ctx.stroke();

  // 街灯
  for (const lx of [58, 434]) {
    px(ctx, lx, 168, 3, 64, '#12182c');
    px(ctx, lx - 6, 164, 15, 5, '#1a2440');
    const flick = 0.55 + 0.35 * Math.abs(Math.sin(time * 2.2 + lx));
    px(ctx, lx - 4, 166, 11, 3, 'rgba(255,214,140,' + flick + ')');
    const g2 = ctx.createLinearGradient(lx, 172, lx, 232);
    g2.addColorStop(0, 'rgba(255,210,120,' + (0.12 * flick) + ')');
    g2.addColorStop(1, 'rgba(255,210,120,0)');
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.moveTo(lx - 4, 172);
    ctx.lineTo(lx + 5, 172);
    ctx.lineTo(lx + 26, 232);
    ctx.lineTo(lx - 24, 232);
    ctx.closePath();
    ctx.fill();
  }

  // 石板路
  ctx.fillStyle = '#080a14';
  ctx.fillRect(0, 232, W, H - 232);
  px(ctx, 0, 232, W, 1, '#3a4470');
  for (let y = 240; y < H; y += 10) {
    for (let x = (y % 20 === 0 ? 0 : -12); x < W; x += 24) {
      px(ctx, x, y, 20, 8, '#0b0e1a');
      px(ctx, x, y, 20, 1, '#141a2c');
    }
  }
}

/* ---------------- 幽灵墓地 ---------------- */
function drawDeadTree(ctx, x, base, h) {
  ctx.fillStyle = '#140c22';
  ctx.fillRect(x - 2, base - h, 4, h);
  for (let i = 0; i < 3; i++) {
    const y = base - h + 12 + i * 22;
    const dir = i % 2 ? 1 : -1;
    ctx.fillRect(x + dir * 2, y, dir * 13, 3);
    ctx.fillRect(x + dir * 13, y - 7, 2, 9);
    ctx.fillRect(x + dir * 8, y - 11, 2, 6);
  }
}

function drawGraveyardBackground(ctx, time) {
  const W = 480, H = 270;
  const sky = ctx.createLinearGradient(0, 0, 0, 232);
  sky.addColorStop(0, '#0a0714');
  sky.addColorStop(0.6, '#181030');
  sky.addColorStop(1, '#2c1c4a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 232);

  // 月亮
  const mx = 356, my = 66, R = 32;
  const glow = ctx.createRadialGradient(mx, my, 8, mx, my, R * 2.2);
  glow.addColorStop(0, 'rgba(220,230,255,.22)');
  glow.addColorStop(1, 'rgba(220,230,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(mx - R * 2.2, my - R * 2.2, R * 4.4, R * 4.4);
  for (let dy = -R; dy <= R; dy++) {
    const half = Math.floor(Math.sqrt(R * R - dy * dy));
    if (half <= 0) continue;
    ctx.fillStyle = '#dfe4f6';
    ctx.fillRect(mx - half, my + dy, half * 2, 1);
  }
  ctx.fillStyle = '#c2c9e2';
  const craters = [[-10, -8, 4], [10, 4, 6], [-4, 12, 3], [14, -12, 3]];
  for (const c of craters) {
    ctx.fillRect(mx + c[0] - c[2], my + c[1], c[2] * 2, 2);
    ctx.fillRect(mx + c[0] - c[2] + 1, my + c[1] - 2, c[2] * 2 - 2, 2);
  }

  // 远山
  ctx.fillStyle = '#150d26';
  for (let x = -10; x < W + 12; x += 8) {
    const h = 30 + Math.sin(x * 0.03) * 18 + Math.sin(x * 0.01) * 22;
    ctx.fillRect(x, 232 - h, 8, h);
  }
  ctx.fillStyle = '#0f091c';
  for (let x = -10; x < W + 12; x += 8) {
    const h = 14 + Math.sin(x * 0.045 + 1) * 10 + Math.sin(x * 0.014) * 10;
    ctx.fillRect(x, 232 - h, 8, h);
  }

  // 枯树
  drawDeadTree(ctx, 44, 232, 92);
  drawDeadTree(ctx, 438, 232, 78);

  // 墓碑
  const graves = [92, 142, 196, 264, 316, 388];
  for (let i = 0; i < graves.length; i++) {
    const gx = graves[i];
    const h = 20 + Math.round(hash1(i, 25) * 12);
    const w = 12 + (i % 2 ? 4 : 0);
    px(ctx, gx - w / 2, 232 - h, w, h, '#362a4c');
    px(ctx, gx - w / 2, 232 - h, 2, h, '#54406e');
    px(ctx, gx - w / 2 + w - 2, 232 - h, 2, h, '#241a34');
    // 圆角顶
    px(ctx, gx - w / 2 + 1, 232 - h - 3, w - 2, 3, '#362a4c');
    px(ctx, gx - w / 2 + 3, 232 - h - 5, w - 6, 2, '#3f3157');
    // 十字
    px(ctx, gx - 1, 232 - h + 5, 2, 9, '#8a74a8');
    px(ctx, gx - 4, 232 - h + 8, 8, 2, '#8a74a8');
    // 基座
    px(ctx, gx - w / 2 - 2, 232, w + 4, 2, '#241a34');
  }

  // 鬼火
  for (let i = 0; i < 6; i++) {
    const x = 60 + i * 70 + Math.sin(time * 0.9 + i * 2) * 16;
    const y = 190 + Math.sin(time * 1.3 + i) * 10;
    ctx.globalAlpha = 0.3 + 0.3 * Math.abs(Math.sin(time * 2 + i));
    ctx.fillStyle = '#8dffc4';
    ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    ctx.globalAlpha = 0.12;
    ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 6, 6);
  }
  ctx.globalAlpha = 1;

  // 地面雾气
  ctx.fillStyle = '#0a0716';
  ctx.fillRect(0, 232, W, H - 232);
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = '#5a4a7a';
  ctx.fillRect(0, 232, W, 1);
  ctx.globalAlpha = 1;
  for (let i = 0; i < 5; i++) {
    const y = 236 + i * 7 + Math.sin(time * 0.8 + i) * 2;
    const x = ((time * (8 + i * 4) + i * 60) % (W + 160)) - 80;
    ctx.globalAlpha = 0.10 + 0.05 * Math.sin(time + i);
    ctx.fillStyle = '#b9a9e0';
    ctx.fillRect(Math.round(x), Math.round(y), 120, 5);
    ctx.fillRect(Math.round(x) + 60, Math.round(y) - 4, 60, 4);
  }
  ctx.globalAlpha = 1;
}

/* ---------------- 火山天桥 ---------------- */
function drawVolcanoBackground(ctx, time) {
  const W = 480, H = 270;
  const sky = ctx.createLinearGradient(0, 0, 0, 232);
  sky.addColorStop(0, '#12030a');
  sky.addColorStop(0.55, '#4a0e10');
  sky.addColorStop(1, '#a3321a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 232);

  // 火山山体
  const vx = 396, baseY = 232, vh = 118;
  for (let y = 0; y < vh; y += 3) {
    const w = Math.round((y / vh) * 112);
    ctx.fillStyle = '#1b080a';
    ctx.fillRect(vx - w / 2, baseY - vh + y, w, 3);
    if (w > 4) {
      ctx.fillStyle = '#3a110c';
      ctx.fillRect(vx - w / 2, baseY - vh + y, 2, 3);
      ctx.fillRect(vx + w / 2 - 2, baseY - vh + y, 2, 3);
    }
  }
  // 火山口辉光
  const crater = ctx.createRadialGradient(vx, baseY - vh + 6, 2, vx, baseY - vh + 6, 60);
  crater.addColorStop(0, 'rgba(255,150,50,.5)');
  crater.addColorStop(1, 'rgba(255,90,20,0)');
  ctx.fillStyle = crater;
  ctx.fillRect(vx - 60, baseY - vh - 54, 120, 120);
  // 熔岩流
  for (let i = 0; i < 3; i++) {
    const sx2 = vx - 30 + i * 28;
    for (let y = baseY - vh + 20; y < 232; y += 4) {
      const k = (y - (baseY - vh)) / vh;
      ctx.globalAlpha = 0.2 + 0.25 * Math.abs(Math.sin(time * 1.5 + i + y * 0.03));
      ctx.fillStyle = '#ff7a2a';
      ctx.fillRect(Math.round(sx2 + Math.sin(y * 0.06 + i) * 6 + k * (i - 1) * 22), y, 2, 3);
    }
  }
  ctx.globalAlpha = 1;

  // 远处熔岩海
  const haze = ctx.createLinearGradient(0, 200, 0, 232);
  haze.addColorStop(0, 'rgba(255,100,30,.06)');
  haze.addColorStop(1, 'rgba(255,140,40,.28)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, 200, W, 32);

  // 上升余烬
  for (let i = 0; i < 26; i++) {
    const x = hash1(i, 26) * W;
    const y = 232 - ((hash1(i, 27) * 232 + time * (18 + hash1(i, 28) * 24)) % 232);
    ctx.globalAlpha = 0.2 + 0.45 * Math.abs(Math.sin(time * 2 + i));
    ctx.fillStyle = i % 3 ? '#ff8a3c' : '#ffd27a';
    ctx.fillRect(Math.round(x + Math.sin(time * 0.7 + i) * 8), Math.round(y), 2, 2);
  }
  ctx.globalAlpha = 1;

  // 桥面
  ctx.fillStyle = '#0d0a10';
  ctx.fillRect(0, 232, W, 18);
  for (let x = 0; x < W; x += 32) {
    px(ctx, x + 1, 234, 30, 14, '#141019');
    px(ctx, x + 1, 234, 30, 1, '#241c28');
    px(ctx, x + 1, 246, 30, 1, '#08060a');
    px(ctx, x + 4, 237, 2, 2, '#3a3040');
    px(ctx, x + 25, 237, 2, 2, '#3a3040');
  }
  // 边缘警示条
  for (let i = 0; i < 30; i++) {
    px(ctx, i * 16, 249, 8, 3, i % 2 ? '#a0742a' : '#1a1206');
  }

  // 桥下熔岩
  const lava = ctx.createLinearGradient(0, 252, 0, H);
  lava.addColorStop(0, '#8a2a0c');
  lava.addColorStop(0.5, '#d9541a');
  lava.addColorStop(1, '#ffb347');
  ctx.fillStyle = lava;
  ctx.fillRect(0, 252, W, H - 252);
  for (let x = 0; x < W; x += 10) {
    ctx.globalAlpha = 0.25 + 0.3 * Math.abs(Math.sin(time * 2.4 + x * 0.12));
    ctx.fillStyle = '#ffe9a0';
    ctx.fillRect(x, 258 + Math.round(Math.sin(x * 0.06 + time) * 4), 5, 2);
  }
  ctx.globalAlpha = 1;

  // 桥塔警示灯
  drawPylon(ctx, 24, time, '#ffcf5a');
  drawPylon(ctx, 456, time, '#ff7a6a');
}

/* ---------------- 机甲 ---------------- */
function px(ctx, x, y, w, h, color) {
  if (w <= 0 || h <= 0) return;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawShadow(ctx, f) {
  const gy = PHYS.GROUND_Y;
  const k = f.onGround ? 1 : 0.72;
  ctx.globalAlpha = 0.32;
  ctx.fillStyle = '#02010a';
  ctx.fillRect(Math.round(f.x - 17 * k), gy, Math.round(34 * k), 2);
  ctx.globalAlpha = 0.16;
  ctx.fillRect(Math.round(f.x - 25 * k), gy + 2, Math.round(50 * k), 2);
  ctx.globalAlpha = 1;
}

function drawFighter(ctx, f) {
  const pal = PAL[f.index];
  const st = f.stats;
  const flash = f.flashTimer > 0 && Math.floor(f.flashTimer * 42) % 2 === 0;
  const C = flash ? WHITE_PAL : pal;
  const t = f.animTime;
  const airborne = !f.onGround;
  const running = f.moving && f.onGround;
  const walk = running ? Math.sin(t * 15) : 0;
  const bob = running ? Math.abs(Math.sin(t * 15)) * 1.5 : Math.sin(t * 3) * 1;
  const bodyY = airborne ? -2 : Math.round(bob);
  const hurt = f.hurtTimer > 0;
  const lean = hurt ? -2 : 0;

  drawShadow(ctx, f);

  ctx.save();
  ctx.translate(Math.round(f.x), Math.round(f.y));
  ctx.scale(f.facing, 1);

  if (f.ko) {
    const k = Math.min(1, f.koTimer / 0.45);
    const e = 1 - Math.pow(1 - k, 3);
    ctx.rotate(-1.32 * e);
    ctx.translate(-2, -3);
  }

  // 必杀气场
  if (f.superTimer > 0) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 22);
    ctx.globalAlpha = 0.18 + pulse * 0.12;
    px(ctx, -19, -47 + bodyY, 38, 46, pal.glow);
    ctx.globalAlpha = 0.55 + pulse * 0.35;
    px(ctx, -20, -46 + bodyY, 3, 8, pal.glow);
    px(ctx, 17, -46 + bodyY, 3, 8, pal.glow);
    px(ctx, -20, -8 + bodyY, 3, 6, pal.glow);
    px(ctx, 17, -8 + bodyY, 3, 6, pal.glow);
    ctx.globalAlpha = 1;

    // 前冲残影
    if (st.superKind === 'dash') {
      const e = st.superTotal - f.superTimer;
      const dash = st.superDash;
      if (e >= dash[0] && e <= dash[1]) {
        ctx.globalAlpha = 0.45;
        for (let i = 0; i < 4; i++) {
          px(ctx, -30 - i * 7, -36 + i * 8 + bodyY, 14 + i * 5, 2, pal.glow);
        }
        ctx.globalAlpha = 1;
      }
    }
  }

  // 背包推进器火焰
  px(ctx, -15, -31 + bodyY, 4, 11, flash ? C.dark : pal.deep);
  px(ctx, -16, -26 + bodyY, 2, 4, pal.trim);
  // 阵营背部特征
  if (f.index === 0) {
    px(ctx, -20, -35 + bodyY, 3, 12, C.trim);
    px(ctx, -21, -32 + bodyY, 2, 4, C.glow);
  } else {
    px(ctx, -20, -37 + bodyY, 3, 8, C.trim);
    px(ctx, -21, -34 + bodyY, 2, 3, C.glow);
    px(ctx, -22, -36 + bodyY, 2, 2, C.accent);
  }
  if (airborne) {
    const flick = Math.sin(t * 30) > 0 ? 1 : 0;
    px(ctx, -14, -18 + bodyY, 4, 4 + flick, '#ffe066');
    px(ctx, -13, -19 + bodyY, 2, 3, '#ff9f43');
    px(ctx, -13, -21 + bodyY, 2, 3, '#ff4d5e');
    ctx.globalAlpha = 0.35;
    px(ctx, -16, -18 + bodyY, 8, 7, pal.glow);
    ctx.globalAlpha = 1;
  }

  // 后臂
  px(ctx, -17 - lean, -30 + bodyY, 4, 12, C.dark);
  px(ctx, -18 - lean, -19 + bodyY, 6, 5, C.metal);

  // 双腿
  if (airborne) {
    px(ctx, -9, -13 + bodyY, 6, 8, C.dark);
    px(ctx, -11, -7 + bodyY, 7, 4, C.metal);
    px(ctx, -13, -4 + bodyY, 8, 3, C.trim);
    px(ctx, 3, -14 + bodyY, 6, 8, C.dark);
    px(ctx, 3, -8 + bodyY, 8, 4, C.metal);
    px(ctx, 2, -5 + bodyY, 8, 3, C.trim);
  } else {
    // 后腿
    px(ctx, -8 + Math.round(walk * -2), -14, 5, 11, C.dark);
    px(ctx, -9 + Math.round(walk * -3), -4, 6, 4, C.metal);
    px(ctx, -10 + Math.round(walk * -4), -3, 8, 3, C.trim);
    // 前腿
    px(ctx, 3 + Math.round(walk * 2), -14, 5, 11, C.dark);
    px(ctx, 3 + Math.round(walk * 3), -4, 6, 4, C.metal);
    px(ctx, 2 + Math.round(walk * 4), -3, 8, 3, C.trim);
    // 膝盖灯
    px(ctx, -7, -9, 2, 2, C.glow);
    px(ctx, 4, -9, 2, 2, C.glow);
  }

  // 腰部
  px(ctx, -7, -17 + bodyY, 14, 4, C.deep);
  px(ctx, -5, -16 + bodyY, 10, 2, C.accent);

  // 胸甲
  px(ctx, -11, -32 + bodyY + lean, 22, 16, C.deep);
  px(ctx, -9, -31 + bodyY + lean, 18, 12, C.main);
  px(ctx, -9, -31 + bodyY + lean, 7, 2, C.light);
  px(ctx, -7, -21 + bodyY + lean, 14, 3, C.dark);
  px(ctx, -4, -28 + bodyY + lean, 9, 7, C.main);
  // 能量核心
  const pulse = 0.5 + 0.5 * Math.sin(t * 6);
  px(ctx, -2, -27 + bodyY + lean, 5, 6, C.deep);
  px(ctx, -1, -26 + bodyY + lean, 3, 4, C.glow);
  px(ctx, 0, -25 + bodyY + lean, 1, 2, '#ffffff');
  ctx.globalAlpha = 0.25 + pulse * 0.2;
  px(ctx, -4, -29 + bodyY + lean, 9, 9, C.glow);
  ctx.globalAlpha = 1;

  // 肩甲
  px(ctx, -16, -33 + bodyY + lean, 7, 8, C.trim);
  px(ctx, -15, -32 + bodyY + lean, 5, 3, C.light);
  px(ctx, 9, -33 + bodyY + lean, 7, 8, C.trim);
  px(ctx, 10, -32 + bodyY + lean, 5, 3, C.light);
  if (f.index === 1) {
    px(ctx, -18, -39 + bodyY + lean, 3, 5, C.accent);
    px(ctx, 15, -39 + bodyY + lean, 3, 5, C.accent);
    px(ctx, -17, -40 + bodyY + lean, 1, 2, C.light);
    px(ctx, 16, -40 + bodyY + lean, 1, 2, C.light);
  } else {
    px(ctx, -16, -35 + bodyY + lean, 2, 2, C.glow);
    px(ctx, 14, -35 + bodyY + lean, 2, 2, C.glow);
  }

  // 头部
  px(ctx, -2, -35 + bodyY + lean, 5, 3, C.metal);
  px(ctx, -7, -44 + bodyY + lean, 14, 11, C.deep);
  px(ctx, -6, -43 + bodyY + lean, 12, 9, C.metal);
  px(ctx, -5, -42 + bodyY + lean, 10, 5, C.dark);
  px(ctx, -4, -41 + bodyY + lean, 9, 3, C.glow);
  px(ctx, -2, -41 + bodyY + lean, 5, 1, '#eaffff');
  px(ctx, 6, -39 + bodyY + lean, 2, 4, C.trim);
  px(ctx, -8, -39 + bodyY + lean, 2, 4, C.trim);
  px(ctx, -3, -37 + bodyY + lean, 7, 2, C.dark);
  if (f.index === 0) {
    // AZURE-7：双天线
    px(ctx, -6, -49 + bodyY + lean, 1, 4, C.trim);
    px(ctx, -6, -50 + bodyY + lean, 1, 2, C.glow);
    px(ctx, 5, -50 + bodyY + lean, 1, 5, C.trim);
    px(ctx, 5, -51 + bodyY + lean, 1, 2, C.glow);
  } else {
    // CRIMSON-X：独角
    px(ctx, 1, -47 + bodyY + lean, 4, 3, C.accent);
    px(ctx, 4, -49 + bodyY + lean, 3, 3, C.accent);
    px(ctx, 6, -51 + bodyY + lean, 2, 2, C.light);
  }

  // 前臂 / 武器
  drawFrontArm(ctx, f, C, bodyY + lean, t);

  // 必杀蓄能光球（CRIMSON-X）
  if (f.superTimer > 0 && st.superKind === 'bolt') {
    const e = st.superTotal - f.superTimer;
    const k = Math.max(0, Math.min(1, e / st.superRelease));
    const r = Math.round(3 + k * 8);
    ctx.globalAlpha = 0.5 + 0.35 * Math.sin(t * 26);
    px(ctx, 24 - r / 2, -27 + bodyY - r / 2, r, r, pal.glow);
    ctx.globalAlpha = 1;
    px(ctx, 25 - r / 2, -26 + bodyY - r / 2, Math.max(2, r - 2), Math.max(2, r - 2), '#ffffff');
  }

  // 格挡护盾
  if (f.blocking) {
    const cx = 6, cy = -22 + bodyY;
    // 内部光晕
    ctx.globalAlpha = 0.09 + 0.04 * Math.sin(t * 10);
    ctx.fillStyle = pal.glow;
    for (let i = 0; i < 12; i++) {
      const a = -1.35 + i * 0.245;
      ctx.fillRect(
        Math.round(cx + Math.cos(a) * 10),
        Math.round(cy + Math.sin(a) * 17),
        9, 6
      );
    }
    // 外层弧
    ctx.globalAlpha = 0.6 + 0.16 * Math.sin(t * 12);
    for (let i = 0; i <= 14; i++) {
      const a = -1.35 + i * (2.7 / 14);
      const sx = cx + Math.cos(a) * 20;
      const sy = cy + Math.sin(a) * 22;
      const s = i % 3 === 0 ? 3 : 2;
      ctx.fillStyle = i % 2 === 0 ? pal.glow : '#d6fbff';
      ctx.fillRect(Math.round(sx) - 1, Math.round(sy) - 1, s, s);
    }
    // 内层弧
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = pal.glow;
    for (let i = 0; i <= 10; i++) {
      const a = -1.15 + i * 0.23;
      ctx.fillRect(
        Math.round(cx + Math.cos(a) * 14),
        Math.round(cy + Math.sin(a) * 16),
        2, 2
      );
    }
    // 扫描线
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#e8ffff';
    ctx.fillRect(Math.round(cx + 6), Math.round(cy - 16 + ((t * 26) % 30)), 16, 1);
    ctx.globalAlpha = 1;
  }

  // 近战 / 空中下劈刀光
  if (f.meleeTimer > 0) {
    const total = f.airMelee ? st.airTotal : st.meleeTotal;
    const elapsed = total - f.meleeTimer;
    const alpha = Math.min(1, (total - elapsed) / 0.14);
    if (elapsed > 0.06 && alpha > 0) {
      const air = f.airMelee;
      const p = Math.min(1, elapsed / (air ? 0.26 : 0.3));
      const cx = air ? 8 : 10;
      const cy = (air ? -12 : -23) + bodyY;
      const aStart = air ? 0.15 : -1.15;
      const aStep = air ? 0.16 : 0.17;
      const n = air ? 9 : 14;
      // 扇形残影
      ctx.globalAlpha = alpha * 0.16;
      ctx.fillStyle = pal.glow;
      for (let i = 0; i < n; i++) {
        const a = aStart + i * aStep;
        const r = 12 + p * 6;
        ctx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 7, 7);
      }
      // 亮边
      ctx.globalAlpha = alpha;
      for (let i = 0; i < n; i++) {
        const a = aStart + i * aStep;
        const r = 20 + p * 8;
        const s = i % 2 ? 3 : 4;
        ctx.fillStyle = i % 2 ? '#ffffff' : pal.glow;
        ctx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), s, s);
      }
      ctx.globalAlpha = alpha * 0.6;
      for (let i = 0; i < n - 4; i++) {
        const a = aStart + i * aStep;
        const r = 15 + p * 7;
        ctx.fillStyle = '#dcffff';
        ctx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 2, 2);
      }
      ctx.globalAlpha = 1;
    }
  }

  // 炮口闪光
  if (f.muzzleTimer > 0) {
    const k = f.muzzleTimer / 0.12;
    ctx.globalAlpha = k;
    px(ctx, 21, -29 + bodyY, 7, 7, pal.glow);
    px(ctx, 23, -27 + bodyY, 3, 3, '#ffffff');
    ctx.globalAlpha = 1;
  }

  ctx.restore();

  // 护盾外发光（世界坐标）
  if (f.blocking) {
    ctx.globalAlpha = 0.08 + 0.03 * Math.sin(t * 8);
    ctx.fillStyle = pal.glow;
    ctx.fillRect(Math.round(f.x + f.facing * 4) - 14, Math.round(f.y - 42), 28, 36);
    ctx.globalAlpha = 1;
  }
}

function drawFrontArm(ctx, f, C, oy, t) {
  if (f.blocking) {
    px(ctx, 7, -33 + oy, 8, 6, C.metal);
    px(ctx, 8, -28 + oy, 5, 8, C.dark);
    px(ctx, 9, -24 + oy, 6, 4, C.trim);
  } else if (f.meleeTimer > 0 && f.airMelee) {
    // 空中下劈：手臂与光刃朝下
    const p = Math.min(1, (f.stats.airTotal - f.meleeTimer) / 0.2);
    px(ctx, 8, -26 + oy, 5, 8, C.metal);
    px(ctx, 10, -20 + oy, 6, 7, C.dark);
    const blade = Math.round(8 + p * 9);
    px(ctx, 14, -15 + oy, 4, blade, C.glow);
    px(ctx, 15, -14 + oy, 2, Math.min(blade, 10), '#ffffff');
  } else if (f.meleeTimer > 0) {
    const p = Math.min(1, (f.stats.meleeTotal - f.meleeTimer) / 0.2);
    px(ctx, 8, -30 + oy, 5, 6, C.metal);
    px(ctx, 12, -29 + oy, 9, 5, C.dark);
    const blade = Math.round(6 + p * 11);
    px(ctx, 19, -29 + oy, blade, 4, C.glow);
    px(ctx, 19, -28 + oy, Math.min(blade, 11), 2, '#ffffff');
  } else if (f.shootTimer > 0) {
    const recoil = f.muzzleTimer > 0.06 ? -2 : 0;
    const heavy = f.index === 1 ? 2 : 0;
    px(ctx, 8 + recoil, -30 + oy, 11 + heavy, 6, C.metal);
    px(ctx, 17 + recoil, -29 + oy, 7 + heavy, 5, C.dark);
    px(ctx, 23 + recoil, -29 + oy, 2, 3, C.glow);
  } else if (f.hurtTimer > 0) {
    px(ctx, 6, -31 + oy, 5, 10, C.metal);
    px(ctx, 5, -21 + oy, 6, 4, C.dark);
  } else {
    px(ctx, 9, -30 + oy, 5, 9, C.metal);
    px(ctx, 9, -22 + oy, 8, 5, C.dark);
    px(ctx, 15, -21 + oy, 3, 3, C.glow);
  }
}

/* ---------------- 弹丸 ---------------- */
function drawBolt(ctx, b) {
  const color = PAL[b.ownerIndex].glow;
  const dir = Math.sign(b.vx) || 1;

  // 必杀重炮：大光球 + 长拖尾
  if (b.super) {
    const r = b.radius || 8;
    const pulse = 0.5 + 0.5 * Math.sin(b.life * 18);
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(b.x) - r - 4, Math.round(b.y) - r - 4, (r + 4) * 2, (r + 4) * 2);
    ctx.globalAlpha = 0.45 + pulse * 0.3;
    ctx.fillRect(Math.round(b.x) - r, Math.round(b.y) - r, r * 2, r * 2);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(
      Math.round(b.x) - Math.round(r / 2),
      Math.round(b.y) - Math.round(r / 2),
      r, r
    );
    for (let i = 1; i <= 5; i++) {
      ctx.globalAlpha = 0.30 - i * 0.05;
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(b.x - dir * i * 7) - 3, Math.round(b.y) - 3, 6, 6);
    }
    ctx.globalAlpha = 1;
    return;
  }

  for (let i = 4; i >= 1; i--) {
    ctx.globalAlpha = 0.30 - i * 0.05;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(b.x - dir * i * 3.2) - 1, Math.round(b.y) - 1, 3, 3);
  }
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(b.x) - 5, Math.round(b.y) - 4, 10, 8);
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(b.x) - 3, Math.round(b.y) - 3, 6, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(Math.round(b.x) - 1, Math.round(b.y) - 1, 3, 3);
}

/* ---------------- 地图机制视觉 ---------------- */
function drawStageHazards(ctx, game) {
  const r = game.rules;
  const h = game.hazard;
  if (!r || !h) return;
  switch (r.kind) {
    case 'zone': drawZoneHazard(ctx, game); break;
    case 'ice': drawIceField(ctx, game); break;
    case 'wind': drawWindField(ctx, game, false); break;
    case 'pull': drawWindField(ctx, game, true); break;
    case 'lowgrav': drawLowGravity(ctx, game); break;
    case 'aura': drawAuraField(ctx, game); break;
    case 'warp': drawWarpGates(ctx, game); break;
    case 'bell': drawBellField(ctx, game); break;
    case 'ghost': drawGhosts(ctx, game); break;
    default: break;
  }
}

function drawBoltPixels(ctx, x, yTop, yBot, seed) {
  ctx.fillStyle = '#eaffff';
  for (let y = yTop; y < yBot; y += 5) {
    const off = (hash1(y + seed, 9) - 0.5) * 12;
    ctx.fillRect(Math.round(x + off), y, 2, 6);
  }
}

function drawZoneHazard(ctx, game) {
  const h = game.hazard;
  const r = game.rules;
  const GY = PHYS.GROUND_Y;
  const t = game.time;
  if (h.phase === 'idle' || !h.zones.length) return;

  for (const z of h.zones) {
    if (h.phase === 'warn') {
      const pulse = 0.3 + 0.45 * Math.abs(Math.sin(t * 10));
      ctx.globalAlpha = pulse;
      ctx.fillStyle = r.color;
      ctx.fillRect(z.x, GY - 2, z.w, 2);
      for (let x = 0; x < z.w; x += 10) {
        ctx.fillRect(z.x + x, GY - 6, 4, 4);
      }
      // 预警光柱
      ctx.globalAlpha = pulse * 0.35;
      ctx.fillRect(z.x, GY - 70, z.w, 70);
      // 中心警示点
      ctx.globalAlpha = 0.6 + 0.4 * Math.abs(Math.sin(t * 16));
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(z.x + z.w / 2 - 2, GY - 78, 4, 4);
      ctx.globalAlpha = 1;
      continue;
    }

    if (r.zoneType === 'shock') {
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = r.color;
      ctx.fillRect(z.x, GY - 92, z.w, 92);
      ctx.globalAlpha = 1;
      const seed = Math.floor(t * 18);
      for (let i = 0; i < 3; i++) {
        const bx = z.x + 10 + hash1(i * 3 + z.x, 41) * (z.w - 20);
        drawBoltPixels(ctx, bx, GY - 94, GY, seed + i * 5);
      }
      const a = 0.55 + 0.45 * Math.abs(Math.sin(t * 15));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#dffcff';
      ctx.fillRect(z.x, GY - 2, z.w, 2);
      ctx.globalAlpha = 1;
    } else if (r.zoneType === 'steam') {
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = '#fff4e0';
      ctx.fillRect(z.x - 4, GY - 84, z.w + 8, 84);
      ctx.globalAlpha = 0.55;
      for (let i = 0; i < z.w; i += 6) {
        const hgt = 34 + hash1(i + z.x, 43) * 44;
        const sway = Math.sin(t * 7 + i * 0.8) * 4;
        ctx.fillRect(Math.round(z.x + i + sway), GY - hgt, 5, hgt);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#3a2c22';
      ctx.fillRect(z.x, GY - 4, z.w, 4);
      ctx.fillStyle = r.color;
      ctx.fillRect(z.x + 4, GY - 3, z.w - 8, 1);
    } else {
      // lava
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#ff5a1f';
      ctx.fillRect(z.x, GY - 100, z.w, 100);
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = '#ff9a2e';
      ctx.fillRect(z.x + 7, GY - 76, z.w - 14, 76);
      ctx.fillStyle = '#ffd35a';
      ctx.fillRect(z.x + 14, GY - 54, z.w - 28, 54);
      ctx.fillStyle = '#fff3c4';
      ctx.fillRect(z.x + z.w / 2 - 5, GY - 36, 10, 36);
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = '#3a1206';
      ctx.fillRect(z.x, GY - 3, z.w, 3);
      ctx.globalAlpha = 1;
      for (let i = 0; i < 3; i++) {
        const k = Math.floor(t * 10) + i * 4;
        const fx = z.x + 6 + hash1(k + z.x, 47) * (z.w - 12);
        const fy = GY - 70 + hash1(k, 49) * 60;
        ctx.fillStyle = i === 1 ? '#fff0a0' : r.color;
        ctx.fillRect(Math.round(fx), Math.round(fy), 2, 3);
      }
    }
    ctx.globalAlpha = 1;
  }
}

function drawIceField(ctx, game) {
  const GY = PHYS.GROUND_Y;
  const t = game.time;
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = '#bfeaff';
  ctx.fillRect(0, GY - 2, 480, 2);
  for (let i = 0; i < 16; i++) {
    const x = hash1(i, 51) * 480;
    const w = 8 + hash1(i, 53) * 20;
    ctx.globalAlpha = 0.12 + 0.22 * Math.abs(Math.sin(t * 2.4 + hash1(i, 55) * 6.28));
    ctx.fillRect(Math.round(x), GY - 1, Math.round(w), 1);
  }
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 6; i++) {
    const x = ((i * 90 + t * (18 + i * 4)) % 520) - 20;
    ctx.fillRect(Math.round(x), GY + 3, 18, 1);
  }
  ctx.globalAlpha = 1;
}

function drawWindField(ctx, game, isPull) {
  const r = game.rules;
  const h = game.hazard;
  const active = h.phase === 'blast' || h.phase === 'pull';
  const dir = h.windDir;
  const t = game.time;

  if (isPull && active) {
    const grad = ctx.createLinearGradient(dir > 0 ? 480 : 0, 0, dir > 0 ? 280 : 200, 0);
    grad.addColorStop(0, 'rgba(143,230,255,.28)');
    grad.addColorStop(1, 'rgba(143,230,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(dir > 0 ? 280 : 0, 0, 200, 232);
  }
  if (!isPull && active) {
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = r.color;
    ctx.fillRect(0, 0, 480, 232);
  }

  ctx.fillStyle = r.color;
  for (let i = 0; i < 30; i++) {
    const y = 40 + hash1(i, 57) * 178;
    const speed = 40 + hash1(i, 59) * 80;
    const span = 540;
    let x = (hash1(i, 61) * span + dir * t * speed * (active ? 1.4 : 0.4)) % span;
    if (x < 0) x += span;
    x -= 30;
    const w = (10 + hash1(i, 63) * 22) * (active ? 1 : 0.35);
    ctx.globalAlpha = (isPull ? 0.55 : 0.32) * (0.45 + 0.55 * hash1(i, 65));
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), 1);
  }
  ctx.globalAlpha = 1;

  if (isPull) {
    // 气流方向指示灯
    const lampX = dir > 0 ? 458 : 22;
    const blink = Math.floor(t * 4) % 2 === 0;
    ctx.globalAlpha = active ? 0.95 : 0.4;
    ctx.fillStyle = active ? (blink ? '#ff5a6e' : '#8fe6ff') : '#39506b';
    ctx.fillRect(lampX - 4, 52, 8, 8);
    ctx.globalAlpha = active ? 0.55 : 0.2;
    for (let i = 1; i <= 3; i++) {
      ctx.fillRect(lampX - dir * i * 12 - 1, 54 + i * 2, 3, 2);
    }
    ctx.globalAlpha = 1;
  }
}

function drawLowGravity(ctx, game) {
  const GY = PHYS.GROUND_Y;
  const t = game.time;
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = '#9ef0ff';
  for (let i = 0; i < 22; i++) {
    const x = hash1(i, 67) * 480;
    const y = GY - ((t * (18 + hash1(i, 69) * 26) + hash1(i, 71) * 180) % 190);
    ctx.fillRect(Math.round(x + Math.sin(t * 1.5 + i) * 6), Math.round(y), 2, 2);
  }
  ctx.globalAlpha = 0.15;
  ctx.fillStyle = '#bff8ff';
  for (let i = 0; i < 10; i++) {
    const x = ((i * 55 + t * 12) % 540) - 30;
    ctx.fillRect(Math.round(x), GY - 1, 24, 1);
  }
  ctx.globalAlpha = 1;
}

function drawAuraField(ctx, game) {
  const r = game.rules;
  const GY = PHYS.GROUND_Y;
  const t = game.time;
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
  const cx = r.auraX + r.auraW / 2;

  ctx.globalAlpha = 0.10 + 0.08 * pulse;
  ctx.fillStyle = '#ffb7e0';
  ctx.fillRect(r.auraX, GY - 130, r.auraW, 130);
  ctx.globalAlpha = 0.18 + 0.14 * pulse;
  ctx.fillStyle = '#ffe0f3';
  ctx.fillRect(r.auraX + 10, GY - 128, r.auraW - 20, 128);

  ctx.globalAlpha = 0.45 + 0.25 * pulse;
  ctx.fillStyle = '#ffd6f2';
  ctx.fillRect(r.auraX + 6, GY - 2, r.auraW - 12, 2);
  ctx.fillRect(r.auraX + 16, GY - 4, r.auraW - 32, 2);

  for (let i = 0; i < 10; i++) {
    const px0 = r.auraX + 8 + hash1(i, 73) * (r.auraW - 16);
    const py0 = GY - ((t * (14 + hash1(i, 75) * 20) + hash1(i, 77) * 120) % 126);
    const sway = Math.sin(t * 2 + i) * 4;
    ctx.globalAlpha = 0.65;
    ctx.fillStyle = i % 3 === 0 ? '#fff1c6' : '#ffc4e6';
    ctx.fillRect(Math.round(px0 + sway), Math.round(py0), 2, 2);
  }

  ctx.globalAlpha = 0.5 + 0.4 * pulse;
  ctx.fillStyle = '#fff3fa';
  ctx.fillRect(cx - 6, GY - 26, 12, 2);
  ctx.fillRect(cx - 2, GY - 34, 4, 8);
  ctx.globalAlpha = 1;
}

function drawWarpGates(ctx, game) {
  const r = game.rules;
  const GY = PHYS.GROUND_Y;
  const t = game.time;
  r.portals.forEach((p, idx) => {
    const cx = p.x;
    const pulse = 0.5 + 0.5 * Math.sin(t * 4 + idx * 2);
    ctx.globalAlpha = 0.18 + 0.12 * pulse;
    ctx.fillStyle = '#a8ff5e';
    ctx.fillRect(cx - 18, GY - 66, 36, 66);

    ctx.globalAlpha = 0.8;
    ctx.fillRect(cx - 17, GY - 68, 4, 68);
    ctx.fillRect(cx + 13, GY - 68, 4, 68);
    ctx.fillRect(cx - 17, GY - 70, 34, 4);

    ctx.globalAlpha = 0.35 + 0.3 * pulse;
    ctx.fillStyle = '#d8ffb0';
    for (let i = 0; i < 5; i++) {
      const y = GY - ((t * 46 + i * 26) % 70);
      ctx.fillRect(cx - 11 + (i % 2) * 4, Math.round(y), 16, 2);
    }
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#a8ff5e';
    ctx.fillRect(cx - 14, GY - 1, 28, 2);
    ctx.globalAlpha = 1;
  });
}

function drawBellField(ctx, game) {
  const h = game.hazard;
  const r = game.rules;
  const GY = PHYS.GROUND_Y;
  const t = game.time;
  if (h.phase !== 'warn') return;
  const p = 1 - Math.max(0, h.timer) / r.warn;
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = '#ffe4a8';
  const w = 30 + p * 300;
  ctx.fillRect(240 - w / 2, GY - 2, w, 2);
  ctx.globalAlpha = 0.12 + 0.2 * Math.abs(Math.sin(t * 10));
  ctx.fillRect(212, 0, 56, 40);
  ctx.globalAlpha = 0.55;
  for (let i = 0; i < 3; i++) {
    const rw = 14 + i * 12;
    ctx.fillRect(240 - rw, 30 + i * 4, rw * 2, 2);
  }
  ctx.globalAlpha = 1;
}

function drawGhosts(ctx, game) {
  const h = game.hazard;
  for (const g of h.ghosts) {
    const bob = Math.sin(g.phase) * 3;
    const x = Math.round(g.x);
    const y = Math.round(g.y + bob);

    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#b9a6ff';
    ctx.fillRect(x - 11, y - 18, 22, 14);
    ctx.fillRect(x - 8, y - 24, 16, 6);

    ctx.globalAlpha = 0.35;
    for (let i = 0; i < 3; i++) {
      const wx = x - 9 + i * 7;
      const wy = y - 4 + Math.sin(g.phase + i) * 2;
      ctx.fillRect(wx, wy, 5, 6);
    }

    ctx.globalAlpha = 0.9;
    ctx.fillStyle = '#2a1c4d';
    ctx.fillRect(x - 6, y - 18, 3, 4);
    ctx.fillRect(x + 3, y - 18, 3, 4);

    ctx.globalAlpha = 0.7;
    ctx.fillStyle = '#e6ddff';
    ctx.fillRect(x - 10, y - 26, 20, 1);
    ctx.globalAlpha = 1;
  }
}

/* ---------------- HUD ---------------- */
function drawBar(ctx, x, y, w, h, ratio, color, ghostRatio) {
  ctx.fillStyle = '#070912';
  ctx.fillRect(x, y, w, h);
  if (ghostRatio != null && ghostRatio > ratio) {
    ctx.fillStyle = '#ffcf5a';
    ctx.fillRect(x + 1, y + 1, Math.round((w - 2) * ghostRatio), h - 2);
  }
  ctx.fillStyle = color;
  const fw = Math.round((w - 2) * Math.max(0, Math.min(1, ratio)));
  ctx.fillRect(x + 1, y + 1, fw, h - 2);
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.fillRect(x + 1, y + 1, fw, 1);
  ctx.strokeStyle = '#2b3358';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

function drawHud(ctx, game) {
  const p1 = game.fighters[0];
  const p2 = game.fighters[1];

  // 名称
  PixelFont.drawText(ctx, p1.name, 16, 11, { color: '#8fc4ff', shadow: '#000' });
  PixelFont.drawText(ctx, p2.name, 464, 11, { color: '#ff9a9f', align: 'right', shadow: '#000' });

  // 血条
  drawBar(ctx, 16, 22, 196, 10, p1.hp / 100, '#3d8bff', p1.hpGhost / 100);
  drawBar(ctx, 268, 22, 196, 10, p2.hp / 100, '#ff4d5e', p2.hpGhost / 100);

  // 护盾 / 能量
  ctx.globalAlpha = 0.95;
  drawBar(ctx, 16, 36, 94, 4, p1.guard / 100, '#4ff3ff');
  drawBar(ctx, 16, 42, 94, 4, p1.energy / 100, '#ffe066');
  drawBar(ctx, 370, 36, 94, 4, p2.guard / 100, '#ffb347');
  drawBar(ctx, 370, 42, 94, 4, p2.energy / 100, '#ffe066');
  ctx.globalAlpha = 1;

  // 必杀就绪提示
  const pulseA = 0.55 + 0.45 * Math.sin(game.time * 8);
  if (p1.energy >= p1.stats.superCost) {
    PixelFont.drawText(ctx, 'SUPER READY', 16, 50, { color: '#ffe066', shadow: '#000', alpha: pulseA });
    PixelFont.drawText(ctx, 'SPACE', 16, 59, { color: '#cbd6ff', shadow: '#000', alpha: pulseA * 0.7 });
  }
  if (p2.energy >= p2.stats.superCost) {
    PixelFont.drawText(ctx, 'SUPER READY', 464, 50, { align: 'right', color: '#ffe066', shadow: '#000', alpha: pulseA });
    PixelFont.drawText(ctx, 'ENTER', 464, 59, { align: 'right', color: '#cbd6ff', shadow: '#000', alpha: pulseA * 0.7 });
  }

  // 胜场指示
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < game.wins[0] ? '#4ff3ff' : '#1b2138';
    ctx.fillRect(116 + i * 7, 37, 5, 5);
    ctx.fillStyle = i < game.wins[1] ? '#ff5a6e' : '#1b2138';
    ctx.fillRect(358 - i * 7, 37, 5, 5);
  }

  // 计时器
  const secs = Math.max(0, Math.ceil(game.roundTimer));
  const timeStr = String(secs).padStart(2, '0');
  ctx.fillStyle = 'rgba(7,9,18,.8)';
  ctx.fillRect(216, 12, 48, 34);
  ctx.strokeStyle = '#39406b';
  ctx.strokeRect(216.5, 12.5, 47, 33);
  PixelFont.drawText(ctx, timeStr, 240, 17, {
    scale: 3, align: 'center', color: secs <= 10 ? '#ff5a6e' : '#eaf4ff', shadow: '#000',
  });
  PixelFont.drawText(ctx, 'ROUND ' + game.round, 240, 40, {
    align: 'center', color: '#6f7aa5', shadow: '#000',
  });

  // 场景名 + 地图机制（画布底部）
  const stageLabel = STAGE_LABELS[game.stage] || '';
  const ruleLabel = game.rules ? ' - ' + game.rules.hud : '';
  PixelFont.drawText(ctx, stageLabel + ruleLabel, 240, 256, {
    align: 'center', color: '#b7c7e8', shadow: '#000', alpha: 0.8,
  });
}

/* ---------------- 横幅文字 ---------------- */
function drawBanner(ctx, game) {
  const b = game.banner;
  if (!b || b.timer <= 0) return;
  const k = Math.min(1, b.timer);
  const alpha = Math.min(1, k * 3);
  const pop = b.timer > 0.12 ? 1 : 1 + (0.12 - b.timer) * 1.5;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(240, b.y);
  ctx.scale(pop, pop);
  PixelFont.drawText(ctx, b.text, 0, 0, {
    scale: b.scale, align: 'center', color: b.color, shadow: '#05040c',
  });
  ctx.restore();
}
