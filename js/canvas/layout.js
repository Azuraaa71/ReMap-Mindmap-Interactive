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

    if (!n || n.collapsed || !n.children || n.children.length === 0) {
      return V_GAP;
    }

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
