
function render() {
  const visible = getVisibleNodes();

  renderEdges(visible);
  renderNodes(visible);
  renderToolbar();

  let totalCount = 0;
  let doneCount = 0;

  for (const node of Object.values(state.nodes)) {
    if (node.id === state.rootId) continue;

    totalCount++;

    if (node.done) {
      doneCount++;
    }
  }

  const pct = totalCount > 0
    ? Math.round((doneCount / totalCount) * 100)
    : 0;

  statsNodes.textContent = totalCount > 0
    ? `${doneCount}/${totalCount} materi selesai (${pct}%)`
    : '1 topik utama';

  const progressFill = document.getElementById('progress-bar-fill');

  if (progressFill) {
    progressFill.style.width = pct + '%';
  }
}
