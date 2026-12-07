// Direct video URLs only; no Data API, network lookup or automatic playback.
export function parseVideoId(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port) return null;
    const path = url.pathname.split('/').filter(Boolean);
    let id = null;
    if (url.hostname === 'youtu.be' && path.length === 1) id = path[0];
    if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)) {
      if (url.pathname === '/watch') id = url.searchParams.get('v');
      if (path.length === 2 && path[0] === 'live') id = path[1];
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id || '') ? id : null;
  } catch { return null; }
}
export function createYouTubeFrame(id, name) {
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) throw new Error('Invalid video ID');
  const frame = document.createElement('iframe');
  frame.title = `${name} — YouTube`;
  frame.src = `https://www.youtube.com/embed/${id}?autoplay=0&playsinline=1`;
  frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  return frame;
}
