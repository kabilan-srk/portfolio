export function buildSearchUrl(query) {
  const q = (query || '').trim();
  return q ? `https://www.google.com/search?q=${encodeURIComponent(q)}` : null;
}
