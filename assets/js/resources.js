/* =========================================================
   资源导航页逻辑：学段 + 学科 + 年级 + 类型 多维筛选 + 搜索 + 收藏
   ========================================================= */
(function () {
  const state = { stage: '全部', subject: '全部', grade: '全部', type: '全部', keyword: '', favOnly: false };

  const STAGES = ['全部', '小学', '初中', '高中'];
  const SUBJECTS_BY_STAGE = {
    '全部': ['全部', '语文', '数学', '英语', '物理', '化学', '生物', '历史', '地理', '道德与法治', '思想政治', '科学', '信息科技', '信息技术', '素质', '工具', '综合'],
    '小学': ['全部', '语文', '数学', '英语', '科学', '素质', '工具', '综合'],
    '初中': ['全部', '语文', '数学', '英语', '物理', '化学', '生物', '历史', '地理', '道德与法治', '信息科技', '素质', '综合'],
    '高中': ['全部', '语文', '数学', '英语', '物理', '化学', '生物', '历史', '地理', '思想政治', '信息技术', '素质', '综合'],
  };
  const GRADES_BY_STAGE = {
    '全部': [['全部', '全部'], ['1', '一年级'], ['2', '二年级'], ['3', '三年级'], ['4', '四年级'], ['5', '五年级'], ['6', '六年级'], ['7', '初一'], ['8', '初二'], ['9', '初三'], ['10', '高一'], ['11', '高二'], ['12', '高三']],
    '小学': [['全部', '全部'], ['1', '一年级'], ['2', '二年级'], ['3', '三年级'], ['4', '四年级'], ['5', '五年级'], ['6', '六年级']],
    '初中': [['全部', '全部'], ['7', '初一'], ['8', '初二'], ['9', '初三']],
    '高中': [['全部', '全部'], ['10', '高一'], ['11', '高二'], ['12', '高三']],
  };
  const TYPES = ['全部', '网站', 'APP', '工具', '视频', '文档'];
  const $ = (s) => document.querySelector(s);

  function subjects() { return SUBJECTS_BY_STAGE[state.stage] || SUBJECTS_BY_STAGE['全部']; }
  function grades() { return GRADES_BY_STAGE[state.stage] || GRADES_BY_STAGE['全部']; }

  function matchStage(r) { return state.stage === '全部' || r.stage === state.stage || r.stage === '全'; }
  function matchGrade(r) { return state.grade === '全部' || r.grades.includes('全') || r.grades.includes(state.grade); }

  function filtered() {
    const kw = state.keyword.trim().toLowerCase();
    return RESOURCES.filter(function (r) {
      if (!matchStage(r)) return false;
      if (state.subject !== '全部' && r.subject !== state.subject) return false;
      if (!matchGrade(r)) return false;
      if (state.type !== '全部' && r.type !== state.type) return false;
      if (state.favOnly && !window.MiaoFavs.has(r.id)) return false;
      if (kw) {
        const hay = (r.name + ' ' + r.desc + ' ' + r.tags.join(' ') + ' ' + r.subject + ' ' + r.reason).toLowerCase();
        if (hay.indexOf(kw) < 0) return false;
      }
      return true;
    });
  }

  function chip(text, active, onClick) {
    const b = document.createElement('button');
    b.className = 'filter-chip' + (active ? ' active' : '');
    b.textContent = text;
    b.onclick = onClick;
    return b;
  }

  function renderChips() {
    const sf = $('#stageFilter');
    sf.innerHTML = '';
    STAGES.forEach(function (s) {
      sf.appendChild(chip(s, state.stage === s, function () {
        state.stage = s;
        if (subjects().indexOf(state.subject) < 0) state.subject = '全部';
        if (!grades().some(function (g) { return g[0] === state.grade; })) state.grade = '全部';
        renderAll();
      }));
    });

    const sub = $('#subjectFilter');
    sub.innerHTML = '';
    subjects().forEach(function (s) {
      sub.appendChild(chip(s, state.subject === s, function () { state.subject = s; renderAll(); }));
    });

    const gf = $('#gradeFilter');
    gf.innerHTML = '';
    grades().forEach(function (g) {
      gf.appendChild(chip(g[1], state.grade === g[0], function () { state.grade = g[0]; renderAll(); }));
    });

    const tf = $('#typeFilter');
    tf.innerHTML = '';
    TYPES.forEach(function (t) {
      tf.appendChild(chip(t, state.type === t, function () { state.type = t; renderAll(); }));
    });
  }

  function gradeLabel(r) {
    if (r.grades.includes('全')) return r.stage === '全' ? '全学段' : '全年级';
    return r.grades.map(function (g) { return g + '年级'; }).join('·');
  }

  function renderList() {
    const list = $('#resourceList');
    const data = filtered();
    list.innerHTML = '';
    $('#resultCount').textContent = '共找到 ' + data.length + ' 个资源' + (state.keyword ? '（关键词：' + state.keyword + '）' : '');
    $('#emptyState').style.display = data.length ? 'none' : 'block';

    data.forEach(function (r) {
      const card = document.createElement('div');
      card.className = 'resource-card';
      const fav = window.MiaoFavs.has(r.id);
      const stageTag = r.stage === '全' ? '跨学段' : r.stage;
      card.innerHTML =
        '<div class="rc-top">' +
          '<div class="rc-logo" style="background:' + r.color + '">' + r.name.slice(0, 1) + '</div>' +
          '<div style="flex:1"><div class="rc-title">' + r.name + '</div>' +
          '<div class="rc-sub"><span class="chip" style="margin-right:4px;">' + stageTag + '</span>' + r.subject + ' · ' + r.type + ' · ' + gradeLabel(r) + '</div></div>' +
          '<button class="fav-btn' + (fav ? ' on' : '') + '" data-fav="' + r.id + '" title="收藏">' + (fav ? '♥' : '♡') + '</button>' +
        '</div>' +
        '<div class="rc-desc">' + r.desc + '</div>' +
        '<div class="rc-reason">✔ ' + r.reason + '</div>' +
        '<div class="rc-tags">' +
          r.tags.map(function (t) { return '<span class="chip">' + t + '</span>'; }).join('') +
          '<span class="chip free">' + r.free + '</span>' +
          '<span class="chip type">' + r.type + '</span>' +
        '</div>' +
        '<div class="rc-actions"><a class="btn btn-primary btn-sm" href="' + r.url + '" target="_blank" rel="noopener">前往学习 ↗</a></div>';
      list.appendChild(card);
    });

    list.querySelectorAll('[data-fav]').forEach(function (btn) {
      btn.onclick = function () {
        const on = window.MiaoFavs.toggle(btn.getAttribute('data-fav'));
        btn.classList.toggle('on', on);
        btn.textContent = on ? '♥' : '♡';
        window.MiaoUtils.toast(on ? '已加入收藏 ♥' : '已取消收藏');
        if (state.favOnly) renderList();
      };
    });
  }

  function renderAll() { renderChips(); renderList(); }

  document.addEventListener('DOMContentLoaded', function () {
    const params = new URLSearchParams(location.search);
    const st = params.get('stage');
    if (st && STAGES.indexOf(st) >= 0) state.stage = st;
    const sub = params.get('subject');
    if (sub && subjects().indexOf(sub) >= 0) state.subject = sub;

    renderAll();

    $('#searchInput').addEventListener('input', function (e) { state.keyword = e.target.value; renderList(); });
    $('#favOnlyBtn').addEventListener('click', function () {
      state.favOnly = !state.favOnly;
      this.classList.toggle('btn-primary', state.favOnly);
      this.classList.toggle('btn-ghost', !state.favOnly);
      renderList();
    });
    $('#resetBtn').addEventListener('click', function () {
      state.stage = '全部'; state.subject = '全部'; state.grade = '全部'; state.type = '全部'; state.keyword = ''; state.favOnly = false;
      $('#searchInput').value = '';
      $('#favOnlyBtn').classList.remove('btn-primary'); $('#favOnlyBtn').classList.add('btn-ghost');
      renderAll();
    });
  });
})();
