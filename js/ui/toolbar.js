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
