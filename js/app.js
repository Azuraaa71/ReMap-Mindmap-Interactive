function openEditModal(nodeId) {
  const node = state.nodes[nodeId];
  if (!node) return;
  selectedId = nodeId;
  editTitleInput.value = node.title;
  editNoteInput.value = node.note || '';
  editModal.classList.remove('hidden');
  setTimeout(() => {
    editTitleInput.focus();
    editTitleInput.select();
  }, 30);
}

function closeEditModal() {
  editModal.classList.add('hidden');
}

editForm.addEventListener('submit', e => {
  e.preventDefault();
  const node = state.nodes[selectedId];
  if (!node) return;
  const newTitle = editTitleInput.value.trim();
  if (newTitle) node.title = newTitle;
  node.note = editNoteInput.value.trim();
  closeEditModal();
  pushHistory();
  render();
});

document.getElementById('close-edit-modal').addEventListener('click', closeEditModal);
document.getElementById('cancel-edit-btn').addEventListener('click', closeEditModal);

// Help modal
document.getElementById('help-btn').addEventListener('click', () => helpModal.classList.remove('hidden'));
document.getElementById('close-help-modal').addEventListener('click', () => helpModal.classList.add('hidden'));
helpModal.addEventListener('click', e => { if (e.target === helpModal) helpModal.classList.add('hidden'); });
editModal.addEventListener('click', e => { if (e.target === editModal) closeEditModal(); });

// Pan & Zoom on Viewport
let panPointerId = null;

function finishPanning(pointerId) {
  if (!isPanning || panPointerId !== pointerId) return;

  isPanning = false;
  panPointerId = null;
  viewport.style.cursor = 'default';
}

viewport.addEventListener('pointerdown', e => {
  if (e.button !== 0 || e.isPrimary === false) return;

  if (e.target !== viewport && e.target !== world && e.target !== edgesSvg) {
    return;
  }

  try {
    viewport.setPointerCapture(e.pointerId);
  } catch (error) {
    console.warn('Canvas pointer capture failed:', error);
    return;
  }

  panPointerId = e.pointerId;
  isPanning = true;
  panStart = { x: e.clientX - view.x, y: e.clientY - view.y };

  viewport.style.cursor = 'grabbing';
  templateDropdown.classList.add('hidden');
  exportDropdown.classList.add('hidden');
});

viewport.addEventListener('pointermove', e => {
  if (!isPanning || panPointerId !== e.pointerId) return;

  view.x = e.clientX - panStart.x;
  view.y = e.clientY - panStart.y;

  applyTransform();
});

viewport.addEventListener('pointerup', e => {
  finishPanning(e.pointerId);
});

viewport.addEventListener('pointercancel', e => {
  finishPanning(e.pointerId);
});

viewport.addEventListener('lostpointercapture', e => {
  finishPanning(e.pointerId);
});

viewport.addEventListener('wheel', e => {
  e.preventDefault();
  const rect = viewport.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;
  const factor = e.deltaY < 0 ? 1.09 : 0.92;
  const newScale = Math.min(2.2, Math.max(0.25, view.scale * factor));
  const ratio = newScale / view.scale;
  view.x = mouseX - (mouseX - view.x) * ratio;
  view.y = mouseY - (mouseY - view.y) * ratio;
  view.scale = newScale;
  applyTransform();
}, { passive: false });

// Zoom buttons
function zoomBy(factor) {
  const rect = viewport.getBoundingClientRect();
  const cx = rect.width / 2;
  const cy = rect.height / 2;
  const newScale = Math.min(2.2, Math.max(0.25, view.scale * factor));
  const ratio = newScale / view.scale;
  view.x = cx - (cx - view.x) * ratio;
  view.y = cy - (cy - view.y) * ratio;
  view.scale = newScale;
  applyTransform();
}
document.getElementById('zoom-in-btn').addEventListener('click', () => zoomBy(1.18));
document.getElementById('zoom-out-btn').addEventListener('click', () => zoomBy(0.85));
document.getElementById('zoom-reset-btn').addEventListener('click', () => {
  const rect = viewport.getBoundingClientRect();
  view.scale = 1;
  view.x = rect.width / 2;
  view.y = rect.height / 2;
  applyTransform();
});
document.getElementById('fit-view-btn').addEventListener('click', fitView);

// Toolbar actions
document.getElementById('add-child-btn').addEventListener('click', () => selectedId && addChild(selectedId));
document.getElementById('add-sibling-btn').addEventListener('click', () => selectedId && addSibling(selectedId));
document.getElementById('edit-node-btn').addEventListener('click', () => selectedId && openEditModal(selectedId));
document.getElementById('edit-note-quick-btn').addEventListener('click', () => selectedId && openEditModal(selectedId));
document.getElementById('toggle-done-btn').addEventListener('click', () => selectedId && toggleDone(selectedId));
document.getElementById('filter-pending-btn').addEventListener('click', () => {
  focusPendingOnly = !focusPendingOnly;
  const btn = document.getElementById('filter-pending-btn');
  btn.classList.toggle('bg-indigo-600', focusPendingOnly);
  btn.classList.toggle('text-white', focusPendingOnly);
  btn.classList.toggle('bg-slate-100', !focusPendingOnly);
  btn.classList.toggle('text-slate-600', !focusPendingOnly);
  render();
});
document.getElementById('toggle-collapse-btn').addEventListener('click', () => selectedId && toggleCollapse(selectedId));
document.getElementById('delete-node-btn').addEventListener('click', () => selectedId && deleteNode(selectedId));

undoBtn.addEventListener('click', undo);
redoBtn.addEventListener('click', redo);
document.getElementById('layout-btn').addEventListener('click', () => {
  autoLayout();
  pushHistory();
  render();
  fitView();
  showToast('Tata letak dirapikan');
});

// Search
searchInput.addEventListener('input', e => {
  searchQuery = e.target.value.trim();
  clearSearchBtn.classList.toggle('hidden', !searchQuery);
  render();
});
clearSearchBtn.addEventListener('click', () => {
  searchQuery = '';
  searchInput.value = '';
  clearSearchBtn.classList.add('hidden');
  render();
});

// Dropdowns
document.getElementById('template-menu-btn').addEventListener('click', e => {
  e.stopPropagation();
  exportDropdown.classList.add('hidden');
  templateDropdown.classList.toggle('hidden');
});
document.getElementById('export-menu-btn').addEventListener('click', e => {
  e.stopPropagation();
  templateDropdown.classList.add('hidden');
  exportDropdown.classList.toggle('hidden');
});
document.addEventListener('click', () => {
  templateDropdown.classList.add('hidden');
  exportDropdown.classList.add('hidden');
});

document.querySelectorAll('.template-opt').forEach(btn => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.template;
    if (TEMPLATES[key]) {
      state = TEMPLATES[key]();
      selectedId = state.rootId;
      pushHistory();
      render();
      fitView();
      showToast('Template dimuat');
    }
  });
});

// Keyboard Shortcuts
window.addEventListener('keydown', e => {
  if (!editModal.classList.contains('hidden') || !helpModal.classList.contains('hidden')) {
    if (e.key === 'Escape') {
      closeEditModal();
      helpModal.classList.add('hidden');
    }
    return;
  }
  const activeTag = document.activeElement ? document.activeElement.tagName : '';
  if (document.activeElement === searchInput || activeTag === 'INPUT' || activeTag === 'TEXTAREA') {
    if (e.key === 'Escape' && document.activeElement) {
      document.activeElement.blur();
    }
    return;
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    if (e.shiftKey) redo();
    else undo();
    return;
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
    e.preventDefault();
    redo();
    return;
  }
  if (!selectedId) return;
  if (e.key === 'Tab') {
    e.preventDefault();
    addChild(selectedId);
  } else if (e.key === 'Enter') {
    e.preventDefault();
    if (selectedId === state.rootId) addChild(selectedId);
    else addSibling(selectedId);
  } else if (e.key === ' ') {
    e.preventDefault();
    toggleDone(selectedId);
  } else if (e.key === 'Delete' || e.key === 'Backspace') {
    e.preventDefault();
    deleteNode(selectedId);
  }
});

// Init
state = loadFromStorage();
selectedId = state.rootId;
pushHistory();
render();
lucide.createIcons();
requestAnimationFrame(() => fitView());
window.addEventListener('resize', () => applyTransform());
