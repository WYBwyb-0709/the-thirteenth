/* 死路审计：读取 story-data.js，枚举节点出口 */
const fs = require('fs');
const vm = require('vm');

const FILE = 'F:/wyb/像素小游戏/js/story-data.js';
const src = fs.readFileSync(FILE, 'utf8');
const sandbox = { console, Math };
vm.createContext(sandbox);
const api = vm.runInContext(src + '\n;({ STORY_NODES: STORY_NODES, STORY_START: STORY_START })', sandbox);
const NODES = api.STORY_NODES;

/* 收集条件里用到的旗标名，用于随机组合 */
const flagPool = Array.from(new Set(
  (src.match(/S_HAS\(s, '([^']+)'\)/g) || []).map((m) => m.replace(/S_HAS\(s, '/, '').replace(/'\)/, ''))
    .concat((src.match(/S_TAG\(s, '([^']+)'\)/g) || []).map((m) => m.replace(/S_TAG\(s, '/, '').replace(/'\)/, ''))
    .concat((src.match(/count\('([^']+)'\)/g) || []).map((m) => m.replace(/count\('/, '').replace(/'\)/, '')))))
);

function mkState(flags, rel, counts) {
  return {
    flags, counts, rel,
    used: { has: () => false },
    eggs: {},
    hasFlag: (k) => !!flags[k],
    count: (k) => flags[k] || 0,
    relOf: (w) => rel[w] || 0,
    fragCount: () => 0,
    eggCount: () => 0,
  };
}
const EMPTY = mkState({}, { du: 0, mira: 0, baiya: 0, zero: 0, echo: 0 }, {});
const MAX = (() => {
  const f = {}; flagPool.forEach((k) => { f[k] = 1; });
  return mkState(f, { du: 3, mira: 3, baiya: 3, zero: 3, echo: 3 }, { terminal: 3, early_truth: 3 });
})();
const RAND = [];
for (let i = 0; i < 300; i++) {
  const f = {};
  flagPool.forEach((k) => { if (Math.random() < 0.5) f[k] = 1; });
  if (Math.random() < 0.5) f.terminal = 1 + Math.floor(Math.random() * 3);
  if (Math.random() < 0.4) f.early_truth = 1 + Math.floor(Math.random() * 3);
  const rel = {};
  ['du', 'mira', 'baiya', 'zero', 'echo'].forEach((w) => { rel[w] = Math.floor(Math.random() * 4); });
  RAND.push(mkState(f, rel, {}));
}

function optionsOf(node) {
  const out = [];
  (node.investigate || []).forEach((it) => out.push({
    kind: 'investigate', text: it.label, cond: it.cond, showLocked: it.showLocked,
    once: it.once, next: node, target: '本节点',
  }));
  (node.choices || []).forEach((it) => out.push({
    kind: 'choice', text: it.text, cond: it.cond, showLocked: it.showLocked,
    once: it.once, next: it.next, end: it.end, target: it.end ? 'end:' + it.end : (it.next || '?'),
  }));
  return out;
}

function availability(node, st) {
  const opts = optionsOf(node);
  return opts.filter((o) => !o.cond || o.cond(st)).length;
}

const rows = [];
const deadEnds = [];
const battleRows = [];

Object.keys(NODES).forEach((id) => {
  const node = NODES[id];
  const opts = optionsOf(node);
  let type = 'line/next';
  if (node.battle) type = 'battle';
  else if (node.choices || node.investigate) type = 'choice';

  if (type === 'battle') {
    const b = node.battle;
    const win = b.winNext || (b.winNextBy && b.winNextBy[0] && b.winNextBy[0].next);
    const lose = b.loseNext || (b.loseNextBy && b.loseNextBy[0] && b.loseNextBy[0].next);
    const bail = b.bailNext || win;
    const loseNode = lose ? NODES[lose] : null;
    let loseContinue = 'NONE';
    if (loseNode) {
      if (loseNode.next) loseContinue = 'next→' + loseNode.next;
      else if (loseNode.choices || loseNode.investigate) loseContinue = 'choices';
      else if (loseNode.battle) loseContinue = 'battle';
      else if (loseNode.end) loseContinue = 'end';
    }
    const ok = !!win && !!lose && loseContinue !== 'NONE';
    battleRows.push({
      node: id, win, lose, bail, loseContinue,
      exits: (win ? 1 : 0) + (lose ? 1 : 0) + (bail ? 1 : 0),
      ok,
    });
    if (!ok) deadEnds.push({ node: id, kind: 'battle', detail: battleRows[battleRows.length - 1] });
    return;
  }

  if (type === 'choice') {
    const counts = { empty: availability(node, EMPTY), max: availability(node, MAX) };
    counts.randomMin = Math.min.apply(null, RAND.map((st) => availability(node, st)));
    const exits = opts.length;
    const anyAlways = opts.some((o) => !o.cond);
    // 所有“一次性”选项都点完之后，是否还剩永久可用选项
    const permanent = opts.filter((o) => !o.once && (!o.cond || o.cond(EMPTY))).length;
    rows.push({
      node: id, exits, anyAlways, permanent,
      availEmpty: counts.empty, availMax: counts.max, availRandomMin: counts.randomMin,
      targets: opts.map((o) => o.target).join(' / '),
    });
    if (counts.empty === 0 && counts.max === 0 && counts.randomMin === 0) {
      deadEnds.push({ node: id, kind: 'choice', detail: rows[rows.length - 1] });
    }
    if (permanent === 0) {
      deadEnds.push({ node: id, kind: 'once-exhausted', detail: rows[rows.length - 1] });
    }
    return;
  }

  // 线性节点
  const target = node.next ? node.next : (node.end ? 'end:' + node.end : '');
  rows.push({ node: id, exits: node.next || node.end ? 1 : 0, anyAlways: true, availEmpty: 1, availMax: 1, availRandomMin: 1, targets: target || 'NONE' });
  if (!target) deadEnds.push({ node: id, kind: 'line', detail: rows[rows.length - 1] });
});

/* 保底落点：战败节点是否具备继续出口 */
const bailTargets = battleRows.map((b) => ({ battle: b.node, loseNode: b.lose, loseContinue: b.loseContinue }));

console.log('=== 战斗节点三出口 ===');
console.log('node | win | lose | bail | 战败节点继续方式 | ok');
battleRows.forEach((b) => console.log([b.node, b.win, b.lose, b.bail, b.loseContinue, b.ok ? 'YES' : 'NO'].join(' | ')));

console.log('\n=== 选择节点可用出口（empty / max / randomMin） ===');
console.log('node | exits | 总有可用选项 | empty | max | randomMin');
rows.filter((r) => r.exits > 1 || !r.anyAlways).forEach((r) => console.log(
  [r.node, r.exits, r.anyAlways ? 'YES' : 'NO', r.availEmpty, r.availMax, r.availRandomMin].join(' | ')));

console.log('\n=== 保底落点出口 ===');
bailTargets.forEach((b) => console.log(b.battle + ' → ' + b.loseNode + ' (' + b.loseContinue + ')'));

console.log('\n=== 死路 ===');
if (deadEnds.length === 0) console.log('NONE（0 处）');
else deadEnds.forEach((d) => console.log(JSON.stringify(d)));

console.log('\nNODE_COUNT=' + Object.keys(NODES).length + ' BATTLE=' + battleRows.length +
  ' CHOICE=' + rows.filter((r) => r.exits > 0 && NODES[r.node] && (NODES[r.node].choices || NODES[r.node].investigate)).length +
  ' DEAD=' + deadEnds.length);
process.exitCode = deadEnds.length ? 1 : 0;
