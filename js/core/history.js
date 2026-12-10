function pushHistory() {
  history = history.slice(0, historyIndex + 1);
  history.push(cloneData(state));
  if (history.length > 40) history.shift();
  historyIndex = history.length - 1;
  updateHistoryButtons();
  saveToStorage();
}

function updateHistoryButtons() {
  undoBtn.disabled = historyIndex <= 0;
  redoBtn.disabled = historyIndex >= history.length - 1;
}

function undo() {
  if (historyIndex <= 0) return;
  historyIndex--;
  state = cloneData(history[historyIndex]);
  if (selectedId && !state.nodes[selectedId]) selectedId = state.rootId;
  updateHistoryButtons();
  saveToStorage();
  render();
}

function redo() {
  if (historyIndex >= history.length - 1) return;
  historyIndex++;
  state = cloneData(history[historyIndex]);
  if (selectedId && !state.nodes[selectedId]) selectedId = state.rootId;
  updateHistoryButtons();
  saveToStorage();
  render();
}
