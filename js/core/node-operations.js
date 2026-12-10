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

  const dir = isRoot
    ? (siblings.length % 2 === 0 ? 1 : -1)
    : (parent.x >= 0 ? 1 : -1);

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
