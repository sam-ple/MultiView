// Best-effort native seek detection, not continuous drift correction.
// Official embed APIs: YouTube time polling; Twitch VOD SEEK + time polling.
import { seekView } from './seek.js';

export const AUTO_SYNC_INTERVAL = 500;
export const autoSyncAvailable = status => status === 'archive';
const SETTLE_MS = 700, MAX_GAP_MS = 2500, GUARD_MS = 10000;
const isVod = v => v?.source?.platform === 'youtube' || (v?.source?.platform === 'twitch' && v.source.kind === 'vod');
function sample(v, now) {
  if (!isVod(v) || !v.ready || v.hidden || v.disposed || !v.player) return null;
  try {
    const p = v.player, state = p.getPlayerState();
    if (![1, 2, 3].includes(state)) return null;
    const time = p.getCurrentTime(), duration = p.getDuration();
    const rate = v.source.platform === 'twitch' ? 2 : p.getPlaybackRate();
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
  constructor(onSync = () => {}) {
    this.onSync = onSync;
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
  request(v, seconds, now) {
    const t = this.track(v), previous = t.guard;
    t.guard = { seconds, now, arrived: null, before: sample(v, now), observed: false };
    t.event = null; t.last = null;
    const result = seekView(v, seconds);
    if (result !== 'requested') t.guard = previous;
    return result;
  }
  tick(views, now) {
    if (!this.enabled) return;
    const all = [...views];
    for (const v of all) {
      const t = this.track(v), current = sample(v, now), before = t.last;
      t.last = current;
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
        this.pending = { view: v, changed: now };
        t.event = null;
      } else if (ev && now - ev.now > 2000) t.event = null;
    }
    const p = this.pending;
    if (!p) return;
    if (!all.includes(p.view) || now - p.changed > GUARD_MS) { this.pending = null; return; }
    const current = this.track(p.view).last;
    if (!current || current.state === 3 || now - p.changed < SETTLE_MS) return;
    this.pending = null;
    const seconds = Math.min(Math.floor(current.time), Math.ceil(current.duration) - 1);
    let requested = 0, skipped = 0;
    for (const v of all) {
      if (v === p.view) continue;
      const target = this.track(v).last;
      if (!target || target.state === 3 || seconds >= target.duration) { skipped++; continue; }
      // Never seek an unstarted player or change its play/pause state.
      if (this.request(v, seconds, now) === 'requested') requested++;
      else skipped++;
    }
    if (requested || skipped) this.onSync({ view: p.view, seconds, requested, skipped });
  }
}
