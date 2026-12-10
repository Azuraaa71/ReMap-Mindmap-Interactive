function matchesSearch(node) {
  if (!searchQuery) return false;
  const q = searchQuery.toLowerCase();
  return node.title.toLowerCase().includes(q) || (node.note && node.note.toLowerCase().includes(q));
}
