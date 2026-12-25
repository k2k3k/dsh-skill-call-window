'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const p = require('../src/plugin.cjs');

test('29 个已知技能都有唯一名称、可用图标、中文说明与别名', () => {
  assert.equal(p.KNOWN_SKILLS.length, 29);
  assert.equal(new Set(p.KNOWN_SKILLS.map(item => item.name)).size, 29);
  for (const extra of ['diagnose-windows-sandbox-acl', 'dsh-doc', 'dsh-market-install-card', 'dsh-upgrade-plugin', 'office']) {
    assert.ok(p.KNOWN_SKILLS.some(item => item.name === extra), `${extra} 应有中文详情`);
  }
  for (const skill of p.KNOWN_SKILLS) {
    const meta = p.describeSkill(skill.name);
    assert.equal(meta.name, skill.name);
    assert.equal(meta.known, true);
    assert.ok(p.ICON_CONTENT[meta.icon], `${skill.name} 应映射到本地 SVG 图标`);
    assert.match(meta.description, /[\u4e00-\u9fff]/, `${skill.name} 应有中文说明`);
    assert.doesNotMatch(meta.label, /^[a-z-]+$/i, `${skill.name} 的中文标签不应直接使用英文原名`);
    assert.ok(Array.isArray(meta.aliases) && meta.aliases.length > 0);
  }
});

test('未知技能保留原名与中文自述首句，英文或缺失说明回退为中文', () => {
  const described = p.describeSkill({ name: 'brand-new-skill', description: '先做分析。然后给方案。' });
  assert.equal(described.name, 'brand-new-skill');
  assert.equal(described.icon, 'generic');
  assert.equal(described.description, '先做分析。');
  assert.equal(described.known, false);
  assert.equal(p.describeSkill({ name: 'english-skill', description: 'Run checks first. Then patch the bug.' }).description, '已加载的技能，暂无中文简介');
  assert.equal(p.describeSkill({ name: 'nameless-description' }).description, '已加载的技能，暂无中文简介');
  assert.ok(p.ICON_CONTENT[described.icon]);
});

test('按原名、中文说明、别名搜索，大小写不敏感', () => {
  const catalog = [
    { name: 'systematic-debugging', description: 'raw English description' },
    { name: 'custom-tool', description: '处理某个自定义任务。' },
    { name: 'review-helper', description: '另一个说明。' },
  ];
  assert.deepEqual(p.filterSkills(catalog, 'SYSTEMATIC').map(item => item.name), ['systematic-debugging']);
  assert.deepEqual(p.filterSkills(catalog, '根因').map(item => item.name), ['systematic-debugging']);
  assert.deepEqual(p.filterSkills(catalog, 'bug').map(item => item.name), ['systematic-debugging']);
  assert.deepEqual(p.filterSkills(catalog, '自定义任务').map(item => item.name), ['custom-tool']);
  assert.deepEqual(p.filterSkills(catalog, '  ').map(item => item.name), catalog.map(item => item.name));
  assert.deepEqual(p.filterSkills(catalog, '不存在'), []);
});

test('TDD 别名在完整目录里能找到 test-driven-development', () => {
  const names = p.filterSkills(p.KNOWN_SKILLS, 'tdd').map(item => item.name);
  assert.deepEqual(names, ['test-driven-development']);
});

test('排序去重且不改写目录返回的原名', () => {
  const sorted = p.sortSkills([
    { name: 'zeta', description: 'z' },
    { name: 'Alpha', description: 'a' },
    { name: 'alpha', description: 'lowercase distinct name' },
    { name: 'zeta', description: 'duplicate' },
    { name: 3 },
    { name: '' },
  ]);
  assert.deepEqual(sorted.map(item => item.name), ['Alpha', 'alpha', 'zeta']);
  assert.deepEqual(p.sortSkills(null), []);
});

test('目录响应严格区分成功、空目录、错误与畸形值', () => {
  assert.deepEqual(p.extractCatalog({ ok: true, value: { skills: [] } }), []);
  const skills = p.extractCatalog({ ok: true, value: { skills: [{ name: 'z-skill' }, { name: 'a-skill' }] } });
  assert.deepEqual(skills.map(item => item.name), ['a-skill', 'z-skill']);
  assert.throws(() => p.extractCatalog({ ok: false, error: { code: 'E_NOPE', message: '没有目录' } }), /E_NOPE: 没有目录/);
  assert.throws(() => p.extractCatalog({ ok: true, value: {} }), /格式异常/);
  assert.throws(() => p.extractCatalog(null), /为空/);
});

test('普通草稿只追加独立技能调用，不覆盖原文', () => {
  assert.equal(p.plainDraftWithSkill('', 'brainstorming'), '/brainstorming ');
  assert.equal(p.plainDraftWithSkill('   \n\t', 'brainstorming'), '/brainstorming ');
  assert.equal(p.plainDraftWithSkill('请帮我', 'graphify'), '请帮我\n/graphify ');
  assert.equal(p.plainDraftWithSkill('请帮我 ', 'graphify'), '请帮我 /graphify ');
  assert.equal(p.plainDraftWithSkill('请帮我\n', 'graphify'), '请帮我\n/graphify ');
  assert.equal(p.plainDraftWithSkill('word', 'x'), 'word\n/x ');
});

test('输入框只有 plain 才允许修改', () => {
  for (const phase of ['plain']) assert.equal(p.isInputBusy({ phase }), false);
  for (const phase of ['adjudicating', 'claimed', 'submitting', 'sending', 'unknown', '', undefined]) {
    assert.equal(p.isInputBusy({ phase }), true, `${phase} 应视为不可修改`);
  }
  assert.equal(p.isInputBusy(null), true);
});

test('富草稿插入：光标新版本、边界、禁止切进引用与选中替换', () => {
  const draft = '前文/skill 尾巴';
  const base = {
    phase: 'plain',
    draftRev: 7,
    draft,
    occurrences: [{ offset: 2, length: 7 }],
  };
  const atEnd = { start: draft.length, end: draft.length, draftRev: 7 };
  assert.equal(p.validateInsertion(base, atEnd), 'ok');
  assert.equal(p.validateInsertion(base, { ...atEnd, draftRev: 6 }), 'stale');
  assert.equal(p.validateInsertion(base, { start: 3, end: 3, draftRev: 7 }), 'inside-reference');
  assert.equal(p.validateInsertion(base, { start: 2, end: 2, draftRev: 7 }), 'ok');
  assert.equal(p.validateInsertion(base, { start: 9, end: 9, draftRev: 7 }), 'ok');
  assert.equal(p.validateInsertion(base, { start: 0, end: 2, draftRev: 7 }), 'selection');
  assert.equal(p.validateInsertion({ ...base, phase: 'sending' }, atEnd), 'busy');
});

test('富草稿局部插入所需空白由插入点前的字符决定', () => {
  const draft = '开头/graphify 已有引用。后面';
  const occurrence = { offset: 2, length: 9 };
  const beforeRef = p.insertionPrefix(draft.slice(0, occurrence.offset));
  const afterRef = p.insertionPrefix(draft.slice(0, occurrence.offset + occurrence.length));
  assert.equal(beforeRef, '\n');
  assert.equal(afterRef, '\n');
  const spaced = '已有引用 ';
  assert.equal(p.insertionPrefix(spaced), '');
  assert.equal(p.insertionPrefix(''), '');
  assert.equal(p.insertionPrefix('a\n'), '');
  assert.equal(p.insertionPrefix('\t'), '');
});

test('左侧布局锚定正文、避开输入卡、窄窗自动收列', () => {
  const wide = p.computeLauncherLayout({ viewportWidth: 1603, viewportHeight: 900, centerLeft: 355, centerTop: 0, composerTop: 800 });
  assert.equal(wide.buttonLeft, 369);
  assert.equal(wide.panelLeft, 423);
  assert.equal(wide.panelWidth, 300);
  assert.equal(wide.columns, 5);
  assert.ok(wide.buttonTop > 0 && wide.buttonTop < 800 - 44);
  assert.ok(wide.panelMaxHeight > 120 && wide.panelMaxHeight <= 900);
  assert.ok(wide.panelTop >= 12);

  const roomyNarrow = p.computeLauncherLayout({ viewportWidth: 420, viewportHeight: 640, centerLeft: 0, centerTop: 0, composerTop: 520 });
  assert.ok(roomyNarrow.panelLeft + roomyNarrow.panelWidth <= 420 - 12);
  assert.equal(roomyNarrow.columns, 5);

  const narrow = p.computeLauncherLayout({ viewportWidth: 260, viewportHeight: 640, centerLeft: 0, centerTop: 0, composerTop: 520 });
  assert.ok(narrow.panelLeft + narrow.panelWidth <= 260 - 12);
  assert.ok(narrow.panelWidth <= 300);
  assert.equal(narrow.columns, 3);
  assert.ok(narrow.buttonLeft >= 8 && narrow.buttonLeft + 44 <= 260 - 8);

  const short = p.computeLauncherLayout({ viewportWidth: 900, viewportHeight: 320, centerLeft: 260, centerTop: 0, composerTop: 260 });
  assert.ok(short.panelTop >= 8);
  assert.ok(short.panelMaxHeight >= 120);
  assert.ok(short.panelTop + short.panelMaxHeight <= 320 - 12);
  assert.ok(short.buttonTop + 44 <= 320 - 8);
});

test('悬浮球坐标被钳制在视口内并取整', () => {
  assert.equal(typeof p.clampBallPosition, 'function');
  assert.equal(p.LAUNCHER.size, 44);
  assert.deepEqual(
    p.clampBallPosition({ left: -100, top: 9999, viewportWidth: 1280, viewportHeight: 800 }),
    { left: 8, top: 748 },
  );
  assert.deepEqual(
    p.clampBallPosition({ left: 500.4, top: 123.6, viewportWidth: 1280, viewportHeight: 800 }),
    { left: 500, top: 124 },
  );
  assert.deepEqual(
    p.clampBallPosition({ left: 9999, top: -5, viewportWidth: 1280, viewportHeight: 800 }),
    { left: 1228, top: 8 },
  );
});

test('悬浮球拖到任意位置后，面板跟着球走并在右侧空间不足时翻到左侧', () => {
  const base = { viewportWidth: 1200, viewportHeight: 900, centerLeft: 320, centerTop: 0, composerTop: 800 };
  const nearLeft = p.computeLauncherLayout({ ...base, ball: { left: 400, top: 360 } });
  assert.equal(nearLeft.buttonLeft, 400);
  assert.equal(nearLeft.buttonTop, 360);
  assert.equal(nearLeft.panelLeft, 454);
  assert.equal(nearLeft.panelWidth, 300);
  assert.equal(nearLeft.columns, 5);

  const nearRight = p.computeLauncherLayout({ ...base, ball: { left: 1100, top: 420 } });
  assert.equal(nearRight.buttonLeft, 1100);
  assert.equal(nearRight.buttonTop, 420);
  assert.equal(nearRight.panelLeft, 790);
  assert.equal(nearRight.panelWidth, 300);
  assert.ok(nearRight.panelLeft + nearRight.panelWidth <= 1100 - 10);

  const partlyOffscreen = p.computeLauncherLayout({ ...base, ball: { left: 2000, top: -90 } });
  assert.equal(partlyOffscreen.buttonLeft, 1148);
  assert.equal(partlyOffscreen.buttonTop, 8);
  assert.ok(partlyOffscreen.panelLeft >= 12);
  assert.ok(partlyOffscreen.panelLeft + partlyOffscreen.panelWidth <= 1200 - 12);
});

test('AbortError 识别不吞普通错误', () => {
  const aborted = new Error('aborted');
  aborted.name = 'AbortError';
  assert.equal(p.isAbortError(aborted), true);
  assert.equal(p.isAbortError({ code: 'ABORT_ERR' }), true);
  assert.equal(p.isAbortError(new Error('network')), false);
  assert.equal(p.isAbortError(null), false);
});
