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
