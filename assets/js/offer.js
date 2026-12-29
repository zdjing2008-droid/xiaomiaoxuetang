/* =========================================================
   小苗学堂 · 转化交互（免费领讲义页 / 9.9 体验包页 共用）
   - 读取 site-config.js 的 MIAO_CONFIG
   - 购买链接为空时：不跳转，提示“加微信领上架通知”并滚动到留资区
   - 复制微信号 / 展示二维码 / lead 埋点（只记事件，不采集儿童信息）
   ========================================================= */
(function () {
  var C = window.MIAO_CONFIG || {};
  var T = window.MiaoTrack;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function track(name, p) { try { if (T) T.track(name, p); } catch (e) {} }

  function toast(msg) {
    var t = $('#miaoToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'miaoToast';
      t.className = 'miao-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._tm);
    t._tm = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  function scrollToLead() {
    var el = $('#lead');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // 购买按钮：有链接则新窗口打开；没有则滚动到领取/购买说明区
  $$('[data-buy-trial]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      if (C.buyTrialUrl) {
        btn.setAttribute('target', '_blank');
        btn.setAttribute('rel', 'noopener');
        btn.setAttribute('href', C.buyTrialUrl);
        return; // 让默认跳转发生（cta_click 由 analytics.js 记录）
      }
      e.preventDefault();
      toast('购买链接即将上线，可以先看免费样张～');
      track('cta_click', { cta: 'buy_trial_fallback', detail: '购买链接未配置，引导看免费样张' });
      scrollToLead();
    });
  });

  // 二维码
  $$('[data-lead-qr]').forEach(function (img) {
    if (C.qrImage) { img.src = C.qrImage; img.hidden = false; }
  });
  $$('[data-lead-qr-fallback]').forEach(function (box) {
    if (!C.qrImage) box.hidden = false;
  });

  // 复制微信号
  $$('[data-copy-wechat]').forEach(function (btn) {
    var id = C.wechatId || '';
    var idBox = $('#wechatIdText');
    if (idBox) idBox.textContent = id || '（请在 site-config.js 中填写）';
    btn.addEventListener('click', function () {
      if (!id) { toast('微信号还未配置，请稍后再试'); return; }
      var done = function () { toast('微信号已复制：' + id); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(id).then(done, function () { fallbackCopy(id); done(); });
      } else { fallbackCopy(id); done(); }
    });
  });

  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) {}
  }

  // 留资点击（加微信 / 领取讲义）统一记 lead
  $$('[data-lead-btn]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var kind = btn.getAttribute('data-lead-btn') || 'wechat';
      track('lead', { cta: kind, detail: btn.getAttribute('data-detail') || kind });
      if (kind === 'copy') { /* 复制按钮自行处理 */ }
      if (kind === 'wechat' && !C.wechatId) toast('加微信领取（请先在 site-config.js 配置微信号/二维码）');
    });
  });

  // 点击二维码也算留资意向
  $$('[data-lead-qr]').forEach(function (img) {
    img.addEventListener('click', function () { track('lead', { cta: 'qr_click' }); });
  });
})();
