function applyTransform() {
  world.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
  zoomResetBtn.textContent = Math.round(view.scale * 100) + '%';
}

function fitView() {
  const visible = getVisibleNodes();
  const rect = viewport.getBoundingClientRect();
  if (visible.size === 0) return;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  visible.forEach(id => {
    const n = state.nodes[id];
    minX = Math.min(minX, n.x - 120);
    maxX = Math.max(maxX, n.x + 120);
    minY = Math.min(minY, n.y - 50);
    maxY = Math.max(maxY, n.y + 50);
  });
  const w = Math.max(maxX - minX, 200);
  const h = Math.max(maxY - minY, 200);
  const pad = 70;
  const scale = Math.min(1.25, Math.max(0.35, Math.min((rect.width - pad) / w, (rect.height - pad) / h)));
  view.scale = scale;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  view.x = rect.width / 2 - cx * scale;
  view.y = rect.height / 2 - cy * scale;
  applyTransform();
}
