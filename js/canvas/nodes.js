function renderNodes(visible) {
  nodesLayer.innerHTML = '';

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

      const element = nodesLayer.querySelector(
        `[data-id="${id}"]`
      );

      if (element) {
        element.style.left = currentNode.x + 'px';
        element.style.top = currentNode.y + 'px';
      }

      renderEdges(visible);
    } else if (currentNode && dragMoved) {
      pushHistory();
    }

    draggingNode = null;
    dragMoved = false;
  }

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
      if (e.button !== 0 || e.isPrimary === false) return;
      e.stopPropagation();

    // Update only the previously selected and current node.
    const previousSelectedId = selectedId;

    if (previousSelectedId !== id) {
      if (previousSelectedId) {
        const previousElement = nodesLayer.querySelector(
          `[data-id="${previousSelectedId}"]`
        );

        previousElement?.classList.remove('selected');
      }

      selectedId = id;
      el.classList.add('selected');
    }

    renderToolbar();

      // Capture the pointer before starting the drag state.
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

    el.addEventListener('pointermove', e => {
      if (
        !draggingNode ||
        draggingNode.id !== id ||
        draggingNode.pointerId !== e.pointerId
      ) return;

      const dx = (e.clientX - draggingNode.startX) / view.scale;
      const dy = (e.clientY - draggingNode.startY) / view.scale;

      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        dragMoved = true;
      }

      if (dragMoved) {
        node.x = Math.round(draggingNode.origX + dx);
        node.y = Math.round(draggingNode.origY + dy);

        el.style.left = node.x + 'px';
        el.style.top = node.y + 'px';

        renderEdges(visible);
      }
    });

    el.addEventListener('pointerup', e => {
      finishNodeDrag(id, e.pointerId);
    });

    el.addEventListener('pointercancel', e => {
      finishNodeDrag(id, e.pointerId, true);
    });

    el.addEventListener('lostpointercapture', e => {
      finishNodeDrag(id, e.pointerId, true);
    });

    el.addEventListener('dblclick', e => {
      e.stopPropagation();
      openEditModal(id);
    });

    nodesLayer.appendChild(el);
  });
}
