// Reuse SVG edge elements instead of rebuilding the entire SVG.
const edgeElements = new Map();
const SVG_NS = 'http://www.w3.org/2000/svg';

function renderEdges(visible) {
  const activeIds = new Set();

  visible.forEach(id => {
    const node = state.nodes[id];

    if (!node || !node.parentId || !visible.has(node.parentId)) return;

    const parent = state.nodes[node.parentId];
    if (!parent) return;

    const pal = getPalette(node.color);
    const dx = node.x - parent.x;
    const c1x = parent.x + dx * 0.45;
    const c2x = node.x - dx * 0.45;

    const isSelectedBranch =
      selectedId === id || selectedId === parent.id;

    const strokeW = parent.id === state.rootId ? 3 : 2;

    const opacity = searchQuery
      ? (matchesSearch(node) || matchesSearch(parent) ? 0.95 : 0.2)
      : (isSelectedBranch ? 1 : 0.75);

    let path = edgeElements.get(id);

    if (!path) {
      path = document.createElementNS(SVG_NS, 'path');
      path.classList.add('edge-path');
      edgeElements.set(id, path);
      edgesSvg.appendChild(path);
    }

    path.setAttribute(
      'd',
      `M ${parent.x} ${parent.y} C ${c1x} ${parent.y}, ${c2x} ${node.y}, ${node.x} ${node.y}`
    );
    path.setAttribute('stroke', pal.hex);
    path.setAttribute('stroke-width', strokeW);
    path.setAttribute('stroke-opacity', opacity);

    activeIds.add(id);
  });

  // Remove only edges that are no longer visible or valid.
  for (const [id, path] of edgeElements) {
    if (!activeIds.has(id)) {
      path.remove();
      edgeElements.delete(id);
    }
  }
}
