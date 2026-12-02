/* art/portraits.js — 剧情立绘绘制集合（64×64 像素网格，纯 Canvas，零依赖）
 * 按角色 id 导出：PortraitArt.drawers.du / .baiya ...
 * 用法：
 *   const src = PortraitArt.render('du', 'tense');           // 64×64 offscreen canvas
 *   PortraitArt.draw(ctx, 'du', 'tense', x, y, 148);         // 直接画到任意尺寸（最近邻）
 * 情绪键：neutral 常态 / tense 紧张 / break 崩解
 */
const PortraitArt = (() => {
  const SIZE = 64;
  const INK = '#080b14';
  const C = {
    skin: '#bc926e', skinDark: '#9c7350', skinShade: '#84603f', skinLight: '#d2ab83',
    stubble: '#5f6a76', grey: '#8d97a6', greyDark: '#5d6878',
    coat: '#b8c4d8', coatShade: '#8a9ab8', coatFold: '#a3b2cc',
    hair: '#1a2233', hairLight: '#39496b',
    red: '#ff4d5e', redDark: '#8a1e2e', redGlow: '#ffa8b2',
    amber: '#ffd79a', amberDeep: '#c07a2a', amberLight: '#ffe9b8',
    steel: '#8d97a6', steelDark: '#39434f', steelMid: '#56637a',
    paint: '#3a4552', paintDark: '#2b333e', paintLight: '#475362',
    tear: '#bfe9ff', sweat: '#9fe8ff',
    azure: '#4ff3ff', azureDark: '#1a6b8a', azureGlow: '#a8f0ff',
  };

  /* ---------------- 基础绘制 ---------------- */
  function r(c, x, y, w, h, color) {
    if (w <= 0 || h <= 0) return;
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }

  /* 台阶式圆角块：先 2px 墨线轮廓，再内缩填色 */
  function blob(c, x, y, w, h, color) {
    if (w < 4 || h < 4) { r(c, x, y, w, h, color); return; }
    r(c, x + 2, y, w - 4, 1, color);
    r(c, x + 1, y + 1, w - 2, 1, color);
    r(c, x, y + 2, w, h - 4, color);
    r(c, x + 1, y + h - 2, w - 2, 1, color);
    r(c, x + 2, y + h - 1, w - 4, 1, color);
  }

  /* ---------------- 老渡 · DU ---------------- */
  function drawDu(c, em) {
    const e = em || 'neutral';
    const slump = e === 'break';

    /* 躯干：斜肩梯形，深灰蓝工装 */
    r(c, 20, 37, 24, 2, INK);
    r(c, 14, 38, 36, 3, INK);
    r(c, 12, 41, 40, 5, INK);
    r(c, 10, 46, 44, 18, INK);
    r(c, 23, 39, 18, 1, C.paint);
    r(c, 16, 40, 32, 3, C.paint);
    r(c, 13, 43, 38, 3, C.paint);
    r(c, 11, 46, 42, 18, C.paint);
    /* 侧光与暗面 */
    r(c, 11, 43, 3, 21, C.paintDark);
    r(c, 50, 46, 3, 18, C.paintDark);
    r(c, 12, 46, 1, 18, C.paintLight);
    r(c, 49, 46, 1, 18, C.paintLight);
    r(c, 17, 41, 7, 1, C.steelMid);
    r(c, 38, 41, 7, 1, C.steelMid);

    /* 拉链 + 口袋 + 铭牌 + 工具 */
    r(c, 32, 47, 1, 17, '#141821');
    for (let y = 49; y < 64; y += 3) r(c, 31, y, 1, 1, C.steel);
    r(c, 41, 49, 12, 8, INK);
    r(c, 43, 51, 8, 5, C.paintDark);
    r(c, 45, 46, 2, 6, C.amber);
    r(c, 45, 45, 3, 1, C.steelDark);
    r(c, 11, 48, 10, 5, INK);
    r(c, 12, 49, 8, 3, '#1a2233');
    r(c, 13, 50, 3, 1, C.amber);
    r(c, 9, 59, 44, 2, C.paintDark);
    r(c, 30, 58, 5, 3, C.steel);
    r(c, 31, 59, 3, 1, C.steelDark);
    /* 锈迹 / 油渍 */
    r(c, 13, 57, 2, 1, '#7a4a2a');
    r(c, 49, 56, 2, 1, '#7a4a2a');
    r(c, 18, 62, 2, 1, '#7a4a2a');
    r(c, 39, 63, 3, 1, '#232a33');

    /* 脖子 */
    r(c, 26, 27, 12, 11, INK);
    r(c, 28, 28, 8, 10, C.skinDark);
    r(c, 28, 28, 8, 2, C.skinShade);

    /* 高领 */
    r(c, 20, 33, 25, 8, INK);
    r(c, 22, 34, 21, 6, C.paintDark);
    r(c, 23, 34, 19, 1, C.steelMid);
    r(c, 24, 37, 1, 1, '#c3ccdd');
    r(c, 42, 37, 1, 1, '#c3ccdd');

    /* 护目镜（领口下方偏左：完整绑带 + 金属镜框，镜片压暗，只留 2px 反光） */
    if (e !== 'break') {
      r(c, 16, 42, 28, 2, '#141821');
      r(c, 16, 42, 3, 5, '#141821');
      r(c, 41, 42, 3, 5, '#141821');
      r(c, 18, 43, 12, 7, INK);
      r(c, 19, 44, 10, 1, C.steelDark);
      r(c, 19, 45, 10, 4, '#5a3a18');
      r(c, 20, 45, 2, 1, C.amber);
      r(c, 27, 45, 1, 4, '#7a3f1e');
      r(c, 30, 46, 3, 2, C.steelMid);
      r(c, 30, 47, 3, 1, C.steelDark);
      r(c, 32, 43, 12, 7, INK);
      r(c, 33, 44, 10, 1, C.steelDark);
      r(c, 33, 45, 10, 4, '#5a3a18');
      r(c, 34, 45, 2, 1, C.amberDeep);
      r(c, 41, 45, 1, 4, '#7a3f1e');
    }

    /* 左臂袖口 + 保温杯 + 手 */
    r(c, 11, 45, 7, 10, C.paint);
    r(c, 10, 53, 8, 3, C.paintDark);
    /* 保温杯：整只左移 1px；杯身与工装之间留 1px 墨线间隙；压暗杯身避免抢脸 */
    r(c, 0, 42, 13, 22, INK);
    r(c, 2, 44, 10, 18, '#7a8699');
    r(c, 2, 45, 2, 15, '#9aa6b8');
    r(c, 10, 44, 1, 18, '#4f5a6b');
    r(c, 2, 46, 10, 1, C.amberDeep);
    r(c, 2, 51, 10, 2, C.steelDark);
    r(c, 3, 38, 10, 5, INK);
    r(c, 4, 39, 8, 3, C.amberDeep);
    r(c, 4, 39, 3, 1, C.amber);
    /* 杯身茶渍：让保温杯像用了几十年，不是道具 */
    r(c, 3, 53, 3, 1, '#5a3f1e');
    r(c, 8, 57, 2, 1, '#5a3f1e');
    r(c, 6, 48, 1, 5, '#5f6a76');
    /* 手：肤色亮一档 + 指节 */
    r(c, 10, 52, 10, 10, INK);
    r(c, 11, 53, 8, 8, C.paintDark);
    r(c, 12, 54, 6, 4, C.skinLight);
    r(c, 13, 54, 2, 1, '#f2dcbc');
    r(c, 10, 55, 2, 3, C.skinShade);
    r(c, 15, 56, 2, 1, C.skin);

    /* 蒸汽：凉不掉的那杯茶 */
    const steam = [[9, 36], [7, 33], [10, 30], [6, 27]];
    if (e === 'tense') steam.push([12, 35], [4, 32], [11, 29], [5, 25]);
    if (e === 'break') steam.push([8, 28], [11, 24]);
    for (const s of steam) {
      r(c, s[0], s[1], 1, 2, 'rgba(223,232,255,.65)');
      r(c, s[0], s[1], 1, 1, 'rgba(255,255,255,.85)');
    }

    /* 头：墨线 + 肤色（左右各收 1px） */
    blob(c, 19, 11, 28, 24, INK);
    blob(c, 21, 13, 24, 20, C.skin);
    r(c, 41, 14, 4, 18, C.skinDark);
    r(c, 24, 14, 10, 2, C.skinLight);
    r(c, 24, 24, 4, 2, C.skinShade);
    /* 耳（缩 1px 且压暗，避免像两块橙糖） */
    r(c, 15, 19, 7, 10, INK);
    r(c, 17, 20, 4, 8, C.skinDark);
    r(c, 18, 22, 1, 4, C.skinShade);
    r(c, 42, 19, 7, 10, INK);
    r(c, 44, 20, 4, 8, C.skinDark);
    r(c, 45, 22, 1, 4, C.skinShade);
    /* 鬓角灰发 */
    r(c, 20, 15, 3, 5, C.grey);
    r(c, 44, 15, 3, 5, C.grey);
    r(c, 21, 25, 2, 5, C.greyDark);

    /* 帽子：旧工装帽（帽檐 4px 纯黑 → 2px 钢灰；帽冠 33→25px、檐 39→34px，帽冠明显窄于檐） */
    blob(c, 20, 4, 25, 10, INK);
    blob(c, 22, 6, 21, 6, '#767f8d');
    r(c, 22, 10, 21, 1, '#4b5563');
    r(c, 15, 12, 34, 1, INK);
    r(c, 15, 13, 34, 2, C.steelMid);
    r(c, 17, 13, 15, 1, '#9aa6b8');
    r(c, 15, 15, 34, 1, INK);
    r(c, 15, 14, 2, 1, '#767f8d');
    r(c, 24, 6, 1, 4, C.greyDark);
    r(c, 40, 6, 1, 4, C.greyDark);
    /* 帽冠布褶：一道横向折痕 + 一道竖向接缝，避免帽冠平涂 */
    r(c, 27, 9, 7, 1, '#5b6674');
    r(c, 36, 7, 1, 3, '#5b6674');
    if (slump) {
      /* 帽子被蹭歪：左侧帽檐塌 2px */
      r(c, 15, 13, 4, 2, C.steelMid);
      r(c, 15, 15, 4, 1, INK);
    }

    /* ---- 情绪脸部 ---- */
    if (e === 'neutral') {
      /* 额纹 + 眉间纹：慢性子的疲惫，不是慈祥 */
      r(c, 23, 15, 7, 1, C.skinShade);
      r(c, 34, 15, 7, 1, C.skinShade);
      r(c, 30, 16, 4, 1, C.skinDark);
      r(c, 22, 17, 8, 2, '#5f6a78');
      r(c, 34, 17, 8, 2, '#5f6a78');
      r(c, 29, 18, 2, 1, '#5f6a78');
      r(c, 34, 18, 2, 1, '#5f6a78');
      /* 半耷拉的眼（虹膜加宽 1px，32px 仍有两点琥珀） */
      r(c, 23, 21, 9, 3, '#17131d');
      r(c, 26, 22, 3, 2, C.amber);
      r(c, 27, 22, 1, 2, '#2a1a10');
      r(c, 34, 21, 8, 3, '#17131d');
      r(c, 36, 22, 3, 2, '#e0b46f');
      r(c, 37, 22, 1, 2, '#2a1a10');
      r(c, 23, 21, 9, 1, C.skinShade);
      r(c, 34, 21, 8, 1, C.skinShade);
      r(c, 23, 20, 9, 1, C.skinDark);
      r(c, 34, 20, 8, 1, C.skinDark);
      r(c, 23, 25, 9, 1, C.skinDark);
      r(c, 34, 25, 8, 1, C.skinDark);
      r(c, 24, 26, 7, 1, C.skinShade);
      r(c, 35, 26, 6, 1, C.skinShade);
      /* 鼻 / 平嘴（2px 厚 + 下唇 + 下巴褶，不许笑） */
      r(c, 31, 25, 4, 4, C.skinDark);
      r(c, 31, 25, 1, 3, C.skinLight);
      r(c, 33, 28, 1, 1, '#6f4a2e');
      r(c, 27, 30, 9, 2, '#3f2a24');
      r(c, 26, 31, 2, 1, '#3f2a24');
      r(c, 35, 31, 2, 1, '#3f2a24');
      r(c, 29, 32, 6, 1, C.skinShade);
      r(c, 27, 33, 10, 1, C.skinShade);
      r(c, 29, 28, 1, 3, C.skinShade);
      r(c, 36, 28, 1, 3, C.skinShade);
      r(c, 21, 24, 1, 2, '#7a4f33');
      r(c, 44, 24, 1, 2, '#7a4f33');
      r(c, 44, 14, 1, 16, 'rgba(56,244,255,.16)');
    } else if (e === 'tense') {
      r(c, 21, 16, 9, 2, '#5f6a78');
      r(c, 33, 16, 9, 2, '#5f6a78');
      r(c, 29, 15, 2, 1, '#5f6a78');
      r(c, 34, 15, 2, 1, '#5f6a78');
      r(c, 28, 17, 4, 1, C.skinShade);
      /* 瞪大的眼 */
      r(c, 23, 20, 9, 5, '#17131d');
      r(c, 25, 21, 4, 3, C.amber);
      r(c, 27, 21, 1, 3, '#2a1a10');
      r(c, 25, 21, 1, 1, '#fff3d0');
      r(c, 34, 20, 8, 5, '#17131d');
      r(c, 36, 21, 4, 3, C.amber);
      r(c, 38, 21, 1, 3, '#2a1a10');
      r(c, 24, 24, 7, 1, C.skinShade);
      r(c, 35, 24, 6, 1, C.skinShade);
      /* 冷汗 + 竖起的眉毛 */
      r(c, 43, 16, 2, 4, C.sweat);
      r(c, 43, 16, 1, 1, '#dfe8ff');
      r(c, 21, 25, 1, 2, '#8a5b3c');
      r(c, 44, 25, 1, 2, '#8a5b3c');
      r(c, 28, 18, 5, 1, C.skinShade);
      /* 鼻 / 张口（去掉白牙，避免读成笑） */
      r(c, 31, 25, 4, 3, C.skinDark);
      r(c, 33, 27, 1, 1, '#7a4b2e');
      r(c, 27, 29, 9, 3, '#3b201c');
      r(c, 28, 29, 7, 1, '#5b3a2c');
      r(c, 29, 32, 6, 1, C.skinShade);
      r(c, 26, 31, 1, 2, '#3b201c');
      r(c, 36, 31, 1, 2, '#3b201c');
      r(c, 30, 31, 2, 1, '#140a0c');
      r(c, 44, 14, 1, 14, 'rgba(56,244,255,.16)');
    } else {
      /* 崩解：护目镜拉到眼睛上，遮住眼泪 */
      r(c, 21, 18, 9, 2, '#5f6a78');
      r(c, 33, 18, 9, 2, '#5f6a78');
      r(c, 29, 19, 2, 1, '#5f6a78');
      r(c, 33, 19, 2, 1, '#5f6a78');
      r(c, 17, 21, 30, 2, '#1a1e28');
      /* 左镜 */
      r(c, 19, 19, 11, 10, '#1a1e28');
      r(c, 21, 21, 7, 6, C.amberDeep);
      r(c, 22, 22, 4, 1, C.amber);
      r(c, 26, 21, 1, 4, '#7a3f1e');
      r(c, 24, 20, 1, 1, '#b08a5a');
      /* 右镜（裂纹） */
      r(c, 34, 19, 11, 10, '#1a1e28');
      r(c, 36, 21, 7, 6, '#9a5c26');
      r(c, 37, 22, 4, 1, C.amber);
      r(c, 39, 22, 1, 4, '#7a3f1e');
      r(c, 40, 23, 1, 1, C.tear);
      r(c, 41, 24, 1, 1, C.tear);
      r(c, 30, 22, 4, 2, C.steelDark);
      r(c, 16, 21, 3, 3, C.steelMid);
      r(c, 45, 21, 3, 3, C.steelMid);
      /* 镜下的泪痕（加粗到 2px，32px 仍可见） */
      r(c, 24, 29, 2, 5, C.tear);
      r(c, 24, 29, 1, 1, '#e8f7ff');
      r(c, 40, 30, 2, 4, C.tear);
      r(c, 40, 31, 1, 1, '#e8f7ff');
      r(c, 39, 27, 2, 2, C.skinShade);
      /* 颤抖的下颌线 + 鼻唇沟加深（崩解不是哭，是撑不住） */
      r(c, 23, 33, 4, 1, C.skinDark);
      r(c, 38, 33, 4, 1, C.skinDark);
      /* 抖着的嘴（无白牙，嘴角向下） */
      r(c, 31, 26, 4, 2, C.skinDark);
      r(c, 27, 31, 10, 3, '#3b201c');
      r(c, 28, 31, 8, 1, '#5b3a2c');
      r(c, 27, 33, 10, 1, C.skinShade);
      r(c, 26, 34, 3, 1, C.skinShade);
      r(c, 44, 14, 1, 16, 'rgba(56,244,255,.16)');
    }

    /* 胡茬（始终保留，年龄感；收束到下颌线，去掉脸颊孤立散点） */
    const stub = [[25, 32], [27, 32], [29, 32], [32, 33], [34, 34], [38, 32], [37, 33], [39, 31]];
    for (const s of stub) r(c, s[0], s[1], 1, 1, C.stubble);
    r(c, 26, 34, 13, 1, C.skinShade);

    if (slump) {
      /* 垮肩阴影 + 领口松动（右肩再落 1px） */
      r(c, 11, 55, 5, 5, '#232a33');
      r(c, 49, 57, 4, 4, '#232a33');
      r(c, 51, 44, 3, 2, INK);
      r(c, 50, 46, 4, 4, '#232a33');
      r(c, 22, 35, 2, 2, INK);
      r(c, 41, 36, 2, 1, '#141821');
    }
  }

  /* ---------------- 白鸦 · BAIYA ---------------- */
  function drawBaiya(c, em) {
    const e = em || 'neutral';
    const broke = em === 'break';

    /* 后发（深蓝短发，头部左右各收 1px） */
    blob(c, 22, 5, 24, 26, INK);
    blob(c, 24, 7, 20, 22, C.hair);
    r(c, 23, 27, 5, 3, C.hair);
    r(c, 41, 27, 5, 3, C.hair);
    r(c, 25, 8, 11, 2, C.hairLight);
    r(c, 24, 11, 3, 6, C.hairLight);

    /* 脸 */
    blob(c, 25, 12, 18, 21, INK);
    blob(c, 27, 14, 14, 17, '#dcc8c2');
    r(c, 39, 14, 4, 17, '#bda7a5');
    r(c, 28, 28, 12, 2, '#bda7a5');
    r(c, 28, 24, 4, 2, '#d8b0ae');
    /* 左耳 + 红色小耳钉 */
    r(c, 22, 21, 4, 6, INK);
    r(c, 23, 22, 2, 4, '#d9c3c0');
    r(c, 23, 26, 1, 1, C.red);

    /* 刘海 */
    r(c, 23, 9, 22, 5, C.hair);
    r(c, 25, 8, 11, 2, C.hairLight);
    r(c, 24, 13, 3, 4, C.hair);
    r(c, 31, 12, 2, 4, C.hair);
    r(c, 40, 13, 3, 3, C.hair);
    r(c, 26, 8, 2, 1, C.hairLight);
    if (e === 'tense') {
      /* 绷紧时掉出一缕 */
      r(c, 23, 14, 2, 6, C.hair);
      r(c, 22, 20, 1, 2, C.hairLight);
    }
    if (broke) {
      r(c, 22, 16, 2, 8, C.hair);
      r(c, 43, 17, 2, 7, C.hair);
      r(c, 26, 7, 3, 1, C.hair);
    }

    /* ---- 眼睛 / 目镜 ---- */
    if (!broke) {
      /* 横向目镜：白鸦的剪影签名 */
      r(c, 18, 15, 28, 10, INK);
      r(c, 20, 16, 24, 8, '#0b1120');
      r(c, 21, 17, 22, 5, e === 'tense' ? '#c2303f' : C.red);
      if (e === 'tense') {
        /* 目镜故障加大：青色错位 + 红色噪点，流程出错的失控感 */
        r(c, 23, 17, 4, 1, '#ffd6da');
        r(c, 30, 20, 5, 1, '#ffd6da');
        r(c, 34, 17, 3, 3, '#38f4ff');
        r(c, 39, 20, 2, 1, '#38f4ff');
        r(c, 36, 19, 1, 1, '#8a1e2e');
        r(c, 37, 18, 1, 1, '#8a1e2e');
        r(c, 38, 19, 1, 1, '#8a1e2e');
        r(c, 16, 24, 1, 2, C.red);
        r(c, 46, 22, 1, 3, '#38f4ff');
        r(c, 20, 18, 2, 1, '#38f4ff');
        r(c, 42, 21, 2, 1, C.red);
      } else {
        r(c, 23, 17, 7, 1, C.redGlow);
        r(c, 38, 18, 2, 1, '#ffd6da');
      }
      r(c, 21, 21, 22, 1, C.redDark);
      r(c, 17, 16, 2, 7, C.greyDark);
      r(c, 46, 16, 2, 7, C.greyDark);
      r(c, 47, 16, 3, 8, C.steelDark);
      r(c, 48, 19, 1, 1, C.red);
    } else {
      /* 目镜推到额顶：整体上移 3px、加宽 2px，32px 剪影顶部形成平顶凸块 */
      r(c, 16, 4, 32, 10, INK);
      r(c, 18, 5, 28, 8, '#0b1120');
      r(c, 19, 6, 26, 5, '#b32633');
      r(c, 20, 6, 10, 1, '#ffa8b2');
      r(c, 27, 6, 1, 2, C.redDark);
      r(c, 28, 8, 1, 2, C.redDark);
      r(c, 29, 10, 1, 1, C.redDark);
      r(c, 32, 7, 1, 1, '#ffd6da');
      r(c, 15, 6, 2, 5, C.greyDark);
      r(c, 47, 6, 2, 5, C.greyDark);
      r(c, 48, 4, 4, 10, C.steelDark);
      r(c, 49, 9, 1, 1, C.red);
      /* 露出的眼睛：很像姐姐的红眼睛 */
      r(c, 25, 15, 7, 1, '#3a2a34');
      r(c, 35, 15, 7, 1, '#3a2a34');
      r(c, 25, 17, 7, 2, '#bda7a5');
      r(c, 35, 17, 7, 2, '#bda7a5');
      r(c, 25, 18, 7, 4, '#f4eef0');
      r(c, 35, 18, 7, 4, '#f4eef0');
      r(c, 26, 19, 4, 3, '#ff4d5e');
      r(c, 36, 19, 4, 3, '#ff4d5e');
      r(c, 27, 20, 1, 2, '#2a0f13');
      r(c, 37, 20, 1, 2, '#2a0f13');
      r(c, 26, 19, 1, 1, '#fff3f3');
      r(c, 36, 19, 1, 1, '#fff3f3');
      /* 红眼溢出：太阳穴 1×2、下眼睑 1px，缩小后仍是两团红 */
      r(c, 23, 19, 1, 2, C.red);
      r(c, 40, 19, 1, 2, C.red);
      r(c, 24, 21, 1, 1, '#ffa8b2');
      r(c, 39, 21, 1, 1, '#ffa8b2');
      r(c, 25, 22, 7, 1, '#b09a9a');
      r(c, 35, 22, 7, 1, '#b09a9a');
      r(c, 26, 23, 5, 1, '#8f7777');
      r(c, 36, 23, 5, 1, '#8f7777');
      /* 泪（2px 宽 + 高光，32px 下仍能读出） */
      r(c, 26, 23, 2, 5, C.tear);
      r(c, 26, 23, 1, 1, '#e8f7ff');
      r(c, 38, 23, 2, 4, C.tear);
      r(c, 38, 23, 1, 1, '#e8f7ff');
    }

    /* 鼻子 / 嘴 */
    r(c, 32, 24, 2, 3, '#c7a9a4');
    r(c, 33, 26, 1, 1, '#a8878a');
    if (e === 'neutral') {
      r(c, 29, 28, 8, 1, '#6d4650');
      r(c, 28, 29, 2, 1, '#6d4650');
      r(c, 36, 29, 2, 1, '#6d4650');
      r(c, 30, 29, 5, 1, '#bda7a5');
      r(c, 28, 25, 3, 1, '#b09a9a');
      r(c, 36, 25, 3, 1, '#b09a9a');
    } else if (e === 'tense') {
      r(c, 29, 28, 8, 1, '#6d4650');
      r(c, 28, 29, 2, 1, '#6d4650');
      r(c, 36, 29, 2, 1, '#6d4650');
      r(c, 30, 30, 5, 1, '#bda7a5');
      r(c, 28, 32, 2, 1, '#b09a9a');
      r(c, 35, 32, 2, 1, '#b09a9a');
    } else {
      /* 失态地喊“姐”：9×5 向下张口，上齿 1px，嘴角下垂 */
      r(c, 29, 26, 9, 5, '#4a1c26');
      r(c, 29, 26, 9, 1, '#cbb3b1');
      r(c, 28, 30, 1, 2, '#4a1c26');
      r(c, 38, 30, 1, 2, '#4a1c26');
      r(c, 30, 30, 4, 1, '#5b232f');
      r(c, 28, 31, 10, 1, '#b07b52');
      r(c, 27, 26, 2, 1, '#bda7a5');
      r(c, 37, 26, 2, 1, '#bda7a5');
    }

    /* 高领：V 字翻领 + 红色内里（领口下移 2px，让下巴不被吃掉） */
    r(c, 18, 32, 29, 9, INK);
    r(c, 20, 34, 25, 6, C.coat);
    r(c, 39, 34, 5, 6, C.coatShade);
    r(c, 20, 33, 2, 6, C.coatFold);
    r(c, 29, 34, 8, 2, '#39434f');
    r(c, 30, 36, 6, 4, '#8f9bb0');
    r(c, 31, 35, 3, 4, broke ? '#ff9aa6' : C.red);
    r(c, 28, 34, 1, 5, INK);
    r(c, 37, 34, 1, 5, INK);
    if (broke) {
      r(c, 21, 35, 2, 2, INK);
      r(c, 42, 34, 2, 2, INK);
    }

    /* 大衣躯干（肩 30→28px / 胸 36→32px / 下摆 38→34px：收窄 2–4px，去矮宽） */
    r(c, 21, 36, 23, 3, INK);
    r(c, 18, 39, 28, 3, INK);
    r(c, 16, 42, 32, 4, INK);
    r(c, 15, 46, 34, 18, INK);
    r(c, 23, 38, 19, 1, C.coat);
    r(c, 20, 40, 24, 2, C.coat);
    r(c, 18, 43, 28, 3, C.coat);
    r(c, 17, 46, 30, 18, C.coat);
    r(c, 17, 46, 2, 18, C.coatFold);
    r(c, 45, 46, 2, 18, C.coatShade);
    r(c, 18, 46, 1, 18, 'rgba(56,244,255,.28)');
    r(c, 27, 47, 1, 16, C.coatFold);
    r(c, 34, 47, 1, 16, C.coatFold);
    r(c, 31, 42, 2, 22, C.coatShade);
    /* 大衣纵向结构线：门襟 + 左褶 + 右褶，避免白大衣读成一块 */
    r(c, 31, 40, 1, 24, C.coatShade);
    r(c, 23, 44, 1, 20, C.coatFold);
    r(c, 38, 44, 1, 20, C.coatShade);
    r(c, 30, 37, 2, 4, broke ? '#ff9aa6' : C.red);
    /* 近白高光只留在左肩 2px，其余压回中灰 */
    r(c, 19, 40, 2, 1, '#eef3fa');
    r(c, 40, 40, 3, 1, '#e4ecf6');
    r(c, 40, 50, 8, 4, '#8f9bb0');
    r(c, 40, 50, 8, 1, '#eef3fa');
    /* 领口 V 字翻领（覆盖胸口横向白块，做出斜开襟） */
    r(c, 20, 33, 6, 3, C.coat);
    r(c, 21, 36, 4, 2, C.coat);
    r(c, 22, 38, 3, 2, C.coat);
    r(c, 40, 33, 6, 3, C.coatShade);
    r(c, 39, 36, 4, 2, C.coatShade);
    r(c, 38, 38, 3, 2, C.coatShade);
    r(c, 21, 33, 3, 1, C.coatFold);
    r(c, 41, 33, 4, 1, '#eef3fa');
    /* 下摆深灰折边 */
    r(c, 17, 63, 30, 1, '#8f9bb0');
    /* 腰部工具带：切断白色大块，补回回收员气质（随下摆收窄 36→34px） */
    r(c, 15, 56, 34, 4, INK);
    r(c, 17, 57, 30, 2, C.steelDark);
    r(c, 17, 57, 30, 1, C.steelMid);
    r(c, 37, 56, 7, 4, C.steel);
    r(c, 38, 57, 5, 2, '#0b1120');
    r(c, 38, 57, 2, 1, C.red);
    /* 收回肩外挂的回收罐（在大衣之后画，剪影更清楚） */
    r(c, 46, 34, 12, 18, INK);
    r(c, 49, 36, 7, 13, '#5b6878');
    r(c, 49, 34, 7, 3, C.steelDark);
    r(c, 49, 41, 7, 3, broke ? '#ff9aa6' : C.red);
    r(c, 49, 46, 7, 2, '#2b333e');
    r(c, 50, 37, 1, 5, C.steel);
    if (e === 'tense') {
      r(c, 52, 37, 2, 2, '#ffe066');
      r(c, 51, 40, 4, 1, 'rgba(255,224,102,.35)');
    }
    /* 胸牌 */
    r(c, 37, 45, 7, 6, INK);
    r(c, 39, 47, 4, 3, '#0b1120');
    r(c, 39, 47, 3, 1, C.red);
    /* 回收带 */
    r(c, 20, 40, 4, 6, C.hair);
    r(c, 22, 46, 4, 7, C.hair);
    r(c, 24, 52, 4, 7, C.hair);
    r(c, 26, 58, 4, 6, C.hair);
    r(c, 22, 47, 4, 2, C.steel);
    r(c, 23, 47, 2, 1, C.steelDark);

    /* 左臂 + 写字板 + 手（加深框与纸影，和大衣拉开） */
    r(c, 14, 41, 7, 12, C.coat);
    r(c, 15, 44, 1, 8, C.coatFold);
    r(c, 17, 44, 2, 16, INK);
    const by = e === 'tense' ? 1 : 0;   // 紧张：写字板下压 1px
    if (!broke) {
      r(c, 2, 42 + by, 15, 20, INK);
      r(c, 4, 44 + by, 11, 16, '#cbd6e6');
      r(c, 4, 44 + by, 11, 2, '#7d8798');
      r(c, 4, 46 + by, 1, 14, '#eef3fa');
      r(c, 13, 46 + by, 2, 13, '#8f9bb0');
      r(c, 4, 59 + by, 11, 1, C.coatShade);
      r(c, 4, 42 + by, 8, 3, C.steel);
      r(c, 5, 43 + by, 6, 1, C.steelDark);
      r(c, 6, 48 + by, 7, 1, '#8b93b8');
      r(c, 6, 50 + by, 5, 1, '#8b93b8');
      r(c, 6, 52 + by, 6, 1, C.red);
      r(c, 7, 54 + by, 3, 1, '#8b93b8');
      r(c, 9, 51, 9, 9, INK);
      r(c, 10, 52, 7, 7, C.coat);
      r(c, 10, 57, 7, 1, C.red);
      r(c, 11, 53, 5, 1, C.coatFold);
      r(c, 11, 55, 5, 1, C.coatFold);
    } else {
      /* 手松开，写字板坠到腿侧（不再用底色块擦除，避免黑方块） */
      r(c, 2, 49, 15, 15, INK);
      r(c, 4, 51, 11, 11, '#cbd6e6');
      r(c, 4, 51, 1, 11, '#eef3fa');
      r(c, 13, 52, 2, 9, '#8f9bb0');
      r(c, 4, 49, 8, 3, C.steel);
      r(c, 6, 55, 6, 1, C.red);
      r(c, 6, 57, 4, 1, '#8b93b8');
      /* 张开的手 */
      r(c, 10, 53, 9, 6, INK);
      r(c, 11, 54, 7, 4, C.coat);
      r(c, 11, 58, 1, 3, C.coat);
      r(c, 13, 58, 1, 3, C.coat);
      r(c, 15, 58, 1, 3, C.coat);
    }

    if (e === 'tense') {
      /* 攥紧笔的手：指节 + 抖线 */
      r(c, 11, 53, 2, 1, '#ffffff');
      r(c, 13, 53, 2, 1, '#ffffff');
      r(c, 10, 55, 1, 2, C.red);
      r(c, 16, 51, 1, 1, '#ffffff');
      r(c, 16, 52, 1, 2, C.sweat);
      /* 太阳穴冷汗 + 肩线抬起 1px（绷紧） */
      r(c, 25, 24, 1, 2, C.sweat);
      r(c, 14, 40, 2, 1, INK);
      r(c, 48, 40, 2, 1, INK);
      r(c, 14, 41, 2, 1, C.coat);
      r(c, 48, 41, 2, 1, C.coat);
    }
  }

  /* ---------------- 拾叁 · YOU（AZURE-7 · 第13号） ---------------- */
  function drawYou(c, em) {
    const e = em || 'neutral';
    const broke = e === 'break';

    /* 躯干：深蓝灰飞行服，肩线微收，年轻但不瘦弱 */
    r(c, 22, 38, 20, 2, INK);
    r(c, 16, 39, 32, 3, INK);
    r(c, 13, 42, 38, 4, INK);
    r(c, 11, 46, 42, 18, INK);
    r(c, 24, 39, 16, 1, '#1a2540');
    r(c, 17, 40, 30, 3, '#1a2540');
    r(c, 14, 43, 36, 3, '#1a2540');
    r(c, 12, 46, 40, 18, '#1e2d4a');
    /* 侧光 */
    r(c, 12, 43, 3, 21, '#0f1a2e');
    r(c, 49, 46, 3, 18, '#0f1a2e');
    r(c, 13, 46, 1, 18, '#2a3d60');
    r(c, 48, 46, 1, 18, '#2a3d60');
    /* 胸口核心灯（azure 签名：冷青呼吸灯） */
    r(c, 30, 47, 4, 4, INK);
    r(c, 31, 48, 2, 2, C.azure);
    r(c, 31, 48, 1, 1, C.azureGlow);
    /* 拉链 + 肩章 */
    r(c, 32, 47, 1, 17, '#0a1220');
    for (let y = 49; y < 64; y += 3) r(c, 31, y, 1, 1, C.steel);
    r(c, 14, 44, 8, 2, '#2a3d60');
    r(c, 42, 44, 8, 2, '#2a3d60');
    /* 左臂编号条：XIII 刻痕 */
    r(c, 11, 49, 3, 10, INK);
    r(c, 12, 50, 1, 8, '#2a3d60');
    r(c, 12, 51, 1, 1, C.azure);
    r(c, 12, 53, 1, 1, C.azure);
    r(c, 12, 55, 1, 1, C.azure);
    r(c, 12, 57, 1, 1, C.azure);
    /* 右臂狗牌链 */
    r(c, 48, 47, 5, 2, INK);
    r(c, 50, 44, 2, 5, INK);
    r(c, 47, 49, 7, 9, INK);
    r(c, 48, 50, 5, 7, C.steel);
    r(c, 49, 51, 3, 2, C.azureDark);
    r(c, 49, 54, 3, 1, '#39434f');
    r(c, 50, 52, 1, 1, C.azure);

    /* 脖子 + 高领内衫 */
    r(c, 27, 28, 10, 11, INK);
    r(c, 29, 29, 6, 9, C.skinDark);
    r(c, 29, 29, 6, 2, C.skinShade);
    r(c, 21, 34, 22, 7, INK);
    r(c, 23, 35, 18, 5, '#15203a');
    r(c, 24, 35, 16, 1, C.azureDark);

    /* 头：年轻，脸偏窄，肤色偏冷 */
    blob(c, 21, 11, 24, 23, INK);
    blob(c, 23, 13, 20, 19, '#c9b8a8');
    r(c, 40, 14, 4, 17, '#a89888');
    r(c, 26, 14, 8, 2, '#dccabb');
    r(c, 26, 24, 5, 2, '#b09a88');
    /* 耳 */
    r(c, 17, 19, 5, 9, INK);
    r(c, 18, 20, 3, 7, C.skinDark);
    r(c, 43, 19, 5, 9, INK);
    r(c, 44, 20, 3, 7, C.skinDark);

    /* 头发：深色短发 + 青色挑染（azure 签名） */
    blob(c, 20, 5, 26, 14, INK);
    blob(c, 22, 7, 22, 10, C.hair);
    r(c, 21, 14, 4, 4, C.hair);
    r(c, 40, 14, 4, 4, C.hair);
    r(c, 23, 8, 10, 2, C.hairLight);
    /* 头发内部结构线：打散平涂，增加像素密度 */
    r(c, 24, 11, 2, 3, C.hairLight);
    r(c, 30, 10, 1, 4, '#0f1622');
    r(c, 36, 11, 2, 3, C.hairLight);
    r(c, 22, 13, 3, 1, '#0f1622');
    r(c, 39, 13, 3, 1, '#0f1622');
    /* 青色挑染：不是染发，是核心能量溢出的痕迹 */
    r(c, 25, 9, 2, 6, C.azure);
    r(c, 25, 9, 1, 1, C.azureGlow);
    r(c, 38, 10, 2, 5, C.azure);
    r(c, 33, 8, 2, 4, C.azureDark);
    if (broke) {
      /* 崩解时挑染变亮、扩散 */
      r(c, 24, 10, 3, 7, C.azure);
      r(c, 37, 11, 3, 6, C.azure);
      r(c, 22, 12, 1, 3, C.azureGlow);
      r(c, 42, 12, 1, 3, C.azureGlow);
    }

    /* ---- 眼睛 ---- */
    if (!broke) {
      if (e === 'neutral') {
        /* 常态：半垂眼 + 眼下青影，带迷茫感（失忆的人不会目光炯炯） */
        r(c, 25, 19, 7, 3, '#141821');
        r(c, 27, 20, 3, 2, C.azure);
        r(c, 27, 20, 1, 1, C.azureGlow);
        r(c, 35, 19, 7, 3, '#141821');
        r(c, 37, 20, 3, 2, C.azure);
        r(c, 37, 20, 1, 1, C.azureGlow);
        r(c, 25, 19, 7, 1, C.skinShade);
        r(c, 35, 19, 7, 1, C.skinShade);
        r(c, 24, 18, 8, 1, C.skinDark);
        r(c, 34, 18, 8, 1, C.skinDark);
        /* 眼下青影：没睡好 + 记不起来的疲惫 */
        r(c, 25, 23, 7, 1, 'rgba(79,243,255,.18)');
        r(c, 35, 23, 7, 1, 'rgba(79,243,255,.18)');
      } else {
        /* tense：瞪大，警觉 */
        r(c, 25, 18, 7, 5, '#141821');
        r(c, 26, 19, 5, 3, C.azure);
        r(c, 27, 19, 2, 1, C.azureGlow);
        r(c, 35, 18, 7, 5, '#141821');
        r(c, 36, 19, 5, 3, C.azure);
        r(c, 37, 19, 2, 1, C.azureGlow);
        /* 冷汗 */
        r(c, 43, 17, 2, 4, C.sweat);
        r(c, 43, 17, 1, 1, '#dfe8ff');
      }
    } else {
      /* break：眼闭着，泪水从眼角溢出——不是哭，是记忆涌上来 */
      r(c, 25, 20, 8, 1, C.skinDark);
      r(c, 34, 20, 8, 1, C.skinDark);
      r(c, 24, 21, 1, 3, C.tear);
      r(c, 41, 21, 1, 4, C.tear);
      r(c, 24, 21, 1, 1, '#e8f7ff');
      r(c, 41, 21, 1, 1, '#e8f7ff');
    }

    /* 鼻 / 嘴 */
    r(c, 32, 23, 2, 3, C.skinDark);
    r(c, 32, 23, 1, 2, C.skinLight);
    if (e === 'neutral') {
      /* 平嘴，略抿——不是笑也不是哭，是「我不记得了」 */
      r(c, 28, 28, 8, 1, '#5a4a3a');
      r(c, 29, 29, 6, 1, C.skinShade);
    } else if (e === 'tense') {
      /* 微张，呼吸急促 */
      r(c, 28, 27, 8, 2, '#3a2a22');
      r(c, 29, 27, 6, 1, '#5a3a2e');
      r(c, 28, 29, 8, 1, C.skinShade);
    } else {
      /* break：嘴唇发抖，说不出话 */
      r(c, 27, 28, 10, 2, '#3a2a22');
      r(c, 28, 28, 8, 1, '#5a3a2e');
      r(c, 27, 30, 10, 1, C.skinShade);
      r(c, 28, 29, 1, 1, C.tear);
      r(c, 35, 29, 1, 1, C.tear);
    }

    /* 眉：常态平，紧张蹙，崩解耷拉 */
    if (e === 'neutral') {
      r(c, 24, 17, 8, 1, C.skinShade);
      r(c, 34, 17, 8, 1, C.skinShade);
    } else if (e === 'tense') {
      r(c, 24, 16, 8, 1, C.skinDark);
      r(c, 34, 16, 8, 1, C.skinDark);
      r(c, 30, 16, 3, 1, C.skinShade);
    } else {
      r(c, 24, 18, 8, 1, C.skinDark);
      r(c, 34, 18, 8, 1, C.skinDark);
      r(c, 25, 19, 6, 1, C.skinShade);
      r(c, 35, 19, 6, 1, C.skinShade);
    }

    /* 右侧冷青环境光（融入暗调工业风） */
    r(c, 41, 14, 1, 16, 'rgba(79,243,255,.14)');
    r(c, 42, 30, 1, 8, 'rgba(79,243,255,.10)');
  }

  /* ---------------- 米拉 · MIRA ---------------- */
  function drawMira(c, em) {
    const e = em || 'neutral';
    const broke = e === 'break';
    const M = {
      jacket: '#3d4a36', jacketDark: '#2a3327', jacketLight: '#53614a',
      scarf: '#6f7d5c', scarfDark: '#4a563d',
      patch: '#6b5a42', rust: '#8a5a32',
      sack: '#5d4a35', sackDark: '#3f3124',
      skin: '#c8a27c', skinDark: '#a8815c', skinShade: '#87643f', skinLight: '#dcb894',
      hair: '#2a2118', hairLight: '#4a3a2a',
      glow: '#a8ff9e', glowDark: '#3f7a4a',
    };

    /* 躯干：窄肩、短身量，洗旧的拾荒夹克 */
    r(c, 23, 37, 18, 2, INK);
    r(c, 18, 38, 28, 3, INK);
    r(c, 15, 41, 34, 5, INK);
    r(c, 13, 46, 38, 18, INK);
    r(c, 24, 38, 16, 1, M.jacket);
    r(c, 19, 39, 26, 3, M.jacket);
    r(c, 16, 42, 32, 3, M.jacket);
    r(c, 14, 46, 36, 18, M.jacket);
    /* 侧光与磨损 */
    r(c, 14, 43, 3, 21, M.jacketDark);
    r(c, 47, 46, 3, 18, M.jacketDark);
    r(c, 15, 46, 1, 18, M.jacketLight);
    r(c, 46, 46, 1, 18, M.jacketLight);
    /* 补丁：左胸方形粗补丁 + 右腰斜补丁 */
    r(c, 17, 48, 7, 6, INK);
    r(c, 18, 49, 5, 4, M.patch);
    r(c, 19, 49, 3, 1, '#7d6b50');
    r(c, 42, 55, 6, 5, INK);
    r(c, 43, 55, 4, 4, M.patch);
    /* 斜挎带：左肩到右腰，是拾荒者的剪影线 */
    r(c, 20, 43, 3, 3, INK);
    r(c, 23, 46, 3, 4, INK);
    r(c, 26, 50, 3, 4, INK);
    r(c, 29, 54, 3, 4, INK);
    r(c, 32, 58, 3, 4, INK);
    r(c, 35, 62, 3, 2, INK);
    r(c, 21, 44, 2, 3, M.scarfDark);
    r(c, 24, 47, 2, 3, M.scarfDark);
    r(c, 27, 51, 2, 3, M.scarfDark);
    r(c, 30, 55, 2, 3, M.scarfDark);
    r(c, 33, 59, 2, 3, M.scarfDark);
    /* 右腰螺栓袋：鼓囊、袋口露出螺栓头 */
    r(c, 38, 52, 12, 11, INK);
    r(c, 39, 53, 10, 9, M.sack);
    r(c, 39, 53, 10, 2, M.sackDark);
    r(c, 40, 52, 2, 1, C.steel);
    r(c, 44, 52, 2, 1, C.steel);
    r(c, 47, 53, 1, 1, C.steel);
    r(c, 40, 57, 8, 1, M.sackDark);
    r(c, 48, 56, 1, 4, '#2a2118');

    /* 脖子 + 磨破的围巾 */
    r(c, 28, 28, 9, 10, INK);
    r(c, 29, 29, 6, 9, M.skinShade);
    r(c, 29, 29, 6, 2, M.skinDark);
    r(c, 22, 33, 21, 7, INK);
    r(c, 24, 34, 17, 5, M.scarf);
    r(c, 25, 35, 15, 1, M.scarfDark);
    r(c, 26, 38, 2, 1, M.scarfDark);
    r(c, 31, 38, 3, 1, M.scarfDark);
    r(c, 37, 38, 2, 1, M.scarfDark);
    /* 围巾尾：磨破的须边，别读成护肩 */
    r(c, 42, 36, 2, 4, M.scarf);
    r(c, 43, 40, 2, 2, M.scarfDark);
    r(c, 44, 42, 1, 1, M.scarf);

    /* 头：偏小偏窄，脸颊有灰 */
    blob(c, 21, 11, 24, 23, INK);
    blob(c, 23, 13, 20, 19, M.skin);
    r(c, 40, 15, 3, 15, M.skinDark);
    r(c, 25, 14, 7, 2, M.skinLight);
    r(c, 22, 25, 1, 6, M.skinShade);
    /* 耳 */
    r(c, 18, 20, 4, 8, INK);
    r(c, 19, 21, 2, 6, M.skinDark);
    r(c, 44, 20, 4, 8, INK);
    r(c, 45, 21, 2, 6, M.skinDark);

    /* 乱发：刺出轮廓的碎发，压不住也要翘 */
    blob(c, 20, 5, 26, 13, INK);
    blob(c, 22, 7, 22, 9, M.hair);
    r(c, 19, 10, 4, 5, M.hair);
    r(c, 43, 10, 4, 5, M.hair);
    r(c, 17, 13, 3, 2, M.hair);
    r(c, 46, 13, 3, 2, M.hair);
    r(c, 23, 8, 9, 2, M.hairLight);
    r(c, 30, 9, 1, 4, '#181310');
    r(c, 36, 9, 2, 2, M.hairLight);
    r(c, 22, 12, 3, 1, '#181310');
    r(c, 39, 12, 3, 1, '#181310');
    /* 左颊边碎发：把脸框住，和辫子一起把性别读回来 */
    r(c, 20, 21, 2, 8, M.hair);
    r(c, 21, 29, 1, 2, M.hairLight);
    r(c, 19, 22, 1, 1, '#181310');

    /* 右后侧短辫：怕碍事随手扎的，辫梢探出轮廓，32px 也读得到 */
    r(c, 46, 20, 3, 9, M.hair);
    r(c, 48, 26, 3, 7, M.hair);
    r(c, 49, 31, 2, 4, M.hair);
    r(c, 48, 28, 1, 2, M.hairLight);
    r(c, 48, 30, 3, 1, M.rust);
    r(c, 49, 34, 1, 2, M.hair);

    /* 护目镜：一整条横向镜片，避免两片圆镜读成第二双眼睛 */
    r(c, 19, 15, 28, 5, INK);
    r(c, 21, 16, 24, 3, M.sackDark);
    r(c, 22, 17, 22, 2, M.glowDark);
    r(c, 23, 17, 8, 1, M.glow);
    r(c, 34, 17, 8, 1, M.glow);
    r(c, 24, 17, 3, 1, '#e6ffdf');
    r(c, 38, 17, 2, 1, '#e6ffdf');
    r(c, 19, 18, 2, 3, M.sack);
    r(c, 45, 18, 2, 3, M.sack);
    /* 几缕碎发压在镜带上，别让它读成帽檐 */
    r(c, 24, 15, 2, 2, M.hair);
    r(c, 33, 15, 1, 2, M.hair);
    r(c, 41, 15, 2, 2, M.hair);
    if (broke) {
      /* 崩解时镜片故障，绿光断续 */
      r(c, 27, 17, 4, 1, '#0b1a0e');
      r(c, 38, 18, 5, 1, '#0b1a0e');
      r(c, 23, 18, 1, 1, M.glow);
      r(c, 44, 17, 1, 1, M.glow);
    }

    /* ---- 眼睛：警觉、算计，不做水汪汪大眼 ---- */
    if (!broke) {
      if (e === 'neutral') {
        /* 常态：一高一低的窄眼，半信半疑 */
        r(c, 25, 22, 6, 2, '#141821');
        r(c, 27, 22, 2, 2, M.glow);
        r(c, 25, 21, 6, 1, M.skinShade);
        r(c, 35, 22, 6, 2, '#141821');
        r(c, 37, 22, 2, 2, M.glow);
        r(c, 35, 21, 6, 1, M.skinShade);
        /* 外眼角睫毛：一像素，别画成眼线 */
        r(c, 24, 23, 1, 1, M.hair);
        r(c, 41, 23, 1, 1, M.hair);
      } else {
        /* tense：瞪圆，盯着你的口袋 */
        r(c, 25, 20, 6, 5, '#141821');
        r(c, 26, 21, 4, 3, M.glow);
        r(c, 27, 21, 1, 1, '#e6ffdf');
        r(c, 35, 20, 6, 5, '#141821');
        r(c, 36, 21, 4, 3, M.glow);
        r(c, 37, 21, 1, 1, '#e6ffdf');
        /* 冷汗 */
        r(c, 43, 19, 2, 3, C.sweat);
      }
    } else {
      /* break：别过脸似的闭眼，泪挂在睫毛上 */
      r(c, 25, 23, 7, 1, M.skinDark);
      r(c, 34, 23, 7, 1, M.skinDark);
      r(c, 24, 23, 1, 4, C.tear);
      r(c, 41, 23, 1, 4, C.tear);
      r(c, 24, 23, 1, 1, '#e8f7ff');
    }

    /* 鼻 / 雀斑 */
    r(c, 32, 25, 2, 3, M.skinDark);
    r(c, 32, 25, 1, 2, M.skinLight);
    r(c, 23, 26, 1, 1, M.skinShade);
    r(c, 26, 27, 1, 1, M.skinShade);
    /* 颊侧煤灰：拾荒的手擦过脸 */
    r(c, 38, 27, 2, 1, 'rgba(40,34,28,.35)');
    r(c, 39, 26, 1, 1, 'rgba(40,34,28,.25)');

    /* 嘴：常态斜嘴（讨价还价前先笑一半） */
    if (e === 'neutral') {
      r(c, 28, 29, 6, 1, '#5a4032');
      r(c, 34, 28, 2, 2, '#5a4032');
    } else if (e === 'tense') {
      /* 咬着牙，话密的人急了 */
      r(c, 28, 28, 8, 2, '#3a2a22');
      r(c, 29, 28, 6, 1, '#d8c8b8');
      r(c, 28, 30, 8, 1, M.skinShade);
    } else {
      /* break：嘴角往下，话都说不出来 */
      r(c, 27, 29, 10, 2, '#3a2a22');
      r(c, 28, 28, 2, 1, M.skinShade);
      r(c, 34, 28, 2, 1, M.skinShade);
      r(c, 35, 29, 1, 2, C.tear);
      r(c, 28, 30, 1, 1, C.tear);
    }

    /* 眉：常态一挑一压，紧张挤成八字，崩解垮下来 */
    if (e === 'neutral') {
      r(c, 24, 19, 7, 1, M.hair);
      r(c, 35, 20, 7, 1, M.hair);
    } else if (e === 'tense') {
      r(c, 24, 18, 7, 1, M.hair);
      r(c, 35, 18, 7, 1, M.hair);
      r(c, 30, 18, 3, 1, M.skinShade);
    } else {
      r(c, 24, 20, 7, 1, M.hair);
      r(c, 35, 20, 7, 1, M.hair);
      r(c, 25, 21, 6, 1, M.skinShade);
      r(c, 35, 21, 6, 1, M.skinShade);
    }

    /* 右侧冷绿环境光：和她的镜片同频 */
    r(c, 41, 15, 1, 14, 'rgba(168,255,158,.14)');
    r(c, 42, 31, 1, 7, 'rgba(168,255,158,.10)');
  }

  /* ---------------- 零 · ZERO（CRIMSON-X · 第12号） ---------------- */
  function drawZero(c, em) {
    const e = em || 'neutral';
    const broke = e === 'break';
    const crimson = '#6e1622';
    const crimsonMid = '#9c2236';
    const crimsonLight = '#c8334a';
    const scorch = '#3a0a12';

    /* 躯干：暗红飞行服，与拾叁同型但更垮（死过 12 次的身体） */
    r(c, 22, 38, 20, 2, INK);
    r(c, 16, 39, 32, 3, INK);
    r(c, 13, 42, 38, 4, INK);
    r(c, 11, 46, 42, 18, INK);
    r(c, 24, 39, 16, 1, crimson);
    r(c, 17, 40, 30, 3, crimson);
    r(c, 14, 43, 36, 3, crimson);
    r(c, 12, 46, 40, 18, crimsonMid);
    /* 侧光 + 烧痕：左肩焦黑（替拾叁挡钟声留下的）—— 外探到剪影外缘，32px 形成明确缺口 */
    r(c, 10, 44, 2, 4, scorch);
    r(c, 11, 43, 2, 3, scorch);
    r(c, 12, 43, 3, 21, scorch);
    r(c, 49, 46, 3, 18, scorch);
    r(c, 13, 46, 1, 18, crimsonLight);
    r(c, 48, 46, 1, 18, crimsonLight);
    /* 胸口核心灯：crimson 呼吸灯（与拾叁的青对称，同机型不同编号） */
    r(c, 30, 47, 4, 4, INK);
    r(c, 31, 48, 2, 2, C.red);
    r(c, 31, 48, 1, 1, C.redGlow);
    /* 烧痕从核心灯向左肩蔓延 */
    r(c, 27, 47, 4, 1, scorch);
    r(c, 23, 45, 5, 2, scorch);
    /* 拉链 + 肩章 */
    r(c, 32, 47, 1, 17, '#1a0610');
    for (let y = 49; y < 64; y += 3) r(c, 31, y, 1, 1, C.steel);
    r(c, 14, 44, 8, 2, crimson);
    r(c, 42, 44, 8, 2, crimson);
    /* 左臂编号条：XII（他是上一个） */
    r(c, 11, 49, 3, 10, INK);
    r(c, 12, 50, 1, 8, crimson);
    r(c, 12, 51, 1, 1, C.red);
    r(c, 12, 53, 1, 1, C.red);
    r(c, 12, 55, 1, 1, C.red);
    /* 右臂：没有狗牌——他的狗牌在拾叁脖子上；只剩磨断的链，断端悬垂到剪影下缘 */
    r(c, 48, 47, 5, 2, INK);
    r(c, 50, 44, 2, 5, INK);
    r(c, 50, 49, 2, 2, scorch);
    r(c, 51, 51, 1, 3, scorch);

    /* 脖子 + 高领内衫 */
    r(c, 27, 28, 10, 11, INK);
    r(c, 29, 29, 6, 9, C.skinDark);
    r(c, 29, 29, 6, 2, C.skinShade);
    r(c, 21, 34, 22, 7, INK);
    r(c, 23, 35, 18, 5, '#3a0a12');
    r(c, 24, 35, 16, 1, C.redDark);

    /* 头：与拾叁同脸型但更瘦、眼下更黑、嘴角嘲讽 */
    blob(c, 21, 11, 24, 23, INK);
    blob(c, 23, 13, 20, 19, '#c9b8a8');
    r(c, 40, 14, 4, 17, '#a89888');
    r(c, 26, 14, 8, 2, '#dccabb');
    r(c, 26, 24, 5, 2, '#b09a88');
    /* 耳 */
    r(c, 17, 19, 5, 9, INK);
    r(c, 18, 20, 3, 7, C.skinDark);
    r(c, 43, 19, 5, 9, INK);
    r(c, 44, 20, 3, 7, C.skinDark);

    /* 头发：深色短发 + 灰丝（死过太多次）+ 红色挑染（核心泄漏） */
    blob(c, 20, 5, 26, 14, INK);
    blob(c, 22, 7, 22, 10, C.hair);
    r(c, 21, 14, 4, 4, C.hair);
    r(c, 40, 14, 4, 4, C.hair);
    r(c, 23, 8, 10, 2, C.hairLight);
    r(c, 24, 11, 2, 3, C.hairLight);
    r(c, 30, 10, 1, 4, '#0f1622');
    r(c, 36, 11, 2, 3, C.hairLight);
    r(c, 22, 13, 3, 1, '#0f1622');
    r(c, 39, 13, 3, 1, '#0f1622');
    r(c, 25, 9, 2, 6, C.red);
    r(c, 25, 9, 1, 1, C.redGlow);
    r(c, 38, 10, 2, 5, C.grey);
    r(c, 33, 8, 2, 4, C.redDark);
    if (broke) {
      r(c, 24, 10, 3, 7, C.red);
      r(c, 37, 11, 3, 6, C.grey);
      r(c, 22, 12, 1, 3, C.redGlow);
      r(c, 42, 12, 1, 3, C.grey);
    }

    /* ---- 眼睛 ---- */
    if (!broke) {
      if (e === 'neutral') {
        /* 常态：半垂眼 + 厚重黑圈 + 红眼（疲惫嘲讽）—— 虹膜扩大，32px 不靠颜色也能读出眼睛不一样 */
        r(c, 25, 19, 7, 3, '#141821');
        r(c, 26, 20, 5, 2, C.red);
        r(c, 27, 20, 1, 1, C.redGlow);
        r(c, 35, 19, 7, 3, '#141821');
        r(c, 36, 20, 5, 2, C.red);
        r(c, 37, 20, 1, 1, C.redGlow);
        r(c, 25, 19, 7, 1, C.skinShade);
        r(c, 35, 19, 7, 1, C.skinShade);
        r(c, 24, 18, 8, 1, C.skinDark);
        r(c, 34, 18, 8, 1, C.skinDark);
        r(c, 25, 23, 7, 2, 'rgba(138,30,46,.45)');
        r(c, 35, 23, 7, 2, 'rgba(138,30,46,.45)');
      } else {
        /* tense：瞪大，电报式绷紧 */
        r(c, 25, 18, 7, 5, '#141821');
        r(c, 26, 19, 5, 3, C.red);
        r(c, 27, 19, 2, 1, C.redGlow);
        r(c, 35, 18, 7, 5, '#141821');
        r(c, 36, 19, 5, 3, C.red);
        r(c, 37, 19, 2, 1, C.redGlow);
        r(c, 24, 18, 8, 1, '#5a1022');
        r(c, 34, 18, 8, 1, '#5a1022');
      }
    } else {
      /* break：闭眼 + 红色能量从眼缝溢出（磁带绞带） */
      r(c, 25, 20, 7, 2, '#141821');
      r(c, 35, 20, 7, 2, '#141821');
      r(c, 26, 20, 5, 1, C.red);
      r(c, 36, 20, 5, 1, C.red);
      r(c, 27, 19, 1, 1, C.redGlow);
      r(c, 37, 19, 1, 1, C.redGlow);
      r(c, 25, 22, 7, 1, C.red);
      r(c, 35, 22, 7, 1, C.red);
    }

    /* 眉：常态一高一低（嘲讽），紧张压低，崩解垮 */
    if (e === 'neutral') {
      r(c, 24, 17, 7, 1, C.hair);
      r(c, 35, 19, 7, 1, C.hair);
    } else if (e === 'tense') {
      r(c, 24, 17, 7, 1, C.hair);
      r(c, 35, 17, 7, 1, C.hair);
      r(c, 30, 17, 3, 1, C.skinShade);
    } else {
      r(c, 24, 18, 7, 1, C.hair);
      r(c, 35, 18, 7, 1, C.hair);
      r(c, 25, 19, 6, 1, C.skinShade);
      r(c, 35, 19, 6, 1, C.skinShade);
    }

    /* 嘴：常态斜嘴嘲讽，紧张抿紧，崩解张口（无声磁带绞带） */
    if (e === 'neutral') {
      r(c, 27, 26, 10, 1, '#5a1022');
      r(c, 27, 27, 8, 1, C.skinShade);
      r(c, 33, 26, 4, 1, C.skinLight);
    } else if (e === 'tense') {
      r(c, 28, 27, 8, 1, '#5a1022');
      r(c, 28, 26, 8, 1, C.skinDark);
    } else {
      r(c, 28, 26, 8, 4, '#5a1022');
      r(c, 29, 27, 6, 2, '#1a0610');
      r(c, 30, 26, 1, 1, C.skinShade);
    }

    /* "磁带绞带" glitch 线：象征反复播放；常态淡，紧张/崩解明显 */
    r(c, 10, 32, 44, 1, 'rgba(255,77,94,.12)');
    if (e === 'tense' || broke) {
      r(c, 10, 32, 44, 1, 'rgba(255,77,94,.5)');
      r(c, 12, 32, 2, 1, C.redGlow);
      r(c, 50, 32, 2, 1, C.redGlow);
    }

    /* 右侧红色环境光：和核心灯同频 */
    r(c, 41, 15, 1, 14, 'rgba(255,77,94,.14)');
    r(c, 42, 31, 1, 7, 'rgba(255,77,94,.10)');
  }

  /* ---------------- 回响 · ECHO（塔之回声） ---------------- */
  function drawEcho(c, em) {
    const e = em || 'neutral';
    const broke = e === 'break';
    const tense = e === 'tense';
    const P = {
      out: '#171129', deep: '#241d3d', face: '#332a55',
      body: '#4b3a78', bodyL: '#6a5aa8', bodyD: '#382c5e',
      line: '#8a76c8', acc: '#c7b6ff', glow: '#e6dcff',
    };

    /* 右肩广播桅杆：回响的剪影签名；崩解时断掉 5px、只剩一道横臂 */
    const mastTop = broke ? 9 : 4;
    r(c, 45, mastTop, 2, 39 - mastTop, P.out);
    r(c, 45, mastTop + 1, 1, 37 - mastTop, broke ? P.bodyD : P.line);
    if (!broke) {
      r(c, 37, 7, 17, 2, P.out);
      r(c, 39, 7, 13, 1, P.acc);
      r(c, 41, 12, 9, 2, P.out);
      r(c, 42, 12, 7, 1, P.bodyL);
      /* 顶部信标：常态两格；紧张多一格火花，把剪影再拔高 */
      r(c, 43, 2, 6, 2, P.acc);
      r(c, 44, 2, 2, 1, P.glow);
      if (tense) {
        r(c, 42, 1, 8, 1, P.acc);
        r(c, 48, 0, 2, 1, P.glow);
      }
    } else {
      /* 断频：信标熄灭，只剩低处一道横臂 */
      r(c, 41, 11, 9, 2, P.out);
      r(c, 42, 11, 7, 1, P.bodyD);
    }

    /* 悬浮信号翼：位置随情绪上抬 / 坠落，是三态剪影差异之一；紧张再上抬 2px 拉开与常态差 */
    const wingY = tense ? 28 : (broke ? 44 : 38);
    r(c, 10, wingY, 6, 5, P.out);
    r(c, 11, wingY + 1, 4, 1, tense ? P.glow : P.line);
    r(c, 11, wingY + 2, 4, 1, P.bodyD);
    if (tense) {
      /* 紧张：头侧静电外溢加宽到 3px + 右侧掉一块信号碎片 */
      r(c, 19, 20, 3, 6, P.out);
      r(c, 42, 20, 3, 6, P.out);
      r(c, 47, 46, 5, 4, P.out);
      r(c, 48, 47, 3, 1, P.acc);
    }

    /* 颈：细到 2px，32px 下几乎断开，保留「投影」感 */
    r(c, 30, 35, 4, 4, P.out);
    r(c, 31, 35, 2, 4, P.bodyD);

    /* 上胸：颈下梯形 + 两处 2px 断口，回响不是实心的 */
    r(c, 26, 39, 12, 2, P.out);
    r(c, 28, 39, 8, 2, P.body);
    r(c, 22, 41, 21, 2, P.out);
    r(c, 24, 41, 17, 2, P.body);
    r(c, 24, 41, 2, 2, P.bodyL);
    r(c, 24, 42, 17, 1, P.deep);
    /* 三段肩甲，中间留 2px 透明缝 */
    r(c, 17, 43, 7, 4, P.out);
    r(c, 19, 43, 3, 4, P.body);
    r(c, 26, 43, 12, 4, P.out);
    r(c, 28, 43, 8, 4, P.body);
    r(c, 28, 43, 1, 4, P.bodyL);
    /* 紧张：右肩块整体上提 2px，32px 下肩线与常态错位 */
    const rShoulderY = tense ? 41 : 43;
    r(c, 40, rShoulderY, 7, 4, P.out);
    r(c, 42, rShoulderY, 3, 4, P.body);
    r(c, 32, 39, 1, 6, P.bodyD);
    /* 胸口信号条：常态弱、紧张亮、崩解熄 */
    r(c, 28, 44, 8, 1, tense ? P.acc : (broke ? P.bodyD : P.line));
    r(c, 30, 44, 4, 1, tense ? P.glow : P.acc);
    if (tense) r(c, 18, 46, 2, 1, P.glow);

    /* 下胸：与上胸之间留 2px 扫描断口（y47–48 不画） */
    if (!broke) {
      r(c, 19, 49, 27, 10, P.out);
      r(c, 21, 49, 23, 10, P.body);
      r(c, 21, 49, 1, 10, '#55428a');
      r(c, 22, 49, 1, 10, P.bodyL);
      r(c, 42, 49, 2, 10, P.bodyD);
      r(c, 25, 50, 1, 8, P.bodyD);
      r(c, 41, 50, 1, 8, P.bodyD);
      /* 下胸内部竖缝 + 横向断线，消除整块平涂 */
      r(c, 30, 49, 1, 10, '#2b2347');
      r(c, 36, 50, 1, 8, '#2b2347');
      r(c, 23, 53, 16, 1, P.deep);
      r(c, 23, 55, 16, 1, '#2b2347');
    } else {
      /* 崩解：躯干从中间裂开 2px，右半块下沉 1px */
      r(c, 19, 49, 14, 7, P.out);
      r(c, 21, 49, 11, 7, P.body);
      r(c, 21, 49, 2, 7, P.bodyL);
      r(c, 35, 50, 11, 7, P.out);
      r(c, 37, 50, 7, 6, P.body);
      r(c, 23, 52, 8, 1, P.deep);
    }

    /* 下摆：底边撕裂；y59–60 留一道 2px 扫描空隙，只靠 2px 连接桥连着，读成残影边而不是腿 */
    if (!broke) {
      /* 上缘 y56–58：左 4px / 中 6px / 右 5px，收窄去「凳腿」感 */
      r(c, 20, 56, 4, 3, P.out);
      r(c, 21, 56, 2, 3, P.body);
      r(c, 30, 56, 6, 3, P.out);
      r(c, 32, 56, 2, 3, P.body);
      r(c, 40, 56, 5, 3, P.out);
      r(c, 41, 56, 3, 3, P.body);
      /* 2px 连接桥（x33–34） */
      r(c, 33, 59, 2, 2, P.out);
      r(c, 34, 59, 1, 2, P.bodyD);
      /* 下缘残片：中齿 3px、左右各 1px 薄片 */
      r(c, 30, 61, 6, 3, P.out);
      r(c, 32, 61, 2, 3, P.body);
      r(c, 33, 62, 1, 1, P.bodyD);
      r(c, 20, 61, 4, 1, P.out);
      r(c, 40, 61, 5, 1, P.out);
    } else {
      /* 崩解：左齿整块坠落 3px，右齿缩成 1px 碎屑 */
      r(c, 20, 59, 4, 5, P.out);
      r(c, 21, 59, 2, 5, P.body);
      r(c, 30, 61, 6, 3, P.out);
      r(c, 32, 61, 2, 3, P.body);
      r(c, 40, 61, 5, 3, P.out);
      r(c, 41, 61, 1, 1, P.bodyD);
    }

    /* 头：窄、空心感；外 2px、内 1px */
    r(c, 27, 12, 10, 2, P.out);
    r(c, 25, 14, 14, 2, P.out);
    r(c, 23, 16, 18, 2, P.out);
    r(c, 22, 18, 2, 14, P.out);
    if (!broke) {
      r(c, 40, 18, 2, 14, P.out);
    } else {
      /* 崩解：右耳侧缺 4×4，剪影出现缺口 */
      r(c, 40, 18, 2, 2, P.out);
      r(c, 40, 24, 2, 8, P.out);
    }
    r(c, 24, 32, 16, 2, P.out);
    r(c, 27, 34, 10, 1, P.out);
    r(c, 27, 14, 10, 2, P.face);
    r(c, 25, 16, 12, 2, P.face);
    if (!broke) {
      r(c, 24, 18, 16, 16, P.face);
    } else {
      r(c, 24, 18, 14, 16, P.face);
      r(c, 38, 18, 2, 2, P.face);
      r(c, 38, 24, 2, 10, P.face);
    }
    r(c, 24, 18, 1, 14, P.bodyD);
    r(c, 36, 18, 2, 13, P.deep);
    r(c, 26, 32, 12, 2, P.face);
    /* 面屏竖缝：1px，把整块平涂切成信号屏 */
    r(c, 29, 18, 1, 14, '#2b2347');
    r(c, 35, 18, 1, 14, '#2b2347');
    /* 头部扫描线：1px，横贯面部但不落在眼睛与嘴的像素上 */
    r(c, 25, 17, 12, 1, '#2b2347');
    r(c, 25, 19, 14, 1, P.deep);
    r(c, 25, 25, 14, 1, P.deep);
    r(c, 25, 27, 12, 1, '#2b2347');
    r(c, 25, 30, 13, 1, '#2b2347');

    /* 眼睛 / 嘴：信号波形代替五官 */
    if (e === 'neutral') {
      r(c, 26, 20, 5, 1, P.line);
      r(c, 34, 20, 5, 1, P.line);
      r(c, 27, 22, 3, 2, P.acc);
      r(c, 27, 22, 1, 1, P.glow);
      r(c, 34, 22, 3, 2, P.acc);
      r(c, 36, 22, 1, 1, P.glow);
      r(c, 28, 29, 3, 1, P.acc);
      r(c, 31, 28, 1, 1, P.acc);
      r(c, 32, 29, 4, 1, P.acc);
    } else if (e === 'tense') {
      r(c, 26, 19, 5, 1, P.bodyL);
      r(c, 34, 19, 5, 1, P.bodyL);
      r(c, 26, 21, 5, 1, P.glow);
      r(c, 26, 22, 5, 1, P.acc);
      r(c, 33, 21, 5, 1, P.glow);
      r(c, 33, 22, 5, 1, P.acc);
      r(c, 25, 24, 2, 1, P.acc);
      r(c, 38, 24, 1, 2, P.glow);
      r(c, 26, 29, 2, 1, P.acc);
      r(c, 28, 28, 2, 1, P.acc);
      r(c, 30, 29, 2, 1, P.acc);
      r(c, 32, 28, 2, 1, P.acc);
      r(c, 34, 29, 2, 1, P.acc);
      r(c, 36, 30, 1, 1, P.acc);
    } else {
      r(c, 26, 21, 5, 1, P.bodyL);
      r(c, 34, 21, 4, 1, P.bodyL);
      r(c, 27, 22, 4, 1, P.bodyD);
      r(c, 34, 22, 4, 1, P.bodyD);
      r(c, 28, 23, 2, 5, P.acc);
      r(c, 28, 23, 1, 1, P.glow);
      /* 下颌掉落的一个字 */
      r(c, 30, 34, 1, 1, P.acc);
      r(c, 27, 28, 2, 1, P.acc);
      r(c, 29, 29, 2, 1, P.acc);
      r(c, 31, 30, 2, 1, P.acc);
      r(c, 33, 31, 2, 1, P.acc);
      r(c, 35, 32, 1, 1, P.acc);
      r(c, 36, 33, 1, 1, P.glow);
    }

    /* 右侧紫色环境反光：与塔的广播同频 */
    r(c, 43, 18, 1, 16, 'rgba(199,182,255,.14)');
  }

  /* ---------------- 角色元数据 ---------------- */
  const CHARACTERS = {
    du: {
      id: 'du', name: '老渡', code: 'DU HENG · 维修工', accent: '#ffd79a',
      emotions: ['neutral', 'tense', 'break'],
      labels: { neutral: '常态 · 嘴硬', tense: '紧张 · 口误', break: '崩解 · 对不起' },
      note: '宽肩、旧工帽、大耳、保温杯；平嘴角不许笑成慈祥爷爷。',
      anchors: ['旧工帽', '大耳', '保温杯', '宽肩'],
    },
    baiya: {
      id: 'baiya', name: '白鸦', code: 'BAIYA · 循环回收员', accent: '#ff4d5e',
      emotions: ['neutral', 'tense', 'break'],
      labels: { neutral: '常态 · 编号', tense: '紧张 · 流程', break: '崩解 · 姐' },
      note: '高瘦、横向红目镜、白大衣、写字板、右肩回收罐；礼貌但不温柔。',
      anchors: ['红目镜', '白大衣', '写字板', '回收罐'],
    },
    you: {
      id: 'you', name: '拾叁', code: 'AZURE-7 · 第13号', accent: '#4ff3ff',
      emotions: ['neutral', 'tense', 'break'],
      labels: { neutral: '常态 · 遗忘', tense: '紧张 · 警觉', break: '崩解 · 记起' },
      note: '年轻、窄脸、青瞳、深色短发带青挑染、胸口核心灯、右臂狗牌；不许画成阳光少年。',
      anchors: ['青瞳', '青挑染', '核心灯', '狗牌'],
    },
    mira: {
      id: 'mira', name: '米拉', code: 'MIRA · 拾荒者', accent: '#a8ff9e',
      emotions: ['neutral', 'tense', 'break'],
      labels: { neutral: '常态 · 讨价', tense: '紧张 · 急眼', break: '崩解 · 还你' },
      note: '窄肩、乱发、额前绿镜、斜挎带与螺栓袋；市侩但不软萌，是街上活下来的孩子。',
      anchors: ['绿镜片', '乱发', '斜挎带', '螺栓袋'],
    },
    zero: {
      id: 'zero', name: '零', code: 'CRIMSON-X · 第12号', accent: '#ff4d5e',
      emotions: ['neutral', 'tense', 'break'],
      labels: { neutral: '常态 · 嘲讽', tense: '紧张 · 电报', break: '崩解 · 绞带' },
      note: '暗红飞行服、红眼、灰丝、左肩烧痕、左臂 XII、右臂断链；与拾叁同机型但死过 12 次。',
      anchors: ['红眼', '暗红飞行服', '左肩烧痕', '断链'],
    },
    echo: {
      id: 'echo', name: '回响', code: 'ECHO · 塔之回声', accent: '#c7b6ff',
      emotions: ['neutral', 'tense', 'break'],
      labels: { neutral: '常态 · 回声', tense: '紧张 · 断频', break: '崩解 · 停机' },
      note: '非实体：扫描线、断口与悬浮碎片拼成的头肩轮廓，右肩广播桅杆与噪点鸟形；紫为主，不抢红/青。',
      anchors: ['广播桅杆', '扫描断口', '悬浮碎片', '噪点鸟形'],
    },
  };

  const drawers = { du: drawDu, baiya: drawBaiya, you: drawYou, mira: drawMira, zero: drawZero, echo: drawEcho };

  function render(id, emotion) {
    const fn = drawers[id];
    if (!fn) throw new Error('未知角色：' + id);
    const cv = document.createElement('canvas');
    cv.width = SIZE;
    cv.height = SIZE;
    const c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;
    fn(c, emotion || 'neutral');
    return cv;
  }

  function draw(ctx, id, emotion, x, y, size) {
    const src = render(id, emotion);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(src, x, y, size, size);
  }

  return { SIZE, INK, CHARACTERS, drawers, render, draw, has: (id) => !!drawers[id] };
})();

if (typeof window !== 'undefined') window.PortraitArt = PortraitArt;
