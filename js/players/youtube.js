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
  const params = new URLSearchParams({autoplay: "0", playsinline: "1", enablejsapi: "1", origin: location.origin});
  frame.src = `https://www.youtube.com/embed/${id}?${params}`;
  frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  return frame;
}

// Load the official IFrame API lazily; no Data API or API key.
let apiPromise;
export function loadPlayerAPI() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const old = window.onYouTubeIframeAPIReady;
    const finish = () => {
      clearTimeout(timer);
      window.onYouTubeIframeAPIReady = old;
      resolve(window.YT);
    };
    const fail = () => {
      clearTimeout(timer);
      window.onYouTubeIframeAPIReady = old;
      script.remove();
      apiPromise = undefined;
      reject(new Error('YouTube IFrame API unavailable'));
    };
    const timer = setTimeout(fail, 15000);
    window.onYouTubeIframeAPIReady = finish;
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = fail;
    document.head.append(script);
  });
  return apiPromise;
}
