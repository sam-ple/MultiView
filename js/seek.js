// One-shot elapsed-time seek; never start playback or attempt hidden players.
export const INITIAL_VOLUME = 50;
export const manualSeekAvailable = status => status === 'archive' || status === 'test';
export const SEEK_BUFFERING = 'バッファリング中';
export function parseTime(value) {
  const text = String(value).trim();
  if (!/^\d{1,4}:[0-5]\d:[0-5]\d$/.test(text)) return null;
  return text.split(':').reduce((sum, part) => sum * 60 + Number(part), 0);
}
export function formatTime(seconds) {
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((v, i) => i ? String(v).padStart(2, '0') : String(v)).join(':');
}
// Return request status, not confirmation that playback reached the requested position.
export function seekView(view, seconds) {
  if (!Number.isSafeInteger(seconds) || seconds < 0) return '入力エラー';
  if (view.hidden || view.disposed) return '非表示';
  if (!view.source) return 'URL未設定';
  if (view.source.platform === 'twitch' && view.source.kind !== 'vod') return 'Twitchライブ';
  if (!view.ready || !view.player) return '準備中・接続エラー';
  try {
    const p = view.player;
    const state = p.getPlayerState();
    if (state === 3) return SEEK_BUFFERING;
    if (state !== 1 && state !== 2) return '再生・一時停止後に再試行';
    const duration = p.getDuration();
    if (!Number.isFinite(duration) || duration <= 0) return '先に個別再生';
    if (seconds >= duration) return '動画の長さ以上';
    if (view.source.platform === 'youtube') {
      // Never seek a cued, unstarted or ended player.
      p.seekTo(seconds, true);
    } else if (view.source.platform === 'twitch') {
      p.seekTo(seconds);
    } else return '未対応';
    return 'requested';
  } catch { return '操作エラー'; }
}
