
// Keyed DOM: reuse node elements by their stable IDs.
const nodeElements = new Map();
let nodeEventsBound = false;

function createNodeElement(id) {
  const el = document.createElement('div');
  el.className = 'node-card';
  el.dataset.id = id;
  return el;
}

function updateNodeElement(el, node) {
  const id = node.id;
  const isRoot = id === state.rootId;
  const isSelected = id === selectedId;
  const isDone = !isRoot && Boolean(node.done);
  const hasChildren = node.children && node.children.length > 0;
  const pal = getPalette(node.color);
  const matched = matchesSearch(node);

  el.style.left = node.x + 'px';
  el.style.top = node.y + 'px';

  let classes =
    'node-card rounded-2xl px-4 py-2.5 shadow-sm border-2 flex items-center gap-2 max-w-[230px] ';

  if (isRoot) {
    classes += 'text-white font-bold text-sm px-5 py-3 shadow-md ';
    el.style.backgroundColor = pal.hex;
    el.style.borderColor = pal.hex;
    el.style.color = '';
  } else {
    classes += 'font-semibold text-xs sm:text-[13px] ';
    el.style.backgroundColor = isDone ? '#f0fdf4' : '#ffffff';
    el.style.borderColor = isSelected
      ? pal.hex
      : (isDone ? '#86efac' : pal.border);
    el.style.color = isDone ? '#475569' : '#0f172a';
  }

  if (isSelected) classes += 'selected ';
  if (searchQuery) {
    classes += matched ? 'search-match ' : 'search-dim ';
  } else if (focusPendingOnly && isDone) {
    classes += 'opacity-40 ';
  }

  el.className = classes;

  // Update children while preserving the keyed outer element.
  const fragment = document.createDocumentFragment();

  if (!isRoot) {
    const checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.dataset.action = 'toggle-done';
    checkBtn.className = isDone
      ? 'w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 transition hover:bg-emerald-600'
      : 'w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition hover:scale-110 bg-white';

    if (!isDone) checkBtn.style.borderColor = pal.hex;
    checkBtn.title = isDone
      ? 'Tandai belum selesai'
      : 'Tandai selesai dipelajari';

    if (isDone) {
      checkBtn.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
    }

    fragment.appendChild(checkBtn);
  }

  const titleSpan = document.createElement('span');
  titleSpan.className =
    'leading-snug break-words ' +
    (isDone ? 'line-through decoration-emerald-500/70' : '');
  titleSpan.textContent = node.title;
  fragment.appendChild(titleSpan);

  if (node.note && node.note.trim()) {
    const noteIcon = document.createElement('span');
    noteIcon.className = isRoot
      ? 'text-white/80 shrink-0'
      : 'text-amber-500 shrink-0';
    noteIcon.title = 'Memiliki catatan';
    noteIcon.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z"/><path d="M15 3v4a2 2 0 0 0 2 2h4"/></svg>';
    fragment.appendChild(noteIcon);
  }

  if (hasChildren) {
    const badge = document.createElement('button');
    badge.type = 'button';
    badge.dataset.action = 'toggle-collapse';
    badge.className =
      'ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 transition ';

    if (isRoot) {
      badge.className += 'bg-white/20 hover:bg-white/30 text-white';
    } else {
      badge.style.backgroundColor = pal.bg;
      badge.style.color = pal.text;
    }

    badge.textContent = node.collapsed ? `+${countSubtree(id)}` : '−';
    badge.title = node.collapsed
      ? 'Bentangkan cabang'
      : 'Ciutkan cabang';

    fragment.appendChild(badge);
  }

  el.replaceChildren(fragment);
}

function finishNodeDrag(id, pointerId, cancelled = false) {
  const active = draggingNode;

  if (
    !active ||
    active.id !== id ||
    active.pointerId !== pointerId
  ) return;

  const currentNode = state.nodes[id];

  if (currentNode && cancelled) {
    currentNode.x = active.origX;
    currentNode.y = active.origY;

    const element = nodeElements.get(id);
    if (element) {
      element.style.left = currentNode.x + 'px';
      element.style.top = currentNode.y + 'px';
    }

    renderEdges(getVisibleNodes());
  } else if (currentNode && dragMoved) {
    pushHistory();
  }

  draggingNode = null;
  dragMoved = false;
}

function bindNodeEvents() {
  if (nodeEventsBound) return;
  nodeEventsBound = true;

  nodesLayer.addEventListener('pointerdown', e => {
    const el = e.target.closest('.node-card');
    if (!el || !nodesLayer.contains(el)) return;

    if (e.button !== 0 || e.isPrimary === false) return;
    if (e.target.closest('button')) return;

    e.stopPropagation();

    const id = el.dataset.id;
    const node = state.nodes[id];
    if (!node) return;

    const previousId = selectedId;

    if (previousId !== id) {
      const previousEl = nodeElements.get(previousId);
      if (previousEl) {
        previousEl.classList.remove('selected');

        const previousNode = state.nodes[previousId];
        if (previousNode && previousId !== state.rootId) {
          const previousPal = getPalette(previousNode.color);
          previousEl.style.borderColor = previousNode.done
            ? '#86efac'
            : previousPal.border;
        }
      }

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !draggingNode) return;

    e.preventDefault();

    const active = draggingNode;
    const el = nodeElements.get(active.id);

    finishNodeDrag(active.id, active.pointerId, true);

    if (el?.hasPointerCapture(active.pointerId)) {
      try {
        el.releasePointerCapture(active.pointerId);
      } catch (error) {
        console.warn('Node pointer release failed:', error);
      }
    }
  });

      selectedId = id;
      el.classList.add('selected');

      const pal = getPalette(node.color);
      el.style.borderColor = id === state.rootId
        ? pal.hex
        : pal.hex;
    }

    renderToolbar();

    try {
      el.setPointerCapture(e.pointerId);
    } catch (error) {
      console.warn('Node pointer capture failed:', error);
      return;
    }

    draggingNode = {
      id,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: node.x,
      origY: node.y
    };

    dragMoved = false;
  });

  nodesLayer.addEventListener('pointermove', e => {
    if (!draggingNode ||
        draggingNode.pointerId !== e.pointerId) return;

    const active = draggingNode;
    const node = state.nodes[active.id];
    const el = nodeElements.get(active.id);

    if (!node || !el) return;

    const dx = (e.clientX - active.startX) / view.scale;
    const dy = (e.clientY - active.startY) / view.scale;

    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      dragMoved = true;
    }

    if (!dragMoved) return;

    node.x = Math.round(active.origX + dx);
    node.y = Math.round(active.origY + dy);

    el.style.left = node.x + 'px';
    el.style.top = node.y + 'px';

    renderEdges(getVisibleNodes());
  });

  nodesLayer.addEventListener('pointerup', e => {
    if (draggingNode) {
      finishNodeDrag(draggingNode.id, e.pointerId);
    }
  });

  nodesLayer.addEventListener('pointercancel', e => {
    if (draggingNode) {
      finishNodeDrag(draggingNode.id, e.pointerId, true);
    }
  });

  nodesLayer.addEventListener('lostpointercapture', e => {
    if (draggingNode) {
      finishNodeDrag(draggingNode.id, e.pointerId, true);
    }
  });

  nodesLayer.addEventListener('click', e => {
    const button = e.target.closest('button[data-action]');
    if (!button) return;

    const el = button.closest('.node-card');
    if (!el) return;

    const id = el.dataset.id;
    if (button.dataset.action === 'toggle-done') {
      toggleDone(id);
    } else if (button.dataset.action === 'toggle-collapse') {
      toggleCollapse(id);
    }
  });

    nodesLayer.addEventListener('dblclick', e => {
      if (e.target.closest('button')) return;

      const el = e.target.closest('.node-card');
      if (!el || !nodesLayer.contains(el)) return;

      e.stopPropagation();
      openEditModal(el.dataset.id);
    });
}

function renderNodes(visible) {
  bindNodeEvents();

  const activeIds = new Set(visible);

  visible.forEach(id => {
    const node = state.nodes[id];
    if (!node) return;

    let el = nodeElements.get(id);

    if (!el) {
      el = createNodeElement(id);
      nodeElements.set(id, el);
    }

    updateNodeElement(el, node);

    if (el.parentElement !== nodesLayer) {
      nodesLayer.appendChild(el);
    }
  });

  // Remove only elements that are no longer visible.
  for (const [id, el] of nodeElements) {
    if (!activeIds.has(id)) {
      el.remove();
      nodeElements.delete(id);
    }
  }
}
