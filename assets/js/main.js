/* =========================================================
   小苗学堂 · 公共脚本
   - 注入统一页头/页脚（按 body[data-base] 处理相对路径）
   - 移动端菜单
   - 通用工具函数、收藏（localStorage）与轻量提示
   ========================================================= */
(function () {
  const BASE = document.body.getAttribute('data-base') || '';
  const PAGE = document.body.getAttribute('data-page') || '';

  // 统一站点图标（避免各页重复写 <link rel="icon">，同时消除 /favicon.ico 404）
  (function addFavicon() {
    var link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/svg+xml';
    link.href = BASE + 'assets/img/favicon.svg';
    document.head.appendChild(link);
  })();

  const NAV = [
    { key: 'home', label: '首页', href: BASE + 'index.html' },
    { key: 'resources', label: '资源导航', href: BASE + 'pages/resources.html' },
    { key: 'practice', label: '练习中心', href: BASE + 'pages/practice.html' },
    { key: 'animation', label: '动画微课', href: BASE + 'pages/animation.html' },
    { key: 'trial', label: '体验包', href: BASE + 'pages/trial.html' },
    { key: 'about', label: '使用指南', href: BASE + 'pages/about.html' },
  ];

  /* ---------- 页头 ---------- */
  function buildHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;
    header.className = 'site-header';
    const links = NAV.map(n =>
      `<a href="${n.href}" class="${n.key === PAGE ? 'active' : ''}">${n.label}</a>`
    ).join('');
    header.innerHTML = `
      <div class="wrap">
        <nav class="nav">
          <a class="brand" href="${BASE}index.html">
            <span class="logo">苗</span>
            <span>小苗学堂<small>小初高学习成长站</small></span>
          </a>
          <div class="nav-links" id="navLinks">${links}</div>
          <div class="nav-right">
            <a class="btn btn-primary btn-sm" href="${BASE}pages/free.html" data-cta="header_free_lesson">免费领讲义</a>
            <button class="nav-burger" id="navBurger" aria-label="菜单">☰</button>
          </div>
        </nav>
      </div>`;
    const burger = header.querySelector('#navBurger');
    const navLinks = header.querySelector('#navLinks');
    if (burger) burger.addEventListener('click', () => navLinks.classList.toggle('open'));
  }

  /* ---------- 页脚 ---------- */
  function buildFooter() {
    const footer = document.getElementById('site-footer');
    if (!footer) return;
    footer.className = 'site-footer';
    footer.innerHTML = `
      <div class="wrap">
        <div class="footer-grid">
          <div>
            <div class="footer-brand"><span class="logo" style="width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,#5aa2ff,#3b82f6);display:grid;place-items:center;color:#fff;">苗</span> 小苗学堂</div>
            <p>汇聚全网优质免费学习资源，用分层练习与母题动画讲解，帮助孩子看懂思路、轻松进步。</p>
            <p style="margin-top:12px;">内容仅供学习交流，外部资源版权归原作者所有。</p>
          </div>
          <div class="footer-col"><h4>功能</h4>
            <a href="${BASE}pages/resources.html">资源导航</a>
            <a href="${BASE}pages/practice.html">练习中心</a>
            <a href="${BASE}pages/animation.html">母题动画</a>
            <a href="${BASE}pages/free.html">免费领讲义</a>
            <a href="${BASE}pages/trial.html">9.9 元体验包</a>
          </div>
          <div class="footer-col"><h4>学段</h4>
            <a href="${BASE}pages/resources.html?stage=小学">小学</a>
            <a href="${BASE}pages/resources.html?stage=初中">初中</a>
            <a href="${BASE}pages/resources.html?stage=高中">高中</a>
          </div>
          <div class="footer-col"><h4>关于</h4>
            <a href="${BASE}pages/about.html">使用指南</a>
            <a href="${BASE}pages/about.html#review">资源审核机制</a>
            <a href="${BASE}pages/about.html#privacy">隐私与说明</a>
            <a href="${BASE}pages/privacy.html">隐私政策</a>
            <a href="${BASE}pages/disclaimer.html">免责声明</a>
            <a href="${BASE}pages/copyright.html">版权声明</a>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© 2026 小苗学堂 · 小学学习成长站</span>
          <span>建议在家长/老师陪同下使用，每天适度学习，保护视力</span>
        </div>
      </div>`;
  }

  /* ---------- 工具 ---------- */
  const Utils = {
    qs: (sel, ctx) => (ctx || document).querySelector(sel),
    qsa: (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel)),
    el: (tag, cls, html) => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (html != null) e.innerHTML = html;
      return e;
    },
    toast(msg) {
      let t = document.getElementById('appToast');
      if (!t) {
        t = document.createElement('div');
        t.id = 'appToast';
        t.style.cssText = 'position:fixed;left:50%;bottom:40px;transform:translateX(-50%) translateY(20px);background:#1f2a3d;color:#fff;padding:12px 22px;border-radius:12px;font-size:14px;font-weight:600;opacity:0;transition:.25s;z-index:9999;box-shadow:0 10px 30px rgba(0,0,0,.25);';
        document.body.appendChild(t);
      }
      t.textContent = msg;
      requestAnimationFrame(() => { t.style.opacity = '1'; t.style.transform = 'translateX(-50%) translateY(0)'; });
      clearTimeout(t._timer);
      t._timer = setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(-50%) translateY(20px)'; }, 1800);
    },
  };

  /* ---------- 收藏 ---------- */
  const FAV_KEY = 'miao_favorites';
  const Favs = {
    getAll() { try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch (e) { return []; } },
    has(id) { return this.getAll().includes(id); },
    toggle(id) {
      const list = this.getAll();
      const i = list.indexOf(id);
      if (i >= 0) list.splice(i, 1); else list.push(id);
      localStorage.setItem(FAV_KEY, JSON.stringify(list));
      return i < 0;
    },
  };

  window.MiaoUtils = Utils;
  window.MiaoFavs = Favs;

  document.addEventListener('DOMContentLoaded', () => {
    buildHeader();
    buildFooter();
  });
})();
