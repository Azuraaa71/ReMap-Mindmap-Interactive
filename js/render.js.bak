function applyTransform() {
  world.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
  zoomResetBtn.textContent = Math.round(view.scale * 100) + '%';
}

function fitView() {
  const visible = getVisibleNodes();
  const rect = viewport.getBoundingClientRect();
  if (visible.size === 0) return;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  visible.forEach(id => {
    const n = state.nodes[id];
    minX = Math.min(minX, n.x - 120);
    maxX = Math.max(maxX, n.x + 120);
    minY = Math.min(minY, n.y - 50);
    maxY = Math.max(maxY, n.y + 50);
  });
  const w = Math.max(maxX - minX, 200);
  const h = Math.max(maxY - minY, 200);
  const pad = 70;
  const scale = Math.min(1.25, Math.max(0.35, Math.min((rect.width - pad) / w, (rect.height - pad) / h)));
  view.scale = scale;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  view.x = rect.width / 2 - cx * scale;
  view.y = rect.height / 2 - cy * scale;
  applyTransform();
}

function renderEdges(visible) {
  let svgContent = '';
  visible.forEach(id => {
    const node = state.nodes[id];
    if (!node || !node.parentId || !visible.has(node.parentId)) return;
    const parent = state.nodes[node.parentId];
    const pal = getPalette(node.color);
    const dx = node.x - parent.x;
    const c1x = parent.x + dx * 0.45;
    const c2x = node.x - dx * 0.45;
    const isSelectedBranch = selectedId === id || selectedId === parent.id;
    const strokeW = parent.id === state.rootId ? 3 : 2;
    const opacity = searchQuery ? (matchesSearch(node) || matchesSearch(parent) ? 0.95 : 0.2) : (isSelectedBranch ? 1 : 0.75);
    svgContent += `<path class="edge-path" d="M ${parent.x} ${parent.y} C ${c1x} ${parent.y}, ${c2x} ${node.y}, ${node.x} ${node.y}" stroke="${pal.hex}" stroke-width="${strokeW}" stroke-opacity="${opacity}" />`;
  });
  edgesSvg.innerHTML = svgContent;
}

function matchesSearch(node) {
  if (!searchQuery) return false;
  const q = searchQuery.toLowerCase();
  return node.title.toLowerCase().includes(q) || (node.note && node.note.toLowerCase().includes(q));
}

function renderNodes(visible) {
  nodesLayer.innerHTML = '';
  visible.forEach(id => {
    const node = state.nodes[id];
    const isRoot = id === state.rootId;
    const isSelected = id === selectedId;
    const pal = getPalette(node.color);
    const hasChildren = node.children && node.children.length > 0;
    const matched = matchesSearch(node);

    const el = document.createElement('div');
    el.dataset.id = id;
    el.style.left = node.x + 'px';
    el.style.top = node.y + 'px';

    let classes = 'node-card rounded-2xl px-4 py-2.5 shadow-sm border-2 flex items-center gap-2 max-w-[230px] ';
    const isDone = !isRoot && Boolean(node.done);
    if (isRoot) {
      classes += 'text-white font-bold text-sm px-5 py-3 shadow-md ';
      el.style.backgroundColor = pal.hex;
      el.style.borderColor = pal.hex;
    } else {
      classes += 'font-semibold text-xs sm:text-[13px] ';
      el.style.backgroundColor = isDone ? '#f0fdf4' : '#ffffff';
      el.style.borderColor = isSelected ? pal.hex : (isDone ? '#86efac' : pal.border);
      el.style.color = isDone ? '#475569' : '#0f172a';
    }
    if (isSelected) classes += 'selected ';
    if (searchQuery) {
      classes += matched ? 'search-match ' : 'search-dim ';
    } else if (focusPendingOnly && isDone) {
      classes += 'opacity-40 ';
    }
    el.className = classes;

    // Checklist button for non-root
    if (!isRoot) {
      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = isDone
        ? 'w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 transition hover:bg-emerald-600'
        : 'w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition hover:scale-110 bg-white';
      if (!isDone) checkBtn.style.borderColor = pal.hex;
      checkBtn.title = isDone ? 'Tandai belum selesai' : 'Tandai selesai dipelajari';
      if (isDone) {
        checkBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
      }
      checkBtn.addEventListener('pointerdown', e => e.stopPropagation());
      checkBtn.addEventListener('click', e => {
        e.stopPropagation();
        toggleDone(id);
      });
      el.appendChild(checkBtn);
    }

    // Title
    const titleSpan = document.createElement('span');
    titleSpan.className = 'leading-snug break-words ' + (isDone ? 'line-through decoration-emerald-500/70' : '');
    titleSpan.textContent = node.title;
    el.appendChild(titleSpan);

    // Note indicator
    if (node.note && node.note.trim()) {
      const noteIcon = document.createElement('span');
      noteIcon.className = isRoot ? 'text-white/80 shrink-0' : 'text-amber-500 shrink-0';
      noteIcon.title = 'Memiliki catatan';
      noteIcon.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z"/><path d="M15 3v4a2 2 0 0 0 2 2h4"/></svg>';
      el.appendChild(noteIcon);
    }

    // Collapse badge
    if (hasChildren) {
      const badge = document.createElement('button');
      badge.type = 'button';
      badge.className = 'ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 transition ';
      if (isRoot) {
        badge.className += 'bg-white/20 hover:bg-white/30 text-white';
      } else {
        badge.style.backgroundColor = pal.bg;
        badge.style.color = pal.text;
      }
      badge.textContent = node.collapsed ? `+${countSubtree(id)}` : '−';
      badge.title = node.collapsed ? 'Bentangkan cabang' : 'Ciutkan cabang';
      badge.addEventListener('pointerdown', e => e.stopPropagation());
      badge.addEventListener('click', e => {
        e.stopPropagation();
        toggleCollapse(id);
      });
      el.appendChild(badge);
    }

    // Pointer drag & select
    el.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      e.stopPropagation();
      selectNode(id);
      draggingNode = {
        id,
        startX: e.clientX,
        startY: e.clientY,
        origX: node.x,
        origY: node.y
      };
      dragMoved = false;
      el.setPointerCapture(e.pointerId);
    });

    el.addEventListener('pointermove', e => {
      if (!draggingNode || draggingNode.id !== id) return;
      const dx = (e.clientX - draggingNode.startX) / view.scale;
      const dy = (e.clientY - draggingNode.startY) / view.scale;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragMoved = true;
      if (dragMoved) {
        node.x = Math.round(draggingNode.origX + dx);
        node.y = Math.round(draggingNode.origY + dy);
        el.style.left = node.x + 'px';
        el.style.top = node.y + 'px';
        renderEdges(visible);
      }
    });

    el.addEventListener('pointerup', e => {
      if (draggingNode && draggingNode.id === id) {
        if (dragMoved) {
          pushHistory();
        }
        draggingNode = null;
      }
    });

    el.addEventListener('dblclick', e => {
      e.stopPropagation();
      openEditModal(id);
    });

    nodesLayer.appendChild(el);
  });
}

function renderToolbar() {
  const node = selectedId ? state.nodes[selectedId] : null;
  if (!node) {
    nodeToolbar.classList.add('hidden');
    notePreviewCard.classList.add('hidden');
    return;
  }
  nodeToolbar.classList.remove('hidden');

  const isRoot = selectedId === state.rootId;
  document.getElementById('add-sibling-btn').disabled = isRoot;
  document.getElementById('add-sibling-btn').classList.toggle('opacity-40', isRoot);
  document.getElementById('add-sibling-btn').classList.toggle('pointer-events-none', isRoot);

  document.getElementById('delete-node-btn').disabled = isRoot;
  document.getElementById('delete-node-btn').classList.toggle('opacity-40', isRoot);
  document.getElementById('delete-node-btn').classList.toggle('pointer-events-none', isRoot);

  const doneBtn = document.getElementById('toggle-done-btn');
  doneBtn.disabled = isRoot;
  doneBtn.classList.toggle('opacity-40', isRoot);
  doneBtn.classList.toggle('pointer-events-none', isRoot);
  doneBtn.classList.toggle('bg-emerald-100', !isRoot && Boolean(node.done));
  doneBtn.classList.toggle('text-emerald-800', !isRoot && Boolean(node.done));

  const hasChildren = node.children && node.children.length > 0;
  const collapseBtn = document.getElementById('toggle-collapse-btn');
  collapseBtn.disabled = !hasChildren;
  collapseBtn.classList.toggle('opacity-40', !hasChildren);
  collapseBtn.classList.toggle('pointer-events-none', !hasChildren);

  // Color swatches
  colorSwatches.innerHTML = '';
  PALETTE.forEach(p => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `w-4 h-4 rounded-full transition transform hover:scale-110 ${node.color === p.id ? 'ring-2 ring-offset-1 ring-slate-700 scale-110' : ''}`;
    btn.style.backgroundColor = p.hex;
    btn.title = p.id;
    btn.addEventListener('click', () => setNodeColor(selectedId, p.id));
    colorSwatches.appendChild(btn);
  });

  // Note preview
  if (node.note && node.note.trim()) {
    notePreviewText.textContent = node.note;
    notePreviewCard.classList.remove('hidden');
  } else {
    notePreviewCard.classList.add('hidden');
  }
}

function render() {
  const visible = getVisibleNodes();
  renderEdges(visible);
  renderNodes(visible);
  renderToolbar();
  const allNodes = Object.values(state.nodes).filter(n => n.id !== state.rootId);
  const totalCount = allNodes.length;
  const doneCount = allNodes.filter(n => Boolean(n.done)).length;
  const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  statsNodes.textContent = totalCount > 0
    ? `${doneCount}/${totalCount} materi selesai (${pct}%)`
    : '1 topik utama';
  const progressFill = document.getElementById('progress-bar-fill');
  if (progressFill) progressFill.style.width = pct + '%';
}
