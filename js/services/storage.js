function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.rootId && parsed.nodes && parsed.nodes[parsed.rootId]) {
        return parsed;
      }
    }
  } catch (_) {}
  return TEMPLATES.product();
}
