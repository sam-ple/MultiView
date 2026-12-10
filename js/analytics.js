/* Optional GA4: only the configured public site and explicit opt-in. */
(() => {
  'use strict';
  const config = Object.freeze({
    enabled: true,
    origin: 'https://sam-ple.github.io',
    basePath: '/MultiView/',
    measurementId: 'G-MLBLHG96WX'
  });
  const id = config.measurementId;
  const home = config.basePath;
  const path = location.pathname;
  const isViewer = [home, home + 'index.html', home + 'player.html'].includes(path);
  const isPrivacy = path === home + 'privacy.html';
  const settings = document.getElementById('analytics-settings');
  const eligible = config.enabled && location.origin === config.origin && /^G-[A-Z0-9]+$/.test(id);
  if (!eligible || (!isViewer && !isPrivacy)) {
    if (settings) settings.textContent = 'この公開先ではMultiViewのアクセス解析は無効です。';
    return;
  }
  const key = 'multiview.analytics.consent.v1:' + home + ':' + id;
  const disable = 'ga-disable-' + id;
  const prefix = 'mv_analytics';
  let started = false;
  let revoked = false;
  let banner = null;
  const read = () => {
    try {
      const value = localStorage.getItem(key);
      return value === 'allow' || value === 'deny' ? value : null;
    } catch { return null; }
  };
  function save(value) {
    try { localStorage.setItem(key, value); return read() === value; }
    catch { return false; }
  }
  function clearAnalyticsCookies() {
    // Never clear unrelated cookies (other GitHub Pages projects, embedded players, etc.).
    try {
      for (const item of document.cookie.split(';')) {
        const name = item.split('=')[0].trim();
        if (!/^mv_analytics_ga(?:_[A-Za-z0-9_]+)?$/.test(name)) continue;
        document.cookie = `${name}=; Max-Age=0; Path=${home}; Secure; SameSite=Lax`;
      }
    } catch { /* storage may be blocked */ }
  }
  function stop() {
    window[disable] = true;
    if (started) revoked = true;
    clearAnalyticsCookies();
  }
  function cleanLocation() {
    // No arbitrary query values, fragments or form/chat data are supplied to GA4.
    const url = new URL(path, config.origin);
    if (path === home + 'player.html') {
      const event = new URLSearchParams(location.search).get('event');
      if (event && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(event) && event.length <= 100) url.searchParams.set('event', event);
    }
    return url.href;
  }
  function cleanReferrer() {
    try {
      const ref = new URL(document.referrer);
      return ['https:', 'http:'].includes(ref.protocol) ? ref.origin + '/' : '';
    } catch { return ''; }
  }
  function start() {
    if (!isViewer || started || revoked || read() !== 'allow') return;
    started = true;
    window[disable] = false;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('consent', 'default', {
      analytics_storage: 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('consent', 'update', {analytics_storage: 'granted'});
    gtag('js', new Date());
    gtag('config', id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_prefix: prefix,
      cookie_domain: 'none',
      cookie_path: home,
      cookie_expires: 60 * 60 * 24 * 90,
      cookie_update: false,
      cookie_flags: 'SameSite=Lax;Secure',
      page_location: cleanLocation(),
      page_referrer: cleanReferrer(),
      page_title: path === home + 'player.html' ? 'MultiView | 視聴ページ' : 'MultiView | 企画一覧'
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    script.referrerPolicy = 'no-referrer';
    document.head.append(script);
  }
  function button(text, callback) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = text; b.addEventListener('click', callback);
    return b;
  }
  function showSettings(message = '') {
    if (!settings) return;
    const state = document.createElement('p');
    const value = read();
    state.textContent = '現在の設定：' + (value === 'allow' ? '許可' : value === 'deny' ? '拒否' : '未選択（計測なし）');
    state.setAttribute('role', 'status');
    const actions = document.createElement('div');
    actions.className = 'analytics-actions';
    actions.append(button('許可する', () => choose('allow')), button('拒否する', () => choose('deny')));
    const note = document.createElement('p');
    note.textContent = message || 'このブラウザの設定をいつでも変更できます。';
    settings.replaceChildren(state, actions, note);
  }
  function hideBanner() { if (banner) { banner.remove(); banner = null; } }
  function choose(value) {
    const saved = save(value);
    if (value === 'deny' || !saved) stop();
    else start();
    hideBanner();
    showSettings(!saved ? '設定を保存できないため計測しません。' : value === 'allow' ? '許可しました。次に視聴ページや企画一覧を開くと反映されます。' : '拒否しました。既に送信されたデータは取り消せません。');
  }
  function showBanner() {
    if (!isViewer || banner) return;
    banner = document.createElement('section');
    banner.className = 'analytics-consent';
    banner.setAttribute('aria-label', 'アクセス解析の選択');
    const title = document.createElement('strong'); title.textContent = 'アクセス解析について';
    const copy = document.createElement('p');
    copy.textContent = '需要調査・UI改善のため、許可した場合のみGoogle Analyticsを利用します。拒否してもすべての機能を使えます。';
    const actions = document.createElement('div'); actions.className = 'analytics-actions';
    actions.append(button('許可する', () => choose('allow')), button('拒否する', () => choose('deny')));
    const link = document.createElement('a'); link.href = home + 'privacy.html'; link.textContent = '詳細・設定'; link.target = '_blank'; link.rel = 'noopener';
    banner.append(title, copy, actions, link); document.body.append(banner);
  }
  function sync() {
    const value = read();
    if (value === 'allow') { hideBanner(); start(); }
    else { stop(); if (value === 'deny') hideBanner(); else showBanner(); }
    showSettings();
  }
  window.addEventListener('storage', e => { if (e.key === key || e.key === null) sync(); });
  window.addEventListener('pageshow', sync);
  sync();
})();
