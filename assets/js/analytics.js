/* =========================================================
   小苗学堂 · 轻量埋点模块（无依赖、零请求默认安全）
   事件：page_view / cta_click / lesson_start / lesson_complete
        / practice_start / practice_done / lead
   用法：
     - 任意可点击元素加 data-cta="cta_id"，点击自动记 cta_click（details 可加 data-detail）
     - 代码里调用 window.MiaoTrack.track('lesson_start', { lesson: 'youxu' })
     - 调试：控制台看 window.__miaoEvents；或 MiaoTrack.all()
   上报目标（均为可选，配置在 site-config.js）：
     window.dataLayer（GTM/GA4）、百度统计 _hmt、gtag、自建 endpoint(sendBeacon)
   ========================================================= */
(function () {
  var CFG = window.MIAO_ANALYTICS || {};
  var C = window.MIAO_CONFIG || {};
  var PAGE = (document.body && document.body.getAttribute('data-page')) || '';
  var loaded = false;

  function str(v) { return v == null ? '' : String(v).slice(0, 120); }

  function utm() {
    var out = {};
    try {
      var sp = new URLSearchParams(location.search);
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'lesson', 'src'].forEach(function (k) {
        var v = sp.get(k);
        if (v) out[k] = str(v);
      });
    } catch (e) {}
    return out;
  }

  function refHost() {
    try { return document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) { return ''; }
  }

  function send(payload) {
    try { (window.dataLayer = window.dataLayer || []).push(payload); } catch (e) {}
    try {
      if (CFG.baiduHmId && window._hmt) {
        window._hmt.push(['_trackEvent', payload.event, payload.page || '', payload.lesson || payload.cta || '', payload.value || 0]);
      }
    } catch (e) {}
    try { if (window.gtag) window.gtag('event', payload.event, payload); } catch (e) {}
    try {
      if (CFG.endpoint && navigator.sendBeacon) {
        navigator.sendBeacon(CFG.endpoint, JSON.stringify(payload));
      }
    } catch (e) {}
  }

  function track(name, params) {
    params = params || {};
    var p = {
      event: str(name),
      page: PAGE,
      path: str(location.pathname),
      ts: Date.now(),
      source: params.source || utm().utm_source || '',
      detail: str(params.detail || params.lesson || params.cta || '')
    };
    for (var k in params) { if (k !== 'event' && k !== 'detail') p[k] = params[k]; }
    try { (window.__miaoEvents = window.__miaoEvents || []).push(p); } catch (e) {}
    if (!loaded && name !== 'page_view') { loaded = true; }
    send(p);
    return p;
  }

  function all() { return (window.__miaoEvents || []).slice(); }

  // 页面浏览
  function pageView() {
    var u = utm();
    var params = { source: u.utm_source || refHost() || 'direct' };
    if (u.utm_medium) params.medium = u.utm_medium;
    if (u.utm_campaign) params.campaign = u.utm_campaign;
    if (u.lesson) params.lesson = u.lesson;
    if (u.src) params.src = u.src;
    if (document.referrer) params.referrer = str(document.referrer);
    track('page_view', params);
  }

  // 全局 CTA 点击（事件委托）
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-cta]') : null;
    if (!t) return;
    track('cta_click', {
      cta: t.getAttribute('data-cta') || 'unknown',
      detail: t.getAttribute('data-detail') || (t.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)
    });
  }, true);

  // 可选的统计脚本注入（有 ID 才注入）
  function inject() {
    try {
      if (CFG.baiduHmId) {
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://hm.baidu.com/hm.js?' + encodeURIComponent(CFG.baiduHmId);
        document.head.appendChild(s);
      }
      if (CFG.ga4Id) {
        var g = document.createElement('script');
        g.async = true;
        g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CFG.ga4Id);
        document.head.appendChild(g);
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('config', CFG.ga4Id);
      }
    } catch (e) {}
  }

  window.MiaoTrack = { track: track, all: all, pageView: pageView, config: C, analytics: CFG };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { inject(); pageView(); });
  } else {
    inject(); pageView();
  }
})();
