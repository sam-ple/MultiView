// Best-effort native seek detection, not continuous drift correction.
// Official embed APIs: YouTube time polling; Twitch VOD SEEK + time polling.
import { seekView, SEEK_BUFFERING } from './seek.js';

export const AUTO_SYNC_INTERVAL = 500;
export const autoSyncAvailable = status => status === 'archive';
const SETTLE_MS = 700, MAX_GAP_MS = 2500, GUARD_MS = 10000;
export const DEFER_MS = 10000;
const isVod = v => v?.source?.platform === 'youtube' || (v?.source?.platform === 'twitch' && v.source.kind === 'vod');
function sample(v, now) {
  if (!isVod(v) || !v.ready || v.hidden || v.disposed || !v.player) return null;
  try {
    const p = v.player, state = p.getPlayerState();
    if (![1, 2, 3].includes(state)) return null;
    const time = p.getCurrentTime(), duration = p.getDuration();
    let rate = 2;
    try { if (v.source.platform === 'youtube') rate = p.getPlaybackRate(); } catch {}
    if (!Number.isFinite(time) || time < 0 || !Number.isFinite(duration) || duration <= 0 || time >= duration) return null;
    return { now, time, duration, state, rate: Number.isFinite(rate) && rate > 0 ? rate : 2 };
  } catch { return null; }
}
function jumped(before, after) {
  const elapsed = (after.now - before.now) / 1000;
  const delta = after.time - before.time;
  // Allow ordinary play, changes in playback rate, pauses and buffering.
  return delta < -1.5 || delta > elapsed * Math.max(before.rate, after.rate) + 2;
}
export class AutoSync {
  constructor(onSync = () => {}, onDeferred = () => {}, mapTarget = (_source, _target, seconds) => seconds) {
    this.mapTarget = mapTarget;
    this.onSync = onSync;
    this.onDeferred = onDeferred;
    this.deferred = new Map();
    this.enabled = false;
    this.tracks = new WeakMap();
    this.pending = null;
  }
  track(v) {
    if (!this.tracks.has(v)) this.tracks.set(v, { last: null, guard: null, event: null });
    return this.tracks.get(v);
  }
  // Toggling or returning to a visible tab re-baselines observations, but
  // must not drop outstanding programmatic seek guards.
  reset(views) {
    this.pending = null;
    this.deferred.clear();
    for (const v of views) { const t = this.track(v); t.last = null; t.event = null; }
  }
  setEnabled(enabled, views) {
    this.enabled = enabled;
    this.reset(views);
  }
  nativeSeek(v, now) {
    if (!this.enabled || !isVod(v)) return;
    const t = this.track(v);
    if (!t.guard && t.last) t.event = { now, before: t.last };
  }
  // Also used by manual "all seek". Guard before invoking the API in case
  // the embed emits a synchronous SEEK event. Failed requests clear the guard.
  request(v, seconds, now, defer = true) {
    if (defer) this.deferred.delete(v);
    const t = this.track(v), previous = t.guard;
    t.guard = { seconds, now, arrived: null, before: sample(v, now), observed: false };
    t.event = null; t.last = null;
    const result = seekView(v, seconds);
    if (result !== 'requested') t.guard = previous;
    if (defer && result === SEEK_BUFFERING) {
      this.deferred.set(v, { seconds, expires: now + DEFER_MS });
      return 'deferred';
    }
    return result;
  }
  flushDeferred(all, now) {
    const completed = [], failed = [];
    for (const [v, task] of this.deferred) {
      if (!all.includes(v) || v.disposed) { this.deferred.delete(v); continue; }
      if (now >= task.expires) {
        this.deferred.delete(v); failed.push({view:v, reason:'待機時間超過'}); continue;
      }
      const result = this.request(v, task.seconds, now, false);
      if (result === SEEK_BUFFERING) continue;
      this.deferred.delete(v);
      if (result === 'requested') completed.push(v);
      else failed.push({view:v, reason:result});
    }
    if (completed.length || failed.length) this.onDeferred({completed, failed, remaining:this.deferred.size});
  }
  tick(views, now) {
    const all = [...views];
    // Manual seeks must finish even when automatic detection is disabled.
    if (!this.enabled) { this.flushDeferred(all, now); return; }
    for (const v of all) {
      const t = this.track(v), current = sample(v, now), before = t.last;
      t.last = current;
      if (this.deferred.has(v)) { t.event = null; continue; }
      if (t.guard) {
        const g = t.guard, age = now - g.now;
        // Suppress delayed / keyframe-adjusted programmatic jumps, not just
        // the very next sample. Rebaseline after arrival or timeout.
        if (current && (before || g.before) && jumped(before || g.before, current)) g.observed = true;
        const closeAtStart = g.before && Math.abs(g.before.time - g.seconds) <= 1.5;
        if (current && current.state !== 3 && (g.observed || closeAtStart) && Math.abs(current.time - g.seconds) <= 5 + (current.state === 1 ? age / 1000 * current.rate : 0)) {
          if (g.arrived === null) g.arrived = now;
          if (now - g.arrived >= 1000 && age >= 1500) t.guard = null;
        } else g.arrived = null;
        if (age >= GUARD_MS) t.guard = null;
        t.event = null;
        continue;
      }
      if (!current) { t.event = null; if (this.pending?.view === v) this.pending = null; continue; }
      if (!before || now - before.now > MAX_GAP_MS || Math.abs(current.duration - before.duration) > 1) {
        t.event = null;
        if (this.pending?.view === v) this.pending = null;
        continue;
      }
      const ev = t.event;
      const eventJump = ev && now - ev.now <= 2000 && Math.abs(current.time - ev.before.time) > .25;
      if (jumped(before, current) || eventJump) {
        // Latest detected seek wins; wait for scrubbing / buffering to settle.
        this.deferred.clear();
        this.pending = { view: v, changed: now };
        t.event = null;
      } else if (ev && now - ev.now > 2000) t.event = null;
    }
    const p = this.pending;
    if (!p) { this.flushDeferred(all, now); return; }
    if (!all.includes(p.view) || now - p.changed > GUARD_MS) { this.pending = null; return; }
    const current = this.track(p.view).last;
    if (!current || current.state === 3 || now - p.changed < SETTLE_MS) return;
    this.pending = null;
    const seconds = Math.min(Math.floor(current.time), Math.ceil(current.duration) - 1);
    let requested = 0, skipped = 0;
    const waiting = [], failures = [];
    for (const v of all) {
      if (v === p.view) continue;
      // Buffering targets are deferred rather than silently dropped. Other
      // targets are checked by seekView (no autoplay, no live or out-of-range seek).
      const target = this.mapTarget(p.view, v, seconds);
      const result = typeof target === 'number' ? this.request(v, target, now) : target;
      if (result === 'requested') requested++;
      else if (result === 'deferred') waiting.push(v);
      else { skipped++; failures.push({view:v, reason:result}); }
    }
    if (requested || skipped || waiting.length) this.onSync({ view: p.view, seconds, requested, skipped, waiting, failures });
  }
}
