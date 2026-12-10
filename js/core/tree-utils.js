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
