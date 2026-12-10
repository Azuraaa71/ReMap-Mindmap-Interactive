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
