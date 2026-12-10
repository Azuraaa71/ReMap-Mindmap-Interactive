
function renderToolbar() {
  const node = selectedId ? state.nodes[selectedId] : null;

  if (!node) {
    nodeToolbar.classList.add('hidden');
    notePreviewCard.classList.add('hidden');
    return;
  }

  nodeToolbar.classList.remove('hidden');

  const isRoot = selectedId === state.rootId;
  const isDone = !isRoot && Boolean(node.done);
  const hasChildren = Boolean(node.children?.length);

  // Update tombol toolbar
  const setButtonState = (id, disabled) => {
    const button = document.getElementById(id);
    if (!button) return;

    button.disabled = disabled;
    button.classList.toggle('opacity-40', disabled);
    button.classList.toggle('pointer-events-none', disabled);
  };

  setButtonState('add-sibling-btn', isRoot);
  setButtonState('delete-node-btn', isRoot);
  setButtonState('toggle-done-btn', isRoot);
  setButtonState('toggle-collapse-btn', !hasChildren);

  // Status tombol checklist
  const doneBtn = document.getElementById('toggle-done-btn');
  doneBtn.classList.toggle('bg-emerald-100', isDone);
  doneBtn.classList.toggle('text-emerald-800', isDone);

  // Buat tombol warna hanya sekali
  if (!colorSwatches.dataset.initialized) {
    PALETTE.forEach(p => {
      const btn = document.createElement('button');

      btn.type = 'button';
      btn.dataset.color = p.id;
      btn.className =
        'w-4 h-4 rounded-full transition transform hover:scale-110';

      btn.style.backgroundColor = p.hex;
      btn.title = p.id;
      btn.setAttribute('aria-label', `Warna ${p.id}`);

      btn.addEventListener('click', () => {
        if (selectedId) {
          setNodeColor(selectedId, p.id);
        }
      });

      colorSwatches.appendChild(btn);
    });

    colorSwatches.dataset.initialized = 'true';
  }

  // Perbarui warna aktif tanpa membuat ulang tombol
  colorSwatches.querySelectorAll('button').forEach(btn => {
    const active = btn.dataset.color === node.color;

    btn.classList.toggle('ring-2', active);
    btn.classList.toggle('ring-offset-1', active);
    btn.classList.toggle('ring-slate-700', active);
    btn.classList.toggle('scale-110', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  // Note preview
  const hasNote = Boolean(node.note?.trim());

  if (hasNote) {
    notePreviewText.textContent = node.note;
    notePreviewCard.classList.remove('hidden');
  } else {
    notePreviewCard.classList.add('hidden');
  }
}
