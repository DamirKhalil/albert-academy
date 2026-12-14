export function norm(text: string): string {
  return text
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^a-zа-я0-9\s]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function matches(query: string, hay: string): boolean {
  const q = norm(query);
  const h = norm(hay);
  if (!q) return true;
  if (h.includes(q)) return true;
  const words = q.split(" ").filter((w) => w.length > 2);
  if (!words.length) return h.includes(q);
  return words.every((word) => {
    if (h.includes(word)) return true;
    const stem = word.slice(0, Math.max(4, word.length - 2));
    return h.includes(stem);
  });
}
