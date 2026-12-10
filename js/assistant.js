// Assistant Drawer & Text-to-Mindmap / Gemini AI
const assistantDrawer = document.getElementById('assistant-drawer');
const assistantToggleBtn = document.getElementById('assistant-toggle-btn');
const closeAssistantBtn = document.getElementById('close-assistant-btn');
const tabAiBtn = document.getElementById('tab-ai-btn');
const tabOutlineBtn = document.getElementById('tab-outline-btn');
const panelAi = document.getElementById('panel-ai');
const panelOutline = document.getElementById('panel-outline');
const geminiKeyInput = document.getElementById('gemini-api-key');
const toggleKeyVisBtn = document.getElementById('toggle-key-vis-btn');
const aiPromptInput = document.getElementById('ai-prompt-input');
const aiGenerateBtn = document.getElementById('ai-generate-btn');
const aiStatusMsg = document.getElementById('ai-status-msg');
const aiSelectedTarget = document.getElementById('ai-selected-target');
const aiTargetName = document.getElementById('ai-target-name');
const outlineInput = document.getElementById('outline-input');
let aiMode = 'new';

const API_KEY_STORAGE = 'mindmap_gemini_key_v1';
try {
  const savedKey = localStorage.getItem(API_KEY_STORAGE);
  if (savedKey) geminiKeyInput.value = savedKey;
} catch (_) {}

geminiKeyInput.addEventListener('input', () => {
  try { localStorage.setItem(API_KEY_STORAGE, geminiKeyInput.value.trim()); } catch (_) {}
});

toggleKeyVisBtn.addEventListener('click', () => {
  const isPass = geminiKeyInput.type === 'password';
  geminiKeyInput.type = isPass ? 'text' : 'password';
  toggleKeyVisBtn.textContent = isPass ? 'Sembunyikan' : 'Tampilkan';
});

function updateAiTargetLabel() {
  const node = selectedId && state.nodes[selectedId] ? state.nodes[selectedId] : state.nodes[state.rootId];
  aiTargetName.textContent = node ? node.title : '-';
  aiSelectedTarget.classList.toggle('hidden', aiMode !== 'expand');
}

assistantToggleBtn.addEventListener('click', () => {
  assistantDrawer.classList.toggle('hidden');
  updateAiTargetLabel();
});
closeAssistantBtn.addEventListener('click', () => assistantDrawer.classList.add('hidden'));

function switchAssistantTab(tab) {
  const isAi = tab === 'ai';
  panelAi.classList.toggle('hidden', !isAi);
  panelOutline.classList.toggle('hidden', isAi);
  tabAiBtn.className = isAi
    ? 'flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white transition'
    : 'flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition';
  tabOutlineBtn.className = !isAi
    ? 'flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white transition'
    : 'flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition';
}
tabAiBtn.addEventListener('click', () => switchAssistantTab('ai'));
tabOutlineBtn.addEventListener('click', () => switchAssistantTab('outline'));

document.querySelectorAll('.ai-mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    aiMode = btn.dataset.aiMode;
    document.querySelectorAll('.ai-mode-btn').forEach(b => {
      const active = b.dataset.aiMode === aiMode;
      b.className = active
        ? 'ai-mode-btn px-2.5 py-2 rounded-xl border border-indigo-500 bg-indigo-50 text-indigo-700 font-semibold text-center transition'
        : 'ai-mode-btn px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 font-medium text-center transition';
    });
    updateAiTargetLabel();
  });
});

document.querySelectorAll('.ai-preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    aiPromptInput.value = btn.dataset.prompt;
    aiPromptInput.focus();
  });
});

function showAiStatus(msg, isError) {
  aiStatusMsg.textContent = msg;
  aiStatusMsg.className = isError
    ? 'rounded-xl px-3 py-2 text-[11px] leading-relaxed bg-rose-50 text-rose-700 border border-rose-200'
    : 'rounded-xl px-3 py-2 text-[11px] leading-relaxed bg-emerald-50 text-emerald-700 border border-emerald-200';
  aiStatusMsg.classList.remove('hidden');
}

function applyTreeToCanvas(treeData, mode) {
  if (!treeData || !treeData.title) return;
  if (mode === 'new') {
    const rootId = genId();
    const newNodes = {};
    function buildNode(item, parentId, depth, branchIdx) {
      const id = parentId === null ? rootId : genId();
      const color = parentId === null
        ? 'indigo'
        : (depth === 1 ? PALETTE[(branchIdx + 1) % PALETTE.length].id : newNodes[parentId].color);
      newNodes[id] = {
        id,
        parentId,
        title: String(item.title || 'Cabang').slice(0, 100),
        note: item.note ? String(item.note).slice(0, 400) : '',
        color,
        x: 0,
        y: 0,
        collapsed: false,
        children: []
      };
      if (Array.isArray(item.children)) {
        item.children.forEach((child, idx) => {
          const cid = buildNode(child, id, depth + 1, depth === 0 ? idx : branchIdx);
          newNodes[id].children.push(cid);
        });
      }
      return id;
    }
    buildNode(treeData, null, 0, 0);
    state = { rootId, nodes: newNodes };
    selectedId = rootId;
  } else {
    const targetId = selectedId && state.nodes[selectedId] ? selectedId : state.rootId;
    const target = state.nodes[targetId];
    target.collapsed = false;
    const items = Array.isArray(treeData.children) && treeData.children.length ? treeData.children : [treeData];
    function appendNode(item, parentId, branchIdx) {
      const id = genId();
      const parent = state.nodes[parentId];
      const color = parentId === state.rootId
        ? PALETTE[(parent.children.length + branchIdx + 1) % PALETTE.length].id
        : parent.color;
      state.nodes[id] = {
        id,
        parentId,
        title: String(item.title || 'Cabang').slice(0, 100),
        note: item.note ? String(item.note).slice(0, 400) : '',
        color,
        x: parent.x + 220,
        y: parent.y,
        collapsed: false,
        children: []
      };
      parent.children.push(id);
      if (Array.isArray(item.children)) {
        item.children.forEach((ch, idx) => appendNode(ch, id, idx));
      }
    }
    items.forEach((it, idx) => appendNode(it, targetId, idx));
  }
  autoLayout();
  pushHistory();
  render();
  fitView();
}

aiGenerateBtn.addEventListener('click', async () => {
  const apiKey = geminiKeyInput.value.trim();
  const prompt = aiPromptInput.value.trim();
  if (!apiKey) {
    showAiStatus('Masukkan Gemini API key terlebih dahulu, atau gunakan tab "Teks ke Mindmap" tanpa API key.', true);
    return;
  }
  if (!prompt) {
    showAiStatus('Tuliskan topik atau instruksi mindmap terlebih dahulu.', true);
    return;
  }

  aiGenerateBtn.disabled = true;
  aiGenerateBtn.innerHTML = '<span>Membuat mindmap...</span>';
  aiStatusMsg.classList.add('hidden');

  const targetNode = selectedId && state.nodes[selectedId] ? state.nodes[selectedId] : state.nodes[state.rootId];
  const systemInstruction = aiMode === 'expand'
    ? `Kamu adalah asisten pembuat mindmap. Kembangkan node "${targetNode.title}" berdasarkan instruksi user. Kembalikan JSON valid dengan format: {"title": "${targetNode.title}", "children": [{"title": "...", "note": "...", "children": [...]}]}`
    : 'Kamu adalah asisten pembuat mindmap. Buat struktur mindmap berbahasa Indonesia yang terorganisir rapi. Kembalikan JSON valid dengan format: {"title": "Topik Utama", "note": "ringkasan singkat", "children": [{"title": "Cabang", "note": "", "children": [{"title": "Sub-cabang", "note": "", "children": []}]}]}';

  try {
    const selectedModel = document.getElementById('ai-model-select').value || 'gemini-4-hydrogen';
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(selectedModel)}:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${systemInstruction}

Instruksi user: ${prompt}` }] }],
        generationConfig: { responseMimeType: 'application/json' }
      })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error((data.error && data.error.message) || 'Gagal menghubungi Gemini API');
    }
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(rawText);
    applyTreeToCanvas(parsed, aiMode);
    showAiStatus('Mindmap berhasil dibuat dan dirapikan!', false);
    showToast('Mindmap AI diterapkan');
  } catch (err) {
    showAiStatus('Terjadi kendala: ' + (err.message || 'Periksa API key Anda.'), true);
  } finally {
    aiGenerateBtn.disabled = false;
    aiGenerateBtn.innerHTML = '<i data-lucide="sparkles" class="w-4 h-4"></i><span>Buat dengan AI</span>';
    lucide.createIcons();
  }
});

function parseOutlineText(text) {
  const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
  if (lines.length === 0) return null;
  const root = { title: 'Mindmap Baru', note: '', children: [] };
  const stack = [{ indent: -1, node: root }];

  lines.forEach((rawLine, idx) => {
    const expanded = rawLine.replace(/\t/g, '  ');
    const indentMatch = expanded.match(/^(\s*)/);
    const indent = indentMatch ? indentMatch[1].length : 0;
    const cleanTitle = expanded.trim().replace(/^([-*•+]|\d+[.)])\s+/, '').trim();
    if (!cleanTitle) return;

    if (idx === 0 && indent === 0 && !/^[-*•+\d]/.test(expanded.trim())) {
      root.title = cleanTitle;
      stack[0] = { indent: 0, node: root };
      return;
    }

    const node = { title: cleanTitle, note: '', children: [] };
    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) {
      stack.pop();
    }
    stack[stack.length - 1].node.children.push(node);
    stack.push({ indent, node });
  });
  return root;
}

document.getElementById('outline-sample-btn').addEventListener('click', () => {
  outlineInput.value = [
    'Rencana Belajar Bahasa Inggris',
    '- Kosakata & Frasa',
    '  - 15 kata baru per hari',
    '  - Catat idiom populer',
    '- Mendengarkan (Listening)',
    '  - Podcast 15 menit setiap pagi',
    '  - Menonton video tanpa subtitle',
    '- Berbicara (Speaking)',
    '  - Latihan shadowing',
    '  - Rekam monolog 2 menit'
  ].join('\n');
});

document.getElementById('outline-apply-btn').addEventListener('click', () => {
  const tree = parseOutlineText(outlineInput.value);
  if (!tree || (tree.children.length === 0 && tree.title === 'Mindmap Baru')) {
    showToast('Tulis minimal satu topik atau baris dulu');
    return;
  }
  applyTreeToCanvas(tree, 'new');
  showToast('Mindmap dibuat dari teks');
});

document.getElementById('outline-append-btn').addEventListener('click', () => {
  const tree = parseOutlineText(outlineInput.value);
  if (!tree) {
    showToast('Tulis minimal satu baris dulu');
    return;
  }
  applyTreeToCanvas(tree, 'expand');
  showToast('Cabang ditambahkan dari teks');
});
