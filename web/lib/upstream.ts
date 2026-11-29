export function backend(): string {
  const raw = process.env.API_INTERNAL_URL || (process.env.API_INTERNAL_HOST
    ? `http://${process.env.API_INTERNAL_HOST}:${process.env.API_INTERNAL_PORT || '4000'}` : 'http://localhost:4000');
  const url = new URL(raw);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
      url.pathname !== '/' || url.search || url.hash) throw new Error('Invalid API_INTERNAL_URL');
  return url.origin;
}
