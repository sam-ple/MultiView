/* Legacy event IDs: keep shared URLs working after the date-first migration. */
(() => {
  'use strict';
  const aliases = Object.freeze({
  "daitetsusen-2026-winter": "2026-12-16-daitetsusen",
  "nijiquadra-valorant-2026-12-12": "2026-12-12-nijiquadra-valorant",
  "yakipan-fc27-2026-12-10": "2026-12-10-yakipan-fc27",
  "jintatchi-2026-12-07": "2026-12-07-jintatchi"
});
  const canonical = id => Object.prototype.hasOwnProperty.call(aliases, id) ? aliases[id] : id;
  window.multiViewEventId = canonical;
  // Run before the analytics tag and the Viewer/Admin read the query string.
  if (/(?:\/player\.html|\/admin\/?|\/admin\/index\.html)$/.test(location.pathname)) {
    const url = new URL(location.href);
    const id = url.searchParams.get('event');
    const next = canonical(id);
    if (id && next !== id) {
      url.searchParams.set('event', next);
      history.replaceState(history.state, '', url.href);
    }
  }
})();
