'use strict';

// Pure catalog / draft helpers first. Everything below createPlugin() runs in
// both Node tests and the browser bundle; React is only obtained from DSH.
const KNOWN_SKILLS = Object.freeze([
  { name: 'agent-reach', icon: 'telescope', label: '跨平台检索', description: '只读检索各平台内容，补足网页读取缺口', aliases: ['阅读', '链接', '帖子', '视频', '网页', '搜索', '小红书', 'B站', 'YouTube', 'Reddit', 'GitHub'] },
  { name: 'brainstorming', icon: 'bulb', label: '方案构思', description: '动手前先澄清目标、比较方案并形成设计', aliases: ['头脑风暴', '灵感', '设计', '需求', '方案', '创意'] },
  { name: 'caveman', icon: 'axe', label: '极简口吻', description: '用极简的原始人口吻直接回答', aliases: ['简短', '简洁', '原始人', '省字', '压缩表达'] },
  { name: 'cli-hub-meta-skill', icon: 'terminal', label: '查找 CLI', description: '查找适合专业工作流的本地命令行工具', aliases: ['命令行', '终端', '工具', 'CLI', 'cli', '专业软件'] },
  { name: 'diagnosing-superpowers', icon: 'stethoscope', label: '流程诊断', description: '诊断 Superpowers 流程中反复出错的原因', aliases: ['诊断', '排错', 'Superpowers', '反复出错', '技能未触发'] },
  { name: 'diagram-design', icon: 'diagram', label: '图表设计', description: '设计架构图、流程图和信息图', aliases: ['架构图', '流程图', '信息图', '图表', '可视化', 'diagram'] },
  { name: 'dispatching-parallel-agents', icon: 'split', label: '并行分派', description: '把独立任务分派给多个代理并行处理', aliases: ['并行', '多代理', '分派', '并发', '子任务', 'parallel'] },
  { name: 'distilly', icon: 'id-card', label: '人物画像', description: '整理本人或他人的偏好、风格与画像', aliases: ['画像', '人设', '偏好', '风格', '人物', 'profile', 'persona'] },
  { name: 'executing-plans', icon: 'list-check', label: '执行计划', description: '按已确认的计划逐步实施和验证', aliases: ['执行', '实施', '按计划', '落地', '计划'] },
  { name: 'finishing-a-development-branch', icon: 'merge', label: '收尾分支', description: '验证并收尾开发分支，决定如何整合', aliases: ['合并', '开发分支', '收尾', 'git', 'branch', '集成'] },
  { name: 'graphify', icon: 'graph', label: '知识图谱', description: '把代码、文档或资料整理成可查询的关系图', aliases: ['图谱', '关系图', '知识库', '代码图', 'graph', '资料'] },
  { name: 'huashu-nuwa', icon: 'person', label: '人物蒸馏', description: '把某个人物的思维方法提炼成可复用技能', aliases: ['女娲', '造skill', '思维', '人物', '蒸馏', '视角'] },
  { name: 'humanizer', icon: 'quill', label: '去 AI 腔', description: '改写文字，去掉生硬的 AI 腔', aliases: ['润色', '改写', '自然表达', 'AI味', '人味', '文风'] },
  { name: 'openmontage', icon: 'clapperboard', label: '视频制作', description: '使用已安装的开源剪辑流程制作和处理视频', aliases: ['视频', '剪辑', '动画', '字幕', 'OpenMontage', 'video'] },
  { name: 'receiving-code-review', icon: 'inbox-check', label: '处理评审', description: '先核实评审意见，再决定是否修改', aliases: ['代码审查', '评审意见', 'review', '反馈', '核实', '修改'] },
  { name: 'requesting-code-review', icon: 'send-check', label: '请求评审', description: '完成实现后请求检查改动质量', aliases: ['代码审查', '评审', 'review', '检查改动', '质量'] },
  { name: 'subagent-driven-development', icon: 'bot', label: '子代理开发', description: '按计划把任务分给子代理并整合结果', aliases: ['子代理', '开发', '任务拆分', '整合', 'subagent', 'delegate'] },
  { name: 'systematic-debugging', icon: 'bug-search', label: '系统排障', description: '系统定位根因，再做最小可靠修复', aliases: ['调试', '排错', 'bug', '根因', '故障', '修复', 'debug'] },
  { name: 'test-driven-development', icon: 'test-tube', label: '测试驱动', description: '先写失败测试，再实现并重构', aliases: ['TDD', '测试', '红绿重构', '单元测试', 'test', 'tdd'] },
  { name: 'using-git-worktrees', icon: 'worktree', label: '隔离工作树', description: '用隔离工作树建立独立的开发空间', aliases: ['工作树', '隔离', 'git', 'worktree', '分支', '开发空间'] },
  { name: 'using-superpowers', icon: 'key', label: '技能入口', description: '开始任务时确认应使用哪些技能和流程', aliases: ['技能', 'Superpowers', '入口', '流程', '开始任务'] },
  { name: 'verification-before-completion', icon: 'shield-check', label: '完成前验证', description: '声称完成前运行命令并核实结果', aliases: ['验证', '验收', '核实', '测试', 'verify', '完成检查'] },
  { name: 'writing-plans', icon: 'roadmap', label: '编写计划', description: '写清分步实施计划、测试和提交安排', aliases: ['计划', '实施方案', '路线图', 'plan', '步骤'] },
  { name: 'writing-skills', icon: 'book', label: '编写技能', description: '创建、修改或测试技能定义', aliases: ['技能定义', 'SKILL.md', '写技能', 'skill', '修改技能'] },
  { name: 'diagnose-windows-sandbox-acl', icon: 'bug-search', label: '沙箱排障', description: '排查并修复 Windows 上意外出现的沙箱访问限制', aliases: ['沙箱', '权限', '访问拒绝', 'ACL', 'Windows', 'diagnose'] },
  { name: 'dsh-doc', icon: 'book', label: 'DSH 文档', description: '查询 DeepSeek Harness 的功能、配置与插件开发方法', aliases: ['DSH', '文档', '插件开发', '设置', '工具', '说明'] },
  { name: 'dsh-market-install-card', icon: 'generic', label: '插件安装卡', description: '在回答下方向用户展示可点击的社区插件安装卡片', aliases: ['插件', '安装卡', '社区插件', 'dsh-market', '推荐'] },
  { name: 'dsh-upgrade-plugin', icon: 'roadmap', label: '插件升级修复', description: '处理 DSH 升级后的插件加载失败与兼容问题', aliases: ['升级', '修复', '兼容', '插件', 'dsh-upgrade'] },
  { name: 'office', icon: 'clapperboard', label: '办公文档', description: '创建、读取、编辑并校验 Word、PowerPoint 和 Excel 文档，也可渲染和转换 PDF', aliases: ['Word', 'Excel', 'PowerPoint', 'PDF', '办公', '文档', '表格', '幻灯片'] },
]);
const KNOWN_BY_NAME = new Map(KNOWN_SKILLS.map(item => [item.name, item]));
const BUSY_PHASES = new Set(['adjudicating', 'claimed', 'submitting', 'sending']);
const UNKNOWN_SKILL_DESCRIPTION = '已加载的技能，暂无中文简介';
const BALL_STORAGE_KEY = 'dsh-skill-quick-launcher.ball-position.v1';

const ICON_CONTENT = Object.freeze({
  generic: '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z"/><path d="M18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"/><path d="M5.5 15.5v4M3.5 17.5h4"/>',
  telescope: '<path d="M4 9.5l10.5-4 2.2 5.8L6.2 15.3z"/><path d="M7.8 14.2l1 4.8M7.4 19h4.8"/><path d="M13.2 8.1l2.2 5.8"/><path d="M16.5 6.3l1-2.3M19 7l2-.5"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M8.5 15.5C7.6 14.4 7 13.1 7 11.5a5 5 0 1 1 10 0c0 1.6-.6 2.9-1.5 4-.4.5-.5 1-.5 1.5h-6c0-.5-.1-1-.5-1.5Z"/><path d="M12 7.5a3.5 3.5 0 0 0-3 3"/>',
  axe: '<path d="M4 20l10.5-10.5"/><path d="M12.5 5.5c3-.8 5.4-.3 7.5 1.2l-1.2 3.2-4.4 1.1c-1.2-1.5-1.8-3.2-1.9-5.5Z"/><path d="M11.5 8.5l3.2 4.3"/><path d="M14.2 9.8l2.4-2.4"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 9l3 3-3 3M12.5 15H17"/>',
  stethoscope: '<path d="M6 3v5a4 4 0 0 0 8 0V3"/><path d="M6 3H4M14 3h2"/><path d="M10 12v3a4 4 0 0 0 8 0v-1"/><circle cx="18" cy="12" r="2"/><path d="M10 18v1a2 2 0 0 1-2 2H7"/>',
  diagram: '<rect x="3" y="3" width="6" height="5" rx="1.5"/><rect x="15" y="16" width="6" height="5" rx="1.5"/><rect x="3" y="16" width="6" height="5" rx="1.5"/><path d="M6 8v3a2 2 0 0 0 2 2h7a2 2 0 0 1 2 2v1M6 11v5"/>',
  split: '<circle cx="5" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 11l10-4M7 13l10 4"/>',
  'id-card': '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.5-1.3 1.5-2 3-2s2.5.7 3 2M13 10h5M13 14h4"/>',
  'list-check': '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 3h6v3H9zM8.5 11l2 2 4-4M8.5 16H15"/>',
  merge: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M6 7v10M18 7v2c0 3-2 4-5 5l-5 3"/>',
  graph: '<circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="18" r="2.2"/><circle cx="19" cy="18" r="2.2"/><circle cx="12" cy="12" r="2.2"/><path d="M12 7.2v2.8M10.5 13.8L6.5 16M13.5 13.8l4 2.2M8 5.5l2.5 4M16 5.5l-2.5 4"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21c.8-4.2 3.5-6.3 7.5-6.3s6.7 2.1 7.5 6.3"/>',
  quill: '<path d="M20 4C12 4 7 8 6 15l3-1.5L10 18c6-1 10-6 10-14Z"/><path d="M4 21l8-8M8 14l4.5.5"/>',
  clapperboard: '<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3.5 9l1.2-4 16.8 3.5-.8 2.8"/><path d="M7.2 4.3l2 3.7M12.3 5.4l2 3.6M17.3 6.4l1 3"/>',
  'inbox-check': '<path d="M4 13l2.5-8h11L20 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5Z"/><path d="M4 13h5l1 2h4l1-2h5"/><path d="M9 7.5l2 2 3.5-3.5"/>',
  'send-check': '<path d="M3 7l9 6 9-6M3 6h16v10"/><path d="M18 14v6M15 17l3 3 3-3"/>',
  bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 4h6M8 13h.01M16 13h.01M8 17h8"/><circle cx="12" cy="2.5" r="1"/>',
  'bug-search': '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/><ellipse cx="10.5" cy="11" rx="2.1" ry="2.8"/><path d="M10.5 8.2v5.6M8.5 9.5L6.8 8.2M12.5 9.5l1.7-1.3M8.5 12.5h4M7.5 13.8l1-1M13.5 13.8l-1-1"/>',
  'test-tube': '<path d="M8 3h8M10 3v14.5a3 3 0 0 0 6 0V3"/><path d="M10 11h6"/><circle cx="12" cy="8" r=".6"/><circle cx="13.5" cy="14" r=".6"/>',
  worktree: '<path d="M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="17" r="1.5"/><path d="M9 13.5V17h4.5"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3M13.5 9.5l2 2"/>',
  'shield-check': '<path d="M12 3l8 3v6c0 5-3.2 8-8 9-4.8-1-8-4-8-9V6l8-3Z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  roadmap: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15M15 6v15"/><circle cx="12" cy="11" r="1.5"/>',
  book: '<path d="M4 5.5C6 4.5 8.5 4.5 12 6c3.5-1.5 6-1.5 8-1V19c-2-.5-4.5-.5-8 1-3.5-1.5-6-1.5-8-1V5.5Z"/><path d="M12 6v14M7 9h2M15 9h2M7 12.5h2M15 12.5h2"/>',
});

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function firstSentence(value, maxLength = 160) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim();
  if (!text) return '';
  const match = text.match(/^.{1,140}?(?:[。！？!?]|\.(?=\s|$))/u);
  const sentence = (match ? match[0] : text).trim();
  return sentence.length > maxLength ? `${sentence.slice(0, maxLength - 1)}…` : sentence;
}

function getSkillMeta(name) {
  const known = KNOWN_BY_NAME.get(name);
  if (known) return { ...known, known: true };
  return { name, icon: 'generic', label: name, description: '', aliases: [], known: false };
}

function describeSkill(skill) {
  const name = typeof skill === 'string' ? skill : String(skill?.name ?? '');
  const meta = getSkillMeta(name);
  if (meta.known) return { ...meta, known: true };
  const rawDescription = typeof skill === 'object' && skill
    ? (skill.description ?? skill.whenToUse ?? skill.summary ?? '')
    : '';
  const first = firstSentence(rawDescription);
  return {
    name,
    icon: 'generic',
    label: name,
    description: /[\u3400-\u9fff]/u.test(first) ? first : UNKNOWN_SKILL_DESCRIPTION,
    aliases: [],
    known: false,
  };
}

function normalizeQuery(value) {
  return String(value ?? '').normalize('NFKC').trim().toLocaleLowerCase();
}

function sortSkills(rawSkills) {
  if (!Array.isArray(rawSkills)) return [];
  const seen = new Set();
  const result = [];
  for (const raw of rawSkills) {
    const name = typeof raw === 'string' ? raw : raw?.name;
    if (typeof name !== 'string' || name.length === 0 || seen.has(name)) continue;
    seen.add(name);
    result.push(typeof raw === 'string' ? { name } : raw);
  }
  return result.sort((a, b) => {
    const byName = a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
    return byName || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
  });
}

function filterSkills(skills, query) {
  if (!Array.isArray(skills)) return [];
  const needle = normalizeQuery(query);
  const views = skills.map(describeSkill).filter(item => item.name.length > 0);
  if (!needle) return views;
  return views.filter(item => {
    const haystack = normalizeQuery([
      item.name,
      item.name.replace(/[-_]/g, ' '),
      item.label,
      item.description,
      ...(item.aliases || []),
    ].join('\n'));
    return haystack.includes(needle);
  });
}

function extractCatalog(result) {
  if (!result || typeof result !== 'object') throw new Error('技能目录返回为空');
  if (result.ok !== true) {
    const reason = result.error && typeof result.error === 'object'
      ? [result.error.code, result.error.message].filter(Boolean).join(': ')
      : '';
    throw new Error(reason ? `读取技能目录失败：${reason}` : '读取技能目录失败');
  }
  const raw = result.value?.skills;
  if (!Array.isArray(raw)) throw new Error('技能目录返回格式异常');
  return sortSkills(raw);
}

function isAbortError(error) {
  return Boolean(error) && (error.name === 'AbortError' || error.code === 'ABORT_ERR');
}

function makeAbortError() {
  const error = new Error('操作已取消');
  error.name = 'AbortError';
  return error;
}

function isInputBusy(input) {
  return !input || input.phase !== 'plain';
}

function plainDraftWithSkill(draft, name) {
  const token = `/${name} `;
  const current = typeof draft === 'string' ? draft : '';
  if (current.trim() === '') return token;
  if (/\s$/u.test(current)) return current + token;
  return `${current}\n${token}`;
}

function insertionPrefix(before) {
  return before.length > 0 && !/\s$/u.test(before) ? '\n' : '';
}

function validateInsertion(input, span) {
  if (!input || input.phase !== 'plain') return 'busy';
  if (!span || typeof span.start !== 'number' || typeof span.end !== 'number') return 'stale';
  if (span.draftRev !== input.draftRev) return 'stale';
  if (span.start < 0 || span.end < span.start || span.end > input.draft.length) return 'stale';
  if (span.start !== span.end) return 'selection';
  for (const occurrence of input.occurrences || []) {
    if (typeof occurrence.offset !== 'number' || typeof occurrence.length !== 'number') continue;
    if (occurrence.offset < span.start && span.start < occurrence.offset + occurrence.length) return 'inside-reference';
  }
  return 'ok';
}

const LAUNCHER = Object.freeze({
  size: 44,
  inset: 14,
  gap: 10,
  maxWidth: 300,
  maxHeight: 448,
  edge: 12,
  dragThreshold: 4,
});

function columnsForWidth(width) {
  if (width >= 260) return 5;
  if (width >= 212) return 4;
  if (width >= 168) return 3;
  if (width >= 104) return 2;
  return 1;
}

function clampBallPosition({ left, top, viewportWidth, viewportHeight }) {
  const vw = Math.max(200, Math.round(viewportWidth || 0));
  const vh = Math.max(200, Math.round(viewportHeight || 0));
  const margin = 8;
  const maxLeft = Math.max(margin, vw - LAUNCHER.size - margin);
  const maxTop = Math.max(margin, vh - LAUNCHER.size - margin);
  return {
    left: Math.round(clamp(Number(left) || 0, margin, maxLeft)),
    top: Math.round(clamp(Number(top) || 0, margin, maxTop)),
  };
}

function computeLauncherLayout({ viewportWidth, viewportHeight, centerLeft = 0, centerTop = 0, composerTop = viewportHeight, ball = null }) {
  const vw = Math.max(200, Math.round(viewportWidth || 0));
  const vh = Math.max(200, Math.round(viewportHeight || 0));
  const leftEdge = Math.max(0, Math.round(centerLeft || 0));
  const topEdge = Math.max(0, Math.round(centerTop || 0));
  const composer = Number.isFinite(composerTop) && composerTop > topEdge ? Math.round(composerTop) : vh;

  const midpoint = topEdge + (composer - topEdge) / 2;
  const desiredTop = midpoint - LAUNCHER.size / 2;
  const topLow = Math.min(topEdge + 64, Math.max(8, vh - LAUNCHER.size - 8));
  const topHigh = Math.max(topLow, Math.min(composer - LAUNCHER.size - 18, vh - LAUNCHER.size - 8));
  const anchored = clampBallPosition({
    left: leftEdge + LAUNCHER.inset,
    top: clamp(desiredTop, topLow, topHigh),
    viewportWidth: vw,
    viewportHeight: vh,
  });
  const buttonLeft = ball ? clampBallPosition({ ...ball, viewportWidth: vw, viewportHeight: vh }).left : anchored.left;
  const buttonTop = ball ? clampBallPosition({ ...ball, viewportWidth: vw, viewportHeight: vh }).top : anchored.top;

  const spaceRight = vw - (buttonLeft + LAUNCHER.size + LAUNCHER.gap) - LAUNCHER.edge;
  const spaceLeft = buttonLeft - LAUNCHER.gap - LAUNCHER.edge;
  let panelLeft;
  let panelWidth;
  if (spaceRight >= spaceLeft) {
    panelLeft = buttonLeft + LAUNCHER.size + LAUNCHER.gap;
    panelWidth = Math.round(Math.min(LAUNCHER.maxWidth, Math.max(120, spaceRight)));
    panelLeft = Math.min(panelLeft, Math.max(LAUNCHER.edge, vw - LAUNCHER.edge - panelWidth));
  } else {
    panelWidth = Math.round(Math.min(LAUNCHER.maxWidth, Math.max(120, spaceLeft)));
    panelLeft = Math.max(LAUNCHER.edge, buttonLeft - LAUNCHER.gap - panelWidth);
    panelLeft = Math.min(panelLeft, Math.max(LAUNCHER.edge, vw - LAUNCHER.edge - panelWidth));
  }
  const panelMaxTop = Math.max(8, vh - LAUNCHER.edge - 260);
  const panelMinTop = Math.min(Math.max(8, topEdge + 12), panelMaxTop);
  const panelTop = Math.round(clamp(buttonTop - 104, panelMinTop, panelMaxTop));
  const panelMaxHeight = Math.round(Math.max(120, vh - panelTop - LAUNCHER.edge));
  return {
    buttonLeft,
    buttonTop,
    panelLeft,
    panelTop,
    panelWidth,
    panelMaxHeight,
    columns: columnsForWidth(panelWidth),
  };
}

const STYLE_CACHE = new Map();

function buildStyles(cssText) {
  return String(cssText || '').replace(/\{\{prefix\}\}/g, 'dsh-sql');
}

function createPlugin(React, stylesText) {
  const h = React.createElement;
  const {
    useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo,
  } = React;
  const css = buildStyles(stylesText);
  const PANEL_ID = 'dsh-skill-quick-launcher-panel';
  const EMPTY_CATALOG = Object.freeze({ sid: null, status: 'idle', items: [], error: '' });

  function SkillIcon({ name, size = 22, strokeWidth = 1.8 }) {
    const content = ICON_CONTENT[name] || ICON_CONTENT.generic;
    return h('svg', {
      className: 'dsh-sql-icon',
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': 'true',
      focusable: 'false',
      dangerouslySetInnerHTML: { __html: content },
    });
  }

  function createCatalogManager(ctx) {
    let generation = 0;
    const listeners = new Set();
    return {
      async fetch(sessionId, signal) {
        const startedAt = generation;
        const sessions = ctx.sessions;
        const skills = ctx.remote.skills;
        if (typeof sessions.binding === 'function' && sessions.binding(sessionId) === undefined) {
          throw new Error(`会话尚未保留：${sessionId}`);
        }
        if (typeof sessions.subagentAddress === 'function' && sessions.subagentAddress(sessionId) !== undefined) {
          return [];
        }
        const raw = await sessions.using(sessionId, { source: 'skillCatalog', signal }, async reference => {
          if (signal?.aborted) throw makeAbortError();
          const state = reference.binding.session.getSnapshot();
          if (state.openState !== 'open') {
            throw state.openError ?? new Error(`会话尚未打开：${sessionId}`);
          }
          const result = await skills.list({ sessionId }, signal);
          if (signal?.aborted) throw makeAbortError();
          return extractCatalog(result);
        });
        if (signal?.aborted || startedAt !== generation) throw makeAbortError();
        return raw;
      },
      invalidate() {
        generation += 1;
        for (const listener of [...listeners]) {
          try { listener(); } catch (error) { console.error('[skill-quick-launcher] cache listener failed', error); }
        }
      },
      subscribe(listener) {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
      dispose() {
        generation += 1;
        listeners.clear();
      },
    };
  }

  function resolveAnchors() {
    const frame = document.querySelector('[data-shell-overlay]')?.parentElement ?? null;
    const card = document.querySelector('[data-composer-card]');
    let center = null;
    if (frame && card) {
      for (const child of frame.children) {
        if (child.contains(card)) { center = child; break; }
      }
    }
    return { frame, card, center };
  }

  function readSavedBall() {
    try {
      const saved = JSON.parse(window.localStorage.getItem(BALL_STORAGE_KEY) || 'null');
      if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
        return { left: saved.left, top: saved.top };
      }
    } catch {
      // Storage may be unavailable or contain an older/invalid value; fall back to the anchored position.
    }
    return null;
  }

  function saveBallPosition(position) {
    try {
      window.localStorage.setItem(BALL_STORAGE_KEY, JSON.stringify({ left: position.left, top: position.top }));
    } catch (error) {
      console.warn('[skill-quick-launcher] could not save ball position', error);
    }
  }

  function measureLayout(ball = readSavedBall()) {
    const centerRect = resolveAnchors().center?.getBoundingClientRect();
    const cardRect = document.querySelector('[data-composer-card]')?.getBoundingClientRect();
    return computeLauncherLayout({
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      centerLeft: centerRect && centerRect.width > 0 ? centerRect.left : undefined,
      centerTop: centerRect && centerRect.height > 0 ? centerRect.top : undefined,
      composerTop: cardRect && cardRect.height > 0 ? cardRect.top : window.innerHeight,
      ball,
    });
  }

  function layoutsEqual(a, b) {
    return a.buttonLeft === b.buttonLeft && a.buttonTop === b.buttonTop
      && a.panelLeft === b.panelLeft && a.panelTop === b.panelTop
      && a.panelWidth === b.panelWidth && a.panelMaxHeight === b.panelMaxHeight
      && a.columns === b.columns;
  }

  function focusComposer() {
    const inputs = document.querySelectorAll('[data-composer-card] [data-composer-input]');
    for (const input of inputs) {
      const rect = input.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        input.focus({ preventScroll: true });
        return;
      }
    }
  }

  function SkillLauncher(props) {
    const { sessionId, inputActions, useDocumentPortal, useInput } = props;
    const Portal = useDocumentPortal();
    const input = useInput(state => state);
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [catalog, setCatalog] = useState(EMPTY_CATALOG);
    const [hoveredName, setHoveredName] = useState(null);
    const [focusedName, setFocusedName] = useState(null);
    const [notice, setNotice] = useState('');
    const [refreshKey, setRefreshKey] = useState(0);
    const [initialBall] = useState(readSavedBall);
    const [layout, setLayout] = useState(() => measureLayout(initialBall));
    const [dragging, setDragging] = useState(false);
    const cacheRef = useRef(new Map());
    const requestRef = useRef(null);
    const buttonRef = useRef(null);
    const panelRef = useRef(null);
    const searchRef = useRef(null);
    const sessionRef = useRef(sessionId);
    const ballRef = useRef(initialBall);
    const dragRef = useRef(null);
    const suppressClickRef = useRef(false);
    const suppressTimerRef = useRef(0);

    const closePanel = useCallback(restoreButtonFocus => {
      setOpen(false);
      setQuery('');
      setHoveredName(null);
      setFocusedName(null);
      setNotice('');
      if (restoreButtonFocus) requestAnimationFrame(() => buttonRef.current?.focus({ preventScroll: true }));
    }, []);

    // Anchor geometry: fixed coordinates in the viewport, recalculated only
    // when the conversation column, composer or viewport changes.
    useEffect(() => {
      let raf = 0;
      const schedule = () => {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(() => setLayout(previous => {
          const next = measureLayout(ballRef.current);
            return layoutsEqual(previous, next) ? previous : next;
          }));
      };
      schedule();
      window.addEventListener('resize', schedule);
      let observer;
      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(schedule);
        const anchors = resolveAnchors();
        for (const node of [anchors.frame, anchors.center, anchors.card]) if (node) observer.observe(node);
      }
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', schedule);
        observer?.disconnect();
      };
    }, []);

    useEffect(() => () => {
      requestRef.current?.abort();
      requestRef.current = null;
      window.clearTimeout(suppressTimerRef.current);
    }, []);

    useEffect(() => manager.subscribe(() => {
      cacheRef.current.clear();
      setRefreshKey(value => value + 1);
    }), [manager]);

    useEffect(() => {
      if (sessionRef.current === sessionId) return;
      sessionRef.current = sessionId;
      requestRef.current?.abort();
      requestRef.current = null;
      closePanel(false);
      setCatalog(EMPTY_CATALOG);
    }, [sessionId, closePanel]);

    useEffect(() => {
      if (!open) return undefined;
      requestRef.current?.abort();
      const controller = new AbortController();
      requestRef.current = controller;
      const cached = cacheRef.current.get(sessionId);
      setCatalog({ sid: sessionId, status: 'loading', items: cached ?? [], error: '' });
      manager.fetch(sessionId, controller.signal).then(items => {
        if (controller.signal.aborted) return;
        cacheRef.current.set(sessionId, items);
        setCatalog({ sid: sessionId, status: 'ready', items, error: '' });
      }).catch(error => {
        if (controller.signal.aborted || isAbortError(error)) return;
        setCatalog({ sid: sessionId, status: 'error', items: [], error: String(error?.message || error) });
      });
      return () => {
        controller.abort();
        if (requestRef.current === controller) requestRef.current = null;
      };
    }, [open, sessionId, refreshKey, manager]);

    useEffect(() => {
      if (!open) return undefined;
      const id = requestAnimationFrame(() => {
        searchRef.current?.focus({ preventScroll: true });
      });
      return () => cancelAnimationFrame(id);
    }, [open]);

    useEffect(() => {
      if (!open) return undefined;
      const onPointerDown = event => {
        const target = event.target;
        if (buttonRef.current?.contains(target) || panelRef.current?.contains(target)) return;
        closePanel(false);
      };
      const onKeyDown = event => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        closePanel(true);
      };
      document.addEventListener('pointerdown', onPointerDown, true);
      document.addEventListener('keydown', onKeyDown, true);
      return () => {
        document.removeEventListener('pointerdown', onPointerDown, true);
        document.removeEventListener('keydown', onKeyDown, true);
      };
    }, [open, closePanel]);

    const items = catalog.sid === sessionId && Array.isArray(catalog.items) ? catalog.items : [];
    const visible = useMemo(() => filterSkills(items, query), [items, query]);
    const activeItem = useMemo(() => visible.find(item => item.name === (hoveredName || focusedName)) || null, [visible, hoveredName, focusedName]);
    const isBusy = isInputBusy(input);
    const loading = catalog.status === 'idle' || catalog.status === 'loading';
    const trimmedQuery = normalizeQuery(query);

    const chooseSkill = item => {
      if (!item || isInputBusy(input)) return;
      let success = false;
      let localNotice = '';
      try {
        if ((input.occurrences?.length ?? 0) > 0) {
          const span = inputActions.captureInsertion();
          const verdict = validateInsertion(input, span);
          if (verdict === 'busy') return;
          if (verdict === 'selection') localNotice = '请先取消选中的文字，再点一次';
          else if (verdict === 'inside-reference') localNotice = '请把光标移到引用之外再试';
          else if (verdict === 'stale') localNotice = '草稿刚刚变化，请再点一次';
          else {
            const before = input.draft.slice(0, span.start);
            const inserted = inputActions.insertText(`${insertionPrefix(before)}/${item.name} `, span);
            if (!inserted) localNotice = '草稿刚刚变化，请再点一次';
            else success = true;
          }
        } else {
          inputActions.setDraft(plainDraftWithSkill(input.draft, item.name));
          success = true;
        }
        if (success) inputActions.persistDraft?.();
      } catch (error) {
        console.error('[skill-quick-launcher] draft insertion failed', error);
        success = false;
        localNotice = '草稿刚刚变化，请再点一次';
      }
      if (!success) {
        setNotice(localNotice || '草稿刚刚变化，请再点一次');
        return;
      }
      closePanel(false);
      requestAnimationFrame(focusComposer);
    };

    const suppressNextClick = () => {
      suppressClickRef.current = true;
      window.clearTimeout(suppressTimerRef.current);
      suppressTimerRef.current = window.setTimeout(() => { suppressClickRef.current = false; }, 300);
    };

    const onBallPointerDown = event => {
      if (event.button !== 0 || event.isPrimary === false || dragRef.current) return;
      window.clearTimeout(suppressTimerRef.current);
      suppressClickRef.current = false;
      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        originLeft: layout.buttonLeft,
        originTop: layout.buttonTop,
        moved: false,
      };
      try {
        event.currentTarget.setPointerCapture?.(event.pointerId);
      } catch {
        // Window-level pointer events still arrive without capture.
      }
    };

    const onBallPointerMove = event => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (!drag.moved) {
        if (Math.hypot(dx, dy) < LAUNCHER.dragThreshold) return;
        drag.moved = true;
        setDragging(true);
      }
      if (event.cancelable) event.preventDefault();
      const next = clampBallPosition({
        left: drag.originLeft + dx,
        top: drag.originTop + dy,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
      });
      ballRef.current = next;
      setLayout(previous => {
        const measured = measureLayout(next);
        return layoutsEqual(previous, measured) ? previous : measured;
      });
    };

    const finishBallDrag = event => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      dragRef.current = null;
      try {
        if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Capture can already be released when the pointer is cancelled.
      }
      if (!drag.moved) return;
      setDragging(false);
      suppressNextClick();
      saveBallPosition(ballRef.current);
    };

    const onQueryChange = value => {
      setQuery(value);
      setHoveredName(null);
      setFocusedName(null);
      setNotice('');
    };

    let footerContent;
    if (isBusy) {
      footerContent = h('div', { className: 'dsh-sql-footer-message dsh-sql-footer-warn' }, '输入框正在处理，稍后再试');
    } else if (notice) {
      footerContent = h('div', { className: 'dsh-sql-footer-message dsh-sql-footer-warn', role: 'status' }, notice);
    } else if (activeItem) {
      footerContent = h(React.Fragment, null,
        h('div', { className: 'dsh-sql-footer-name', title: `/${activeItem.name}` }, `/${activeItem.name}`),
        h('div', { className: 'dsh-sql-footer-desc', title: activeItem.description }, activeItem.description),
      );
    } else {
      footerContent = h('div', { className: 'dsh-sql-footer-message dsh-sql-footer-hint' }, '悬停查看用途，点击填入');
    }

    let bodyContent;
    if (catalog.status === 'error') {
      bodyContent = h('div', { className: 'dsh-sql-state dsh-sql-state-error', role: 'alert', title: catalog.error },
        h('div', { className: 'dsh-sql-state-icon' }, h(SkillIcon, { name: 'generic', size: 24 })),
        h('div', { className: 'dsh-sql-state-title' }, '读取技能目录失败'),
        h('button', { type: 'button', className: 'dsh-sql-retry', onClick: () => setRefreshKey(value => value + 1) }, '重试'),
      );
    } else if (items.length === 0 && loading) {
      bodyContent = h('div', { className: 'dsh-sql-state', role: 'status', 'aria-busy': 'true' },
        h('span', { className: 'dsh-sql-spinner', 'aria-hidden': 'true' }),
        h('div', { className: 'dsh-sql-state-title' }, '正在读取技能…'),
      );
    } else if (items.length === 0) {
      bodyContent = h('div', { className: 'dsh-sql-state', role: 'status' },
        h('div', { className: 'dsh-sql-state-icon' }, h(SkillIcon, { name: 'generic', size: 24 })),
        h('div', { className: 'dsh-sql-state-title' }, '当前没有可用技能'),
      );
    } else if (visible.length === 0) {
      bodyContent = h('div', { className: 'dsh-sql-state', role: 'status' }, '没有匹配的技能');
    } else {
      bodyContent = h('div', {
        className: 'dsh-sql-grid',
        role: 'group',
        'aria-label': '可用技能',
        style: { '--dsh-sql-cols': String(layout.columns) },
        onMouseLeave: () => setHoveredName(null),
      }, visible.map(item => h('button', {
        key: item.name,
        type: 'button',
        className: 'dsh-sql-item',
        disabled: isBusy,
        'aria-label': `${item.name}：${item.description}`,
        title: undefined,
        onMouseEnter: () => { setHoveredName(item.name); setNotice(''); },
        onFocus: () => { setFocusedName(item.name); setNotice(''); },
        onBlur: () => setFocusedName(name => (name === item.name ? null : name)),
        onClick: () => chooseSkill(item),
      }, h(SkillIcon, { name: item.icon, size: 22 }))));
    }

    const panel = open ? h('section', {
      id: PANEL_ID,
      ref: panelRef,
      className: 'dsh-sql-panel',
      role: 'dialog',
      'aria-label': '技能快捷栏',
      'aria-modal': 'false',
      'aria-busy': loading,
      style: {
        left: `${layout.panelLeft}px`,
        top: `${layout.panelTop}px`,
        width: `${layout.panelWidth}px`,
        maxHeight: `${layout.panelMaxHeight}px`,
      },
    },
      h('div', { className: 'dsh-sql-search' },
        h('span', { className: 'dsh-sql-search-icon', 'aria-hidden': 'true' },
          h('svg', { viewBox: '0 0 24 24', width: 16, height: 16, fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' }, h('circle', { cx: 10.5, cy: 10.5, r: 6.5 }), h('path', { d: 'M15.5 15.5L21 21' }))),
        h('input', {
          ref: searchRef,
          className: 'dsh-sql-input',
          type: 'search',
          value: query,
          placeholder: '搜索技能',
          'aria-label': '搜索技能',
          autoComplete: 'off',
          spellCheck: false,
          onChange: event => onQueryChange(event.target.value),
          onKeyDown: event => {
            if (event.key === 'Escape') event.stopPropagation();
          },
        }),
        query.length > 0 ? h('button', {
          type: 'button',
          className: 'dsh-sql-clear',
          'aria-label': '清除搜索',
          title: '清除搜索',
          onClick: () => { onQueryChange(''); requestAnimationFrame(() => searchRef.current?.focus()); },
        }, '×') : null,
      ),
      h('div', { className: 'dsh-sql-body' }, bodyContent),
      h('div', { className: 'dsh-sql-footer', 'aria-live': 'polite' }, footerContent),
    ) : null;

    return h(Portal, null,
      h('div', { className: 'dsh-sql-root' },
        h('button', {
          ref: buttonRef,
          type: 'button',
          className: `dsh-sql-launcher${open ? ' dsh-sql-launcher-open' : ''}${dragging ? ' dsh-sql-launcher-dragging' : ''}`,
          style: { left: `${layout.buttonLeft}px`, top: `${layout.buttonTop}px` },
          'aria-label': '技能快捷栏悬浮球：点击打开或收起，按住拖动',
          'aria-expanded': open,
          'aria-haspopup': 'dialog',
          'aria-controls': PANEL_ID,
          title: dragging ? '正在移动技能悬浮球' : `${open ? '收起技能快捷栏' : '打开技能快捷栏'} · 按住可拖动`,
          onPointerDown: onBallPointerDown,
          onPointerMove: onBallPointerMove,
          onPointerUp: finishBallDrag,
          onPointerCancel: finishBallDrag,
          onClick: event => {
            if (suppressClickRef.current) {
              suppressClickRef.current = false;
              event.preventDefault();
              return;
            }
            if (open) closePanel(false); else setOpen(true);
          },
        }, h(SkillIcon, { name: 'generic', size: 20, strokeWidth: 1.9 })),
        panel,
      ),
    );
  }

  class LauncherBoundary extends React.Component {
    constructor(props) {
      super(props);
      this.state = { failed: false };
    }
    static getDerivedStateFromError() {
      return { failed: true };
    }
    componentDidCatch(error) {
      console.error('[skill-quick-launcher] interface error', error);
    }
    render() {
      return this.state.failed ? null : this.props.children;
    }
  }

  let manager = null;
  function LauncherSlot(props) {
    return h(LauncherBoundary, null, h(SkillLauncher, props));
  }

  const plugin = {
    name: 'dsh-skill-quick-launcher',
    inject: ['slots', 'sessions', 'remote', 'remote.skills'],
    apply(ctx) {
      manager = createCatalogManager(ctx);
      ctx.effect(() => {
        const style = document.createElement('style');
        style.id = 'dsh-skill-quick-launcher-style';
        style.textContent = css;
        document.head.appendChild(style);
        return () => {
          style.remove();
          manager?.dispose();
        };
      }, 'skill-quick-launcher: styles');
      ctx.effect(() => {
        const offPreset = ctx.remote.$on('agent-preset/selected', () => manager.invalidate());
        const offPlugins = ctx.remote.$on('plugin-manager/changed', () => manager.invalidate());
        const offReset = ctx.on('connection/reset', () => manager.invalidate());
        return () => {
          offPreset?.();
          offPlugins?.();
          offReset?.();
        };
      }, 'skill-quick-launcher: catalog invalidation');
      ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
        name: 'conversation.input.left',
        id: 'skill-quick-launcher',
        order: 80,
      }, LauncherSlot));
    },
  };
  return plugin;
}

module.exports = {
  KNOWN_SKILLS,
  ICON_CONTENT,
  firstSentence,
  getSkillMeta,
  describeSkill,
  normalizeQuery,
  sortSkills,
  filterSkills,
  extractCatalog,
  isAbortError,
  isInputBusy,
  plainDraftWithSkill,
  insertionPrefix,
  validateInsertion,
  LAUNCHER,
  clampBallPosition,
  computeLauncherLayout,
  createPlugin,
};
