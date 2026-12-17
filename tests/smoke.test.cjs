const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');

let nextResponse = { status: 200, text: '[]' };
let lastRequest = null;
const originalLoad = Module._load;
class StubBase { constructor() {} }
let openedModals = [];
class MockModal extends StubBase {
  constructor(app) {
    super();
    this.app = app;
    this.contentEl = null;
    this.isOpen = false;
  }
  open() {
    this.isOpen = true;
    openedModals.push(this);
    if (this.contentEl && typeof this.onOpen === 'function') this.onOpen();
  }
  close() {
    this.isOpen = false;
    if (typeof this.onClose === 'function') this.onClose();
  }
}
Module._load = function (request, parent, isMain) {
  if (request === 'obsidian') {
    return {
      Plugin: StubBase,
      ItemView: StubBase,
      PluginSettingTab: StubBase,
      Setting: StubBase,
      Modal: MockModal,
      FuzzySuggestModal: StubBase,
      Notice: StubBase,
      TFile: StubBase,
      normalizePath: value => String(value).replace(/\\/g, '/').replace(/\/+/g, '/'),
      requestUrl: async options => {
        lastRequest = options;
        return nextResponse;
      },
    };
  }
  return originalLoad.call(this, request, parent, isMain);
};

const Plugin = require('../main.js');
Module._load = originalLoad;
const {
  localDateString,
  parseLocalDate,
  startOfIsoWeek,
  getIsoWeek,
  toLocalIsoWithOffset,
  shiftIsoDateTime,
  taskIncludesDate,
  solarToLunar,
  solarTermDay,
  solarTermName,
  lunarDayLabel,
  formatRepeatRule,
  hashText,
  hasUnsupportedNoteMarkdown,
  wikilinksToObsidianUri,
  obsidianUriToWikilinks,
  sanitizeProjectColor,
  normalizeTaskTags,
  resolveSummaryDateRange,
  taskMatchesSummaryRange,
  compactProjectForCache,
  compactTaskForCache,
  DidaApiClient,
  DidaCalendarView,
  DayTasksModal,
} = Plugin.__test;

assert.equal(getIsoWeek(new Date(2026, 2, 30)).key, '2026-W14');
assert.equal(getIsoWeek(new Date(2027, 0, 1)).key, '2026-W53');
assert.equal(localDateString(startOfIsoWeek(new Date(2026, 11, 3))), '2026-11-30');
assert.equal(localDateString(parseLocalDate('2026-12-03T23:30:00-08:00')), '2026-12-03');
assert.match(toLocalIsoWithOffset('2026-12-03', '14:30'), /^2026-12-03T14:30:00[+-]\d{2}:\d{2}$/);
assert.equal(localDateString(parseLocalDate(shiftIsoDateTime('2026-12-03T14:30:00-08:00', 2))), '2026-12-05');
assert.equal(taskIncludesDate({ startDate: '2026-12-03T09:00:00+08:00', dueDate: '2026-12-05T17:00:00+08:00' }, '2026-12-04'), true);
assert.equal(taskIncludesDate({ startDate: '2026-12-03T09:00:00+08:00', dueDate: '2026-12-05T17:00:00+08:00' }, '2026-12-06'), false);
// 农历 / 节气 / 节日：以 2026 年 12 月滴答日历月视图截图为基准。
assert.equal(lunarDayLabel(new Date(2026, 11, 4)).text, '廿六');
assert.equal(lunarDayLabel(new Date(2026, 11, 6)).text, '廿八');
assert.equal(lunarDayLabel(new Date(2026, 11, 7)).text, '大雪');
assert.equal(lunarDayLabel(new Date(2026, 11, 7)).type, 'term');
assert.equal(lunarDayLabel(new Date(2026, 11, 8)).text, '三十');
assert.equal(lunarDayLabel(new Date(2026, 11, 9)).text, '冬月');
assert.equal(lunarDayLabel(new Date(2026, 11, 9)).type, 'month');
assert.equal(lunarDayLabel(new Date(2026, 11, 22)).text, '冬至');
assert.equal(lunarDayLabel(new Date(2026, 11, 24)).text, '平安夜');
assert.equal(lunarDayLabel(new Date(2026, 11, 25)).text, '圣诞节');
assert.equal(lunarDayLabel(new Date(2027, 0, 1)).text, '元旦');
assert.equal(lunarDayLabel(new Date(2026, 1, 17)).text, '春节');
assert.equal(lunarDayLabel(new Date(2026, 8, 25)).text, '中秋节');
assert.equal(lunarDayLabel(new Date(2025, 0, 29)).text, '春节');
assert.equal(solarTermDay(2026, 23), 7);
assert.equal(solarTermDay(2026, 24), 22);
assert.equal(solarTermName(new Date(2026, 3, 5)), '清明');
assert.deepEqual(solarToLunar(new Date(2025, 6, 25)), { year: 2025, month: 6, day: 1, isLeap: true });
assert.deepEqual(solarToLunar(new Date(2026, 11, 9)), { year: 2026, month: 11, day: 1, isLeap: false });
assert.equal(formatRepeatRule('RRULE:FREQ=DAILY;INTERVAL=1'), '每天');
assert.equal(formatRepeatRule('RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR'), '每周（周一、三、五）');
assert.equal(formatRepeatRule('RRULE:FREQ=MONTHLY;BYMONTHDAY=15'), '每月（每月15日）');
assert.equal(formatRepeatRule('RRULE:FREQ=FORTNIGHTLY'), 'RRULE:FREQ=FORTNIGHTLY');
assert.equal(hashText('a\r\nb'), hashText('a\nb'));
assert.deepEqual(hasUnsupportedNoteMarkdown('普通段落\n- 列表'), []);
assert.deepEqual(hasUnsupportedNoteMarkdown('[[双链]]'), []);
assert.deepEqual(hasUnsupportedNoteMarkdown('![[图片.png]]'), ['Obsidian 本地嵌入']);
assert.deepEqual(hasUnsupportedNoteMarkdown('[[双链]] 和 ![[图片.png]]'), ['Obsidian 本地嵌入']);
assert.deepEqual(hasUnsupportedNoteMarkdown('![截图](https://img.example.com/a.png)'), []);
assert.ok(hasUnsupportedNoteMarkdown('![截图](attachments/a.png)').length > 0);
assert.deepEqual(hasUnsupportedNoteMarkdown('---\ntitle: hi\n---\n正文\n```js\n1+1\n```'), []);
assert.deepEqual(hasUnsupportedNoteMarkdown('<% tp.date.now() %>'), ['Templater 语法']);

// Wikilink <-> Obsidian URI conversion is reversible, ignores embeds & code, and scopes to current vault.
const sampleMd = '完成[[beayy体验]]和[[目录/计划 (2)|别名]]以及[[笔记#总结]]，保留`[[行内代码]]`和\n```\n[[代码块]]\n```\n以及![[本地图.png]]';
const sampleUri = wikilinksToObsidianUri(sampleMd, 'ajiang');
assert.match(sampleUri, /\[beayy体验\]\(obsidian:\/\/open\?vault=ajiang&file=beayy%E4%BD%93%E9%AA%8C\)/);
assert.match(sampleUri, /\[别名\]\(obsidian:\/\/open\?vault=ajiang&file=%E7%9B%AE%E5%BD%95%2F%E8%AE%A1%E5%88%92%20%282%29\)/);
assert.match(sampleUri, /\[笔记#总结\]\(obsidian:\/\/open\?vault=ajiang&file=%E7%AC%94%E8%AE%B0%23%E6%80%BB%E7%BB%93\)/);
assert.equal(sampleUri.includes('`[[行内代码]]`'), true, 'inline code wikilink is untouched');
assert.equal(sampleUri.includes('```\n[[代码块]]\n```'), true, 'fenced code block wikilink is untouched');
assert.equal(sampleUri.includes('![[本地图.png]]'), true, 'local embed is untouched');
assert.equal(obsidianUriToWikilinks(sampleUri, 'ajiang'), sampleMd, 'URI round-trips back to exact original wikilinks');
assert.equal(
  obsidianUriToWikilinks('[其他库](obsidian://open?vault=other&file=foo)', 'ajiang'),
  '[其他库](obsidian://open?vault=other&file=foo)',
  'links to another vault are left untouched'
);
assert.equal(sanitizeProjectColor('#F18181'), '#F18181');
assert.equal(sanitizeProjectColor('red; background:url(x)'), '');
assert.deepEqual(normalizeTaskTags('#工作, 复盘，重要 工作'), ['工作', '复盘', '重要']);
assert.deepEqual(normalizeTaskTags([' #A ', 'B', 'A', '']), ['A', 'B']);
const weekRange = resolveSummaryDateRange({ rangePreset: 'week' }, new Date(2026, 11, 7));
assert.equal(weekRange.startKey, '2026-12-07');
assert.equal(weekRange.endKey, '2026-12-13');
assert.equal(taskMatchesSummaryRange({ startDate: '2026-12-08', dueDate: '2026-12-08' }, '2026-12-07', '2026-12-13'), true);
assert.equal(taskMatchesSummaryRange({ completedTime: '2026-12-09T04:00:00.000+0000' }, '2026-12-07', '2026-12-13'), true);
assert.equal(taskMatchesSummaryRange({ startDate: '2026-12-20', dueDate: '2026-12-20' }, '2026-12-07', '2026-12-13'), false);

(async () => {
  const api = new DidaApiClient({
    settings: { region: 'dida365' },
    app: { secretStorage: { getSecret: () => 'dp_test-token' } },
  });

  // Official complete endpoint returns HTTP 200/201 with an empty body.
  nextResponse = { status: 200, text: '', get json() { throw new SyntaxError('Unexpected end of JSON input'); } };
  await api.completeTask({ projectId: 'project-1', id: 'task-1' });
  assert.equal(lastRequest.method, 'POST');
  assert.equal(lastRequest.body, undefined);
  assert.equal(lastRequest.url.endsWith('/project/project-1/task/task-1/complete'), true);

  // Task schedule, title, priority and recurrence are updated without losing task identity.
  nextResponse = { status: 200, text: '' };
  await api.updateTask({ projectId: 'project-1', id: 'task-1' }, {
    startDate: '2026-12-03T09:00:00+08:00', dueDate: '2026-12-03T10:00:00+08:00',
    isAllDay: false, timeZone: 'Asia/Shanghai', title: '更新标题', priority: 5,
    repeatFlag: 'RRULE:FREQ=WEEKLY;BYDAY=MO',
  });
  assert.equal(lastRequest.url.endsWith('/task/task-1'), true);
  let updateBody = JSON.parse(lastRequest.body);
  assert.equal(updateBody.id, 'task-1');
  assert.equal(updateBody.projectId, 'project-1');
  assert.equal(updateBody.title, '更新标题');
  assert.equal(updateBody.priority, 5);
  assert.equal(updateBody.repeatFlag, 'RRULE:FREQ=WEEKLY;BYDAY=MO');

  // Completed tasks are queried by project and local time range.
  nextResponse = { status: 200, text: '[{"id":"done-1","status":2}]' };
  const completed = await api.getCompletedTasks(['p1', 'p2'], '2026-12-01T00:00:00+08:00', '2026-12-07T23:59:00+08:00');
  assert.equal(completed.length, 1);
  assert.equal(lastRequest.url.endsWith('/task/completed'), true);
  const completedBody = JSON.parse(lastRequest.body);
  assert.deepEqual(completedBody.projectIds, ['p1', 'p2']);
  assert.equal(completedBody.startDate.startsWith('2026-12-01'), true);

  // NOTE filtering and read operations are isolated to the selected NOTE project.
  nextResponse = { status: 200, text: '[{"id":"note-1","title":"NOTE A","kind":"NOTE","content":"hello"}]' };
  const notes = await api.getNotes('note-project');
  assert.equal(notes[0].kind, 'NOTE');
  assert.equal(lastRequest.url.endsWith('/task/filter'), true);
  assert.deepEqual(JSON.parse(lastRequest.body).kind, ['NOTE']);
  assert.deepEqual(JSON.parse(lastRequest.body).projectIds, ['note-project']);

  // NOTE creation and updates use the stable task API surface with kind=NOTE.
  nextResponse = { status: 200, text: '{"id":"note-2","kind":"NOTE"}' };
  const createdNote = await api.createNote({ title: 'New note', projectId: 'note-project', content: 'Body' });
  assert.equal(createdNote.id, 'note-2');
  assert.equal(JSON.parse(lastRequest.body).kind, 'NOTE');
  nextResponse = { status: 200, text: '' };
  await api.updateNote({ id: 'note-2', projectId: 'note-project', title: 'New note' }, 'Updated body', 'Renamed note');
  assert.equal(lastRequest.url.endsWith('/task/note-2'), true);
  assert.equal(JSON.parse(lastRequest.body).title, 'Renamed note');
  assert.equal(JSON.parse(lastRequest.body).content, 'Updated body');
  assert.equal(JSON.parse(lastRequest.body).kind, 'NOTE');
  nextResponse = { status: 200, text: '[{"id":"note-2","title":"Renamed note","content":"Updated body"}]' };
  const verifiedNote = await api.verifyNoteUpdate('note-project', 'note-2', 'Renamed note', 'Updated body');
  assert.equal(verifiedNote.id, 'note-2');
  await assert.rejects(() => api.verifyNoteUpdate('note-project', 'note-2', 'Wrong title', 'Updated body'), /不一致/);

  const source = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8');
  assert.doesNotMatch(source, /vault\.delete\s*\(/, 'plugin must not delete user files');
  assert.match(source, /vault\.create\s*\(/, 'new imported NOTE and weekly report files may be created');
  assert.match(source, /lastSyncedHash/, 'NOTE sync records retain the last common content hash');
  assert.match(source, /lastSyncedTitle/, 'NOTE sync records retain the last common title');
  assert.match(source, /verifyNoteUpdate/, 'NOTE pushes are verified before advancing the sync baseline');
  assert.match(source, /本地与滴答笔记同时修改/, 'two-way NOTE conflicts are detected and preserved');
  assert.match(source, /buildRenamedNotePath/, 'remote NOTE title changes rename only the mapped file');
  assert.match(source, /records\.push\(record\)[\s\S]{0,300}saveSettings/, 'new NOTE path mappings are persisted immediately');
  assert.match(source, /hasUnsupportedNoteMarkdown/, 'unsupported Markdown blocks local-to-remote sync');
  assert.match(source, /dida:weekly-completed:start/, 'weekly archive only replaces its plugin-owned region');
  assert.match(source, /byProject/, 'weekly completed tasks are grouped by TickTick list');
  assert.match(source, /projectColor/, 'task display uses project-list color');
  assert.doesNotMatch(source, /renderSafetyFooter/, 'safety explanation footer is not rendered');
  assert.doesNotMatch(source, /renderMiniMonth/, 'mini calendar view has been removed');
  assert.match(source, /formatRepeatRule/, 'repeat rule is displayed');
  assert.match(source, /setSecret\(SECRET_KEY, token\)/, 'API token is stored under a fixed internal key');
  assert.match(source, /TOKEN_SETTINGS_URL/, 'token binding page link is present');
  assert.match(source, /attachTimeRangeCreation/, 'day/week drag-to-create interaction is wired');
  assert.match(source, /attachTaskDropTarget/, 'calendar date drop targets are wired');
  assert.match(source, /onLayoutReady/, 'startup background sync is deferred until workspace layout is ready');
  assert.match(source, /handleVaultRename/, 'vault rename updates taskNoteLinks and noteSyncRecords');
  assert.equal((source.match(/async refreshDescBaseline\s*\(/g) || []).length, 1, 'no duplicate refreshDescBaseline definition');
  assert.match(source, /class NotePickerModal extends FuzzySuggestModal/, 'linked note picker uses searchable FuzzySuggestModal');

  // CSS binds week/day time events to --dida-project-color and styles completed events, all-day bar, now-line and filter pills.
  const stylesSource = fs.readFileSync(path.join(__dirname, '..', 'styles.css'), 'utf8');
  assert.match(stylesSource, /\.dida-time-event\s*\{[^}]*var\(--dida-project-color/, 'time events use project list color');
  assert.match(stylesSource, /\.dida-time-event\.is-complete\s*\{/, 'completed time events have muted styling');
  assert.match(stylesSource, /\.dida-allday-chip\s*\{[^}]*var\(--dida-project-color/, 'all-day chips use project list color');
  assert.match(stylesSource, /\.dida-now-line\s*\{/, 'current-time indicator line is styled');
  assert.match(stylesSource, /\.dida-filter-pill/, 'project filter pills are styled');
  assert.match(stylesSource, /\.dida-sync-button\.is-syncing/, 'sync button loading animation is styled');

  // Cache compaction strips unused raw API metadata while preserving all rendered fields.
  const compactedProject = compactProjectForCache({ id: 'p1', name: '工作', color: '#34BAC5', kind: 'TASK', viewMode: 'list', groupId: 'g1', sortOrder: 123 });
  assert.deepEqual(compactedProject, { id: 'p1', name: '工作', color: '#34BAC5', kind: 'TASK', viewMode: 'list' });
  const compactedTask = compactTaskForCache({
    id: 't1', projectId: 'p1', title: '评审', desc: '', content: '正文',
    startDate: '2026-12-07T02:30:00.000+0000', dueDate: '2026-12-07T03:00:00.000+0000',
    isAllDay: false, priority: 3, tags: ['#工作', '复盘', '工作'],
    projectName: '工作', projectColor: '#34BAC5', _source: 'dida',
    etag: 'abc', etimestamp: 999, columnId: 'col1', focusSummaries: [1, 2], modifiedTime: '2026-12-07',
  });
  assert.equal(compactedTask.etag, undefined);
  assert.equal(compactedTask.focusSummaries, undefined);
  assert.equal(compactedTask.desc, undefined);
  assert.equal(compactedTask.content, '正文');
  assert.equal(compactedTask.projectColor, '#34BAC5');
  assert.deepEqual(compactedTask.tags, ['工作', '复盘']);

  // Helper mock DOM node to verify week/day view rendering applies list colors and multi-task slots.
  function createMockEl(tag = 'div', opts = {}) {
    const props = new Map();
    const classes = new Set(String(opts.cls || '').split(/\s+/).filter(Boolean));
    const listeners = new Map();
    const el = {
      tagName: tag.toUpperCase(),
      textContent: opts.text ?? '',
      children: [],
      dataset: {},
      style: {
        setProperty: (k, v) => props.set(k, v),
        getPropertyValue: k => props.get(k) || '',
      },
      classList: { contains: c => classes.has(c) },
      get className() { return [...classes].join(' '); },
      set className(v) { classes.clear(); String(v || '').split(/\s+/).filter(Boolean).forEach(c => classes.add(c)); },
      addClass(c) { String(c || '').split(/\s+/).filter(Boolean).forEach(x => classes.add(x)); },
      removeClass(c) { classes.delete(c); },
      toggleClass(c, force) { force ? classes.add(c) : classes.delete(c); },
      setAttribute() {},
      setText(t) { this.textContent = String(t ?? ''); },
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, []);
        listeners.get(type).push(fn);
      },
      dispatch(type, event = { stopPropagation() {}, preventDefault() {}, target: null }) {
        event.target = event.target || el;
        for (const fn of listeners.get(type) || []) fn(event);
      },
      empty() { this.children = []; },
      contains(target) { return target === this || this.children.some(child => child.contains(target)); },
      createEl(childTag, childOpts = {}) { const c = createMockEl(childTag, childOpts); this.children.push(c); return c; },
      createDiv(childOpts = {}) { return this.createEl('div', childOpts); },
      createSpan(childOpts = {}) { return this.createEl('span', childOpts); },
    };
    return el;
  }
  function findAllByClass(root, cls) {
    const out = [];
    const walk = node => {
      if (node.classList.contains(cls)) out.push(node);
      for (const child of node.children) walk(child);
    };
    walk(root);
    return out;
  }

  // Test plugin indexing, week/day project colors, and non-blocking startup deferral.
  let savedDataPayload = null;
  const mockFiles = new Map();
  let layoutReadyCb = null;
  let requestCount = 0;
  const prevRequestUrl = Plugin.__test.DidaApiClient.prototype.request;
  Plugin.__test.DidaApiClient.prototype.request = async function () {
    requestCount++;
    return [];
  };
  try {
    const plugin = new Plugin();
    plugin.manifest = { id: 'dida-calendar', dir: '.obsidian/plugins/dida-calendar' };
    plugin.app = {
      secretStorage: { getSecret: () => 'dp_test-token' },
      workspace: { onLayoutReady: cb => { layoutReadyCb = cb; } },
      vault: {
        adapter: {
          exists: async p => mockFiles.has(p),
          read: async p => mockFiles.get(p),
          write: async (p, content) => { mockFiles.set(p, content); },
        },
      },
    };
    plugin.loadData = async () => ({
      selectedView: 'week',
      noteSyncProjectId: 'note-p',
      noteAutoSyncOnStartup: true,
      cachedProjects: [
        { id: 'p-teal', name: '工作', color: '#34BAC5', kind: 'TASK' },
        { id: 'p-red', name: '紧急', color: '#EF2D24', kind: 'TASK' },
      ],
      cachedTasks: [
        {
          id: 'task-a', projectId: 'p-teal', title: '任务A',
          startDate: toLocalIsoWithOffset('2026-12-07', '10:30'),
          dueDate: toLocalIsoWithOffset('2026-12-07', '11:00'),
          isAllDay: false, status: 0, projectColor: '#000000',
        },
        {
          id: 'task-b', projectId: 'p-red', title: '任务B',
          startDate: toLocalIsoWithOffset('2026-12-07', '10:45'),
          dueDate: toLocalIsoWithOffset('2026-12-07', '11:15'),
          isAllDay: false, status: 0, projectColor: '#EF2D24',
        },
        {
          id: 'task-done', projectId: 'p-teal', title: '已完成任务',
          startDate: toLocalIsoWithOffset('2026-12-07', '15:00'),
          dueDate: toLocalIsoWithOffset('2026-12-07', '15:30'),
          isAllDay: false, status: 2, completed: true, projectColor: '#34BAC5',
        },
        {
          id: 'task-allday', projectId: 'p-red', title: '全天任务',
          startDate: '2026-12-07', dueDate: '2026-12-07',
          isAllDay: true, status: 0, priority: 5, tags: ['重要', '复盘'], projectColor: '#EF2D24',
        },
      ],
      taskNoteLinks: { 'task-a': { path: 'old/note.md', title: 'note' } },
      noteSyncRecords: [{ noteId: 'n1', projectId: 'note-p', path: 'old/note.md', lastSyncedHash: '1', lastSyncedTitle: 'note' }],
    });
    plugin.saveData = async data => { savedDataPayload = data; };
    plugin.registerView = () => {};
    plugin.registerEvent = () => {};
    plugin.addSettingTab = () => {};
    plugin.addRibbonIcon = () => {};
    plugin.addCommand = () => {};
    plugin.addStatusBarItem = () => createMockEl('div');
    plugin.registerInterval = () => {};

    await plugin.onload();
    // onload must NOT launch remote sync before workspace.onLayoutReady fires.
    assert.equal(requestCount, 0, 'onload must defer remote sync until onLayoutReady');
    assert.equal(typeof layoutReadyCb, 'function');

    // Clean-settings startup must also defer reading cache.json out of onload().
    let cacheReadDuringOnload = 0;
    const coldPlugin = new Plugin();
    coldPlugin.manifest = { id: 'dida-calendar', dir: '.obsidian/plugins/dida-calendar' };
    coldPlugin.app = {
      secretStorage: { getSecret: () => '' },
      workspace: { onLayoutReady: () => {} },
      vault: {
        adapter: {
          exists: async () => true,
          read: async () => { cacheReadDuringOnload++; return '{"v":2,"payloadHash":"abc","cachedProjects":[],"cachedTasks":[]}'; },
          write: async () => {},
        },
      },
    };
    coldPlugin.loadData = async () => ({ selectedView: 'month' });
    coldPlugin.saveData = async () => {};
    coldPlugin.registerView = () => {};
    coldPlugin.registerEvent = () => {};
    coldPlugin.addSettingTab = () => {};
    coldPlugin.addRibbonIcon = () => {};
    coldPlugin.addCommand = () => {};
    coldPlugin.addStatusBarItem = () => createMockEl('div');
    coldPlugin.registerInterval = () => {};
    await coldPlugin.onload();
    assert.equal(cacheReadDuringOnload, 0, 'onload must not read cache.json during plugin load');
    await coldPlugin.ensureCacheLoaded();
    assert.equal(cacheReadDuringOnload, 1, 'ensureCacheLoaded reads cache.json on demand');

    // Legacy 'mini' saved view safely falls back to 'month'.
    plugin.settings.selectedView = 'mini';
    const fallbackView = new DidaCalendarView({}, plugin);
    assert.equal(fallbackView.mode, 'month', 'legacy mini view falls back to month');
    plugin.settings.selectedView = 'week';

    // Week view renders BOTH tasks in 10:30 slot with live project colors, mutes completed tasks, and renders all-day strip.
    const view = new DidaCalendarView({}, plugin);
    view.app = plugin.app;
    view.selectedDate = parseLocalDate('2026-12-07');
    view.displayDate = parseLocalDate('2026-12-07');

    const weekHost = createMockEl('div');
    view.renderWeek(weekHost);
    const weekEvents = findAllByClass(weekHost, 'dida-time-event');
    assert.equal(weekEvents.length, 3, 'week view renders all timed tasks including same-slot tasks');
    const eventTitle = el => findAllByClass(el, 'dida-time-event-title')[0]?.textContent;
    const weekA = weekEvents.find(el => eventTitle(el) === '任务A');
    const weekB = weekEvents.find(el => eventTitle(el) === '任务B');
    const weekDone = weekEvents.find(el => eventTitle(el) === '已完成任务');
    assert.equal(weekA.style.getPropertyValue('--dida-project-color'), '#34BAC5', 'week view prefers latest project color');
    assert.equal(weekB.style.getPropertyValue('--dida-project-color'), '#EF2D24', 'week view applies second project color');
    assert.equal(weekDone.classList.contains('is-complete'), true, 'week view marks completed tasks');
    assert.equal(weekDone.style.getPropertyValue('--dida-project-color'), '', 'completed tasks do not keep active project color');
    const weekAllDay = findAllByClass(weekHost, 'dida-allday-chip');
    assert.equal(weekAllDay.length, 1, 'week view renders all-day task strip');
    assert.equal(weekAllDay[0].style.getPropertyValue('--dida-project-color'), '#EF2D24');

    // Day view applies identical list colors, time prefix, all-day strip, and completed styling.
    const dayHost = createMockEl('div');
    view.renderDayTimeline(dayHost);
    const dayEvents = findAllByClass(dayHost, 'dida-time-event');
    assert.equal(dayEvents.length, 3);
    assert.equal(dayEvents.find(el => eventTitle(el) === '任务A').style.getPropertyValue('--dida-project-color'), '#34BAC5');
    assert.equal(dayEvents.find(el => eventTitle(el) === '任务B').style.getPropertyValue('--dida-project-color'), '#EF2D24');
    assert.equal(dayEvents.find(el => eventTitle(el) === '已完成任务').classList.contains('is-complete'), true);
    assert.equal(findAllByClass(dayHost, 'dida-time-event-time').length, 3, 'day view events show time range');
    assert.equal(findAllByClass(dayHost, 'dida-allday-chip').length, 1, 'day view renders all-day task strip');

    // Month view "+1" button opens DayTasksModal listing all tasks (including hidden overflow ones).
    view.containerEl = createMockEl('div');
    const monthHost = createMockEl('div');
    view.renderMonth(monthHost);
    const monthMoreBtns = findAllByClass(monthHost, 'dida-month-full-more');
    assert.equal(monthMoreBtns.length, 1, 'month view renders +1 overflow button for 4 single-day tasks');
    assert.equal(monthMoreBtns[0].textContent, '+1');
    openedModals = [];
    monthMoreBtns[0].dispatch('click');
    assert.equal(openedModals.length, 1, 'clicking +1 in month view opens DayTasksModal');
    assert.equal(openedModals[0] instanceof DayTasksModal, true);
    openedModals[0].contentEl = createMockEl('div');
    openedModals[0].onOpen();
    const modalRowTitles = findAllByClass(openedModals[0].contentEl, 'dida-task-title').map(el => el.textContent);
    assert.equal(modalRowTitles.length, 4, 'DayTasksModal renders all 4 tasks including the hidden overflow task');
    assert.equal(modalRowTitles.includes('已完成任务'), true);

    // Out-of-range timed tasks (early morning & late night) dynamically expand week & day timelines.
    plugin.settings.cachedTasks.push(
      {
        id: 'task-early', projectId: 'p-teal', title: '早班晨会',
        startDate: toLocalIsoWithOffset('2026-12-07', '05:30'),
        dueDate: toLocalIsoWithOffset('2026-12-07', '06:00'),
        isAllDay: false, status: 0, projectColor: '#34BAC5',
      },
      {
        id: 'task-late', projectId: 'p-red', title: '深夜发布',
        startDate: toLocalIsoWithOffset('2026-12-07', '23:30'),
        dueDate: toLocalIsoWithOffset('2026-12-07', '23:55'),
        isAllDay: false, status: 0, projectColor: '#EF2D24',
      }
    );
    plugin.invalidateTaskIndex();
    const expandedWeekHost = createMockEl('div');
    view.renderWeek(expandedWeekHost);
    const expandedWeekTitles = findAllByClass(expandedWeekHost, 'dida-time-event').map(eventTitle);
    assert.equal(expandedWeekTitles.includes('早班晨会'), true, 'week view expands early hours for 05:30 task');
    assert.equal(expandedWeekTitles.includes('深夜发布'), true, 'week view expands late hours for 23:30 task');
    const expandedDayHost = createMockEl('div');
    view.renderDayTimeline(expandedDayHost);
    const expandedDayTitles = findAllByClass(expandedDayHost, 'dida-time-event').map(eventTitle);
    assert.equal(expandedDayTitles.includes('早班晨会'), true, 'day view expands early hours for 05:30 task');
    assert.equal(expandedDayTitles.includes('深夜发布'), true, 'day view expands late hours for 23:30 task');
    plugin.settings.cachedTasks.splice(-2, 2);
    plugin.invalidateTaskIndex();

    // Week view all-day "+1" button opens DayTasksModal filtered to all-day tasks.
    plugin.settings.cachedTasks.push(
      { id: 'task-ad-2', projectId: 'p-teal', title: '全天2', startDate: '2026-12-07', dueDate: '2026-12-07', isAllDay: true, status: 0 },
      { id: 'task-ad-3', projectId: 'p-teal', title: '全天3', startDate: '2026-12-07', dueDate: '2026-12-07', isAllDay: true, status: 0 }
    );
    plugin.invalidateTaskIndex();
    const weekOverflowHost = createMockEl('div');
    view.renderWeek(weekOverflowHost);
    const weekMoreBtns = findAllByClass(weekOverflowHost, 'dida-month-full-more');
    assert.equal(weekMoreBtns.length, 1);
    assert.equal(weekMoreBtns[0].textContent, '+1');
    openedModals = [];
    weekMoreBtns[0].dispatch('click');
    assert.equal(openedModals.length, 1, 'clicking +1 in week all-day strip opens DayTasksModal');
    assert.equal(openedModals[0].filterAllDayOnly, true);
    openedModals[0].contentEl = createMockEl('div');
    openedModals[0].onOpen();
    assert.equal(findAllByClass(openedModals[0].contentEl, 'dida-task-title').length, 3, 'week all-day DayTasksModal shows all 3 all-day tasks');
    plugin.settings.cachedTasks.splice(-2, 2);
    plugin.invalidateTaskIndex();

    // Selected task list sorts incomplete before completed (all-day first), renders tags and marks high priority.
    const listHost = createMockEl('div');
    view.renderSelectedTasks(listHost);
    const rowTitles = findAllByClass(listHost, 'dida-task-title').map(el => el.textContent);
    assert.equal(rowTitles[0], '全天任务', 'all-day incomplete task sorts first');
    assert.equal(rowTitles[rowTitles.length - 1], '已完成任务', 'completed task sinks to bottom');
    assert.equal(findAllByClass(listHost, 'is-priority-high').length, 1, 'high-priority checkbox ring is applied');
    assert.deepEqual(findAllByClass(listHost, 'dida-task-tag').map(el => el.textContent), ['#重要', '#复盘'], 'task tags render as pills');

    // Collapsible project filter defaults to collapsed and expands cleanly on toggle.
    const filterHostCollapsed = createMockEl('div');
    view.renderProjectFilter(filterHostCollapsed);
    assert.equal(findAllByClass(filterHostCollapsed, 'dida-project-filter').length, 0, 'list filter starts collapsed');
    plugin.settings.projectFilterCollapsed = false;
    const filterHostExpanded = createMockEl('div');
    view.renderProjectFilter(filterHostExpanded);
    assert.equal(findAllByClass(filterHostExpanded, 'dida-filter-pill').length, 3, 'expanded list filter shows All + 2 lists');
    plugin.settings.projectFilterCollapsed = true;

    // Summary view renders filter bar, filters by tag/project/status, groups tasks and exports Markdown.
    plugin.settings.summaryFilter = { ...plugin.settings.summaryFilter, rangePreset: 'all', tag: '重要', status: 'all', groupBy: 'project' };
    const summaryHost = createMockEl('div');
    view.renderSummary(summaryHost);
    assert.equal(findAllByClass(summaryHost, 'dida-summary-select').length, 4, 'summary renders 4 filter dropdown pills');
    assert.equal(findAllByClass(summaryHost, 'dida-task-row').length, 1, 'summary tag filter matches tagged task');
    const summaryGroups = view.groupSummaryTasks(plugin.settings.cachedTasks, 'tag');
    assert.equal(summaryGroups.some(g => g.title === '#重要'), true, 'summary groups tasks by tag');
    const summaryMd = view.buildSummaryMarkdown('工作摘要', { label: '全部日期' }, plugin.settings.summaryFilter, summaryGroups, 4, 1);
    assert.match(summaryMd, /## 工作摘要（全部日期）/, 'markdown summary includes title and range');
    assert.match(summaryMd, /#重要/, 'markdown summary preserves task tags');

    // Custom views & built-in view customization work end-to-end.
    const savedCustom = await plugin.saveCustomView({ name: '重要待办', pinned: true, rangePreset: 'week', tag: '重要', status: 'open', groupBy: 'project' });
    await plugin.setVisibleViews(['month', 'summary']);
    const customTabs = plugin.getVisibleViewTabs();
    assert.deepEqual(customTabs.map(t => t.id), ['month', 'summary', `custom:${savedCustom.id}`], 'visible tabs include customized builtins + pinned custom view');
    await plugin.deleteCustomView(savedCustom.id);
    assert.deepEqual(plugin.getVisibleViewTabs().map(t => t.id), ['month', 'summary'], 'deleting custom view removes its pinned tab');
    await plugin.setVisibleViews(['day', 'week', 'month', 'summary']);

    // Project list filter isolates tasks and resets cleanly.
    plugin.toggleProjectFilter('p-teal');
    assert.equal(plugin.getTasksForDate('2026-12-07').every(t => t.projectId === 'p-teal'), true, 'filter shows only selected list');
    assert.equal(plugin.getAllDayTasksForDate('2026-12-07').length, 0, 'all-day task from hidden list is filtered out');
    plugin.toggleProjectFilter('');
    assert.equal(plugin.getTasksForDate('2026-12-07').length, 4, 'clearing filter restores all tasks');

    // Vault rename updates both taskNoteLinks and noteSyncRecords.
    const fakeTFile = Object.assign(new StubBase(), { path: 'new/renamed.md', basename: 'renamed' });
    await plugin.handleVaultRename(fakeTFile, 'old/note.md');
    assert.equal(plugin.settings.taskNoteLinks['task-a'].path, 'new/renamed.md');
    assert.equal(plugin.settings.taskNoteLinks['task-a'].title, 'renamed');
    assert.equal(plugin.settings.noteSyncRecords[0].path, 'new/renamed.md');

    // saveSettings excludes cachedTasks & cachedProjects so data.json stays tiny.
    await plugin.saveSettings();
    assert.equal('cachedTasks' in savedDataPayload, false, 'data.json must not store cachedTasks');
    assert.equal('cachedProjects' in savedDataPayload, false, 'data.json must not store cachedProjects');

    // saveCache writes compact JSON to cache.json and skips identical rewrites.
    const wroteFirst = await plugin.saveCache();
    assert.equal(wroteFirst, true);
    assert.equal(mockFiles.has('.obsidian/plugins/dida-calendar/cache.json'), true);
    const wroteSecond = await plugin.saveCache();
    assert.equal(wroteSecond, false, 'identical cache payload skips redundant disk write');

    // Concurrent refreshFromRemote calls share one in-flight request.
    const beforeSyncReq = requestCount;
    await Promise.all([plugin.refreshFromRemote(false), plugin.refreshFromRemote(false)]);
    assert.equal(requestCount - beforeSyncReq, 1, 'concurrent syncs coalesce into a single remote fetch');

    // Completing a recurring task refreshes remote state instead of sticking locally as permanently completed.
    const recurringTask = {
      id: 'task-recur', projectId: 'p-teal', title: '每日打卡',
      startDate: '2026-12-07', dueDate: '2026-12-07', isAllDay: true,
      status: 0, repeatFlag: 'RRULE:FREQ=DAILY;INTERVAL=1',
    };
    let refreshCalledForRecurring = 0;
    const origRefresh = plugin.refreshFromRemote.bind(plugin);
    plugin.refreshFromRemote = async () => { refreshCalledForRecurring++; };
    const recurCompleted = await plugin.completeTask(recurringTask);
    plugin.refreshFromRemote = origRefresh;
    assert.equal(recurCompleted, true);
    assert.equal(refreshCalledForRecurring, 1, 'completing recurring task triggers remote refresh for next cycle');
    assert.equal(recurringTask.status, 0, 'recurring task is not hardcoded to permanently completed locally');

    // NOTE two-way sync conflict resolution must NOT loop once the user edits the merged file.
    const vaultStore = new Map();
    const notePath = 'dida-notes/conflict-test.md';
    vaultStore.set(notePath, '本地修改版本');
    const noteFile = Object.assign(new StubBase(), { path: notePath, basename: 'conflict-test' });
    let remoteBody = '远端修改版本';
    let pushedBodies = [];
    const notePlugin = new Plugin();
    notePlugin.manifest = { id: 'dida-calendar', dir: '.obsidian/plugins/dida-calendar' };
    notePlugin.settings = {
      noteSyncProjectId: 'note-p',
      noteSyncFolder: 'dida-notes',
      noteSyncRecords: [{
        noteId: 'n-conflict',
        projectId: 'note-p',
        path: notePath,
        lastSyncedHash: hashText('原始基准版本'),
        lastSyncedTitle: 'conflict-test',
        conflict: false,
      }],
    };
    notePlugin.saveSettings = async () => {};
    notePlugin.ensureNoteFolder = async () => {};
    notePlugin.app = {
      vault: {
        getAbstractFileByPath: p => (vaultStore.has(p) ? noteFile : null),
        read: async f => vaultStore.get(f.path),
        process: async (f, fn) => {
          const next = fn(vaultStore.get(f.path));
          vaultStore.set(f.path, next);
          return next;
        },
      },
    };
    notePlugin.api = {
      getNotes: async () => [{ id: 'n-conflict', projectId: 'note-p', title: 'conflict-test', content: remoteBody, kind: 'NOTE' }],
      updateNote: async (note, content) => {
        pushedBodies.push(content);
        remoteBody = content;
      },
      verifyNoteUpdate: async (pid, nid, title, content) => {
        assert.equal(remoteBody, content);
        return { id: nid, title, content: remoteBody };
      },
    };

    // Step 1: Both sides edited -> merges both, sets conflict + conflictMergedHash, anchors lastSyncedHash to remoteHash.
    await notePlugin.syncNotesNow(false);
    const conflictRec = notePlugin.settings.noteSyncRecords[0];
    assert.equal(conflictRec.conflict, true);
    assert.equal(conflictRec.lastSyncedHash, hashText('远端修改版本'));
    assert.equal(conflictRec.conflictMergedHash, hashText(vaultStore.get(notePath)));
    assert.match(vaultStore.get(notePath), /【dida 冲突】/);

    // Step 2: Sync again before user edits -> skips cleanly without duplicating banner.
    const mergedSnapshot = vaultStore.get(notePath);
    await notePlugin.syncNotesNow(false);
    assert.equal(vaultStore.get(notePath), mergedSnapshot, 'unedited conflict file must not be re-merged');
    assert.equal(pushedBodies.length, 0);

    // Step 3: User tidies the conflict file and saves -> next sync pushes cleanly and clears conflict (NO loop!).
    vaultStore.set(notePath, '用户整理后的最终版本');
    await notePlugin.syncNotesNow(false);
    assert.deepEqual(pushedBodies, ['用户整理后的最终版本'], 'resolved conflict pushes cleanly to remote');
    assert.equal(conflictRec.conflict, false, 'conflict flag clears after verified push');
    assert.equal(conflictRec.conflictMergedHash, undefined);
    assert.equal(conflictRec.lastSyncedHash, hashText('用户整理后的最终版本'));

    // Step 4: If remote moves AGAIN while user resolves a conflict, protect the new remote edit with a fresh conflict.
    remoteBody = '远端第二轮修改';
    vaultStore.set(notePath, '本地第二轮修改');
    await notePlugin.syncNotesNow(false);
    assert.equal(conflictRec.conflict, true);
    remoteBody = '远端第三轮修改';
    vaultStore.set(notePath, '本地整理第二轮');
    await notePlugin.syncNotesNow(false);
    assert.equal(conflictRec.conflict, true, 'subsequent remote edit during conflict resolution is preserved');
    assert.match(vaultStore.get(notePath), /远端第三轮修改/);

    // Step 5: Legacy stuck conflict record (no conflictMergedHash) recovers once user removes conflict banner.
    const legacyMerged = '旧远端\n\n【dida 冲突】...\n\n旧本地';
    conflictRec.conflict = true;
    delete conflictRec.conflictMergedHash;
    conflictRec.lastSyncedHash = hashText(legacyMerged);
    conflictRec.lastSyncedRemoteHash = hashText(legacyMerged);
    remoteBody = '旧远端';
    vaultStore.set(notePath, '旧冲突手工整理完成');
    pushedBodies = [];
    await notePlugin.syncNotesNow(false);
    assert.deepEqual(pushedBodies, ['旧冲突手工整理完成'], 'legacy conflict record recovers cleanly once banner is removed');
    assert.equal(conflictRec.conflict, false);

    // Full NOTE sync enhancements:
    // 1) Opt-in wikilink <-> obsidian:// URI conversion (default off, toggleable cleanly without loops)
    // 2) Auto-uploading newly created local notes in noteSyncFolder (including empty files) while ignoring outside files
    // 3) Importing remote notes with omitted/undefined content as empty files
    // 4) Syncing local file renames to remote NOTE titles
    const syncVault = new Map();
    const syncFileObjs = new Map();
    const makeSyncFile = (p, body) => {
      const f = Object.assign(new StubBase(), { path: p, basename: p.split('/').pop().replace(/\.md$/i, ''), extension: 'md' });
      syncVault.set(p, body);
      syncFileObjs.set(p, f);
      return f;
    };
    makeSyncFile('滴答同步/笔记/年度计划.md', '后续计划\n- [ ] 完成[[beayy体验]]');
    makeSyncFile('滴答同步/笔记/beayy体验.md', '');
    makeSyncFile('普通笔记/不要自动上传.md', '私密草稿');

    const remoteNotes = [
      { id: 'r-plan', projectId: 'note-p', title: '年度计划', content: '后续计划', kind: 'NOTE' },
      { id: 'r-empty', projectId: 'note-p', title: '远端空笔记', kind: 'NOTE' }, // content omitted by API
    ];
    let nextNewId = 1;
    const syncPlugin = new Plugin();
    syncPlugin.manifest = { id: 'dida-calendar', dir: '.obsidian/plugins/dida-calendar' };
    syncPlugin.settings = {
      noteSyncProjectId: 'note-p',
      noteSyncFolder: '滴答同步/笔记',
      noteAutoUploadNewInFolder: true,
      noteConvertWikilinksToUri: false,
      noteSyncRecords: [{
        noteId: 'r-plan',
        projectId: 'note-p',
        path: '滴答同步/笔记/年度计划.md',
        lastSyncedHash: hashText('后续计划'),
        lastSyncedTitle: '年度计划',
        lastSyncedBasename: '年度计划',
      }],
    };
    syncPlugin.saveSettings = async () => {};
    syncPlugin.ensureNoteFolder = async () => {};
    syncPlugin.app = {
      vault: {
        getName: () => 'ajiang',
        getAbstractFileByPath: p => syncFileObjs.get(p) || null,
        getMarkdownFiles: () => [...syncFileObjs.values()],
        read: async f => syncVault.get(f.path),
        create: async (p, content) => { makeSyncFile(p, content); },
        process: async (f, fn) => {
          const next = fn(syncVault.get(f.path));
          syncVault.set(f.path, next);
          return next;
        },
        rename: async (f, nextPath) => {
          const body = syncVault.get(f.path);
          syncVault.delete(f.path);
          syncFileObjs.delete(f.path);
          f.path = nextPath;
          f.basename = nextPath.split('/').pop().replace(/\.md$/i, '');
          syncVault.set(nextPath, body);
          syncFileObjs.set(nextPath, f);
        },
      },
    };
    syncPlugin.api = {
      getNotes: async () => remoteNotes.map(n => ({ ...n })),
      createNote: async ({ title, projectId, content }) => {
        const item = { id: `r-new-${nextNewId++}`, projectId, title, content, kind: 'NOTE' };
        remoteNotes.push(item);
        return item;
      },
      updateNote: async (note, content, title) => {
        const target = remoteNotes.find(n => n.id === note.id);
        target.content = content;
        target.title = title;
      },
      verifyNoteUpdate: async (pid, nid, title, content) => {
        const target = remoteNotes.find(n => n.id === nid);
        assert.equal(target.title, title);
        assert.equal(target.content, content);
        return target;
      },
    };

    // Run 1 (URI conversion OFF): wikilinks push verbatim, empty local note auto-uploads, empty remote note imports, outside file untouched.
    const r1 = await syncPlugin.syncNotesNow(false);
    assert.equal(remoteNotes.find(n => n.id === 'r-plan').content, '后续计划\n- [ ] 完成[[beayy体验]]', 'wikilink stays raw when conversion setting is off');
    assert.equal(remoteNotes.some(n => n.title === 'beayy体验'), true, 'new empty note inside sync folder auto-uploads');
    assert.equal(remoteNotes.some(n => n.title === '不要自动上传'), false, 'notes outside sync folder are never uploaded');
    assert.equal(syncVault.has('滴答同步/笔记/远端空笔记.md'), true, 'remote note with omitted content imports as empty file');
    assert.equal(syncVault.get('滴答同步/笔记/远端空笔记.md'), '');
    assert.equal(r1.created, 1);
    assert.equal(r1.pushed, 2);

    // Run 2 (toggle URI conversion ON without editing): remote updates to obsidian:// URI while Obsidian keeps [[wikilink]].
    syncPlugin.settings.noteConvertWikilinksToUri = true;
    const r2 = await syncPlugin.syncNotesNow(false);
    const planRemote = remoteNotes.find(n => n.id === 'r-plan');
    assert.match(planRemote.content, /\[beayy体验\]\(obsidian:\/\/open\?vault=ajiang&file=beayy%E4%BD%93%E9%AA%8C\)/, 'enabling URI setting converts remote wikilinks to obsidian://');
    assert.equal(syncVault.get('滴答同步/笔记/年度计划.md'), '后续计划\n- [ ] 完成[[beayy体验]]', 'local Obsidian file retains native wikilink');
    assert.equal(r2.pushed, 1);

    // Run 3 (steady state with URI ON): no-op, zero conflicts or redundant pushes.
    const r3 = await syncPlugin.syncNotesNow(false);
    assert.equal(r3.pushed, 0);
    assert.equal(r3.updated, 0);
    assert.equal(r3.conflicts, 0);

    // Run 4 (remote edits a line in Dida while keeping clickable URI link): pulls back cleanly and restores [[wikilink]] in Obsidian.
    planRemote.content = `${planRemote.content}\n- [ ] 手机端新增一条`;
    const r4 = await syncPlugin.syncNotesNow(false);
    assert.equal(r4.updated, 1);
    assert.equal(syncVault.get('滴答同步/笔记/年度计划.md'), '后续计划\n- [ ] 完成[[beayy体验]]\n- [ ] 手机端新增一条', 'remote edit pulls back with wikilink restored');

    // Run 5 (local rename in Obsidian): pushes updated title to Dida even when content is unchanged.
    const planFile = syncFileObjs.get('滴答同步/笔记/年度计划.md');
    await syncPlugin.app.vault.rename(planFile, '滴答同步/笔记/2027年度计划.md');
    await syncPlugin.handleVaultRename(planFile, '滴答同步/笔记/年度计划.md');
    const r5 = await syncPlugin.syncNotesNow(false);
    assert.equal(r5.pushed, 1);
    assert.equal(planRemote.title, '2027年度计划', 'local file rename syncs new title to Dida NOTE');
  } finally {
    Plugin.__test.DidaApiClient.prototype.request = prevRequestUrl;
  }

  console.log('Smoke tests passed: ISO week boundaries, timezone-safe task movement, empty-body responses, completed-task grouping, NOTE read/create/update/verification, title/path mapping, recurrence formatting, unsupported Markdown protection, weekly archive isolation, week/day project colors, cache separation and deferred startup sync.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
