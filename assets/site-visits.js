// Only this Counter site identifier is public. There are no reporting credentials here.
(() => {
  'use strict';
  const site = '52b51aa6-6e85-40f0-a634-472959f1c1c3';
  const host = 'https://ccchyy.github.io';
  const pages = new Set([
    '/', '/genai-consumer-search.html', '/sustainable-tourism-model.html',
    '/openrouter-analysis-report.html', '/zhipu-ai-case-dashboard.html',
    '/base-ecosystem-report.html'
  ]);
  const projects = new Map([
    ['/genai-consumer-search.html', 'genai'],
    ['/sustainable-tourism-model.html', 'tourism'],
    ['/ai-platform-monetization-report/', 'monetization'],
    ['/zhipu-ai-case-dashboard.html', 'zhipu'],
    ['/openrouter-analysis-report.html', 'openrouter'],
    ['/base-ecosystem-report.html', 'base'],
    ['/Scholar/', 'scholar'],
    ['/job-search-game.html', 'job-search']
  ]);
  const path = location.pathname === '/index.html' ? '/' : location.pathname;
  const preference = 'huiyuan:visits:off';
  const lastActivity = 'huiyuan:visits:last';
  const privacySignal = navigator.globalPrivacyControl === true ||
    [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack].some(x => x === '1' || x === 'yes');
  let storageOK = true;
  let optedOut = false;
  function readPreference() {
    try {
      optedOut = localStorage.getItem(preference) === '1' ||
        Boolean(localStorage.getItem('doNotTrack') || sessionStorage.getItem('doNotTrack'));
    } catch { storageOK = false; }
    return privacySignal || optedOut || !storageOK;
  }

  const panel = document.getElementById('stats-panel');
  const opener = document.querySelector('.stats-info');
  if (panel && opener && typeof panel.showModal === 'function') {
    const toggle = document.getElementById('stats-toggle');
    const status = document.getElementById('stats-state');
    function update() {
      const off = readPreference();
      toggle.disabled = privacySignal || !storageOK ||
        (off && localStorage.getItem(preference) !== '1');
      toggle.textContent = off ? '允许统计我的访问' : '停止统计我的访问';
      status.textContent = toggle.disabled ? '已依照浏览器的隐私设置暂停统计。'
        : off ? '此浏览器已停止统计，再次开启后从下次访问开始记录。' : '此浏览器已开启访问统计。';
    }
    const show = () => { update(); if (!panel.open) panel.showModal(); };
    opener.hidden = false;
    opener.addEventListener('click', show);
    toggle.addEventListener('click', () => {
      try {
        if (optedOut) localStorage.removeItem(preference);
        else localStorage.setItem(preference, '1');
        sessionStorage.removeItem(lastActivity);
      } catch { storageOK = false; }
      update();
    });
    panel.addEventListener('close', () => {
      if (location.hash === '#privacy') history.replaceState(null, '', location.pathname + location.search);
      opener.focus({preventScroll:true});
    });
    window.addEventListener('hashchange', () => { if (location.hash === '#privacy') show(); });
    if (location.hash === '#privacy') { show(); return; }
  }

  if (location.origin !== host || !pages.has(path) || window.top !== window.self ||
      navigator.webdriver || readPreference() || window.__huiyuanVisits) return;
  window.__huiyuanVisits = true;
  function send(endpoint, values) {
    if (readPreference() || typeof fetch !== 'function') return;
    const body = new URLSearchParams({id: site, utcoffset: '8', ...values});
    fetch('https://t.counter.dev/' + endpoint, {
      method: 'POST', body, credentials: 'omit', keepalive: true,
      referrerPolicy: 'origin', cache: 'no-store', redirect: 'error'
    }).catch(() => {}); // Content and navigation never depend on the collector.
  }
  function record() {
    if (document.visibilityState !== 'visible' || document.prerendering) return;
    document.removeEventListener('visibilitychange', record);
    document.removeEventListener('prerenderingchange', record);
    if (readPreference()) return;
    // No user ID. Group navigations in one tab until 30 minutes of inactivity.
    const now = Date.now();
    const localDay = t => Math.floor((t + 28800000) / 86400000);
    let last;
    try {
      last = Number(sessionStorage.getItem(lastActivity)) || 0;
      sessionStorage.setItem(lastActivity, String(now));
    } catch { return; }
    if (now < last || now - last >= 1800000 || localDay(last) !== localDay(now)) {
      let referrer = '';
      try {
        const ref = new URL(document.referrer);
        if (/^https?:$/.test(ref.protocol) && ref.origin !== host) referrer = ref.origin;
      } catch { /* Direct navigation */ }
      send('track', {referrer});
    }
    send('trackpage', {page: path});
    if (path !== '/') return;
    const click = e => {
      if (!e.isTrusted || e.defaultPrevented || (e.type === 'auxclick' ? e.button !== 1 : e.button !== 0)) return;
      const a = e.target.closest && e.target.closest('a');
      if (!a || a.origin !== host) return;
      const name = a.matches('#publications .citation') ? 'paper'
        : a.closest('#web-projects') ? projects.get(a.pathname) : '';
      if (name) send('trackpage', {page: '/_click/' + name});
    };
    document.addEventListener('click', click);
    document.addEventListener('auxclick', click);
  }
  document.addEventListener('visibilitychange', record);
  document.addEventListener('prerenderingchange', record);
  record();
})();
