// Optional wall-clock synchronization, keyed by video ID (not creator ID).
// Never mix elapsed and wall-clock modes or infer a start from publishedAt.
const iso = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;
export function timestamp(value) {
  if (typeof value !== 'string' || !iso.test(value)) return null;
  const [y,m,d] = value.slice(0,10).split('-').map(Number);
  const leap = y%4===0 && (y%100!==0 || y%400===0);
  const days = [31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
  if (m<1 || m>12 || d<1 || d>days[m-1] || +value.slice(11,13)>23 || +value.slice(14,16)>59 || +value.slice(17,19)>59) return null;
  const n = Date.parse(value);
  return Number.isFinite(n) ? n : null;
}
export function resolveTiming(entry) {
  const start = timestamp(entry?.startedAt);
  const end = timestamp(entry?.endedAt);
  const duration = Number.isSafeInteger(entry?.durationSeconds) && entry.durationSeconds > 0 ? entry.durationSeconds : null;
  const inferred = end !== null && duration !== null ? end - duration * 1000 : null;
  const manual = timestamp(entry?.videoZeroAt);
  const differenceSeconds = start !== null && inferred !== null ? (inferred-start)/1000 : null;
  // Allow rounding from minute-granularity records; larger differences need review.
  const tolerance = entry?.precision === 'minute' ? 60 : 2;
  const inconsistent = (start !== null && end !== null && end <= start) ||
    (differenceSeconds !== null && Math.abs(differenceSeconds)>tolerance);
  if (manual !== null) return {time:manual, method:'manual', differenceSeconds, inconsistent};
  if (inconsistent) return {time:null, method:'conflict', differenceSeconds, inconsistent};
  if (start !== null) return {time:start, method:'start', differenceSeconds, inconsistent};
  if (inferred !== null && Number.isFinite(inferred)) return {time:inferred, method:'end-duration', differenceSeconds, inconsistent};
  return {time:null, method:'unknown', differenceSeconds, inconsistent};
}
export function clockConfig(data) {
  if (data.status !== 'archive') return null;
  const raw = data.clockSync, base = timestamp(raw?.dayStart);
  if (base === null || !raw.dayStart.endsWith('T00:00:00+09:00') || !raw.starts || typeof raw.starts !== 'object' || Array.isArray(raw.starts)) return null;
  const starts = new Map(), timings = new Map();
  for (const [id, entry] of Object.entries(raw.starts)) {
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) continue;
    const result = resolveTiming(entry);
    // A corrupted date far from this event must not affect other players.
    if (result.time !== null && Math.abs(result.time-base) > 7*86400000) {
      result.time = null; result.method = 'conflict';
    }
    timings.set(id, result);
    if (result.time !== null) starts.set(id,result.time);
  }
  return starts.size >= 2 ? {base, starts, timings} : null;
}
export function viewStart(config, view) {
  return view.source?.platform === 'youtube' ? config?.starts.get(view.source.id) ?? null : null;
}
export function viewTiming(config, view) {
  return view.source?.platform === 'youtube' ? config?.timings.get(view.source.id) ?? null : null;
}
export function clockTarget(config, target, absolute) {
  if (absolute === null || !Number.isFinite(absolute)) return '操作元の配信時刻未確認';
  const start = viewStart(config, target);
  if (start === null) return viewTiming(config,target)?.method === 'conflict' ? '時刻記録に不整合' : '配信開始時刻未確認';
  if (absolute < start) return '配信開始前';
  return Math.round((absolute - start) / 1000);
}
export function clockFromView(config, view, seconds) {
  const start = viewStart(config, view);
  return start === null || !Number.isFinite(seconds) || seconds < 0 ? null : start + seconds * 1000;
}
export function clockFromInput(config, seconds) {
  return config.base + seconds * 1000;
}
