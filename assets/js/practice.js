/* =========================================================
   练习中心逻辑（K-12）
   - 学段（小学/初中/高中）→ 学科 / 年级 联动
   - 题库练习：按学段+学科+年级抽题，即时判分 + 解析 + 本轮统计 + 错题本
   - 口算速算：按年级自动生成算式，计题挑战
   - 错题本：localStorage 持久化
   ========================================================= */
(function () {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  const STAGES = ['小学', '初中', '高中'];
  const SUBJECTS_BY_STAGE = {
    '小学': ['语文', '数学', '英语', '科学'],
    '初中': ['语文', '数学', '英语', '物理', '化学', '生物', '历史', '地理', '道德与法治'],
    '高中': ['语文', '数学', '英语', '物理', '化学', '生物', '历史', '地理', '思想政治'],
  };
  const GRADES_BY_STAGE = {
    '小学': [['全部', '全部'], ['1', '一年级'], ['2', '二年级'], ['3', '三年级'], ['4', '四年级'], ['5', '五年级'], ['6', '六年级']],
    '初中': [['全部', '全部'], ['7', '初一'], ['8', '初二'], ['9', '初三']],
    '高中': [['全部', '全部'], ['10', '高一'], ['11', '高二'], ['12', '高三']],
  };
  const ORAL_TYPES = ['加法', '减法', '乘法', '除法', '混合'];
  const WRONG_KEY = 'miao_wrongbook';
  const ROUND_SIZE = 10;

  const state = { mode: 'bank', stage: '小学', subject: '数学', grade: '全部', oralType: '混合' };

  const Wrong = {
    all() { try { return JSON.parse(localStorage.getItem(WRONG_KEY) || '[]'); } catch (e) { return []; } },
    add(item) { const list = this.all(); if (!list.some((x) => x.id === item.id)) { list.unshift(item); localStorage.setItem(WRONG_KEY, JSON.stringify(list)); } },
    remove(id) { const l = this.all().filter((x) => x.id !== id); localStorage.setItem(WRONG_KEY, JSON.stringify(l)); },
    clear() { localStorage.removeItem(WRONG_KEY); },
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function stageSubjects() { return SUBJECTS_BY_STAGE[state.stage] || []; }
  function stageGrades() { return GRADES_BY_STAGE[state.stage] || [['全部', '全部']]; }

  function renderWrongbook() {
    const box = $('#wrongbook');
    const list = Wrong.all();
    $('#wrongCount').textContent = list.length ? '（' + list.length + ' 题）' : '（空）';
    if (!list.length) { box.innerHTML = '<div class="wrong-empty">还没有错题，继续加油！</div>'; return; }
    box.innerHTML = list.map((w) =>
      '<div class="wrong-item">' +
        '<div class="wq">' + esc(w.stem) + '</div>' +
        '<div class="wa">正确答案：<b>' + esc(w.answerText) + '</b></div>' +
        '<div style="display:flex;justify-content:space-between;margin-top:8px;">' +
          '<span style="font-size:12px;color:var(--c-text-3);">' + esc(w.subject) + '</span>' +
          '<button class="btn btn-ghost btn-sm" data-rm="' + w.id + '">移除</button>' +
        '</div>' +
      '</div>'
    ).join('');
    box.querySelectorAll('[data-rm]').forEach((b) => { b.onclick = () => { Wrong.remove(b.getAttribute('data-rm')); renderWrongbook(); }; });
  }

  function renderPickers() {
    const stp = $('#stagePicker');
    stp.innerHTML = '';
    STAGES.forEach((s) => {
      const b = document.createElement('button');
      b.className = state.stage === s ? 'active' : '';
      b.textContent = s;
      b.onclick = () => {
        if (state.stage === s) return;
        state.stage = s;
        state.grade = '全部';
        const subs = stageSubjects();
        state.subject = subs.indexOf('数学') >= 0 ? '数学' : subs[0];
        renderPickers();
      };
      stp.appendChild(b);
    });

    const sp = $('#subjectPicker');
    sp.innerHTML = '';
    stageSubjects().forEach((s) => {
      const b = document.createElement('button');
      b.className = state.subject === s ? 'active' : '';
      b.textContent = s;
      b.onclick = () => { state.subject = s; renderPickers(); };
      sp.appendChild(b);
    });

    const gp = $('#gradePicker');
    gp.innerHTML = '';
    stageGrades().forEach((g) => {
      const b = document.createElement('button');
      b.className = state.grade === g[0] ? 'active' : '';
      b.textContent = g[1];
      b.onclick = () => { state.grade = g[0]; renderPickers(); };
      gp.appendChild(b);
    });

    const op = $('#oralTypePicker');
    op.innerHTML = '';
    ORAL_TYPES.forEach((t) => {
      const b = document.createElement('button');
      b.className = state.oralType === t ? 'active' : '';
      b.textContent = t;
      b.onclick = () => { state.oralType = t; renderPickers(); };
      op.appendChild(b);
    });
  }

  /* ---------- 题库练习 ---------- */
  let bank = { queue: [], idx: 0, correct: 0, locked: false };

  function startBank() {
    let pool = PROBLEMS.filter((p) => {
      if (p.stage !== state.stage) return false;
      if (p.subject !== state.subject) return false;
      if (state.grade !== '全部' && String(p.grade) !== state.grade) return false;
      return true;
    });
    if (!pool.length) {
      const stageLabel = state.stage + '·' + state.subject;
      $('#mainPanel').innerHTML = '<div class="empty-state"><div class="emj">🍃</div><p>「' + stageLabel + '」该年级暂无题目，试试选「全部」年级，或换学科/学段。</p></div>';
      return;
    }
    pool = pool.slice();
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    bank = { queue: pool.slice(0, ROUND_SIZE), idx: 0, correct: 0, locked: false };
    if (window.MiaoTrack) try { window.MiaoTrack.track('practice_start', { mode: 'bank', stage: state.stage, subject: state.subject, grade: state.grade, total: bank.queue.length }); } catch (e) {}
    renderBankQuestion();
  }

  function answerTextOf(q) {
    if (q.type === 'choice') return q.options[q.answer];
    if (q.type === 'judge') return q.answer ? '正确' : '错误';
    return q.answer;
  }

  function renderBankQuestion() {
    const q = bank.queue[bank.idx];
    bank.locked = false;
    const total = bank.queue.length;
    const pct = Math.round((bank.idx / total) * 100);

    let optionsHtml = '';
    if (q.type === 'choice') {
      optionsHtml = '<div class="options">' + q.options.map((o, i) =>
        '<button class="opt" data-i="' + i + '"><span class="opt-key">' + 'ABCD'[i] + '</span><span>' + esc(o) + '</span></button>'
      ).join('') + '</div>';
    } else {
      optionsHtml = '<div class="fill-area"><input id="fillInput" type="text" placeholder="在这里输入答案" autocomplete="off"><button class="btn btn-primary" id="fillSubmit">提交</button></div>';
    }

    $('#mainPanel').innerHTML =
      '<div class="quiz-head">' +
        '<div class="quiz-progress">第 ' + (bank.idx + 1) + ' / ' + total + ' 题 <div class="bar"><i style="width:' + pct + '%"></i></div></div>' +
        '<div class="score-pill">⭐ 答对 ' + bank.correct + ' 题</div>' +
      '</div>' +
      '<div class="question-card">' +
        '<div class="q-meta"><span class="chip">' + q.stage + '</span><span class="chip">' + q.subject + '</span><span class="chip grade">' + q.grade + '年级</span><span class="chip type">' + q.tag + '</span>' +
          '<span class="chip">难度 ' + '★'.repeat(q.difficulty) + '☆'.repeat(3 - q.difficulty) + '</span></div>' +
        '<div class="q-stem">' + esc(q.stem) + '</div>' +
        optionsHtml +
      '</div>' +
      '<div class="feedback" id="feedback"></div>' +
      '<div class="quiz-foot">' +
        '<span style="color:var(--c-text-3);font-size:13px;">答完后会自动显示解析</span>' +
        '<button class="btn btn-primary" id="nextBtn" disabled>下一题 →</button>' +
      '</div>';

    if (q.type === 'choice') {
      $$('#mainPanel .opt').forEach((btn) => { btn.onclick = () => handleChoice(q, parseInt(btn.getAttribute('data-i'), 10), btn); });
    } else {
      const input = $('#fillInput');
      input.focus();
      const submit = () => handleFill(q, input.value);
      $('#fillSubmit').onclick = submit;
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    }

    $('#nextBtn').onclick = () => {
      bank.idx++;
      if (bank.idx >= bank.queue.length) renderBankResult(); else renderBankQuestion();
    };
  }

  function judgeBank(q, isCorrect, chosenText) {
    bank.locked = true;
    const fb = $('#feedback');
    if (isCorrect) {
      bank.correct++;
      fb.className = 'feedback ok show';
      fb.innerHTML = '<div class="fb-title">✅ 回答正确！</div><div class="fb-explain">' + esc(q.explain) + '</div>';
    } else {
      fb.className = 'feedback no show';
      fb.innerHTML = '<div class="fb-title">❌ 再想想～ 正确答案是：' + esc(answerTextOf(q)) + '</div><div class="fb-explain">' + esc(q.explain) + '</div>';
      Wrong.add({ id: q.id, subject: q.subject, stem: q.stem, answerText: answerTextOf(q), explain: q.explain });
      renderWrongbook();
    }
    $('#nextBtn').disabled = false;
    if (q.type === 'choice') {
      $$('#mainPanel .opt').forEach((b) => {
        b.disabled = true;
        const i = parseInt(b.getAttribute('data-i'), 10);
        if (i === q.answer) b.classList.add('correct');
        if (chosenText != null && i === chosenText && !isCorrect) b.classList.add('wrong');
      });
    } else {
      const inp = $('#fillInput'); if (inp) inp.disabled = true;
      const sb = $('#fillSubmit'); if (sb) sb.disabled = true;
    }
    document.querySelector('.score-pill').textContent = '⭐ 答对 ' + bank.correct + ' 题';
  }

  function handleChoice(q, i) { if (bank.locked) return; judgeBank(q, i === q.answer, i); }
  function handleFill(q, val) {
    if (bank.locked) return;
    const ok = String(val).trim().replace(/\s/g, '') === String(q.answer).trim().replace(/\s/g, '');
    judgeBank(q, ok, null);
  }

  function renderBankResult() {
    const total = bank.queue.length;
    const correct = bank.correct;
    const ratio = total ? correct / total : 0;
    if (window.MiaoTrack) try { window.MiaoTrack.track('practice_done', { mode: 'bank', stage: state.stage, subject: state.subject, grade: state.grade, correct: correct, total: total, ratio: Math.round(ratio * 100) }); } catch (e) {}
    const stars = ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : ratio >= 0.5 ? 1 : 0;
    const msg = stars === 3 ? '太棒了，几乎是满分！' : stars === 2 ? '很不错，继续保持！' : stars === 1 ? '有进步，再练一练会更好～' : '别灰心，看看错题再挑战一次吧！';
    $('#mainPanel').innerHTML =
      '<div class="result-box">' +
        '<div class="big-star">' + (stars === 3 ? '🏆' : stars === 2 ? '🌟' : stars === 1 ? '👍' : '💪') + '</div>' +
        '<h2>' + msg + '</h2>' +
        '<div class="r-score">' + correct + ' / ' + total + '</div>' +
        '<div class="r-detail">本题组正确率 ' + Math.round(ratio * 100) + '%　·　获得 ' + '⭐'.repeat(stars) + '☆'.repeat(3 - stars) + '</div>' +
        '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">' +
          '<button class="btn btn-primary" id="againBtn">再练一组 🔁</button>' +
          '<a class="btn btn-ghost" href="animation.html">去看母题动画 →</a>' +
        '</div>' +
      '</div>';
    $('#againBtn').onclick = startBank;
  }

  /* ---------- 口算速算 ---------- */
  let oral = { total: ROUND_SIZE, idx: 0, correct: 0, startTime: 0, cur: null };
  function randInt(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
  function gradeNum() {
    if (state.grade !== '全部') return parseInt(state.grade, 10);
    const mid = { '小学': 3, '初中': 8, '高中': 10 };
    return mid[state.stage] || 3;
  }

  function makeOral() {
    const g = gradeNum();
    let type = state.oralType;
    if (type === '混合') type = ORAL_TYPES[randInt(0, 3)];
    const ranges = { 1: [1, 20], 2: [1, 50], 3: [1, 100], 4: [10, 200], 5: [10, 500], 6: [10, 1000], 7: [10, 200], 8: [10, 500], 9: [10, 1000], 10: [10, 1000], 11: [10, 2000], 12: [10, 2000] };
    const [lo, hi] = ranges[g] || [1, 100];
    let a, b, op, ans;
    if (type === '加法') { a = randInt(lo, hi); b = randInt(lo, hi); op = '+'; ans = a + b; }
    else if (type === '减法') { a = randInt(lo, hi); b = randInt(lo, a); op = '−'; ans = a - b; }
    else if (type === '乘法') { const m = g <= 2 ? 9 : 12; a = randInt(2, m); b = randInt(2, m); op = '×'; ans = a * b; }
    else { b = randInt(2, g <= 2 ? 9 : 12); ans = randInt(2, g <= 2 ? 9 : 12); a = b * ans; op = '÷'; }
    return { text: a + ' ' + op + ' ' + b + ' =', answer: ans };
  }

  function startOral() {
    oral = { total: ROUND_SIZE, idx: 0, correct: 0, startTime: Date.now(), cur: null };
    if (window.MiaoTrack) try { window.MiaoTrack.track('practice_start', { mode: 'oral', stage: state.stage, subject: state.subject, grade: state.grade, total: ROUND_SIZE }); } catch (e) {}
    renderOral();
  }

  function renderOral() {
    oral.cur = makeOral();
    const pct = Math.round((oral.idx / oral.total) * 100);
    $('#mainPanel').innerHTML =
      '<div class="quiz-head">' +
        '<div class="quiz-progress">口算挑战 第 ' + (oral.idx + 1) + ' / ' + oral.total + ' 题 <div class="bar"><i style="width:' + pct + '%"></i></div></div>' +
        '<div class="score-pill">⭐ 答对 ' + oral.correct + ' 题</div>' +
      '</div>' +
      '<div class="oral-display" id="oralDisplay">' + oral.cur.text + ' <span class="ans">?</span></div>' +
      '<div class="fill-area" style="justify-content:center;">' +
        '<input id="oralInput" type="text" inputmode="numeric" placeholder="输入答案后回车" autocomplete="off" style="width:220px;text-align:center;">' +
        '<button class="btn btn-primary" id="oralSubmit">提交</button>' +
      '</div>' +
      '<div class="feedback" id="feedback"></div>' +
      '<div class="quiz-foot"><span style="color:var(--c-text-3);font-size:13px;">按 Enter 快速作答</span><button class="btn btn-primary" id="nextBtn" disabled>下一题 →</button></div>';

    const input = $('#oralInput');
    input.focus();
    const submit = () => {
      if (input.disabled) return;
      const v = String(input.value).trim();
      if (v === '') return;
      const ok = Number(v) === oral.cur.answer;
      const fb = $('#feedback');
      if (ok) { oral.correct++; fb.className = 'feedback ok show'; fb.innerHTML = '<div class="fb-title">✅ 正确！真快！</div>'; }
      else { fb.className = 'feedback no show'; fb.innerHTML = '<div class="fb-title">❌ 正确答案是：' + oral.cur.answer + '</div>'; }
      $('#oralDisplay').innerHTML = oral.cur.text + ' <span class="ans">' + oral.cur.answer + '</span>';
      input.disabled = true; $('#oralSubmit').disabled = true;
      document.querySelector('.score-pill').textContent = '⭐ 答对 ' + oral.correct + ' 题';
      $('#nextBtn').disabled = false;
    };
    $('#oralSubmit').onclick = submit;
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { if (input.disabled) $('#nextBtn').click(); else submit(); } });
    $('#nextBtn').onclick = () => { oral.idx++; if (oral.idx >= oral.total) renderOralResult(); else renderOral(); };
  }

  function renderOralResult() {
    const secs = Math.round((Date.now() - oral.startTime) / 1000);
    const ratio = oral.correct / oral.total;
    if (window.MiaoTrack) try { window.MiaoTrack.track('practice_done', { mode: 'oral', stage: state.stage, subject: state.subject, grade: state.grade, correct: oral.correct, total: oral.total, ratio: Math.round(ratio * 100), seconds: secs }); } catch (e) {}
    const msg = ratio >= 0.9 ? '口算小达人！' : ratio >= 0.7 ? '不错，速度再快点！' : '多练几次会越来越快！';
    $('#mainPanel').innerHTML =
      '<div class="result-box">' +
        '<div class="big-star">⚡</div><h2>' + msg + '</h2>' +
        '<div class="r-score">' + oral.correct + ' / ' + oral.total + '</div>' +
        '<div class="r-detail">用时 ' + secs + ' 秒 · 正确率 ' + Math.round(ratio * 100) + '%</div>' +
        '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;"><button class="btn btn-primary" id="againBtn">再来一轮 🔁</button></div>' +
      '</div>';
    $('#againBtn').onclick = startOral;
  }

  /* ---------- 事件初始化 ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    renderPickers();
    renderWrongbook();

    $$('#modeTabs button').forEach((b) => {
      b.onclick = () => {
        state.mode = b.getAttribute('data-mode');
        $$('#modeTabs button').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        $('#oralTypeField').style.display = state.mode === 'oral' ? 'block' : 'none';
      };
    });

    $('#startBtn').onclick = () => { if (state.mode === 'bank') startBank(); else startOral(); };

    $('#clearWrongBtn').onclick = () => {
      if (Wrong.all().length === 0) { window.MiaoUtils.toast('错题本已经是空的'); return; }
      if (confirm('确定清空全部错题吗？')) { Wrong.clear(); renderWrongbook(); window.MiaoUtils.toast('已清空错题本'); }
    };
  });
})();
