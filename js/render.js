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
