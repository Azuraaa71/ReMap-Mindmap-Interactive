// App State
let state = null;
let selectedId = null;
let searchQuery = '';
let focusPendingOnly = false;
let history = [];
let historyIndex = -1;

// Viewport transform
let view = { x: 0, y: 0, scale: 1 };
let isPanning = false;
let panStart = { x: 0, y: 0 };
let draggingNode = null;
let dragMoved = false;

// DOM Refs
const viewport = document.getElementById('canvas-viewport');
const world = document.getElementById('world');
const edgesSvg = document.getElementById('edges-svg');
const nodesLayer = document.getElementById('nodes-layer');
const nodeToolbar = document.getElementById('node-toolbar');
const colorSwatches = document.getElementById('color-swatches');
const statsNodes = document.getElementById('stats-nodes');
const notePreviewCard = document.getElementById('note-preview-card');
const notePreviewText = document.getElementById('note-preview-text');
const zoomResetBtn = document.getElementById('zoom-reset-btn');
const searchInput = document.getElementById('search-input');
const clearSearchBtn = document.getElementById('clear-search-btn');
const undoBtn = document.getElementById('undo-btn');
const redoBtn = document.getElementById('redo-btn');

// Modals & Dropdowns
const editModal = document.getElementById('edit-modal');
const editForm = document.getElementById('edit-form');
const editTitleInput = document.getElementById('edit-title-input');
const editNoteInput = document.getElementById('edit-note-input');
const helpModal = document.getElementById('help-modal');
const templateDropdown = document.getElementById('template-dropdown');
const exportDropdown = document.getElementById('export-dropdown');
const toastEl = document.getElementById('toast');
let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2400);
}

function cloneData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function genId() {
  return 'n_' + Math.random().toString(36).slice(2, 9);
}

function getPalette(colorId) {
  return PALETTE.find(p => p.id === colorId) || PALETTE[0];
}

function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.rootId && parsed.nodes && parsed.nodes[parsed.rootId]) {
        return parsed;
      }
    }
  } catch (_) {}
  return TEMPLATES.product();
}

function pushHistory() {
  history = history.slice(0, historyIndex + 1);
  history.push(cloneData(state));
  if (history.length > 40) history.shift();
  historyIndex = history.length - 1;
  updateHistoryButtons();
  saveToStorage();
}

function updateHistoryButtons() {
  undoBtn.disabled = historyIndex <= 0;
  redoBtn.disabled = historyIndex >= history.length - 1;
}

function undo() {
  if (historyIndex <= 0) return;
  historyIndex--;
  state = cloneData(history[historyIndex]);
  if (selectedId && !state.nodes[selectedId]) selectedId = state.rootId;
  updateHistoryButtons();
  saveToStorage();
  render();
}

function redo() {
  if (historyIndex >= history.length - 1) return;
  historyIndex++;
  state = cloneData(history[historyIndex]);
  if (selectedId && !state.nodes[selectedId]) selectedId = state.rootId;
  updateHistoryButtons();
  saveToStorage();
  render();
}

function getVisibleNodes() {
  const visible = new Set();
  function walk(id) {
    const node = state.nodes[id];
    if (!node) return;
    visible.add(id);
    if (!node.collapsed) {
      (node.children || []).forEach(walk);
    }
  }
  walk(state.rootId);
  return visible;
}

function countSubtree(id) {
  const node = state.nodes[id];
  if (!node) return 0;
  let count = 0;
  (node.children || []).forEach(cid => {
    count += 1 + countSubtree(cid);
  });
  return count;
}

// Auto-layout (Balanced Left/Right Tree from Root)
function autoLayout() {
  const root = state.nodes[state.rootId];
  if (!root) return;
  root.x = 0;
  root.y = 0;

  const children = root.children || [];
  const rightBranches = [];
  const leftBranches = [];
  children.forEach((cid, idx) => {
    if (idx % 2 === 0) rightBranches.push(cid);
    else leftBranches.push(cid);
  });

  const V_GAP = 86;
  const H_GAP = 250;

  function measureHeight(id) {
    const n = state.nodes[id];
    if (!n || n.collapsed || !n.children || n.children.length === 0) return V_GAP;
    return n.children.reduce((acc, cid) => acc + measureHeight(cid), 0);
  }

  function layoutSide(branchIds, dir) {
    const totalH = branchIds.reduce((acc, id) => acc + measureHeight(id), 0);
    let currentY = -totalH / 2;
    branchIds.forEach(id => {
      const h = measureHeight(id);
      layoutSubtree(id, dir * H_GAP, currentY + h / 2, dir);
      currentY += h;
    });
  }

  function layoutSubtree(id, x, y, dir) {
    const n = state.nodes[id];
    if (!n) return;
    n.x = Math.round(x);
    n.y = Math.round(y);
    if (n.collapsed || !n.children || n.children.length === 0) return;
    const totalH = n.children.reduce((acc, cid) => acc + measureHeight(cid), 0);
    let cy = y - totalH / 2;
    n.children.forEach(cid => {
      const ch = measureHeight(cid);
      layoutSubtree(cid, x + dir * H_GAP, cy + ch / 2, dir);
      cy += ch;
    });
  }

  layoutSide(rightBranches, 1);
  layoutSide(leftBranches, -1);
}

function selectNode(id) {
  if (selectedId === id) return;
  selectedId = id;
  render();
}

function addChild(parentId) {
  const parent = state.nodes[parentId];
  if (!parent) return;
  parent.collapsed = false;
  const newId = genId();
  const isRoot = parentId === state.rootId;
  const siblings = parent.children || [];
  let color = parent.color;
  if (isRoot) {
    color = PALETTE[(siblings.length + 1) % PALETTE.length].id;
  }
  const dir = isRoot ? (siblings.length % 2 === 0 ? 1 : -1) : (parent.x >= 0 ? 1 : -1);
  const offsetY = (siblings.length - Math.floor(siblings.length / 2)) * 78;
  state.nodes[newId] = {
    id: newId,
    parentId,
    title: 'Ide Baru',
    note: '',
    color,
    x: Math.round(parent.x + dir * 230),
    y: Math.round(parent.y + (siblings.length === 0 ? 0 : offsetY)),
    collapsed: false,
    children: []
  };
  parent.children.push(newId);
  selectedId = newId;
  pushHistory();
  render();
  openEditModal(newId);
}

function addSibling(nodeId) {
  if (nodeId === state.rootId) return;
  const node = state.nodes[nodeId];
  if (!node || !node.parentId) return;
  addChild(node.parentId);
}

function deleteNode(nodeId) {
  if (nodeId === state.rootId) return;
  const node = state.nodes[nodeId];
  if (!node) return;
  const parent = state.nodes[node.parentId];
  if (parent) {
    parent.children = parent.children.filter(cid => cid !== nodeId);
  }
  function removeSubtree(id) {
    const n = state.nodes[id];
    if (!n) return;
    (n.children || []).forEach(removeSubtree);
    delete state.nodes[id];
  }
  removeSubtree(nodeId);
  selectedId = parent ? parent.id : state.rootId;
  pushHistory();
  render();
  showToast('Node dihapus');
}

function setNodeColor(nodeId, colorId) {
  const node = state.nodes[nodeId];
  if (!node) return;
  function applyColor(id) {
    const n = state.nodes[id];
    if (!n) return;
    n.color = colorId;
    if (id !== state.rootId) {
      (n.children || []).forEach(applyColor);
    }
  }
  applyColor(nodeId);
  pushHistory();
  render();
}

function toggleDone(nodeId) {
  if (!nodeId || nodeId === state.rootId) return;
  const node = state.nodes[nodeId];
  if (!node) return;
  node.done = !node.done;
  pushHistory();
  render();
  showToast(node.done ? 'Ditandai selesai' : 'Ditandai belum selesai');
}

function toggleCollapse(nodeId) {
  const node = state.nodes[nodeId];
  if (!node || !node.children || node.children.length === 0) return;
  node.collapsed = !node.collapsed;
  pushHistory();
  render();
}
