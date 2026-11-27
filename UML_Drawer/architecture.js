(() => {
  'use strict';

  /* ------------------------------------------------------------------
     Constants
     ------------------------------------------------------------------ */

  const STORAGE_KEY = 'classo.uml.architecture-diagram.v1';
  const MIN_SCALE = 0.3;
  const MAX_SCALE = 2.5;
  const GRID_SIZE = 24;
  const HISTORY_LIMIT = 90;
  const MAX_NODES = 500;
  const MAX_GROUPS = 120;
  const MAX_LINKS = 2000;

  const THEMES = {
    slate: { label: '石板', accent: '#64748B', tint: '#F8FAFC' },
    blue: { label: '雾蓝', accent: '#3B82F6', tint: '#EFF6FF' },
    violet: { label: '紫罗兰', accent: '#7C3AED', tint: '#F5F3FF' },
    emerald: { label: '翡翠', accent: '#059669', tint: '#ECFDF5' },
    amber: { label: '琥珀', accent: '#D97706', tint: '#FFFBEB' },
    rose: { label: '玫瑰', accent: '#E11D48', tint: '#FFF1F2' }
  };
  const THEME_ORDER = ['slate', 'blue', 'violet', 'emerald', 'amber', 'rose'];

  const NODE_TYPES = {
    service: {
      label: '服务',
      english: 'Service',
      nameBase: '服务',
      description: '承载业务能力的独立服务。',
      defaultWidth: 190,
      defaultHeight: 70,
      color: 'violet',
      icon: '<rect x="4" y="3.5" width="16" height="7" rx="2"></rect><rect x="4" y="13.5" width="16" height="7" rx="2"></rect><path d="M8 7h.01M8 17h.01"></path>'
    },
    component: {
      label: '组件',
      english: 'Component',
      nameBase: '组件',
      description: '系统内部的模块或前端组件。',
      defaultWidth: 186,
      defaultHeight: 70,
      color: 'blue',
      icon: '<path d="m12 3 7.5 4.5v9L12 21l-7.5-4.5v-9L12 3Z"></path><path d="M4.5 7.5 12 12l7.5-4.5M12 12v9"></path>'
    },
    gateway: {
      label: '网关',
      english: 'Gateway',
      nameBase: '网关',
      description: '统一入口，负责路由、鉴权或限流。',
      defaultWidth: 190,
      defaultHeight: 70,
      color: 'blue',
      icon: '<rect x="3.5" y="6" width="17" height="12" rx="3"></rect><path d="M7 12h10M14 9l3 3-3 3"></path>'
    },
    database: {
      label: '数据库',
      english: 'Database',
      nameBase: '数据库',
      description: '持久化存储，如 MySQL、PostgreSQL。',
      defaultWidth: 180,
      defaultHeight: 76,
      color: 'emerald',
      icon: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"></ellipse><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13"></path><path d="M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"></path>'
    },
    cache: {
      label: '缓存',
      english: 'Cache',
      nameBase: '缓存',
      description: '热点数据缓存，如 Redis、Memcached。',
      defaultWidth: 178,
      defaultHeight: 74,
      color: 'amber',
      icon: '<path d="M13 2.5 5.5 13H11l-1 8.5L18.5 11H13l0-8.5Z"></path>'
    },
    queue: {
      label: '消息队列',
      english: 'Message Queue',
      nameBase: '消息队列',
      description: '异步消息或事件通道，如 Kafka、RabbitMQ。',
      defaultWidth: 184,
      defaultHeight: 74,
      color: 'rose',
      icon: '<rect x="3.5" y="5" width="17" height="4.5" rx="1.6"></rect><rect x="3.5" y="12" width="17" height="4.5" rx="1.6"></rect><path d="M7.5 19.5h9"></path>'
    },
    external: {
      label: '外部系统',
      english: 'External System',
      nameBase: '外部系统',
      description: '不由本系统维护、通过接口集成的系统。',
      defaultWidth: 198,
      defaultHeight: 70,
      color: 'slate',
      icon: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5" stroke-dasharray="3.5 2.5"></rect><path d="M8 12h8M13 9l3 3-3 3"></path>'
    },
    actor: {
      label: '用户 / 角色',
      english: 'Actor',
      nameBase: '用户',
      description: '使用系统的用户、角色或外部调用方。',
      defaultWidth: 154,
      defaultHeight: 64,
      color: 'slate',
      icon: '<circle cx="12" cy="7.5" r="3.2"></circle><path d="M5.5 20.5c.6-4 3.1-6.2 6.5-6.2s5.9 2.2 6.5 6.2"></path>'
    }
  };
  const NODE_TYPE_ORDER = ['service', 'component', 'gateway', 'database', 'cache', 'queue', 'external', 'actor'];

  const GROUP_TYPE = {
    label: '分组',
    english: 'Group',
    nameBase: '分组',
    description: '把相关元素划入同一模块或子系统。',
    defaultWidth: 520,
    defaultHeight: 340,
    minWidth: 220,
    minHeight: 150,
    maxWidth: 4000,
    maxHeight: 3000,
    color: 'blue',
    icon: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5" stroke-dasharray="3.5 2.5"></rect><path d="M3.5 9h17M7 12.5h6"></path>'
  };

  const LINK_TYPES = {
    sync: {
      label: '调用',
      english: 'Sync',
      hint: '点击起点元素，再点击目标元素',
      dash: '',
      end: 'filled',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h13"></path><path d="M15.5 7.8 21 12l-5.5 4.2z" fill="currentColor" stroke="none"></path></svg>'
    },
    async: {
      label: '异步',
      english: 'Async',
      hint: '先点击发送方，再点击接收方',
      dash: 'dashed',
      end: 'open',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h13" stroke-dasharray="3 2.5"></path><path d="m16 8 4 4-4 4"></path></svg>'
    },
    data: {
      label: '数据流',
      english: 'Data Flow',
      hint: '先点击数据来源，再点击数据去向',
      dash: 'dotted',
      end: 'open',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h13" stroke-dasharray="1.5 3"></path><path d="m16 8 4 4-4 4"></path></svg>'
    }
  };
  const LINK_TYPE_ORDER = ['sync', 'async', 'data'];

  const FONT_NAME = '650 13.5px "Inter", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
  const FONT_DESC = '500 10.5px "Inter", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
  const FONT_LABEL = '500 11.5px "Inter", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
  const FONT_GROUP = '650 13px "Inter", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
  const SVG_SANS = `Inter, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif`;

  const TRASH_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m2 0v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V7"></path><path d="M10 11v5M14 11v5"></path></svg>`;
  const SWAP_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13m0 0-3-3m3 3-3 3"></path><path d="M20 16H7m0 0 3-3m-3 3 3 3"></path></svg>`;
  const CHECK_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4.5 4.5L19 7"></path></svg>`;
  const ARROW_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"></path><path d="m14 7 5 5-5 5"></path></svg>`;
  const EMPTY_ICON = `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="9" width="17" height="12" rx="3"></rect><rect x="27" y="9" width="16" height="12" rx="3"></rect><rect x="14" y="28" width="20" height="12" rx="3"></rect><path d="M13.5 21v3.5h21V21"></path><path d="M24 24.5V28"></path></svg>`;

  const $ = (id) => document.getElementById(id);
  const els = {
    canvas: $('archCanvas'),
    groupPan: $('archGroupPan'),
    groupLayer: $('archGroupLayer'),
    edgeSvg: $('archEdgeSvg'),
    linkRoot: $('archLinkRoot'),
    previewRoot: $('archPreviewRoot'),
    nodePan: $('archNodePan'),
    nodeLayer: $('archNodeLayer'),
    labelEditor: $('archLabelEditor'),
    labelInput: $('archLabelInput'),
    toolbar: $('archToolbar'),
    inspector: $('archInspector'),
    saveState: $('archSaveState'),
    saveText: $('archSaveText'),
    undoBtn: $('archUndoBtn'),
    redoBtn: $('archRedoBtn'),
    addBtn: $('addArchNodeBtn'),
    menuWrap: $('archMenuWrap'),
    menuBtn: $('archFileMenuBtn'),
    menu: $('archFileMenu'),
    fileInput: $('archFileInput'),
    zoomOut: $('archZoomOut'),
    zoomIn: $('archZoomIn'),
    zoomReset: $('archZoomReset'),
    fitBtn: $('archFitBtn'),
    modeBanner: $('archModeBanner'),
    modeIcon: $('archModeIcon'),
    modeText: $('archModeText'),
    modeCancel: $('archModeCancel'),
    toast: $('archToast'),
    toastMessage: $('archToastMessage'),
    toastAction: $('archToastAction'),
    confirmDialog: $('archConfirmDialog'),
    confirmTitle: $('archConfirmTitle'),
    confirmMessage: $('archConfirmMessage'),
    confirmCancel: $('archConfirmCancel'),
    confirmOk: $('archConfirmOk')
  };

  const measureCtx = document.createElement('canvas').getContext('2d');

  const state = {
    nodes: [],
    groups: [],
    links: [],
    selection: null,
    tool: 'select',
    connect: { type: null, sourceId: null },
    view: { x: 0, y: 0, scale: 1 },
    drag: null,
    spaceDown: false
  };

  let nodeEls = new Map();
  let groupEls = new Map();
  let labelEditor = null;
  let history = [];
  let historyIndex = -1;
  let historyTimer = null;
  let saveTimer = null;
  let toastTimer = null;
  let toastActionHandler = null;
  let dialogResolve = null;
  let storageBroken = false;
  let idSequence = 0;
  let currentLibraryId = null;
  let reloadingLibrary = false;

  /* ------------------------------------------------------------------
     Utilities
     ------------------------------------------------------------------ */

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const fmt = (n) => Math.round(n * 100) / 100;

  function uid(prefix) {
    idSequence += 1;
    return `${prefix}_${Date.now().toString(36)}_${idSequence.toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => {
      switch (char) {
        case '&': return '&amp;';
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '"': return '&quot;';
        case "'": return '&#39;';
        default: return char;
      }
    });
  }

  function closestEl(target, selector) {
    return target instanceof Element ? target.closest(selector) : null;
  }

  function isTextEditing(el) {
    return el instanceof Element && (
      el.tagName === 'INPUT'
      || el.tagName === 'TEXTAREA'
      || el.tagName === 'SELECT'
      || el.isContentEditable
    );
  }

  function blurActiveEditor() {
    const active = document.activeElement;
    if (isTextEditing(active)) active.blur();
  }

  function blurFocusBeforeCanvasInteraction() {
    if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) {
      blurActiveEditor();
    }
  }

  function measureText(text, font) {
    measureCtx.font = font;
    return measureCtx.measureText(String(text ?? '')).width;
  }

  function fitText(text, font, maxWidth) {
    const value = String(text ?? '');
    if (!value || maxWidth <= 0) return '';
    measureCtx.font = font;
    if (measureCtx.measureText(value).width <= maxWidth) return value;

    const chars = Array.from(value);
    let low = 0;
    let high = chars.length;
    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      const candidate = `${chars.slice(0, mid).join('')}…`;
      if (measureCtx.measureText(candidate).width <= maxWidth) low = mid;
      else high = mid - 1;
    }
    return `${chars.slice(0, Math.max(1, low)).join('')}…`;
  }

  function setSaveState(kind, label) {
    els.saveState.classList.remove('saving', 'error');
    if (kind === 'saving') els.saveState.classList.add('saving');
    if (kind === 'error') els.saveState.classList.add('error');
    els.saveText.textContent = label;
  }

  function themeFor(color) {
    return THEMES[color] || THEMES.slate;
  }

  function getNodeType(node) {
    const type = NODE_TYPES[node.type] ? node.type : 'component';
    return { type, info: NODE_TYPES[type] };
  }

  function getLinkType(link) {
    const type = LINK_TYPES[link.type] ? link.type : 'sync';
    return { type, info: LINK_TYPES[type] };
  }

  function getNodeName(node) {
    const name = String(node.name || '').trim();
    return name || '未命名';
  }

  function getGroupName(group) {
    const name = String(group.name || '').trim();
    return name || '未命名分组';
  }

  function nodeLayout(node) {
    const { info } = getNodeType(node);
    const width = clamp(Number(node.width) || info.defaultWidth, 120, 560);
    const height = clamp(Number(node.height) || info.defaultHeight, 48, 320);
    return { width, height, info };
  }

  function recomputeLayouts() {
    for (const node of state.nodes) {
      node._layout = nodeLayout(node);
    }
  }

  function findNode(id) {
    return state.nodes.find((node) => node.id === id) || null;
  }

  function findGroup(id) {
    return state.groups.find((group) => group.id === id) || null;
  }

  function findLink(id) {
    return state.links.find((link) => link.id === id) || null;
  }

  function groupMembers(groupId) {
    return state.nodes.filter((node) => node.groupId === groupId);
  }

  function getElementName(id) {
    const node = findNode(id);
    if (node) return getNodeName(node);
    const group = findGroup(id);
    if (group) return getGroupName(group);
    return '元素';
  }

  function getElementRect(id) {
    const node = findNode(id);
    if (node) {
      const layout = node._layout || nodeLayout(node);
      return { x: node.x, y: node.y, width: layout.width, height: layout.height };
    }
    const group = findGroup(id);
    if (group) {
      return { x: group.x, y: group.y, width: group.width, height: group.height };
    }
    return null;
  }

  function resolveGroupAtPoint(x, y) {
    let found = null;
    for (const group of state.groups) {
      if (x >= group.x && x <= group.x + group.width
        && y >= group.y && y <= group.y + group.height) {
        if (!found || group.width * group.height < found.width * found.height) {
          found = group;
        }
      }
    }
    return found;
  }

  /* ------------------------------------------------------------------
     Data normalisation / serialisation
     ------------------------------------------------------------------ */

  function toNumber(value, fallback = 0) {
    const number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return clamp(number, -1e6, 1e6);
  }

  function toSize(value, fallback, min, max) {
    const number = Number(value);
    return clamp(Number.isFinite(number) && number > 0 ? number : fallback, min, max);
  }

  function toText(value, limit) {
    return typeof value === 'string' ? value.slice(0, limit) : '';
  }

  function normalizeColor(value) {
    return typeof value === 'string' && THEMES[value] ? value : 'slate';
  }

  function normalizeArchitecture(raw) {
    if (raw && typeof raw === 'object' && raw.kind === 'architecture'
      && raw.data && typeof raw.data === 'object') {
      raw = raw.data;
    }
    if (!raw || typeof raw !== 'object') return null;
    if (!Array.isArray(raw.nodes) && !Array.isArray(raw.groups)) return null;

    const usedIds = new Set();
    const idMap = new Map();
    const groupIds = new Set();

    function finalId(sourceId, prefix) {
      const requested = typeof sourceId === 'string' && sourceId.trim() ? sourceId.trim() : '';
      let id = requested || uid(prefix);
      while (usedIds.has(id)) id = uid(prefix);
      usedIds.add(id);
      if (requested && !idMap.has(requested)) idMap.set(requested, id);
      return id;
    }

    const groups = [];
    for (const source of Array.isArray(raw.groups) ? raw.groups : []) {
      if (!source || typeof source !== 'object') continue;
      if (groups.length >= MAX_GROUPS) break;
      const id = finalId(source.id, 'g');
      groupIds.add(id);
      groups.push({
        id,
        name: toText(source.name, 80),
        description: toText(source.description, 240),
        color: normalizeColor(source.color),
        x: toNumber(source.x),
        y: toNumber(source.y),
        width: toSize(source.width, GROUP_TYPE.defaultWidth, GROUP_TYPE.minWidth, GROUP_TYPE.maxWidth),
        height: toSize(source.height, GROUP_TYPE.defaultHeight, GROUP_TYPE.minHeight, GROUP_TYPE.maxHeight)
      });
    }

    const nodes = [];
    for (const source of Array.isArray(raw.nodes) ? raw.nodes : []) {
      if (!source || typeof source !== 'object') continue;
      if (nodes.length >= MAX_NODES) break;
      const id = finalId(source.id, 'n');
      const type = NODE_TYPES[source.type] ? source.type : 'component';
      const info = NODE_TYPES[type];
      const requestedGroup = source.groupId == null ? '' : String(source.groupId);
      const mappedGroup = requestedGroup ? idMap.get(requestedGroup) : null;
      nodes.push({
        id,
        name: toText(source.name, 80),
        type,
        color: normalizeColor(source.color),
        description: toText(source.description, 240),
        x: toNumber(source.x),
        y: toNumber(source.y),
        width: toSize(source.width, info.defaultWidth, 120, 560),
        height: toSize(source.height, info.defaultHeight, 48, 320),
        groupId: mappedGroup && groupIds.has(mappedGroup) ? mappedGroup : null
      });
    }

    const elementIds = new Set([...nodes.map((node) => node.id), ...groups.map((group) => group.id)]);
    const links = [];
    const linkIds = new Set();

    for (const source of Array.isArray(raw.links) ? raw.links : []) {
      if (!source || typeof source !== 'object') continue;
      if (links.length >= MAX_LINKS) break;
      const from = idMap.get(String(source.from ?? '')) || '';
      const to = idMap.get(String(source.to ?? '')) || '';
      if (!elementIds.has(from) || !elementIds.has(to) || from === to) continue;

      let id = typeof source.id === 'string' && source.id.trim() ? source.id.trim() : uid('l');
      while (linkIds.has(id)) id = uid('l');
      linkIds.add(id);

      links.push({
        id,
        type: LINK_TYPES[source.type] ? source.type : 'sync',
        from,
        to,
        label: toText(source.label, 100)
      });
    }

    return { nodes, groups, links };
  }

  function cleanNode(node) {
    const layout = node._layout || nodeLayout(node);
    return {
      id: node.id,
      name: node.name,
      type: node.type,
      color: node.color,
      description: node.description,
      x: fmt(node.x),
      y: fmt(node.y),
      width: fmt(layout.width),
      height: fmt(layout.height),
      groupId: node.groupId || null
    };
  }

  function cleanGroup(group) {
    return {
      id: group.id,
      name: group.name,
      description: group.description,
      color: group.color,
      x: fmt(group.x),
      y: fmt(group.y),
      width: fmt(group.width),
      height: fmt(group.height)
    };
  }

  function cleanLink(link) {
    return {
      id: link.id,
      type: link.type,
      from: link.from,
      to: link.to,
      label: link.label
    };
  }

  function serializeData() {
    return JSON.stringify({
      nodes: state.nodes.map(cleanNode),
      groups: state.groups.map(cleanGroup),
      links: state.links.map(cleanLink)
    });
  }

  function serializeDataObject() {
    return {
      nodes: state.nodes.map(cleanNode),
      groups: state.groups.map(cleanGroup),
      links: state.links.map(cleanLink)
    };
  }

  function normalizeView(view) {
    if (!view || !Number.isFinite(Number(view.scale))) return null;
    const x = Number(view.x);
    const y = Number(view.y);
    const scale = Number(view.scale);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return {
      x: clamp(x, -1e6, 1e6),
      y: clamp(y, -1e6, 1e6),
      scale: clamp(scale, MIN_SCALE, MAX_SCALE)
    };
  }

  /* ------------------------------------------------------------------
     Storage
     ------------------------------------------------------------------ */

  function getLibrary() {
    return typeof window !== 'undefined' ? window.ClassoLibrary : null;
  }

  function loadFromStorage() {
    const library = getLibrary();

    if (library) {
      const active = library.getActive('architecture');
      const stored = active ? library.load(active.id) : null;
      const data = stored ? normalizeArchitecture(stored.data) : null;
      if (active && data) {
        currentLibraryId = active.id;
        return { data, view: normalizeView(stored.view) };
      }
      return null;
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const data = normalizeArchitecture(parsed);
      if (!data) return null;
      return { data, view: normalizeView(parsed.view) };
    } catch (error) {
      if (error && (error.name === 'SecurityError' || error.name === 'QuotaExceededError')) {
        storageBroken = true;
      }
      return null;
    }
  }

  function persistNow(options = {}) {
    clearTimeout(saveTimer);
    saveTimer = null;

    const view = {
      x: fmt(state.view.x),
      y: fmt(state.view.y),
      scale: fmt(state.view.scale)
    };
    const data = serializeDataObject();
    const library = getLibrary();
    let librarySaved = true;

    try {
      if (library) {
        let target = currentLibraryId ? library.get(currentLibraryId) : null;
        if (!target) target = library.getActive('architecture');

        if (!target) {
          target = library.create('architecture', {
            name: library.suggestName('architecture', '我的架构图'),
            data,
            view,
            activate: true,
            silent: true
          });
        }

        if (target) {
          currentLibraryId = target.id;
          librarySaved = library.save(target.id, data, view) !== false;
        } else {
          librarySaved = false;
        }
      }

      const payload = {
        version: 1,
        app: 'Classo',
        kind: 'architecture',
        savedAt: Date.now(),
        view,
        nodes: data.nodes,
        groups: data.groups,
        links: data.links
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));

      if (library && !librarySaved) {
        throw new Error('library storage unavailable');
      }

      storageBroken = false;
      setSaveState('saved', '已保存');
      const time = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      els.saveState.title = `已自动保存 · ${time}`;
      if (options.notify) showToast('已保存到当前浏览器');
      return true;
    } catch (error) {
      storageBroken = true;
      setSaveState('error', '无法自动保存');
      els.saveState.title = '浏览器本地存储不可用，请从「文件」菜单导出备份';
      if (options.notify) showToast('保存失败，建议导出 JSON 备份');
      return false;
    }
  }

  function reloadActiveDiagram() {
    if (reloadingLibrary) return;
    const library = getLibrary();
    if (!library) return;

    reloadingLibrary = true;
    clearTimeout(saveTimer);
    saveTimer = null;
    clearTimeout(historyTimer);
    historyTimer = null;

    try {
      const active = library.getActive('architecture');
      const stored = active ? library.load(active.id) : null;
      const data = stored ? normalizeArchitecture(stored.data) : null;

      hideLabelEditor();
      state.selection = null;
      state.tool = 'select';
      state.connect = { type: null, sourceId: null };
      hideConnectPreview();

      if (!active || !data) {
        const created = library.create('architecture', {
          name: library.suggestName('architecture', '未命名架构图'),
          data: { nodes: [], groups: [], links: [] },
          view: null,
          activate: true,
          silent: true
        });

        currentLibraryId = created ? created.id : null;
        state.nodes = [];
        state.groups = [];
        state.links = [];

        refreshAll({ inspector: true });
        initHistory();

        const area = getWorkArea();
        state.view = { x: area.cx, y: area.cy, scale: 1 };
        applyView();
        setSaveState('saved', '已保存');
        els.saveState.title = created ? `${created.name} · 已载入` : '已保存';
        return;
      }

      const view = normalizeView(stored.view);
      currentLibraryId = active.id;
      state.nodes = data.nodes;
      state.groups = data.groups;
      state.links = data.links;

      refreshAll({ inspector: true });
      initHistory();

      if (view) {
        state.view = view;
        applyView();
      } else {
        requestAnimationFrame(() => fitToView({ save: false }));
      }

      setSaveState('saved', '已保存');
      els.saveState.title = `${active.name} · 已载入`;
    } finally {
      reloadingLibrary = false;
    }
  }

  function scheduleSave() {
    setSaveState('saving', '保存中…');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => persistNow(), 480);
  }

  /* ------------------------------------------------------------------
     History
     ------------------------------------------------------------------ */

  function initHistory() {
    history = [serializeData()];
    historyIndex = 0;
    updateUndoButtons();
  }

  function commitHistory() {
    clearTimeout(historyTimer);
    historyTimer = null;
    const snapshot = serializeData();

    if (historyIndex >= 0 && history[historyIndex] === snapshot) {
      updateUndoButtons();
      return;
    }

    if (historyIndex < 0) {
      history = [snapshot];
      historyIndex = 0;
      updateUndoButtons();
      return;
    }

    history = history.slice(0, historyIndex + 1);
    history.push(snapshot);
    if (history.length > HISTORY_LIMIT) history.shift();
    historyIndex = history.length - 1;
    updateUndoButtons();
  }

  function scheduleHistory() {
    updateUndoButtons();
    clearTimeout(historyTimer);
    historyTimer = setTimeout(() => {
      historyTimer = null;
      commitHistory();
    }, 420);
  }

  function updateUndoButtons() {
    if (historyIndex < 0) {
      els.undoBtn.disabled = true;
      els.redoBtn.disabled = true;
      return;
    }
    const dirty = history[historyIndex] !== serializeData();
    els.undoBtn.disabled = historyIndex <= 0 && !dirty;
    els.redoBtn.disabled = dirty || historyIndex >= history.length - 1;
  }

  function restoreSnapshot(snapshot) {
    let parsed;
    try {
      parsed = JSON.parse(snapshot);
    } catch (error) {
      return;
    }

    hideLabelEditor();
    state.nodes = parsed.nodes || [];
    state.groups = parsed.groups || [];
    state.links = parsed.links || [];
    state.tool = 'select';
    state.connect = { type: null, sourceId: null };
    hideConnectPreview();

    if (state.selection) {
      let exists = null;
      if (state.selection.kind === 'node') exists = findNode(state.selection.id);
      else if (state.selection.kind === 'group') exists = findGroup(state.selection.id);
      else if (state.selection.kind === 'link') exists = findLink(state.selection.id);
      if (!exists) state.selection = null;
    }

    refreshAll({ inspector: true });
    scheduleSave();
  }

  function undo() {
    if (els.confirmDialog.open) return;
    if (historyTimer) {
      clearTimeout(historyTimer);
      historyTimer = null;
    }
    commitHistory();
    if (historyIndex <= 0) {
      updateUndoButtons();
      return;
    }
    historyIndex -= 1;
    restoreSnapshot(history[historyIndex]);
    updateUndoButtons();
  }

  function redo() {
    if (els.confirmDialog.open) return;
    updateUndoButtons();
    if (history[historyIndex] !== serializeData()) {
      commitHistory();
      return;
    }
    if (historyIndex >= history.length - 1) return;
    historyIndex += 1;
    restoreSnapshot(history[historyIndex]);
    updateUndoButtons();
  }

  /* ------------------------------------------------------------------
     Sample diagram
     ------------------------------------------------------------------ */

  function createSampleData() {
    return {
      groups: [
        {
          id: 'sample-group-access',
          name: '接入层',
          description: '统一入口与前端',
          color: 'blue',
          x: 260,
          y: 150,
          width: 520,
          height: 280
        },
        {
          id: 'sample-group-service',
          name: '业务服务',
          description: '核心业务能力',
          color: 'violet',
          x: 850,
          y: 130,
          width: 640,
          height: 320
        },
        {
          id: 'sample-group-data',
          name: '数据层',
          description: '持久化与异步通道',
          color: 'emerald',
          x: 850,
          y: 500,
          width: 640,
          height: 250
        }
      ],
      nodes: [
        {
          id: 'sample-node-user',
          name: '用户',
          type: 'actor',
          color: 'slate',
          description: 'Web / App',
          x: 60,
          y: 350,
          width: 154,
          height: 64,
          groupId: null
        },
        {
          id: 'sample-node-web',
          name: 'Web 前端',
          type: 'component',
          color: 'blue',
          description: 'React · SPA',
          x: 310,
          y: 250,
          width: 190,
          height: 70,
          groupId: 'sample-group-access'
        },
        {
          id: 'sample-node-gateway',
          name: 'API 网关',
          type: 'gateway',
          color: 'blue',
          description: '鉴权 · 限流',
          x: 540,
          y: 250,
          width: 190,
          height: 70,
          groupId: 'sample-group-access'
        },
        {
          id: 'sample-node-order',
          name: '订单服务',
          type: 'service',
          color: 'violet',
          description: 'Spring Boot · REST',
          x: 900,
          y: 250,
          width: 190,
          height: 70,
          groupId: 'sample-group-service'
        },
        {
          id: 'sample-node-pay',
          name: '支付服务',
          type: 'service',
          color: 'violet',
          description: '支付编排',
          x: 1150,
          y: 250,
          width: 190,
          height: 70,
          groupId: 'sample-group-service'
        },
        {
          id: 'sample-node-orderdb',
          name: '订单库',
          type: 'database',
          color: 'emerald',
          description: 'MySQL',
          x: 900,
          y: 590,
          width: 180,
          height: 76,
          groupId: 'sample-group-data'
        },
        {
          id: 'sample-node-cache',
          name: 'Redis 缓存',
          type: 'cache',
          color: 'amber',
          description: '热点数据',
          x: 1110,
          y: 590,
          width: 178,
          height: 76,
          groupId: 'sample-group-data'
        },
        {
          id: 'sample-node-mq',
          name: '消息队列',
          type: 'queue',
          color: 'rose',
          description: 'Kafka',
          x: 1290,
          y: 590,
          width: 180,
          height: 76,
          groupId: 'sample-group-data'
        },
        {
          id: 'sample-node-third',
          name: '第三方支付',
          type: 'external',
          color: 'slate',
          description: 'HTTPS API',
          x: 1550,
          y: 250,
          width: 198,
          height: 70,
          groupId: null
        }
      ],
      links: [
        { id: 'sample-link-user-web', type: 'sync', from: 'sample-node-user', to: 'sample-node-web', label: 'HTTPS' },
        { id: 'sample-link-web-gateway', type: 'sync', from: 'sample-node-web', to: 'sample-node-gateway', label: '请求' },
        { id: 'sample-link-gateway-order', type: 'sync', from: 'sample-node-gateway', to: 'sample-node-order', label: 'REST' },
        { id: 'sample-link-order-pay', type: 'sync', from: 'sample-node-order', to: 'sample-node-pay', label: '调用' },
        { id: 'sample-link-order-db', type: 'sync', from: 'sample-node-order', to: 'sample-node-orderdb', label: '读写' },
        { id: 'sample-link-order-cache', type: 'sync', from: 'sample-node-order', to: 'sample-node-cache', label: '读取' },
        { id: 'sample-link-order-mq', type: 'async', from: 'sample-node-order', to: 'sample-node-mq', label: '发布事件' },
        { id: 'sample-link-pay-mq', type: 'async', from: 'sample-node-pay', to: 'sample-node-mq', label: '支付完成' },
        { id: 'sample-link-pay-third', type: 'sync', from: 'sample-node-pay', to: 'sample-node-third', label: '支付' }
      ]
    };
  }

  /* ------------------------------------------------------------------
     Rendering — nodes / groups
     ------------------------------------------------------------------ */

  function iconSvg(icon) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icon}</svg>`;
  }

  function renderGroups() {
    const selection = state.selection;
    const memberCounts = new Map();
    for (const node of state.nodes) {
      if (!node.groupId) continue;
      memberCounts.set(node.groupId, (memberCounts.get(node.groupId) || 0) + 1);
    }

    const ordered = state.groups.slice().sort((a, b) => (b.width * b.height) - (a.width * a.height));
    const parts = ordered.map((group) => {
      const theme = themeFor(group.color);
      const selected = selection && selection.kind === 'group' && selection.id === group.id;
      const isSource = state.tool === 'link' && state.connect.sourceId === group.id;
      const name = getGroupName(group);
      const count = memberCounts.get(group.id) || 0;
      const description = String(group.description || '').trim();
      const title = description ? `${name} · ${description}` : name;
      const displayName = fitText(name, FONT_GROUP, Math.max(40, group.width - 130));

      return `
        <div class="arch-group${selected ? ' selected' : ''}${isSource ? ' connect-source' : ''}"
             data-id="${esc(group.id)}"
             role="group"
             aria-label="分组 ${esc(name)}"
             title="${esc(title)}"
             style="left:${fmt(group.x)}px;top:${fmt(group.y)}px;width:${fmt(group.width)}px;height:${fmt(group.height)}px;--accent:${theme.accent};--tint:${theme.tint}">
          <div class="arch-group-head">
            <span class="arch-group-tag">分组</span>
            <span class="arch-group-name">${esc(displayName)}</span>
            <span class="arch-group-count">${count} 个元素</span>
          </div>
          <button class="arch-group-resize" type="button" data-resize="1" title="拖动调整大小" aria-label="调整分组大小"></button>
        </div>
      `;
    });

    els.groupLayer.innerHTML = parts.join('');
    groupEls = new Map();
    els.groupLayer.querySelectorAll('.arch-group').forEach((el) => {
      groupEls.set(el.dataset.id, el);
    });
  }

  function renderNodes() {
    const selection = state.selection;
    const parts = state.nodes.map((node) => {
      const layout = node._layout || nodeLayout(node);
      const { type, info } = getNodeType(node);
      const theme = themeFor(node.color);
      const name = getNodeName(node);
      const unnamed = !String(node.name || '').trim();
      const description = String(node.description || '').trim() || info.label;
      const selected = selection && selection.kind === 'node' && selection.id === node.id;
      const isSource = state.tool === 'link' && state.connect.sourceId === node.id;
      const maxText = Math.max(40, layout.width - 76);
      const title = description && description !== info.label ? `${name} · ${description}` : name;

      return `
        <div class="arch-node element-type-${type}${selected ? ' selected' : ''}${unnamed ? ' is-unnamed' : ''}${isSource ? ' connect-source' : ''}"
             data-id="${esc(node.id)}"
             role="group"
             aria-label="${esc(info.label)} ${esc(name)}"
             title="${esc(title)}"
             style="left:${fmt(node.x)}px;top:${fmt(node.y)}px;width:${layout.width}px;height:${layout.height}px;--accent:${theme.accent};--tint:${theme.tint}">
          <span class="arch-node-icon" aria-hidden="true">${iconSvg(info.icon)}</span>
          <span class="arch-node-copy">
            <span class="arch-node-name">${esc(fitText(name, FONT_NAME, maxText))}</span>
            <span class="arch-node-desc">${esc(fitText(description, FONT_DESC, maxText))}</span>
          </span>
        </div>
      `;
    });

    els.nodeLayer.innerHTML = parts.join('');
    nodeEls = new Map();
    els.nodeLayer.querySelectorAll('.arch-node').forEach((el) => {
      nodeEls.set(el.dataset.id, el);
    });
  }

  /* ------------------------------------------------------------------
     Rendering — links
     ------------------------------------------------------------------ */

  function getLinkOffsets() {
    const groups = new Map();
    for (const link of state.links) {
      const key = link.from < link.to ? `${link.from}::${link.to}` : `${link.to}::${link.from}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(link);
    }

    const offsets = new Map();
    for (const group of groups.values()) {
      const count = group.length;
      group.forEach((link, index) => {
        offsets.set(link.id, count > 1 ? (index - (count - 1) / 2) * 20 : 0);
      });
    }
    return offsets;
  }

  function simplifyPoints(points) {
    const output = [];
    for (const point of points) {
      const previous = output[output.length - 1];
      if (!previous || Math.abs(previous.x - point.x) > 0.01 || Math.abs(previous.y - point.y) > 0.01) {
        output.push({ x: point.x, y: point.y });
      }
    }

    let changed = true;
    while (changed && output.length > 2) {
      changed = false;
      for (let index = 1; index < output.length - 1; index += 1) {
        const a = output[index - 1];
        const b = output[index];
        const c = output[index + 1];
        const sameX = Math.abs(a.x - b.x) < 0.01 && Math.abs(b.x - c.x) < 0.01;
        const sameY = Math.abs(a.y - b.y) < 0.01 && Math.abs(b.y - c.y) < 0.01;
        if (sameX || sameY) {
          output.splice(index, 1);
          changed = true;
          break;
        }
      }
    }
    return output;
  }

  function roundedPath(points, radius = 10) {
    if (!points.length) return '';
    if (points.length === 1) return `M ${fmt(points[0].x)} ${fmt(points[0].y)}`;
    if (points.length === 2) {
      return `M ${fmt(points[0].x)} ${fmt(points[0].y)} L ${fmt(points[1].x)} ${fmt(points[1].y)}`;
    }

    let d = `M ${fmt(points[0].x)} ${fmt(points[0].y)}`;
    for (let index = 1; index < points.length - 1; index += 1) {
      const previous = points[index - 1];
      const current = points[index];
      const next = points[index + 1];
      const inLength = Math.hypot(previous.x - current.x, previous.y - current.y);
      const outLength = Math.hypot(next.x - current.x, next.y - current.y);
      if (inLength < 0.01 || outLength < 0.01) continue;
      const r = Math.min(radius, inLength / 2, outLength / 2);
      const p1 = {
        x: current.x + ((previous.x - current.x) / inLength) * r,
        y: current.y + ((previous.y - current.y) / inLength) * r
      };
      const p2 = {
        x: current.x + ((next.x - current.x) / outLength) * r,
        y: current.y + ((next.y - current.y) / outLength) * r
      };
      d += ` L ${fmt(p1.x)} ${fmt(p1.y)} Q ${fmt(current.x)} ${fmt(current.y)} ${fmt(p2.x)} ${fmt(p2.y)}`;
    }
    const last = points[points.length - 1];
    d += ` L ${fmt(last.x)} ${fmt(last.y)}`;
    return d;
  }

  function buildRoute(link, offset = 0) {
    const from = getElementRect(link.from);
    const to = getElementRect(link.to);
    if (!from || !to) return null;

    const acx = from.x + from.width / 2;
    const acy = from.y + from.height / 2;
    const bcx = to.x + to.width / 2;
    const bcy = to.y + to.height / 2;
    const dx = bcx - acx;
    const dy = bcy - acy;

    const hGap = Math.abs(dx) - (from.width + to.width) / 2;
    const vGap = Math.abs(dy) - (from.height + to.height) / 2;
    const horizontal = hGap >= vGap;

    let start;
    let end;
    let points;

    if (horizontal) {
      const direction = dx >= 0 ? 1 : -1;
      const maxOffsetA = Math.max(0, from.height / 2 - 18);
      const maxOffsetB = Math.max(0, to.height / 2 - 18);
      const offsetA = clamp(dy * 0.2 + offset, -maxOffsetA, maxOffsetA);
      const offsetB = clamp(-dy * 0.2 + offset, -maxOffsetB, maxOffsetB);

      start = { x: direction > 0 ? from.x + from.width : from.x, y: acy + offsetA };
      end = { x: direction > 0 ? to.x : to.x + to.width, y: bcy + offsetB };

      if (Math.abs(start.y - end.y) < 0.5) {
        points = [start, end];
      } else {
        const midX = (start.x + end.x) / 2;
        points = [start, { x: midX, y: start.y }, { x: midX, y: end.y }, end];
      }
    } else {
      const direction = dy >= 0 ? 1 : -1;
      const maxOffsetA = Math.max(0, from.width / 2 - 18);
      const maxOffsetB = Math.max(0, to.width / 2 - 18);
      const offsetA = clamp(dx * 0.2 + offset, -maxOffsetA, maxOffsetA);
      const offsetB = clamp(-dx * 0.2 + offset, -maxOffsetB, maxOffsetB);

      start = { x: acx + offsetA, y: direction > 0 ? from.y + from.height : from.y };
      end = { x: bcx + offsetB, y: direction > 0 ? to.y : to.y + to.height };

      if (Math.abs(start.x - end.x) < 0.5) {
        points = [start, end];
      } else {
        const midY = (start.y + end.y) / 2;
        points = [start, { x: start.x, y: midY }, { x: end.x, y: midY }, end];
      }
    }

    points = simplifyPoints(points);
    return { points, d: roundedPath(points, 10) };
  }

  function polylineLength(points) {
    let length = 0;
    for (let index = 1; index < points.length; index += 1) {
      length += Math.hypot(points[index].x - points[index - 1].x, points[index].y - points[index - 1].y);
    }
    return length;
  }

  function pointAtDistance(points, distance) {
    if (!points.length) return { x: 0, y: 0 };
    if (points.length === 1) return { ...points[0] };
    const total = polylineLength(points);
    const target = clamp(distance, 0, total);
    let remaining = target;

    for (let index = 1; index < points.length; index += 1) {
      const a = points[index - 1];
      const b = points[index];
      const segment = Math.hypot(b.x - a.x, b.y - a.y);
      if (segment < 0.0001) continue;
      if (remaining <= segment) {
        const t = remaining / segment;
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      }
      remaining -= segment;
    }
    return { ...points[points.length - 1] };
  }

  function isHorizontalSegment(a, b) {
    return Math.abs(b.x - a.x) >= Math.abs(b.y - a.y);
  }

  function getLabelGeometry(points) {
    const total = polylineLength(points);
    const midpoint = pointAtDistance(points, total / 2);
    const before = pointAtDistance(points, Math.max(0, total / 2 - 3));
    const after = pointAtDistance(points, Math.min(total, total / 2 + 3));
    const horizontal = isHorizontalSegment(before, after);

    return horizontal
      ? { x: midpoint.x, y: midpoint.y - 9, anchor: 'middle', horizontal }
      : { x: midpoint.x + 11, y: midpoint.y, anchor: 'start', horizontal };
  }

  function markerUrl(kind, selected) {
    const base = kind === 'filled' ? 'filled' : 'open';
    return `url(#arch-mk-${base}${selected ? '-sel' : ''})`;
  }

  function renderLinks() {
    const selectedId = state.selection && state.selection.kind === 'link'
      ? state.selection.id
      : null;
    const offsets = getLinkOffsets();
    const chunks = [];

    for (const link of state.links) {
      const route = buildRoute(link, offsets.get(link.id) || 0);
      if (!route) continue;

      const { info } = getLinkType(link);
      const isSelected = link.id === selectedId;
      const labelGeometry = getLabelGeometry(route.points);
      const label = String(link.label || '').trim();
      const title = `${info.label} · ${getElementName(link.from)} → ${getElementName(link.to)}`;
      const dashClass = info.dash === 'dotted' ? ' dotted' : (info.dash === 'dashed' ? ' dashed' : '');

      chunks.push(`
        <g class="arch-link${isSelected ? ' selected' : ''}" data-id="${esc(link.id)}">
          <title>${esc(title)}</title>
          <path class="arch-link-hit" d="${route.d}"></path>
          <path class="arch-link-line${dashClass}" d="${route.d}" marker-end="${markerUrl(info.end, isSelected)}"></path>
          ${label ? `<text class="arch-link-label" x="${fmt(labelGeometry.x)}" y="${fmt(labelGeometry.y)}" text-anchor="${labelGeometry.anchor}" dominant-baseline="central">${esc(label)}</text>` : ''}
        </g>
      `);
    }

    els.linkRoot.innerHTML = chunks.join('');
  }

  /* ------------------------------------------------------------------
     View
     ------------------------------------------------------------------ */

  function applyView() {
    const { x, y, scale } = state.view;
    const width = els.canvas.clientWidth || 1;
    const height = els.canvas.clientHeight || 1;

    els.groupPan.style.transform = `translate(${x}px, ${y}px)`;
    els.groupLayer.style.zoom = String(scale);
    els.nodePan.style.transform = `translate(${x}px, ${y}px)`;
    els.nodeLayer.style.zoom = String(scale);

    els.edgeSvg.setAttribute(
      'viewBox',
      `${fmt(-x / scale)} ${fmt(-y / scale)} ${fmt(width / scale)} ${fmt(height / scale)}`
    );
    els.edgeSvg.setAttribute('preserveAspectRatio', 'none');

    els.canvas.style.backgroundSize = `${GRID_SIZE * scale}px ${GRID_SIZE * scale}px`;
    els.canvas.style.backgroundPosition = `${x}px ${y}px`;
    els.zoomReset.textContent = `${Math.round(scale * 100)}%`;

    if (labelEditor) {
      const link = findLink(labelEditor.id);
      if (link) positionLabelEditor(link);
    }
  }

  function refreshAll(options = {}) {
    const renderInspectorNow = options.inspector !== false;
    recomputeLayouts();
    renderNodes();
    renderGroups();
    renderLinks();
    updateToolUI();
    updateModeBanner();
    if (renderInspectorNow) renderInspector();
    applyView();
    updateUndoButtons();
  }

  function getWorkArea() {
    const width = els.canvas.clientWidth;
    const height = els.canvas.clientHeight;
    const canvasRect = els.canvas.getBoundingClientRect();
    let left = 18;
    let right = width - 18;
    let top = 88;
    let bottom = height - 70;

    if (els.toolbar && els.toolbar.offsetWidth) {
      const rect = els.toolbar.getBoundingClientRect();
      left = Math.max(left, rect.right - canvasRect.left + 20);
    }
    if (els.inspector && els.inspector.offsetWidth) {
      const rect = els.inspector.getBoundingClientRect();
      right = Math.min(right, rect.left - canvasRect.left - 20);
    }

    if (right - left < 240) {
      left = Math.min(90, width * 0.2);
      right = width - 20;
    }
    if (bottom - top < 160) {
      top = 72;
      bottom = height - 52;
    }

    const areaWidth = Math.max(120, right - left);
    const areaHeight = Math.max(120, bottom - top);

    return {
      left,
      right,
      top,
      bottom,
      width: areaWidth,
      height: areaHeight,
      cx: left + areaWidth / 2,
      cy: top + areaHeight / 2
    };
  }

  function getWorldCenter() {
    const area = getWorkArea();
    return {
      x: (area.cx - state.view.x) / state.view.scale,
      y: (area.cy - state.view.y) / state.view.scale
    };
  }

  function screenToWorld(clientX, clientY) {
    const rect = els.canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - state.view.x) / state.view.scale,
      y: (clientY - rect.top - state.view.y) / state.view.scale
    };
  }

  function zoomAt(screenX, screenY, nextScale) {
    const oldScale = state.view.scale;
    const scale = clamp(nextScale, MIN_SCALE, MAX_SCALE);
    if (Math.abs(scale - oldScale) < 0.0005) return;

    const worldX = (screenX - state.view.x) / oldScale;
    const worldY = (screenY - state.view.y) / oldScale;
    state.view.scale = scale;
    state.view.x = screenX - worldX * scale;
    state.view.y = screenY - worldY * scale;
    applyView();
  }

  function zoomBy(factor) {
    const area = getWorkArea();
    zoomAt(area.cx, area.cy, state.view.scale * factor);
    scheduleSave();
  }

  function resetZoom() {
    const area = getWorkArea();
    zoomAt(area.cx, area.cy, 1);
    scheduleSave();
  }

  function fitToView(options = {}) {
    const shouldSave = options.save !== false;
    recomputeLayouts();

    if (!state.nodes.length && !state.groups.length) {
      const area = getWorkArea();
      state.view = { x: area.cx, y: area.cy, scale: 1 };
      applyView();
      if (shouldSave) scheduleSave();
      return;
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const group of state.groups) {
      minX = Math.min(minX, group.x);
      minY = Math.min(minY, group.y);
      maxX = Math.max(maxX, group.x + group.width);
      maxY = Math.max(maxY, group.y + group.height);
    }
    for (const node of state.nodes) {
      const layout = node._layout || nodeLayout(node);
      minX = Math.min(minX, node.x);
      minY = Math.min(minY, node.y);
      maxX = Math.max(maxX, node.x + layout.width);
      maxY = Math.max(maxY, node.y + layout.height);
    }

    const boundsWidth = Math.max(1, maxX - minX);
    const boundsHeight = Math.max(1, maxY - minY);
    const area = getWorkArea();
    const availableWidth = Math.max(120, area.width - 48);
    const availableHeight = Math.max(120, area.height - 48);
    const scale = clamp(
      Math.min(availableWidth / boundsWidth, availableHeight / boundsHeight),
      MIN_SCALE,
      1.25
    );

    state.view.scale = scale;
    state.view.x = area.left + (area.width - boundsWidth * scale) / 2 - minX * scale;
    state.view.y = area.top + (area.height - boundsHeight * scale) / 2 - minY * scale;
    applyView();
    if (shouldSave) scheduleSave();
  }

  /* ------------------------------------------------------------------
     Selection
     ------------------------------------------------------------------ */

  function selectElement(kind, id) {
    let next = null;
    if (kind === 'node' && findNode(id)) next = { kind: 'node', id };
    else if (kind === 'group' && findGroup(id)) next = { kind: 'group', id };
    else if (kind === 'link' && findLink(id)) next = { kind: 'link', id };

    const current = state.selection;
    const same = (!next && !current)
      || (next && current && next.kind === current.kind && next.id === current.id);

    if (labelEditor && !(next && next.kind === 'link' && next.id === labelEditor.id)) {
      closeLabelEditor(true);
    }

    state.selection = next;
    if (!same) refreshAll({ inspector: true });
  }

  /* ------------------------------------------------------------------
     Inspector
     ------------------------------------------------------------------ */

  function emptyInspectorHTML() {
    const palette = NODE_TYPE_ORDER.map((type) => {
      const info = NODE_TYPES[type];
      return `
        <button class="arch-palette-btn" type="button" data-action="add-element" data-type="${type}" title="新建${esc(info.label)}">
          <span class="arch-palette-icon" style="color:${THEMES[info.color].accent}">${iconSvg(info.icon)}</span>
          <span>${esc(info.label)}</span>
        </button>
      `;
    }).join('');

    const groupButton = `
      <button class="arch-palette-btn" type="button" data-action="add-group" title="新建分组">
        <span class="arch-palette-icon" style="color:${THEMES[GROUP_TYPE.color].accent}">${iconSvg(GROUP_TYPE.icon)}</span>
        <span>分组</span>
      </button>
    `;

    return `
      <div class="inspector-empty">
        <div class="empty-icon">${EMPTY_ICON}</div>
        <h2 class="empty-title">添加架构元素</h2>
        <p class="empty-copy">点击下方类型快速新建，或双击画布空白处。<br>选中元素后可在属性面板中修改名称与类型。</p>
        <div class="arch-palette">${palette}${groupButton}</div>
        <div class="stats">
          <div class="stat"><strong>${state.nodes.length}</strong><span>元素</span></div>
          <div class="stat"><strong>${state.groups.length}</strong><span>分组</span></div>
          <div class="stat"><strong>${state.links.length}</strong><span>连接</span></div>
        </div>
        <div class="empty-divider"></div>
        <div class="shortcut-list">
          <div class="shortcut-row"><span>新建元素</span><span><kbd>C</kbd></span></div>
          <div class="shortcut-row"><span>新建分组</span><span><kbd>G</kbd></span></div>
          <div class="shortcut-row"><span>删除所选</span><span><kbd>Delete</kbd></span></div>
          <div class="shortcut-row"><span>适应画布</span><span><kbd>F</kbd></span></div>
          <div class="shortcut-row"><span>撤销</span><span><kbd>Ctrl</kbd><kbd>Z</kbd></span></div>
        </div>
      </div>
    `;
  }

  function connectInspectorHTML() {
    const conf = LINK_TYPES[state.connect.type] || LINK_TYPES.sync;
    const source = state.connect.sourceId ? getElementName(state.connect.sourceId) : '';

    return `
      <div class="inspector-empty">
        <div class="empty-icon">${conf.icon}</div>
        <h2 class="empty-title">${source ? '选择目标元素' : `添加${esc(conf.label)}连接`}</h2>
        <p class="empty-copy">${esc(conf.hint)}。按 <b>Esc</b> 可随时取消。</p>
        <div class="connect-steps">
          <div class="connect-step ${source ? 'done' : ''}">
            <span class="step-num">${source ? '✓' : '1'}</span>
            <span>${source ? esc(source) : '点击起点元素'}</span>
          </div>
          <div class="connect-step">
            <span class="step-num">2</span>
            <span>点击目标元素完成${esc(conf.label)}连接</span>
          </div>
        </div>
        <button class="btn ghost" type="button" data-action="cancel-connect">取消连接</button>
      </div>
    `;
  }

  function themeSwatchesHTML(selectedColor) {
    return THEME_ORDER.map((id) => {
      const theme = THEMES[id];
      const active = selectedColor === id;
      return `
        <button class="swatch${active ? ' active' : ''}"
                type="button"
                data-color="${id}"
                style="--sw:${theme.accent}"
                title="${theme.label}"
                aria-label="主题色：${theme.label}"
                aria-pressed="${active}">
          ${CHECK_ICON}
        </button>
      `;
    }).join('');
  }

  function nodeTypeOptionsHTML(selected) {
    return NODE_TYPE_ORDER.map((type) => {
      const info = NODE_TYPES[type];
      return `<option value="${type}" ${type === selected ? 'selected' : ''}>${esc(info.label)} · ${esc(info.english)}</option>`;
    }).join('');
  }

  function linkTypeOptionsHTML(selected) {
    return LINK_TYPE_ORDER.map((type) => {
      const info = LINK_TYPES[type];
      return `<option value="${type}" ${type === selected ? 'selected' : ''}>${esc(info.label)} · ${esc(info.english)}</option>`;
    }).join('');
  }

  function nodeInspectorHTML(node) {
    const { type, info } = getNodeType(node);
    const theme = themeFor(node.color);
    const linkCount = state.links.filter((link) => link.from === node.id || link.to === node.id).length;
    const name = getNodeName(node);
    const groupOptions = state.groups.length
      ? state.groups.map((group) => (
        `<option value="${esc(group.id)}" ${node.groupId === group.id ? 'selected' : ''}>${esc(getGroupName(group))}</option>`
      )).join('')
      : '';

    return `
      <div class="panel-head">
        <div class="panel-head-copy">
          <div class="panel-eyebrow">
            <span class="panel-chip-dot" style="--chip:${theme.accent}"></span>
            <span>${esc(info.label)}</span>
          </div>
          <div class="panel-title" id="archInspectorTitle">${esc(name)}</div>
          <div class="panel-subtitle">${linkCount} 条连接 · 自动保存</div>
        </div>
        <button class="icon-btn danger-hover" type="button" data-action="delete-node" title="删除元素" aria-label="删除元素">
          ${TRASH_ICON}
        </button>
      </div>
      <div class="panel-scroll">
        <div class="field">
          <label for="archNodeName">名称</label>
          <input id="archNodeName" data-field="name" type="text" value="${esc(node.name)}" maxlength="80" autocomplete="off" spellcheck="false" placeholder="如 订单服务">
        </div>

        <div class="field">
          <label for="archNodeType">元素类型</label>
          <select id="archNodeType" data-field="type">${nodeTypeOptionsHTML(type)}</select>
          <p class="field-help">${esc(info.description)}</p>
        </div>

        <div class="field">
          <label for="archNodeDesc">描述</label>
          <input id="archNodeDesc" data-field="description" type="text" value="${esc(node.description)}" maxlength="120" autocomplete="off" spellcheck="false" placeholder="如 Spring Boot · REST">
        </div>

        <div class="field">
          <span class="field-label">主题色</span>
          <div class="swatches">${themeSwatchesHTML(node.color)}</div>
        </div>

        <div class="field">
          <label for="archNodeGroup">所属分组</label>
          <select id="archNodeGroup" data-field="groupId">
            <option value="" ${!node.groupId ? 'selected' : ''}>不属于分组</option>
            ${groupOptions}
          </select>
          <p class="field-help">也可以直接拖动元素进出分组框。</p>
        </div>

        <div class="field-row">
          <div class="field">
            <label for="archNodeWidth">宽度</label>
            <input id="archNodeWidth" data-field="width" type="text" inputmode="numeric" value="${Math.round(node.width)}" autocomplete="off" spellcheck="false">
          </div>
          <div class="field">
            <label for="archNodeHeight">高度</label>
            <input id="archNodeHeight" data-field="height" type="text" inputmode="numeric" value="${Math.round(node.height)}" autocomplete="off" spellcheck="false">
          </div>
        </div>

        <div class="panel-tip">
          拖动元素可移动位置；拖入分组框会自动加入该分组。<br>
          双击元素可快速聚焦名称，方向键可微调位置。
        </div>
      </div>
    `;
  }

  function groupInspectorHTML(group) {
    const theme = themeFor(group.color);
    const members = groupMembers(group.id);
    const name = getGroupName(group);
    const memberList = members.length
      ? `<div class="arch-member-list">${members.map((node) => `<span class="arch-member-pill">${esc(getNodeName(node))}</span>`).join('')}</div>`
      : '<p class="field-help">还没有元素加入该分组，拖动元素到框内即可。</p>';

    return `
      <div class="panel-head">
        <div class="panel-head-copy">
          <div class="panel-eyebrow">
            <span class="panel-chip-dot" style="--chip:${theme.accent}"></span>
            <span>分组</span>
          </div>
          <div class="panel-title" id="archInspectorTitle">${esc(name)}</div>
          <div class="panel-subtitle">${members.length} 个元素 · 自动保存</div>
        </div>
        <button class="icon-btn danger-hover" type="button" data-action="delete-group" title="删除分组" aria-label="删除分组">
          ${TRASH_ICON}
        </button>
      </div>
      <div class="panel-scroll">
        <div class="field">
          <label for="archGroupName">名称</label>
          <input id="archGroupName" data-field="name" type="text" value="${esc(group.name)}" maxlength="80" autocomplete="off" spellcheck="false" placeholder="如 业务服务">
        </div>

        <div class="field">
          <label for="archGroupDesc">描述</label>
          <input id="archGroupDesc" data-field="description" type="text" value="${esc(group.description)}" maxlength="120" autocomplete="off" spellcheck="false" placeholder="如 核心业务能力">
        </div>

        <div class="field">
          <span class="field-label">主题色</span>
          <div class="swatches">${themeSwatchesHTML(group.color)}</div>
        </div>

        <div class="field-row">
          <div class="field">
            <label for="archGroupWidth">宽度</label>
            <input id="archGroupWidth" data-field="width" type="text" inputmode="numeric" value="${Math.round(group.width)}" autocomplete="off" spellcheck="false">
          </div>
          <div class="field">
            <label for="archGroupHeight">高度</label>
            <input id="archGroupHeight" data-field="height" type="text" inputmode="numeric" value="${Math.round(group.height)}" autocomplete="off" spellcheck="false">
          </div>
        </div>

        <div class="field">
          <span class="field-label">成员</span>
          ${memberList}
        </div>

        <div class="panel-tip">
          拖动分组会带走成员；元素拖入 / 拖出分组会自动更新归属。<br>
          选中分组后可拖动右下角手柄调整大小。
        </div>
      </div>
    `;
  }

  function linkInspectorHTML(link) {
    const { type, info } = getLinkType(link);
    const from = findNode(link.from) || findGroup(link.from);
    const to = findNode(link.to) || findGroup(link.to);
    const fromTheme = themeFor(from && from.color);
    const toTheme = themeFor(to && to.color);
    const fromName = getElementName(link.from);
    const toName = getElementName(link.to);

    return `
      <div class="panel-head">
        <div class="panel-head-copy">
          <div class="panel-eyebrow">
            <span class="panel-chip-dot" style="--chip:#4F46E5"></span>
            <span>连接</span>
          </div>
          <div class="panel-title" id="archInspectorTitle">${esc(fromName)} → ${esc(toName)}</div>
          <div class="panel-subtitle">${esc(info.label)} · 端点可以交换</div>
        </div>
        <button class="icon-btn danger-hover" type="button" data-action="delete-link" title="删除连接" aria-label="删除连接">
          ${TRASH_ICON}
        </button>
      </div>
      <div class="panel-scroll">
        <div class="endpoint-card">
          <div class="endpoint" title="${esc(fromName)}">
            <span class="endpoint-dot" style="--dot:${fromTheme.accent}"></span>
            <span class="endpoint-name">${esc(fromName)}</span>
          </div>
          <span class="endpoint-arrow">${ARROW_ICON}</span>
          <div class="endpoint" title="${esc(toName)}">
            <span class="endpoint-dot" style="--dot:${toTheme.accent}"></span>
            <span class="endpoint-name">${esc(toName)}</span>
          </div>
          <button class="swap-btn" type="button" data-action="swap-link" title="交换两端" aria-label="交换两端">
            ${SWAP_ICON}
          </button>
        </div>

        <div class="field">
          <label for="archLinkType">连接类型</label>
          <select id="archLinkType" data-field="type">${linkTypeOptionsHTML(type)}</select>
        </div>

        <div class="field">
          <label for="archLinkLabel">连接标签</label>
          <input id="archLinkLabel" data-field="label" type="text" value="${esc(link.label)}" maxlength="80" autocomplete="off" spellcheck="false" placeholder="如 REST / 发布事件">
        </div>

        <div class="panel-tip">
          <b>双击箭头</b>可直接在原地输入文本；也可以在上方「连接标签」中编辑。<br>
          箭头指向目标元素；调用为实线实心箭头，异步与数据流使用虚线 / 点线开放箭头。
        </div>
      </div>
    `;
  }

  function renderInspector() {
    if (state.selection) {
      if (state.selection.kind === 'node') {
        const node = findNode(state.selection.id);
        if (!node) state.selection = null;
        else {
          els.inspector.classList.remove('is-empty');
          els.inspector.innerHTML = nodeInspectorHTML(node);
          return;
        }
      } else if (state.selection.kind === 'group') {
        const group = findGroup(state.selection.id);
        if (!group) state.selection = null;
        else {
          els.inspector.classList.remove('is-empty');
          els.inspector.innerHTML = groupInspectorHTML(group);
          return;
        }
      } else if (state.selection.kind === 'link') {
        const link = findLink(state.selection.id);
        if (!link) state.selection = null;
        else {
          els.inspector.classList.remove('is-empty');
          els.inspector.innerHTML = linkInspectorHTML(link);
          return;
        }
      }
    }

    els.inspector.classList.add('is-empty');
    els.inspector.innerHTML = state.tool === 'link'
      ? connectInspectorHTML()
      : emptyInspectorHTML();
  }

  function updateInspectorMeta() {
    const selection = state.selection;
    if (!selection) return;
    const title = els.inspector.querySelector('#archInspectorTitle');
    const subtitle = els.inspector.querySelector('.panel-subtitle');

    if (selection.kind === 'node') {
      const node = findNode(selection.id);
      if (!node) return;
      const linkCount = state.links.filter((link) => link.from === node.id || link.to === node.id).length;
      if (title) title.textContent = getNodeName(node);
      if (subtitle) subtitle.textContent = `${linkCount} 条连接 · 自动保存`;
    } else if (selection.kind === 'group') {
      const group = findGroup(selection.id);
      if (!group) return;
      if (title) title.textContent = getGroupName(group);
      if (subtitle) subtitle.textContent = `${groupMembers(group.id).length} 个元素 · 自动保存`;
    } else if (selection.kind === 'link') {
      const link = findLink(selection.id);
      if (!link) return;
      if (title) title.textContent = `${getElementName(link.from)} → ${getElementName(link.to)}`;
      if (subtitle) subtitle.textContent = `${getLinkType(link).info.label} · 端点可以交换`;
    }
  }

  /* ------------------------------------------------------------------
     Toolbar / banner / preview
     ------------------------------------------------------------------ */

  function updateToolUI() {
    els.toolbar.querySelectorAll('.tool-btn').forEach((button) => {
      const isSelect = button.dataset.archTool === 'select';
      const linkType = button.dataset.archLink;
      let active = false;
      if (isSelect) active = state.tool === 'select';
      else if (linkType) active = state.tool === 'link' && state.connect.type === linkType;
      button.classList.toggle('active', active);
    });
    els.canvas.classList.toggle('connect-mode', state.tool === 'link');
  }

  function updateModeBanner() {
    if (state.tool !== 'link' || !state.connect.type) {
      els.modeBanner.classList.remove('visible');
      return;
    }

    const conf = LINK_TYPES[state.connect.type] || LINK_TYPES.sync;
    const source = state.connect.sourceId ? getElementName(state.connect.sourceId) : '';
    els.modeIcon.innerHTML = conf.icon;
    els.modeText.innerHTML = source
      ? `已选择起点 <strong>${esc(source)}</strong>，点击目标元素完成${esc(conf.label)}`
      : esc(conf.hint);
    els.modeBanner.classList.add('visible');
  }

  function hideConnectPreview() {
    els.previewRoot.innerHTML = '';
  }

  function updateConnectPreview(clientX, clientY) {
    if (state.tool !== 'link' || !state.connect.sourceId) {
      hideConnectPreview();
      return;
    }

    const rect = getElementRect(state.connect.sourceId);
    if (!rect) {
      hideConnectPreview();
      return;
    }

    const world = screenToWorld(clientX, clientY);
    const anchors = [
      { x: rect.x + rect.width / 2, y: rect.y, side: 'top' },
      { x: rect.x + rect.width, y: rect.y + rect.height / 2, side: 'right' },
      { x: rect.x + rect.width / 2, y: rect.y + rect.height, side: 'bottom' },
      { x: rect.x, y: rect.y + rect.height / 2, side: 'left' }
    ];

    let start = anchors[0];
    let best = Infinity;
    for (const anchor of anchors) {
      const distance = Math.hypot(anchor.x - world.x, anchor.y - world.y);
      if (distance < best) {
        best = distance;
        start = anchor;
      }
    }

    const end = { x: world.x, y: world.y };
    let control;
    if (start.side === 'left' || start.side === 'right') {
      const direction = start.side === 'right' ? 1 : -1;
      const amount = Math.min(70, Math.abs(end.x - start.x) * 0.45 + 24);
      control = { x: start.x + direction * amount, y: start.y };
    } else {
      const direction = start.side === 'bottom' ? 1 : -1;
      const amount = Math.min(70, Math.abs(end.y - start.y) * 0.45 + 24);
      control = { x: start.x, y: start.y + direction * amount };
    }

    const d = `M ${fmt(start.x)} ${fmt(start.y)} Q ${fmt(control.x)} ${fmt(control.y)} ${fmt(end.x)} ${fmt(end.y)}`;
    els.previewRoot.innerHTML = `
      <path class="connect-preview" d="${d}"></path>
      <circle class="connect-preview-dot" cx="${fmt(end.x)}" cy="${fmt(end.y)}" r="3.6"></circle>
    `;
  }

  /* ------------------------------------------------------------------
     Element creation
     ------------------------------------------------------------------ */

  function nextNodeName(type) {
    const info = NODE_TYPES[type] || NODE_TYPES.component;
    const used = new Set(state.nodes.map((node) => String(node.name || '').trim()));
    let suffix = 1;
    while (used.has(`${info.nameBase} ${suffix}`)) suffix += 1;
    return `${info.nameBase} ${suffix}`;
  }

  function nextGroupName() {
    const used = new Set(state.groups.map((group) => String(group.name || '').trim()));
    let suffix = 1;
    while (used.has(`分组 ${suffix}`)) suffix += 1;
    return `分组 ${suffix}`;
  }

  function findOpenSpot(x, y, width, height) {
    const rects = state.nodes.map((node) => {
      const layout = node._layout || nodeLayout(node);
      return { x: node.x, y: node.y, width: layout.width, height: layout.height };
    });

    let px = Math.round(x);
    let py = Math.round(y);
    let attempts = 0;

    const overlaps = () => rects.some((rect) => (
      px < rect.x + rect.width + 16
      && px + width + 16 > rect.x
      && py < rect.y + rect.height + 16
      && py + height + 16 > rect.y
    ));

    while (overlaps() && attempts < 40) {
      px += 32;
      py += 26;
      attempts += 1;
    }
    return { x: px, y: py };
  }

  function addNodeAt(worldX, worldY, type = 'component') {
    closeLabelEditor(true);
    blurActiveEditor();
    const info = NODE_TYPES[type] || NODE_TYPES.component;
    const width = info.defaultWidth;
    const height = info.defaultHeight;
    const spot = findOpenSpot(worldX - width / 2, worldY - height / 2, width, height);
    const centerX = spot.x + width / 2;
    const centerY = spot.y + height / 2;
    const group = resolveGroupAtPoint(centerX, centerY);

    const node = {
      id: uid('n'),
      name: nextNodeName(type),
      type,
      color: info.color,
      description: '',
      x: spot.x,
      y: spot.y,
      width,
      height,
      groupId: group ? group.id : null
    };

    state.tool = 'select';
    state.connect = { type: null, sourceId: null };
    hideConnectPreview();
    state.nodes.push(node);
    state.selection = { kind: 'node', id: node.id };

    refreshAll({ inspector: true });
    commitHistory();
    scheduleSave();
    focusInspectorName();
  }

  function addNodeAtCenter(type = 'component') {
    const center = getWorldCenter();
    addNodeAt(center.x, center.y, type);
  }

  function addGroupAt(worldX, worldY) {
    closeLabelEditor(true);
    blurActiveEditor();
    const width = GROUP_TYPE.defaultWidth;
    const height = GROUP_TYPE.defaultHeight;
    const x = Math.round(worldX - width / 2);
    const y = Math.round(worldY - height / 2);

    const group = {
      id: uid('g'),
      name: nextGroupName(),
      description: '',
      color: GROUP_TYPE.color,
      x,
      y,
      width,
      height
    };

    state.tool = 'select';
    state.connect = { type: null, sourceId: null };
    hideConnectPreview();
    state.groups.push(group);

    for (const node of state.nodes) {
      const layout = node._layout || nodeLayout(node);
      const cx = node.x + layout.width / 2;
      const cy = node.y + layout.height / 2;
      if (cx >= group.x && cx <= group.x + group.width && cy >= group.y && cy <= group.y + group.height) {
        node.groupId = group.id;
      }
    }

    state.selection = { kind: 'group', id: group.id };
    refreshAll({ inspector: true });
    commitHistory();
    scheduleSave();
    focusInspectorName();
  }

  function addGroupAtCenter() {
    const center = getWorldCenter();
    addGroupAt(center.x, center.y);
  }

  function focusInspectorName() {
    requestAnimationFrame(() => {
      const input = els.inspector.querySelector('[data-field="name"]');
      if (input) {
        input.focus();
        input.select();
      }
    });
  }

  /* ------------------------------------------------------------------
     Link mode
     ------------------------------------------------------------------ */

  function startLinkMode(type) {
    if (!LINK_TYPES[type]) return;
    if (state.tool === 'link' && state.connect.type === type) {
      cancelConnect();
      return;
    }

    closeLabelEditor(true);
    blurActiveEditor();
    state.tool = 'link';
    state.connect = { type, sourceId: null };
    state.selection = null;
    hideConnectPreview();
    refreshAll({ inspector: true });
  }

  function setSelectTool() {
    if (state.tool === 'link' || state.connect.type) {
      cancelConnect();
      return;
    }
    state.tool = 'select';
    updateToolUI();
    updateModeBanner();
  }

  function cancelConnect() {
    const wasConnecting = state.tool === 'link' || Boolean(state.connect.type);
    state.tool = 'select';
    state.connect = { type: null, sourceId: null };
    hideConnectPreview();

    if (wasConnecting) {
      refreshAll({ inspector: true });
    } else {
      updateToolUI();
      updateModeBanner();
    }
  }

  function handleConnectClick(elementId) {
    if (state.tool !== 'link' || !state.connect.type) return;
    const exists = findNode(elementId) || findGroup(elementId);
    if (!exists) return;

    if (!state.connect.sourceId) {
      state.connect.sourceId = elementId;
      hideConnectPreview();
      refreshAll({ inspector: true });
      return;
    }

    if (state.connect.sourceId === elementId) {
      showToast('请在另一个元素上结束连线');
      return;
    }

    const sourceId = state.connect.sourceId;
    if (!findNode(sourceId) && !findGroup(sourceId)) {
      state.connect.sourceId = null;
      refreshAll({ inspector: true });
      return;
    }

    const link = {
      id: uid('l'),
      type: state.connect.type,
      from: sourceId,
      to: elementId,
      label: ''
    };

    state.links.push(link);
    state.selection = { kind: 'link', id: link.id };
    state.tool = 'select';
    state.connect = { type: null, sourceId: null };
    hideConnectPreview();

    refreshAll({ inspector: true });
    commitHistory();
    scheduleSave();
  }

  /* ------------------------------------------------------------------
     Inline arrow label editor
     ------------------------------------------------------------------ */

  function linkRoute(link) {
    const offsets = getLinkOffsets();
    return buildRoute(link, offsets.get(link.id) || 0);
  }

  function syncInspectorLabel(value) {
    const input = els.inspector.querySelector('#archLinkLabel');
    if (input && input !== document.activeElement) {
      input.value = value;
    }
  }

  function positionLabelEditor(link) {
    if (!link) return false;
    const route = linkRoute(link);
    if (!route) return false;
    const geometry = getLabelGeometry(route.points);
    els.labelEditor.style.left = `${fmt(geometry.x * state.view.scale + state.view.x)}px`;
    els.labelEditor.style.top = `${fmt(geometry.y * state.view.scale + state.view.y)}px`;
    return true;
  }

  function hideLabelEditor() {
    if (!labelEditor) return;
    labelEditor = null;
    els.labelEditor.hidden = true;
    els.labelInput.value = '';
  }

  function openLabelEditor(linkId) {
    const link = findLink(linkId);
    if (!link) return;

    if (labelEditor && labelEditor.id === link.id) {
      positionLabelEditor(link);
      els.labelInput.focus();
      els.labelInput.select();
      return;
    }
    if (labelEditor) closeLabelEditor(true);

    if (!linkRoute(link)) {
      selectElement('link', link.id);
      requestAnimationFrame(() => {
        const input = els.inspector.querySelector('[data-field="label"]');
        if (input) {
          input.focus();
          input.select();
        }
      });
      return;
    }

    selectElement('link', link.id);
    labelEditor = { id: link.id, original: link.label };
    els.labelInput.value = link.label;
    els.labelEditor.hidden = false;
    positionLabelEditor(link);
    els.labelInput.focus();
    els.labelInput.select();
    requestAnimationFrame(() => {
      if (labelEditor && labelEditor.id === link.id && document.activeElement !== els.labelInput) {
        els.labelInput.focus();
        els.labelInput.select();
      }
    });
  }

  function closeLabelEditor(commit = true) {
    if (!labelEditor) return;
    const editor = labelEditor;
    labelEditor = null;
    const link = findLink(editor.id);

    if (link) {
      if (commit) {
        link.label = els.labelInput.value.slice(0, 80);
        renderLinks();
        syncInspectorLabel(link.label);
        commitHistory();
        scheduleSave();
      } else {
        link.label = editor.original;
        renderLinks();
        syncInspectorLabel(link.label);
        scheduleSave();
      }
    }

    els.labelEditor.hidden = true;
    els.labelInput.value = '';
  }

  function onLabelEditorInput() {
    if (!labelEditor) return;
    const link = findLink(labelEditor.id);
    if (!link) {
      hideLabelEditor();
      return;
    }
    link.label = els.labelInput.value.slice(0, 80);
    renderLinks();
    syncInspectorLabel(link.label);
    scheduleHistory();
    scheduleSave();
  }

  function onLabelEditorKeyDown(event) {
    if (event.isComposing) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      closeLabelEditor(true);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeLabelEditor(false);
    }
  }

  /* ------------------------------------------------------------------
     Editing
     ------------------------------------------------------------------ */

  function deleteSelected() {
    const selection = state.selection;
    if (!selection) return;

    hideLabelEditor();

    if (selection.kind === 'node') {
      const node = findNode(selection.id);
      if (!node) return;
      const name = getNodeName(node);
      state.nodes = state.nodes.filter((item) => item.id !== selection.id);
      state.links = state.links.filter((link) => link.from !== selection.id && link.to !== selection.id);
      state.selection = null;
      refreshAll({ inspector: true });
      commitHistory();
      scheduleSave();
      showToast(`已删除「${name}」`, { label: '撤销', onClick: undo });
      return;
    }

    if (selection.kind === 'group') {
      const group = findGroup(selection.id);
      if (!group) return;
      const name = getGroupName(group);
      state.groups = state.groups.filter((item) => item.id !== selection.id);
      for (const node of state.nodes) {
        if (node.groupId === selection.id) node.groupId = null;
      }
      state.links = state.links.filter((link) => link.from !== selection.id && link.to !== selection.id);
      state.selection = null;
      refreshAll({ inspector: true });
      commitHistory();
      scheduleSave();
      showToast(`已删除分组「${name}」，成员已保留`, { label: '撤销', onClick: undo });
      return;
    }

    if (selection.kind === 'link') {
      const link = findLink(selection.id);
      if (!link) return;
      state.links = state.links.filter((item) => item.id !== selection.id);
      state.selection = null;
      refreshAll({ inspector: true });
      commitHistory();
      scheduleSave();
      showToast('已删除连接', { label: '撤销', onClick: undo });
    }
  }

  function nudgeSelected(deltaX, deltaY) {
    const selection = state.selection;
    if (!selection) return;

    if (selection.kind === 'node') {
      const node = findNode(selection.id);
      if (!node) return;
      node.x = Math.round(node.x + deltaX);
      node.y = Math.round(node.y + deltaY);
      applyNodePosition(node);
    } else if (selection.kind === 'group') {
      const group = findGroup(selection.id);
      if (!group) return;
      group.x += deltaX;
      group.y += deltaY;
      applyGroupPosition(group);
      for (const node of groupMembers(group.id)) {
        node.x += deltaX;
        node.y += deltaY;
        applyNodePosition(node);
      }
    } else {
      return;
    }

    renderLinks();
    scheduleHistory();
    scheduleSave();
  }

  function applyNodePosition(node) {
    const el = nodeEls.get(node.id);
    if (!el) return;
    el.style.left = `${fmt(node.x)}px`;
    el.style.top = `${fmt(node.y)}px`;
  }

  function applyGroupPosition(group) {
    const el = groupEls.get(group.id);
    if (!el) return;
    el.style.left = `${fmt(group.x)}px`;
    el.style.top = `${fmt(group.y)}px`;
  }

  /* ------------------------------------------------------------------
     Inspector events
     ------------------------------------------------------------------ */

  function readDimension(value, min, max) {
    const number = Number(String(value).trim());
    if (!Number.isFinite(number) || number <= 0) return null;
    return clamp(number, min, max);
  }

  function onInspectorInput(event) {
    const target = closestEl(event.target, '[data-field]');
    if (!target) return;

    const field = target.dataset.field;
    const selection = state.selection;
    if (!selection) return;

    if (selection.kind === 'node') {
      const node = findNode(selection.id);
      if (!node) return;

      switch (field) {
        case 'name':
          node.name = target.value;
          break;
        case 'description':
          node.description = target.value;
          break;
        case 'type':
          if (!NODE_TYPES[target.value]) return;
          node.type = target.value;
          refreshAll({ inspector: true });
          commitHistory();
          scheduleSave();
          return;
        case 'width': {
          const value = readDimension(target.value, 120, 560);
          if (value === null) return;
          node.width = value;
          break;
        }
        case 'height': {
          const value = readDimension(target.value, 48, 320);
          if (value === null) return;
          node.height = value;
          break;
        }
        case 'groupId': {
          const nextGroup = target.value ? findGroup(target.value) : null;
          node.groupId = nextGroup ? nextGroup.id : null;
          refreshAll({ inspector: true });
          commitHistory();
          scheduleSave();
          return;
        }
        default:
          return;
      }
    } else if (selection.kind === 'group') {
      const group = findGroup(selection.id);
      if (!group) return;

      switch (field) {
        case 'name':
          group.name = target.value;
          break;
        case 'description':
          group.description = target.value;
          break;
        case 'width': {
          const value = readDimension(target.value, GROUP_TYPE.minWidth, GROUP_TYPE.maxWidth);
          if (value === null) return;
          group.width = value;
          break;
        }
        case 'height': {
          const value = readDimension(target.value, GROUP_TYPE.minHeight, GROUP_TYPE.maxHeight);
          if (value === null) return;
          group.height = value;
          break;
        }
        default:
          return;
      }
    } else if (selection.kind === 'link') {
      const link = findLink(selection.id);
      if (!link) return;

      switch (field) {
        case 'type':
          if (!LINK_TYPES[target.value]) return;
          link.type = target.value;
          break;
        case 'label':
          link.label = target.value;
          break;
        default:
          return;
      }
    } else {
      return;
    }

    refreshAll({ inspector: false });
    updateInspectorMeta();
    scheduleHistory();
    scheduleSave();
  }

  function onInspectorFocusOut(event) {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (!target.matches('[data-field]')) return;

    const field = target.dataset.field;
    if (field === 'width' || field === 'height') {
      const selection = state.selection;
      let item = null;
      if (selection && selection.kind === 'node') item = findNode(selection.id);
      else if (selection && selection.kind === 'group') item = findGroup(selection.id);

      if (item) {
        // 输入非法值时回填模型值，但不重建属性面板，避免打断 Tab 焦点流转
        target.value = String(Math.round(field === 'width' ? item.width : item.height));
        refreshAll({ inspector: false });
      }
    }
    commitHistory();
  }

  function onInspectorClick(event) {
    const colorButton = closestEl(event.target, '[data-color]');
    if (colorButton) {
      const selection = state.selection;
      if (!selection || (selection.kind !== 'node' && selection.kind !== 'group')) return;
      const item = selection.kind === 'node' ? findNode(selection.id) : findGroup(selection.id);
      const color = colorButton.dataset.color;
      if (!item || !THEMES[color] || item.color === color) return;
      item.color = color;
      refreshAll({ inspector: true });
      commitHistory();
      scheduleSave();
      return;
    }

    const actionButton = closestEl(event.target, '[data-action]');
    if (!actionButton) return;
    const action = actionButton.dataset.action;

    if (action === 'add-element') {
      addNodeAtCenter(actionButton.dataset.type || 'component');
      return;
    }
    if (action === 'add-group') {
      addGroupAtCenter();
      return;
    }
    if (action === 'delete-node' || action === 'delete-group' || action === 'delete-link') {
      deleteSelected();
      return;
    }
    if (action === 'swap-link') {
      if (!state.selection || state.selection.kind !== 'link') return;
      const link = findLink(state.selection.id);
      if (!link) return;
      const from = link.from;
      link.from = link.to;
      link.to = from;
      refreshAll({ inspector: true });
      commitHistory();
      scheduleSave();
      return;
    }
    if (action === 'cancel-connect') {
      cancelConnect();
    }
  }

  /* ------------------------------------------------------------------
     Pointer interactions
     ------------------------------------------------------------------ */

  function snapValue(value) {
    return Math.round(value / 8) * 8;
  }

  function onNodePointerDown(event) {
    if (event.button !== 0 || state.spaceDown) return;
    const nodeEl = closestEl(event.target, '.arch-node');
    if (!nodeEl) return;
    const node = findNode(nodeEl.dataset.id);
    if (!node) return;

    event.preventDefault();
    event.stopPropagation();
    blurFocusBeforeCanvasInteraction();

    if (state.tool === 'link') {
      handleConnectClick(node.id);
      return;
    }

    selectElement('node', node.id);
    state.drag = {
      mode: 'node',
      pointerId: event.pointerId,
      id: node.id,
      startClientX: event.clientX,
      startClientY: event.clientY,
      originX: node.x,
      originY: node.y,
      moved: false
    };
  }

  function onNodeDoubleClick(event) {
    if (state.tool === 'link') return;
    const nodeEl = closestEl(event.target, '.arch-node');
    if (!nodeEl) return;
    event.preventDefault();
    event.stopPropagation();
    const node = findNode(nodeEl.dataset.id);
    if (!node) return;
    selectElement('node', node.id);
    focusInspectorName();
  }

  function onGroupPointerDown(event) {
    if (event.button !== 0 || state.spaceDown) return;
    const groupEl = closestEl(event.target, '.arch-group');
    if (!groupEl) return;
    const group = findGroup(groupEl.dataset.id);
    if (!group) return;

    event.preventDefault();
    event.stopPropagation();
    blurFocusBeforeCanvasInteraction();

    if (state.tool === 'link') {
      handleConnectClick(group.id);
      return;
    }

    const resizeHandle = closestEl(event.target, '.arch-group-resize');
    selectElement('group', group.id);

    if (resizeHandle) {
      state.drag = {
        mode: 'resize',
        pointerId: event.pointerId,
        id: group.id,
        startClientX: event.clientX,
        startClientY: event.clientY,
        originW: group.width,
        originH: group.height,
        moved: false
      };
      return;
    }

    const members = groupMembers(group.id).map((node) => ({ id: node.id, x: node.x, y: node.y }));
    state.drag = {
      mode: 'group',
      pointerId: event.pointerId,
      id: group.id,
      startClientX: event.clientX,
      startClientY: event.clientY,
      originX: group.x,
      originY: group.y,
      members,
      moved: false
    };
  }

  function onGroupDoubleClick(event) {
    if (state.tool === 'link') return;
    const groupEl = closestEl(event.target, '.arch-group');
    if (!groupEl) return;
    event.preventDefault();
    event.stopPropagation();
    const group = findGroup(groupEl.dataset.id);
    if (!group) return;
    selectElement('group', group.id);
    focusInspectorName();
  }

  function onLinkPointerDown(event) {
    if (event.button !== 0 || state.spaceDown) return;
    const linkEl = closestEl(event.target, '.arch-link');
    if (!linkEl) return;

    if (state.tool === 'link') {
      event.preventDefault();
      event.stopPropagation();
      showToast('请选择一个元素作为连接端点');
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    blurFocusBeforeCanvasInteraction();
    selectElement('link', linkEl.dataset.id);
  }

  function onLinkDoubleClick(event) {
    if (state.tool === 'link') return;
    const linkEl = closestEl(event.target, '.arch-link');
    if (!linkEl) return;
    event.preventDefault();
    event.stopPropagation();
    openLabelEditor(linkEl.dataset.id);
  }

  function startPan(event) {
    state.drag = {
      mode: 'pan',
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      originX: state.view.x,
      originY: state.view.y,
      moved: false
    };
    els.canvas.classList.add('panning');
  }

  function onCanvasPointerDown(event) {
    if (event.button !== 0 && event.button !== 1) return;

    const onNode = closestEl(event.target, '.arch-node');
    const onGroup = closestEl(event.target, '.arch-group');
    const onLink = closestEl(event.target, '.arch-link');
    const wantsPan = event.button === 1 || state.spaceDown;

    if (!wantsPan && (onNode || onGroup || onLink)) return;

    if (!wantsPan && state.tool === 'link' && event.button === 0) {
      event.preventDefault();
      blurFocusBeforeCanvasInteraction();
      cancelConnect();
      return;
    }

    event.preventDefault();
    blurFocusBeforeCanvasInteraction();

    if (!wantsPan) selectElement(null);
    startPan(event);
  }

  function updateDropTarget(group) {
    groupEls.forEach((el, id) => {
      el.classList.toggle('drop-target', Boolean(group && group.id === id));
    });
  }

  function onWindowPointerMove(event) {
    const drag = state.drag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    event.preventDefault();

    if (drag.mode === 'pan') {
      const dx = event.clientX - drag.startClientX;
      const dy = event.clientY - drag.startClientY;
      if (!drag.moved && Math.hypot(dx, dy) > 2) drag.moved = true;
      state.view.x = drag.originX + dx;
      state.view.y = drag.originY + dy;
      applyView();
      return;
    }

    if (drag.mode === 'node') {
      const node = findNode(drag.id);
      if (!node) return;
      const screenDx = event.clientX - drag.startClientX;
      const screenDy = event.clientY - drag.startClientY;

      if (!drag.moved && Math.hypot(screenDx, screenDy) < 3) return;
      if (!drag.moved) {
        drag.moved = true;
        const el = nodeEls.get(node.id);
        if (el) el.classList.add('dragging');
      }

      const layout = node._layout || nodeLayout(node);
      let nextX = drag.originX + screenDx / state.view.scale;
      let nextY = drag.originY + screenDy / state.view.scale;
      if (!event.altKey) {
        nextX = snapValue(nextX);
        nextY = snapValue(nextY);
      }

      node.x = nextX;
      node.y = nextY;
      applyNodePosition(node);
      renderLinks();
      updateDropTarget(resolveGroupAtPoint(nextX + layout.width / 2, nextY + layout.height / 2));
      return;
    }

    if (drag.mode === 'group') {
      const group = findGroup(drag.id);
      if (!group) return;
      const screenDx = event.clientX - drag.startClientX;
      const screenDy = event.clientY - drag.startClientY;

      if (!drag.moved && Math.hypot(screenDx, screenDy) < 3) return;
      if (!drag.moved) {
        drag.moved = true;
        const el = groupEls.get(group.id);
        if (el) el.classList.add('dragging');
        drag.members.forEach((member) => {
          const nodeEl = nodeEls.get(member.id);
          if (nodeEl) nodeEl.classList.add('dragging');
        });
      }

      let dx = screenDx / state.view.scale;
      let dy = screenDy / state.view.scale;
      if (!event.altKey) {
        dx = snapValue(drag.originX + dx) - drag.originX;
        dy = snapValue(drag.originY + dy) - drag.originY;
      }

      group.x = drag.originX + dx;
      group.y = drag.originY + dy;
      applyGroupPosition(group);

      drag.members.forEach((member) => {
        const node = findNode(member.id);
        if (!node) return;
        node.x = member.x + dx;
        node.y = member.y + dy;
        applyNodePosition(node);
      });
      renderLinks();
      return;
    }

    if (drag.mode === 'resize') {
      const group = findGroup(drag.id);
      if (!group) return;
      const screenDx = event.clientX - drag.startClientX;
      const screenDy = event.clientY - drag.startClientY;

      if (!drag.moved && Math.hypot(screenDx, screenDy) < 2) return;
      drag.moved = true;

      let width = drag.originW + screenDx / state.view.scale;
      let height = drag.originH + screenDy / state.view.scale;
      if (!event.altKey) {
        width = snapValue(width);
        height = snapValue(height);
      }
      group.width = clamp(width, GROUP_TYPE.minWidth, GROUP_TYPE.maxWidth);
      group.height = clamp(height, GROUP_TYPE.minHeight, GROUP_TYPE.maxHeight);

      const el = groupEls.get(group.id);
      if (el) {
        el.style.width = `${fmt(group.width)}px`;
        el.style.height = `${fmt(group.height)}px`;
      }
      renderLinks();
    }
  }

  function onWindowPointerUp(event) {
    const drag = state.drag;
    if (!drag || drag.pointerId !== event.pointerId) return;

    if (drag.mode === 'node' && drag.moved) {
      const node = findNode(drag.id);
      if (node) {
        node.x = Math.round(node.x);
        node.y = Math.round(node.y);
        const layout = node._layout || nodeLayout(node);
        const group = resolveGroupAtPoint(node.x + layout.width / 2, node.y + layout.height / 2);
        node.groupId = group ? group.id : null;
      }
      updateDropTarget(null);
      refreshAll({ inspector: true });
      commitHistory();
      scheduleSave();
    } else if (drag.mode === 'group' && drag.moved) {
      const group = findGroup(drag.id);
      if (group) {
        group.x = Math.round(group.x);
        group.y = Math.round(group.y);
        for (const node of groupMembers(group.id)) {
          node.x = Math.round(node.x);
          node.y = Math.round(node.y);
        }
      }
      refreshAll({ inspector: true });
      commitHistory();
      scheduleSave();
    } else if (drag.mode === 'resize' && drag.moved) {
      const group = findGroup(drag.id);
      if (group) {
        group.width = Math.round(group.width);
        group.height = Math.round(group.height);
      }
      refreshAll({ inspector: true });
      commitHistory();
      scheduleSave();
    } else if (drag.mode === 'pan' && drag.moved) {
      scheduleSave();
    }

    els.canvas.classList.remove('panning');
    els.nodeLayer.querySelectorAll('.arch-node.dragging').forEach((el) => el.classList.remove('dragging'));
    els.groupLayer.querySelectorAll('.arch-group.dragging').forEach((el) => el.classList.remove('dragging'));
    updateDropTarget(null);
    state.drag = null;
  }

  function onCanvasPointerMove(event) {
    if (state.drag) return;
    if (state.tool === 'link' && state.connect.sourceId) {
      updateConnectPreview(event.clientX, event.clientY);
    }
  }

  function onCanvasPointerLeave() {
    if (!state.drag) hideConnectPreview();
  }

  function onWheel(event) {
    event.preventDefault();
    const rect = els.canvas.getBoundingClientRect();
    const screenX = event.clientX - rect.left;
    const screenY = event.clientY - rect.top;
    const normalizedDelta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
    const factor = clamp(Math.exp(-normalizedDelta * 0.0015), 0.72, 1.36);
    zoomAt(screenX, screenY, state.view.scale * factor);
    scheduleSave();
  }

  function onCanvasDoubleClick(event) {
    if (state.tool !== 'select') return;
    if (closestEl(event.target, '.arch-node')
      || closestEl(event.target, '.arch-group')
      || closestEl(event.target, '.arch-link')) return;
    event.preventDefault();

    const world = screenToWorld(event.clientX, event.clientY);
    addNodeAt(world.x, world.y, 'component');
  }

  /* ------------------------------------------------------------------
     Menus, modal, toast
     ------------------------------------------------------------------ */

  function openMenu() {
    els.menu.hidden = false;
    els.menuBtn.setAttribute('aria-expanded', 'true');
  }

  function closeMenu() {
    els.menu.hidden = true;
    els.menuBtn.setAttribute('aria-expanded', 'false');
  }

  function toggleMenu() {
    if (els.menu.hidden) openMenu();
    else closeMenu();
  }

  function showConfirm(options = {}) {
    if (typeof els.confirmDialog.showModal !== 'function') {
      return Promise.resolve(window.confirm(options.message || options.title || '确认操作？'));
    }

    if (dialogResolve) {
      const previous = dialogResolve;
      dialogResolve = null;
      if (els.confirmDialog.open) els.confirmDialog.close();
      previous(false);
    }

    els.confirmTitle.textContent = options.title || '确认操作';
    els.confirmMessage.textContent = options.message || '';
    els.confirmOk.textContent = options.confirmLabel || '确定';
    els.confirmOk.className = options.tone === 'danger' ? 'btn danger' : 'btn primary';

    return new Promise((resolve) => {
      dialogResolve = resolve;
      if (!els.confirmDialog.open) els.confirmDialog.showModal();
      requestAnimationFrame(() => els.confirmCancel.focus());
    });
  }

  function settleConfirm(value) {
    const resolve = dialogResolve;
    dialogResolve = null;
    if (els.confirmDialog.open) els.confirmDialog.close();
    if (resolve) resolve(Boolean(value));
  }

  function showToast(message, action = null) {
    clearTimeout(toastTimer);
    els.toastMessage.textContent = message;
    toastActionHandler = action && typeof action.onClick === 'function' ? action.onClick : null;

    if (toastActionHandler) {
      els.toastAction.hidden = false;
      els.toastAction.textContent = action.label || '撤销';
    } else {
      els.toastAction.hidden = true;
      els.toastAction.textContent = '';
    }

    els.toast.classList.add('show');
    toastTimer = setTimeout(() => {
      els.toast.classList.remove('show');
    }, toastActionHandler ? 4600 : 2800);
  }

  function hideToast() {
    clearTimeout(toastTimer);
    els.toast.classList.remove('show');
  }

  /* ------------------------------------------------------------------
     Export / import
     ------------------------------------------------------------------ */

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1600);
  }

  function dateSuffix() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
  }

  function hasContent() {
    return state.nodes.length > 0 || state.groups.length > 0 || state.links.length > 0;
  }

  function exportJSON() {
    if (!hasContent()) {
      showToast('画布上还没有元素');
      return;
    }

    const data = serializeDataObject();
    const payload = {
      version: 1,
      app: 'Classo',
      kind: 'architecture',
      exportedAt: new Date().toISOString(),
      nodes: data.nodes,
      groups: data.groups,
      links: data.links
    };

    downloadBlob(
      new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' }),
      `architecture-diagram-${dateSuffix()}.json`
    );
    showToast('已导出 JSON');
  }

  function exportSVG() {
    const built = buildExportSVG();
    if (!built) {
      showToast('画布上还没有元素');
      return;
    }
    const content = `<?xml version="1.0" encoding="UTF-8"?>\n${built.svg}`;
    downloadBlob(
      new Blob([content], { type: 'image/svg+xml;charset=utf-8' }),
      `architecture-diagram-${dateSuffix()}.svg`
    );
    showToast('已导出 SVG');
  }

  async function exportPNG() {
    const built = buildExportSVG();
    if (!built) {
      showToast('画布上还没有元素');
      return;
    }

    try {
      const blob = await rasterizeSVG(built.svg, built.width, built.height);
      downloadBlob(blob, `architecture-diagram-${dateSuffix()}.png`);
      showToast('已导出 PNG');
    } catch (error) {
      console.error(error);
      showToast('PNG 导出失败，可以改用 SVG 导出');
    }
  }

  function rasterizeSVG(svg, width, height) {
    return new Promise((resolve, reject) => {
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const image = new Image();

      image.onload = () => {
        try {
          const maxDimension = 8192;
          const maxPixels = 42_000_000;
          let scale = Math.min(2, maxDimension / Math.max(width, height));
          if (width * height * scale * scale > maxPixels) {
            scale = Math.sqrt(maxPixels / (width * height));
          }
          scale = Math.max(0.25, scale);

          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(width * scale));
          canvas.height = Math.max(1, Math.round(height * scale));
          const context = canvas.getContext('2d');
          context.fillStyle = '#FFFFFF';
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(url);

          canvas.toBlob((pngBlob) => {
            if (pngBlob) resolve(pngBlob);
            else reject(new Error('无法生成 PNG'));
          }, 'image/png');
        } catch (error) {
          URL.revokeObjectURL(url);
          reject(error);
        }
      };

      image.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('无法解析导出的 SVG'));
      };

      image.src = url;
    });
  }

  function importJSONFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const data = normalizeArchitecture(parsed);
        if (!data) throw new Error('invalid diagram');
        if (!data.nodes.length && !data.groups.length) throw new Error('empty diagram');

        hideLabelEditor();
        commitHistory();
        state.nodes = data.nodes;
        state.groups = data.groups;
        state.links = data.links;
        state.selection = null;
        state.tool = 'select';
        state.connect = { type: null, sourceId: null };
        hideConnectPreview();

        refreshAll({ inspector: true });
        fitToView({ save: false });
        commitHistory();
        persistNow();
        showToast(`已导入 ${data.nodes.length} 个元素`, { label: '撤销', onClick: undo });
      } catch (error) {
        console.error(error);
        showToast('导入失败：请检查 JSON 文件格式');
      } finally {
        els.fileInput.value = '';
      }
    };
    reader.onerror = () => {
      showToast('读取文件失败');
      els.fileInput.value = '';
    };
    reader.readAsText(file);
  }

  function loadSample() {
    const data = createSampleData();
    hideLabelEditor();
    commitHistory();
    state.nodes = data.nodes;
    state.groups = data.groups;
    state.links = data.links;
    state.selection = null;
    state.tool = 'select';
    state.connect = { type: null, sourceId: null };
    hideConnectPreview();
    refreshAll({ inspector: true });
    fitToView({ save: false });
    commitHistory();
    persistNow();
    showToast('架构图示例已载入', { label: '撤销', onClick: undo });
  }

  function clearCanvas() {
    hideLabelEditor();
    commitHistory();
    state.nodes = [];
    state.groups = [];
    state.links = [];
    state.selection = null;
    state.tool = 'select';
    state.connect = { type: null, sourceId: null };
    hideConnectPreview();
    refreshAll({ inspector: true });
    commitHistory();
    scheduleSave();
    showToast('画布已清空', { label: '撤销', onClick: undo });
  }

  async function handleFileAction(action) {
    closeMenu();

    if (action === 'export-json') {
      exportJSON();
    } else if (action === 'export-svg') {
      exportSVG();
    } else if (action === 'export-png') {
      await exportPNG();
    } else if (action === 'import') {
      els.fileInput.click();
    } else if (action === 'load-sample') {
      if (hasContent()) {
        const confirmed = await showConfirm({
          title: '加载架构图示例？',
          message: '当前架构图将被示例内容替换，此操作仍可通过撤销恢复。',
          confirmLabel: '加载示例'
        });
        if (!confirmed) return;
      }
      loadSample();
    } else if (action === 'clear') {
      if (!hasContent()) {
        showToast('画布已经是空的');
        return;
      }
      const confirmed = await showConfirm({
        title: '清空画布？',
        message: '所有元素、分组和连接都会被删除。此操作可以通过撤销恢复。',
        confirmLabel: '清空画布',
        tone: 'danger'
      });
      if (!confirmed) return;
      clearCanvas();
    }
  }

  function buildExportSVG() {
    recomputeLayouts();
    if (!state.nodes.length && !state.groups.length) return null;

    const offsets = getLinkOffsets();
    const routeItems = [];

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const group of state.groups) {
      minX = Math.min(minX, group.x);
      minY = Math.min(minY, group.y);
      maxX = Math.max(maxX, group.x + group.width);
      maxY = Math.max(maxY, group.y + group.height);
    }

    for (const node of state.nodes) {
      const layout = node._layout || nodeLayout(node);
      minX = Math.min(minX, node.x);
      minY = Math.min(minY, node.y);
      maxX = Math.max(maxX, node.x + layout.width);
      maxY = Math.max(maxY, node.y + layout.height);
    }

    for (const link of state.links) {
      const route = buildRoute(link, offsets.get(link.id) || 0);
      if (!route) continue;
      routeItems.push({ link, route });

      for (const point of route.points) {
        minX = Math.min(minX, point.x);
        minY = Math.min(minY, point.y);
        maxX = Math.max(maxX, point.x);
        maxY = Math.max(maxY, point.y);
      }

      const label = String(link.label || '').trim();
      if (label) {
        const geometry = getLabelGeometry(route.points);
        const width = measureText(label, FONT_LABEL);
        const left = geometry.anchor === 'middle' ? geometry.x - width / 2 : geometry.x;
        const right = geometry.anchor === 'middle' ? geometry.x + width / 2 : geometry.x + width;
        minX = Math.min(minX, left - 4);
        maxX = Math.max(maxX, right + 4);
        minY = Math.min(minY, geometry.y - 10);
        maxY = Math.max(maxY, geometry.y + 10);
      }
    }

    const padding = 56;
    const offsetX = padding - minX;
    const offsetY = padding - minY;
    const svgWidth = Math.ceil(maxX - minX + padding * 2);
    const svgHeight = Math.ceil(maxY - minY + padding * 2);

    const groupMarkup = state.groups.map((group) => {
      const theme = themeFor(group.color);
      const count = groupMembers(group.id).length;
      const name = fitText(getGroupName(group), FONT_GROUP, Math.max(40, group.width - 130));
      return `
        <g>
          <rect x="${fmt(group.x)}" y="${fmt(group.y)}" width="${fmt(group.width)}" height="${fmt(group.height)}" rx="16" fill="${theme.tint}" fill-opacity="0.62" stroke="${theme.accent}" stroke-opacity="0.42" stroke-width="1.2" stroke-dasharray="6 5"></rect>
          <text x="${fmt(group.x + 16)}" y="${fmt(group.y + 23)}" font-family="${SVG_SANS}" font-size="10" font-weight="600" letter-spacing="1" fill="#98A2B3">分组</text>
          <text x="${fmt(group.x + 52)}" y="${fmt(group.y + 23)}" font-family="${SVG_SANS}" font-size="13" font-weight="650" fill="#475467">${esc(name)}</text>
          <text x="${fmt(group.x + group.width - 16)}" y="${fmt(group.y + 23)}" text-anchor="end" font-family="${SVG_SANS}" font-size="10" fill="#98A2B3">${count} 个元素</text>
        </g>
      `;
    }).join('');

    const linkMarkup = routeItems.map(({ link, route }) => {
      const { info } = getLinkType(link);
      const marker = info.end === 'filled' ? 'url(#ex-arch-filled)' : 'url(#ex-arch-open)';
      const dash = info.dash === 'dashed'
        ? ' stroke-dasharray="7 5"'
        : (info.dash === 'dotted' ? ' stroke-dasharray="2 5" stroke-linecap="round"' : '');
      const label = String(link.label || '').trim();
      const geometry = getLabelGeometry(route.points);
      const labelMarkup = label
        ? `<text x="${fmt(geometry.x)}" y="${fmt(geometry.y)}" text-anchor="${geometry.anchor}" dominant-baseline="central" font-family="${SVG_SANS}" font-size="11.5" font-weight="500" fill="#5B6B80" stroke="#FFFFFF" stroke-width="5" paint-order="stroke">${esc(label)}</text>`
        : '';

      return `
        <path d="${route.d}" fill="none" stroke="#7C8A9E" stroke-width="1.7"
              stroke-linecap="round" stroke-linejoin="round" marker-end="${marker}"${dash}></path>
        ${labelMarkup}
      `;
    }).join('');

    const nodeMarkup = state.nodes.map((node) => {
      const layout = node._layout || nodeLayout(node);
      const { type, info } = getNodeType(node);
      const theme = themeFor(node.color);
      const name = getNodeName(node);
      const unnamed = !String(node.name || '').trim();
      const description = String(node.description || '').trim() || info.label;
      const maxText = Math.max(40, layout.width - 76);
      const displayName = fitText(name, FONT_NAME, maxText);
      const displayDesc = fitText(description, FONT_DESC, maxText);
      const iconX = node.x + 15;
      const iconY = node.y + (layout.height - 32) / 2;
      const nameY = node.y + layout.height / 2 - 4;
      const descY = node.y + layout.height / 2 + 12;
      const dash = type === 'external' ? ' stroke-dasharray="5 4"' : '';
      const rx = type === 'actor' ? Math.min(layout.height / 2, 30) : 14;

      return `
        <g>
          <rect x="${fmt(node.x)}" y="${fmt(node.y)}" width="${fmt(layout.width)}" height="${fmt(layout.height)}" rx="${rx}" fill="#FFFFFF" stroke="#DFE4EC" stroke-width="1" filter="url(#ex-arch-shadow)"${dash}></rect>
          <rect x="${fmt(iconX)}" y="${fmt(iconY)}" width="32" height="32" rx="10" fill="${theme.tint}" stroke="${theme.accent}" stroke-opacity="0.16"></rect>
          <g transform="translate(${fmt(iconX)} ${fmt(iconY)}) scale(1.333)" fill="none" stroke="${theme.accent}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${info.icon}</g>
          <text x="${fmt(node.x + 58)}" y="${fmt(nameY)}" font-family="${SVG_SANS}" font-size="13.5" font-weight="650" fill="${unnamed ? '#A3ACBA' : '#1D2433'}"${unnamed ? ' font-style="italic"' : ''}>${esc(displayName)}</text>
          <text x="${fmt(node.x + 58)}" y="${fmt(descY)}" font-family="${SVG_SANS}" font-size="10.5" font-weight="500" fill="#7D899B">${esc(displayDesc)}</text>
        </g>
      `;
    }).join('');

    const defs = `
      <defs>
        <marker id="ex-arch-filled" markerWidth="16" markerHeight="16" refX="13.5" refY="8" orient="auto" markerUnits="userSpaceOnUse">
          <path d="M2 3 13.5 8 2 13Z" fill="#7C8A9E" stroke="#7C8A9E" stroke-width="1.2" stroke-linejoin="round"></path>
        </marker>
        <marker id="ex-arch-open" markerWidth="16" markerHeight="16" refX="13.5" refY="8" orient="auto" markerUnits="userSpaceOnUse">
          <path d="M2.5 3 13.5 8 2.5 13" fill="none" stroke="#7C8A9E" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path>
        </marker>
        <filter id="ex-arch-shadow" x="-20%" y="-25%" width="140%" height="160%">
          <feDropShadow dx="0" dy="3" stdDeviation="6" flood-color="#101828" flood-opacity="0.08"></feDropShadow>
        </filter>
      </defs>
    `;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}">
      ${defs}
      <rect width="${svgWidth}" height="${svgHeight}" fill="#FFFFFF"></rect>
      <g transform="translate(${fmt(offsetX)} ${fmt(offsetY)})">
        ${groupMarkup}
        ${linkMarkup}
        ${nodeMarkup}
      </g>
    </svg>`;

    return { svg, width: svgWidth, height: svgHeight };
  }

  /* ------------------------------------------------------------------
     Keyboard
     ------------------------------------------------------------------ */

  function onKeyDown(event) {
    if (document.body.dataset.mode !== 'architecture') return;
    if (document.querySelector('dialog[open]')) return;
    if (event.isComposing) return;

    if (event.key === 'Escape') {
      if (state.drag) {
        event.preventDefault();
        return;
      }
      if (!els.menu.hidden) {
        closeMenu();
        return;
      }
      if (isTextEditing(document.activeElement)) {
        document.activeElement.blur();
        return;
      }
      if (state.tool === 'link') {
        event.preventDefault();
        cancelConnect();
        return;
      }
      if (state.selection) {
        event.preventDefault();
        selectElement(null);
      }
      return;
    }

    const meta = event.ctrlKey || event.metaKey;
    const key = event.key.toLowerCase();

    if (meta && key === 's') {
      event.preventDefault();
      persistNow({ notify: true });
      return;
    }

    if (isTextEditing(document.activeElement)) return;

    if (meta && key === 'z') {
      event.preventDefault();
      if (event.shiftKey) redo();
      else undo();
      return;
    }
    if (meta && key === 'y') {
      event.preventDefault();
      redo();
      return;
    }

    if (meta || event.altKey) return;

    if (event.code === 'Space') {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'BUTTON' || tag === 'A' || tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') {
        return;
      }
      if (!event.repeat) {
        state.spaceDown = true;
        els.canvas.classList.add('space-pan');
      }
      event.preventDefault();
      return;
    }

    if (key === 'v' && !event.repeat) {
      event.preventDefault();
      setSelectTool();
      return;
    }
    if (key === 'c' && !event.repeat) {
      event.preventDefault();
      addNodeAtCenter('component');
      return;
    }
    if (key === 'g' && !event.repeat) {
      event.preventDefault();
      addGroupAtCenter();
      return;
    }
    if (key === 'f' && !event.repeat) {
      event.preventDefault();
      fitToView();
      return;
    }
    if (key === '1' && !event.repeat) {
      event.preventDefault();
      startLinkMode('sync');
      return;
    }
    if (key === '2' && !event.repeat) {
      event.preventDefault();
      startLinkMode('async');
      return;
    }
    if (key === '3' && !event.repeat) {
      event.preventDefault();
      startLinkMode('data');
      return;
    }
    if (key === 'delete' || key === 'backspace') {
      if (state.selection) {
        event.preventDefault();
        deleteSelected();
      }
      return;
    }
    if (key === '+' || key === '=') {
      event.preventDefault();
      zoomBy(1.2);
      return;
    }
    if (key === '-') {
      event.preventDefault();
      zoomBy(1 / 1.2);
      return;
    }

    if (event.key.startsWith('Arrow')) {
      if (!state.selection || (state.selection.kind !== 'node' && state.selection.kind !== 'group')) return;
      const step = event.shiftKey ? 10 : 2;
      let dx = 0;
      let dy = 0;
      if (event.key === 'ArrowLeft') dx = -step;
      if (event.key === 'ArrowRight') dx = step;
      if (event.key === 'ArrowUp') dy = -step;
      if (event.key === 'ArrowDown') dy = step;
      if (dx || dy) {
        event.preventDefault();
        nudgeSelected(dx, dy);
      }
    }
  }

  function onKeyUp(event) {
    if (event.code === 'Space') {
      state.spaceDown = false;
      els.canvas.classList.remove('space-pan');
    }
  }

  /* ------------------------------------------------------------------
     Events
     ------------------------------------------------------------------ */

  function bindEvents() {
    els.addBtn.addEventListener('click', () => addNodeAtCenter('component'));
    els.undoBtn.addEventListener('click', undo);
    els.redoBtn.addEventListener('click', redo);

    els.menuBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      toggleMenu();
    });

    els.menu.addEventListener('click', (event) => {
      const item = closestEl(event.target, '[data-action]');
      if (!item) return;
      handleFileAction(item.dataset.action);
    });

    document.addEventListener('pointerdown', (event) => {
      if (!els.menu.hidden && !els.menuWrap.contains(event.target)) closeMenu();
    });

    document.addEventListener('pointerdown', (event) => {
      if (labelEditor && !els.labelEditor.contains(event.target)) {
        closeLabelEditor(true);
      }
    }, true);

    els.fileInput.addEventListener('change', () => {
      const file = els.fileInput.files && els.fileInput.files[0];
      if (file) importJSONFile(file);
    });

    els.zoomOut.addEventListener('click', () => zoomBy(1 / 1.2));
    els.zoomIn.addEventListener('click', () => zoomBy(1.2));
    els.zoomReset.addEventListener('click', resetZoom);
    els.fitBtn.addEventListener('click', () => fitToView());

    els.toolbar.addEventListener('click', (event) => {
      const linkButton = closestEl(event.target, '[data-arch-link]');
      if (linkButton) {
        startLinkMode(linkButton.dataset.archLink);
        return;
      }
      const groupButton = closestEl(event.target, '[data-arch-add="group"]');
      if (groupButton) {
        addGroupAtCenter();
        return;
      }
      const toolButton = closestEl(event.target, '[data-arch-tool]');
      if (toolButton && toolButton.dataset.archTool === 'select') {
        setSelectTool();
      }
    });

    els.modeCancel.addEventListener('click', cancelConnect);

    els.inspector.addEventListener('input', onInspectorInput);
    els.inspector.addEventListener('change', (event) => {
      if (event.target instanceof Element && event.target.matches('select[data-field]')) {
        onInspectorInput(event);
      }
    });
    els.inspector.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.isComposing
        && event.target instanceof Element && event.target.matches('input[data-field="name"]')) {
        event.preventDefault();
        event.target.blur();
      }
    });
    els.inspector.addEventListener('focusout', onInspectorFocusOut);
    els.inspector.addEventListener('click', onInspectorClick);

    els.labelInput.addEventListener('input', onLabelEditorInput);
    els.labelInput.addEventListener('keydown', onLabelEditorKeyDown);
    els.labelInput.addEventListener('blur', () => {
      if (labelEditor) closeLabelEditor(true);
    });
    els.labelEditor.addEventListener('pointerdown', (event) => event.stopPropagation());
    els.labelEditor.addEventListener('dblclick', (event) => {
      event.preventDefault();
      event.stopPropagation();
    });

    els.groupLayer.addEventListener('pointerdown', onGroupPointerDown);
    els.groupLayer.addEventListener('dblclick', onGroupDoubleClick);
    els.nodeLayer.addEventListener('pointerdown', onNodePointerDown);
    els.nodeLayer.addEventListener('dblclick', onNodeDoubleClick);
    els.edgeSvg.addEventListener('pointerdown', onLinkPointerDown);
    els.edgeSvg.addEventListener('dblclick', onLinkDoubleClick);

    els.canvas.addEventListener('pointerdown', onCanvasPointerDown);
    els.canvas.addEventListener('pointermove', onCanvasPointerMove);
    els.canvas.addEventListener('pointerleave', onCanvasPointerLeave);
    els.canvas.addEventListener('wheel', onWheel, { passive: false });
    els.canvas.addEventListener('dblclick', onCanvasDoubleClick);

    window.addEventListener('pointermove', onWindowPointerMove, { passive: false });
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerUp);
    window.addEventListener('resize', applyView);

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', () => {
      state.spaceDown = false;
      els.canvas.classList.remove('space-pan');
    });

    els.toastAction.addEventListener('click', () => {
      const handler = toastActionHandler;
      hideToast();
      toastActionHandler = null;
      if (handler) handler();
    });

    els.confirmCancel.addEventListener('click', () => settleConfirm(false));
    els.confirmOk.addEventListener('click', () => settleConfirm(true));
    els.confirmDialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      settleConfirm(false);
    });
    els.confirmDialog.addEventListener('click', (event) => {
      if (event.target === els.confirmDialog) settleConfirm(false);
    });

    window.addEventListener('classo:activechange', (event) => {
      if (!event.detail || event.detail.kind !== 'architecture') return;
      if (event.detail.id === currentLibraryId) return;
      reloadActiveDiagram();
    });

    window.addEventListener('classo:modechange', (event) => {
      if (event.detail && event.detail.mode === 'architecture') {
        applyView();
      } else {
        closeLabelEditor(true);
      }
    });

    window.addEventListener('beforeunload', () => {
      if (storageBroken) return;
      persistNow();
    });
  }

  /* ------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------ */

  function init() {
    if (!els.canvas || !els.edgeSvg) return;

    bindEvents();

    const restored = loadFromStorage();

    if (restored) {
      state.nodes = restored.data.nodes;
      state.groups = restored.data.groups;
      state.links = restored.data.links;
      state.view = restored.view || { x: 0, y: 0, scale: 1 };

      refreshAll({ inspector: true });
      initHistory();

      if (!restored.view) {
        requestAnimationFrame(() => fitToView({ save: false }));
      } else {
        applyView();
      }

      updateUndoButtons();
      setSaveState('saved', '已保存');
      els.saveState.title = '已恢复上次编辑';
    } else {
      const sample = createSampleData();
      state.nodes = sample.nodes;
      state.groups = sample.groups;
      state.links = sample.links;

      refreshAll({ inspector: true });
      initHistory();
      applyView();

      requestAnimationFrame(() => {
        fitToView({ save: false });
        persistNow();
        if (document.body.dataset.mode === 'architecture') {
          setTimeout(() => showToast('已载入架构图示例 · 所有更改会自动保存'), 500);
        }
      });
    }
  }

  window.ClassoEditors = window.ClassoEditors || {};
  window.ClassoEditors.architecture = {
    flush: () => persistNow(),
    reload: () => reloadActiveDiagram()
  };

  init();
})();
