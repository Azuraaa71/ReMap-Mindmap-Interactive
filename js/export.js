// Export Helpers
function buildExportSVGString() {
  const visible = getVisibleNodes();
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  visible.forEach(id => {
    const n = state.nodes[id];
    minX = Math.min(minX, n.x - 140);
    maxX = Math.max(maxX, n.x + 140);
    minY = Math.min(minY, n.y - 60);
    maxY = Math.max(maxY, n.y + 60);
  });
  const pad = 40;
  const w = Math.max(400, maxX - minX + pad * 2);
  const h = Math.max(300, maxY - minY + pad * 2);
  const ox = -minX + pad;
  const oy = -minY + pad;

  let paths = '';
  visible.forEach(id => {
    const n = state.nodes[id];
    if (!n.parentId || !visible.has(n.parentId)) return;
    const p = state.nodes[n.parentId];
    const pal = getPalette(n.color);
    const dx = n.x - p.x;
    paths += `<path d="M ${p.x + ox} ${p.y + oy} C ${p.x + dx * 0.45 + ox} ${p.y + oy}, ${n.x - dx * 0.45 + ox} ${n.y + oy}, ${n.x + ox} ${n.y + oy}" fill="none" stroke="${pal.hex}" stroke-width="${p.id === state.rootId ? 3 : 2}" stroke-opacity="0.85" stroke-linecap="round"/>`;
  });

  let boxes = '';
  visible.forEach(id => {
    const n = state.nodes[id];
    const pal = getPalette(n.color);
    const isRoot = id === state.rootId;
    const rawTitle = (!isRoot && n.done ? '✓ ' : '') + n.title;
    const label = rawTitle.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const boxW = Math.min(220, Math.max(100, label.length * 8 + 36));
    const boxH = isRoot ? 46 : 38;
    const bx = n.x + ox - boxW / 2;
    const by = n.y + oy - boxH / 2;
    const fill = isRoot ? pal.hex : '#ffffff';
    const stroke = isRoot ? pal.hex : pal.border;
    const textFill = isRoot ? '#ffffff' : '#0f172a';
    boxes += `<rect x="${bx}" y="${by}" width="${boxW}" height="${boxH}" rx="14" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
    boxes += `<text x="${n.x + ox}" y="${n.y + oy + 4}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="${isRoot ? 14 : 12}" font-weight="${isRoot ? 700 : 600}" fill="${textFill}">${label}</text>`;
  });

  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="#f8fafc"/>${paths}${boxes}</svg>`,
    width: w,
    height: h
  };
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

document.getElementById('export-svg-btn').addEventListener('click', () => {
  const { svg } = buildExportSVGString();
  triggerDownload(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), 'mindmap.svg');
  showToast('Mindmap diekspor ke SVG');
});

document.getElementById('export-png-btn').addEventListener('click', () => {
  const { svg, width, height } = buildExportSVGString();
  const img = new Image();
  const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  img.onload = () => {
    const canvas = document.createElement('canvas');
    const scale = 2;
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);
    canvas.toBlob(blob => {
      if (blob) triggerDownload(blob, 'mindmap.png');
      showToast('Mindmap diekspor ke PNG');
    }, 'image/png');
  };
  img.src = url;
});

document.getElementById('export-json-btn').addEventListener('click', () => {
  const data = JSON.stringify(state, null, 2);
  triggerDownload(new Blob([data], { type: 'application/json' }), 'mindmap.json');
  showToast('Data JSON disimpan');
});

document.getElementById('import-json-input').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      const parsed = JSON.parse(ev.target.result);
      if (parsed && parsed.rootId && parsed.nodes && parsed.nodes[parsed.rootId]) {
        state = parsed;
        selectedId = state.rootId;
        pushHistory();
        render();
        fitView();
        showToast('Mindmap berhasil diimpor');
      } else {
        showToast('Format JSON tidak valid');
      }
    } catch (_) {
      showToast('Gagal membaca file JSON');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
});
