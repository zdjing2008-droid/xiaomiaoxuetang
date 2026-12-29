/* =========================================================
   母题动画讲解引擎
   - 声明式分步脚本：每一步 enter(fast) 向场景中“追加”图形并做动画
   - fast=true 表示快速重建（用于回看/跳转，不播动画只出终态）
   - 支持：播放/暂停、上一步、下一步、重播、语音朗读、进度圆点
   ========================================================= */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const stage = document.getElementById('stage');
  const scene = document.getElementById('scene');
  if (!stage || !scene) return;

  /* ---------------- 基础绘图工具 ---------------- */
  function el(tag, attrs) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  function clearScene() { while (scene.firstChild) scene.removeChild(scene.firstChild); }

  // 追加元素并淡入；delay 为该元素延迟出现（秒），用于“逐个出现”效果
  function appear(node, fast, delay) {
    node.style.opacity = 0;
    if (delay) node.style.transitionDelay = delay + 's';
    node.style.transition = 'opacity .5s ease';
    scene.appendChild(node);
    if (fast) {
      node.style.transition = 'none';
      node.style.transitionDelay = '0s';
      node.style.opacity = 1;
    } else {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { node.style.opacity = 1; });
      });
    }
    return node;
  }

  function wait(ms, fast) { return new Promise(function (res) { if (fast) return res(); setTimeout(res, ms); }); }

  function tween(dur, from, to, cb, fast) {
    return new Promise(function (res) {
      if (fast) { cb(to); return res(); }
      const t0 = performance.now();
      function frame(t) {
        let p = Math.min(1, (t - t0) / dur);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; // easeInOutQuad
        cb(from + (to - from) * e);
        if (p < 1) requestAnimationFrame(frame); else res();
      }
      requestAnimationFrame(frame);
    });
  }

  // 创建/更新一段居中文本（按 id 复用）
  function label(id, x, y, str, opts) {
    let t = scene.querySelector('#' + id);
    if (!t) {
      t = el('text', Object.assign({ id: id, x: x, y: y, 'text-anchor': 'middle', 'font-size': '20', 'font-weight': '700', fill: '#1f2a3d' }, opts || {}));
      scene.appendChild(t);
    }
    if (opts) for (const k in opts) t.setAttribute(k, opts[k]);
    if (str != null) t.textContent = str;
    return t;
  }

  // 天平/计数用的方块 chip；textId 可让外部更新其文字
  function chip(cx, text, color, id, textId) {
    const g = el('g', id ? { id: id } : {});
    g.appendChild(el('rect', { x: cx - 21, y: 214, width: 42, height: 36, rx: 9, fill: color }));
    const t = el('text', { x: cx, y: 239, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#ffffff' });
    t.textContent = text;
    if (textId) t.setAttribute('id', textId);
    g.appendChild(t);
    return g;
  }
  async function removeNode(node, fast) {
    if (!node) return;
    if (fast) { node.remove(); return; }
    node.style.transition = 'opacity .4s';
    node.style.opacity = 0;
    await new Promise(function (r) { setTimeout(r, 420); });
    node.remove();
  }

  /* ---------------- 鸡兔同笼：抬腿法 ---------------- */
  const HEAD_Y = 150, LX = 84, STEPX = 90;
  function headId(i) { return 'head' + i; }
  async function makeRabbit(i, fast) {
    const cx = LX + i * STEPX;
    appear(el('ellipse', { cx: cx - 9, cy: 112, rx: 6, ry: 14, fill: '#f59e0b' }), fast);
    appear(el('ellipse', { cx: cx + 9, cy: 112, rx: 6, ry: 14, fill: '#f59e0b' }), fast);
    [cx - 18, cx + 18].forEach(function (lx) {
      appear(el('line', { x1: lx, y1: 176, x2: lx, y2: 206, stroke: '#f59e0b', 'stroke-width': 5, 'stroke-linecap': 'round' }), fast);
    });
    const head = scene.querySelector('#' + headId(i));
    if (head) { head.setAttribute('fill', '#fff4e0'); head.setAttribute('stroke', '#f59e0b'); }
    if (!fast) await wait(320, false);
  }

  const chicken = {
    title: '鸡兔同笼 · 抬腿法',
    sub: '用“圆圈当头、小棒当腿”的图形法，理解假设法',
    badge: '数学 · 4 年级 · 母题',
    stage: '小学',
    question: '笼子里有鸡和兔共 8 个头、26 条腿。鸡和兔各有多少只？',
    steps: [
      { text: '先看清题目：鸡和兔一共有 8 个头。我们用 8 个圆圈表示 8 个头，先画出来。',
        async enter(fast) {
          for (let i = 0; i < 8; i++) {
            const cx = LX + i * STEPX;
            appear(el('circle', { id: headId(i), cx: cx, cy: HEAD_Y, r: 24, fill: '#eaf1ff', stroke: '#3b82f6', 'stroke-width': 3 }), fast, fast ? 0 : i * 0.1);
          }
          label('c-info1', 400, 330, '一共 8 个头', { 'font-size': 22 });
          label('c-info2', 400, 370, '', { 'font-size': 17, fill: '#5b6779', 'font-weight': 600 });
          await wait(650, fast);
        } },
      { text: '假设 8 只全是鸡。每只鸡 2 条腿。给每个头都加上 2 条腿（小棒），数一数有多少条。',
        async enter(fast) {
          for (let i = 0; i < 8; i++) {
            const cx = LX + i * STEPX;
            [cx - 9, cx + 9].forEach(function (lx, j) {
              appear(el('line', { x1: lx, y1: 176, x2: lx, y2: 206, stroke: '#3b82f6', 'stroke-width': 5, 'stroke-linecap': 'round' }), fast, fast ? 0 : i * 0.09 + j * 0.045);
            });
          }
          label('c-info1', 400, 330, '假设全是鸡：8 × 2 = 16 条腿', { 'font-size': 21, fill: '#1f2a3d' });
          label('c-info2', 400, 370, '先数一数，一共是 16 条腿', { 'font-size': 17, fill: '#5b6779', 'font-weight': 600 });
          await wait(1000, fast);
        } },
      { text: '可是题目说有 26 条腿，比 16 条多了 10 条。多出来的 10 条腿从哪里来呢？',
        async enter(fast) {
          label('c-info1', 400, 330, '实际 26 条，比 16 条多 10 条', { 'font-size': 21, fill: '#ef4444' });
          label('c-info2', 400, 370, '26 − 16 = 10（条）', { 'font-size': 17, fill: '#ef4444', 'font-weight': 600 });
          await wait(1000, fast);
        } },
      { text: '因为每只兔子比鸡多 2 条腿。把一只“鸡”换成“兔”，就要再加 2 条腿（16 → 18）。',
        async enter(fast) {
          await makeRabbit(0, fast);
          label('c-info1', 400, 330, '每换 1 只兔，多 2 条腿：16 + 2 = 18', { 'font-size': 21, fill: '#f59e0b' });
          label('c-info2', 400, 370, '先换 1 只试着看看', { 'font-size': 17, fill: '#5b6779', 'font-weight': 600 });
          await wait(1100, fast);
        } },
      { text: '还差 10 条腿，每换一只兔多 2 条腿，10 ÷ 2 = 5。所以要换 5 只兔，剩下 3 只鸡。',
        async enter(fast) {
          for (let i = 1; i < 5; i++) await makeRabbit(i, fast);
          label('c-info1', 400, 330, '换 5 只兔：16 + 5×2 = 26 条腿', { 'font-size': 21, fill: '#10b981' });
          label('c-info2', 400, 370, '兔 5 只，鸡 8 − 5 = 3 只', { 'font-size': 17, fill: '#10b981', 'font-weight': 600 });
          await wait(1200, fast);
        } },
      { text: '最后验证：5 只兔 ×4 条腿 + 3 只鸡 ×2 条腿 = 20 + 6 = 26 条腿，正好！所以兔 5 只、鸡 3 只。',
        async enter(fast) {
          const i1 = scene.querySelector('#c-info1'); if (i1) i1.remove();
          const i2 = scene.querySelector('#c-info2'); if (i2) i2.remove();
          appear(el('rect', { x: 195, y: 300, width: 410, height: 100, rx: 16, fill: '#e7faf2', stroke: '#10b981', 'stroke-width': 2 }), fast);
          const t1 = el('text', { x: 400, y: 342, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 800, fill: '#047857' }); t1.textContent = '答案：兔 5 只，鸡 3 只'; appear(t1, fast);
          const t2 = el('text', { x: 400, y: 378, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 600, fill: '#047857' }); t2.textContent = '验证：5×4 + 3×2 = 26 ✓'; appear(t2, fast);
          await wait(500, fast);
        } },
    ],
  };

  /* ---------------- 相遇问题：线段图 ---------------- */
  function carId(labelText) { return labelText === '甲' ? 'carA' : 'carB'; }
  function drawCar(x, y, color, labelText, fast) {
    const g = el('g', { id: carId(labelText), transform: 'translate(' + x + ',' + y + ')' });
    g.appendChild(el('rect', { x: -34, y: -18, width: 68, height: 36, rx: 12, fill: color }));
    g.appendChild(el('rect', { x: -20, y: -30, width: 40, height: 22, rx: 8, fill: color, opacity: 0.85 }));
    g.appendChild(el('circle', { cx: -17, cy: 19, r: 9, fill: '#334155' }));
    g.appendChild(el('circle', { cx: 17, cy: 19, r: 9, fill: '#334155' }));
    const lb = el('text', { x: 0, y: 7, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#ffffff' }); lb.textContent = labelText;
    g.appendChild(lb);
    appear(g, fast);
    return g;
  }
  function moveCar(id, fromX, toX, y, fast) {
    const g = scene.querySelector('#' + id);
    if (!g) return Promise.resolve();
    return tween(900, fromX, toX, function (x) { g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }, fast);
  }

  const meet = {
    title: '相遇问题 · 线段图',
    sub: '用会动的小车和线段图，理解“速度和”的由来',
    badge: '数学 · 5 年级 · 母题',
    stage: '小学',
    question: 'A、B 两地相距 300 千米。甲车从 A 地出发，每小时行 60 千米；乙车从 B 地出发，每小时行 40 千米。两车同时相向而行，几小时后相遇？',
    steps: [
      { text: '画一条线段表示 A、B 两地，全长 300 千米。甲车在 A 地，乙车在 B 地，同时出发、相向而行。',
        async enter(fast) {
          appear(el('line', { x1: 90, y1: 250, x2: 710, y2: 250, stroke: '#cbd5e1', 'stroke-width': 8, 'stroke-linecap': 'round' }), fast);
          appear(el('circle', { cx: 90, cy: 250, r: 7, fill: '#3b82f6' }), fast);
          appear(el('circle', { cx: 710, cy: 250, r: 7, fill: '#ef4444' }), fast);
          label('m-al', 90, 290, 'A 地', { 'font-size': 18, fill: '#3b82f6' });
          label('m-bl', 710, 290, 'B 地', { 'font-size': 18, fill: '#ef4444' });
          label('m-dist', 400, 212, '全程 300 千米', { 'font-size': 18, fill: '#5b6779' });
          drawCar(90, 222, '#3b82f6', '甲', fast);
          drawCar(710, 222, '#ef4444', '乙', fast);
          label('m-sa', 90, 168, '60 千米/时', { 'font-size': 14, fill: '#3b82f6' });
          label('m-sb', 710, 168, '40 千米/时', { 'font-size': 14, fill: '#ef4444' });
          label('m-cap', 400, 380, '两车同时出发，相向而行', { 'font-size': 19 });
          await wait(650, fast);
        } },
      { text: '第 1 小时：甲车走了 60 千米，乙车走了 40 千米，两车一共接近了 60 + 40 = 100 千米，还剩 200 千米。',
        async enter(fast) {
          await moveCar('carA', 90, 214, 222, fast);
          await moveCar('carB', 710, 627, 222, fast);
          label('m-cap', 400, 380, '第 1 小时：共接近 60 + 40 = 100 千米，还剩 200 千米', { 'font-size': 18 });
          await wait(700, fast);
        } },
      { text: '第 2 小时：两车又接近 100 千米，累计接近 200 千米，还剩下 100 千米。',
        async enter(fast) {
          await moveCar('carA', 214, 338, 222, fast);
          await moveCar('carB', 627, 545, 222, fast);
          label('m-cap', 400, 380, '第 2 小时：累计接近 200 千米，还剩 100 千米', { 'font-size': 18 });
          await wait(700, fast);
        } },
      { text: '第 3 小时：两车正好相遇！其实每过 1 小时就接近 100 千米，走完 300 千米需要 3 小时。',
        async enter(fast) {
          await moveCar('carA', 338, 462, 222, fast);
          await moveCar('carB', 545, 462, 222, fast);
          const mt = el('text', { x: 462, y: 148, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 800, fill: '#10b981' }); mt.textContent = '相遇！'; appear(mt, fast);
          label('m-cap', 400, 380, '第 3 小时：两车相遇', { 'font-size': 19, fill: '#10b981' });
          await wait(800, fast);
        } },
      { text: '所以：速度和 = 60 + 40 = 100（千米/时）；相遇时间 = 总路程 ÷ 速度和 = 300 ÷ 100 = 3（小时）。',
        async enter(fast) {
          const cap = scene.querySelector('#m-cap'); if (cap) cap.remove();
          appear(el('rect', { x: 120, y: 300, width: 560, height: 96, rx: 16, fill: '#e7faf2', stroke: '#10b981', 'stroke-width': 2 }), fast);
          const t1 = el('text', { x: 400, y: 340, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#047857' }); t1.textContent = '速度和 = 60 + 40 = 100（千米/时）'; appear(t1, fast);
          const t2 = el('text', { x: 400, y: 372, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#047857' }); t2.textContent = '相遇时间 = 300 ÷ 100 = 3（小时）'; appear(t2, fast);
          await wait(500, fast);
        } },
    ],
  };

  /* ---------------- 和差问题：线段图 ---------------- */
  const X0 = 130, SMALL_LEN = 184, BIG_LEN = 276, DIFF_X = X0 + SMALL_LEN, DIFF_W = BIG_LEN - SMALL_LEN;
  const sumdiff = {
    title: '和差问题 · 线段图',
    sub: '把“和”与“差”画进线段里，看懂（和 − 差）÷ 2',
    badge: '数学 · 6 年级 · 母题',
    stage: '小学',
    question: '两个数的和是 100，差是 20。这两个数分别是多少？',
    steps: [
      { text: '画两条线段：上面较长的是“大数”，下面较短的是“小数”。大数比小数多出的这一段，就是“差 = 20”。',
        async enter(fast) {
          appear(el('rect', { x: X0, y: 150, width: BIG_LEN, height: 44, rx: 8, fill: '#fff1d6', stroke: '#f59e0b', 'stroke-width': 2 }), fast);
          appear(el('rect', { x: X0, y: 240, width: SMALL_LEN, height: 44, rx: 8, fill: '#dbeafe', stroke: '#3b82f6', 'stroke-width': 2 }), fast);
          appear(el('rect', { id: 'sd-diff', x: DIFF_X, y: 150, width: DIFF_W, height: 44, rx: 8, fill: 'rgba(245,158,11,.45)' }), fast);
          label('sd-big', X0 + BIG_LEN / 2, 140, '大数 = ?', { 'font-size': 18, fill: '#b45309' });
          label('sd-small', X0 + SMALL_LEN / 2, 230, '小数 = ?', { 'font-size': 18, fill: '#2563eb' });
          label('sd-difflbl', DIFF_X + DIFF_W / 2, 178, '差 20', { 'font-size': 15, fill: '#92400e' });
          label('sd-cap', 400, 400, '两数相差 20：大数比小数多出来的就是 20', { 'font-size': 18 });
          await wait(700, fast);
        } },
      { text: '两个数的“和”是 100，也就是 大数 + 小数 = 100。',
        async enter(fast) {
          label('sd-cap', 400, 400, '两数之和 = 100，即 大数 + 小数 = 100', { 'font-size': 18 });
          const sum = el('text', { id: 'sd-sum', x: 400, y: 100, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 600, fill: '#5b6779' }); sum.textContent = '大数 + 小数 = 100';
          appear(sum, fast);
          await wait(600, fast);
        } },
      { text: '如果把大数比小数多出来的 20 去掉，两段就一样长了。这时一共是 100 − 20 = 80，正好是两个小数。',
        async enter(fast) {
          const d = scene.querySelector('#sd-diff');
          if (d) { d.setAttribute('fill', '#e2e8f0'); d.setAttribute('opacity', 0.7); }
          appear(el('line', { x1: DIFF_X, y1: 172, x2: DIFF_X + DIFF_W, y2: 172, stroke: '#94a3b8', 'stroke-width': 3, 'stroke-dasharray': '6 5' }), fast);
          label('sd-cap', 400, 400, '去掉差 20：100 − 20 = 80，正好是 2 个小数', { 'font-size': 18, fill: '#0f766e' });
          await wait(700, fast);
        } },
      { text: '所以小数 = 80 ÷ 2 = 40。',
        async enter(fast) {
          label('sd-small', X0 + SMALL_LEN / 2, 230, '小数 = 40', { 'font-size': 18, fill: '#2563eb' });
          label('sd-cap', 400, 400, '小数 =（100 − 20）÷ 2 = 40', { 'font-size': 19, fill: '#2563eb' });
          await wait(600, fast);
        } },
      { text: '大数 = 40 + 20 = 60。验证：40 + 60 = 100，60 − 40 = 20，都对！',
        async enter(fast) {
          label('sd-big', X0 + BIG_LEN / 2, 140, '大数 = 60', { 'font-size': 18, fill: '#b45309' });
          const cap = scene.querySelector('#sd-cap'); if (cap) cap.remove();
          appear(el('rect', { x: 120, y: 330, width: 560, height: 84, rx: 16, fill: '#e7faf2', stroke: '#10b981', 'stroke-width': 2 }), fast);
          const t1 = el('text', { x: 400, y: 366, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: '#047857' }); t1.textContent = '答案：小数 40，大数 60'; appear(t1, fast);
          const t2 = el('text', { x: 400, y: 398, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 600, fill: '#047857' }); t2.textContent = '验证：40 + 60 = 100，60 − 40 = 20 ✓'; appear(t2, fast);
          await wait(500, fast);
        } },
    ],
  };

  /* ---------------- 一元一次方程：天平模型（初中） ---------------- */
  const equation = {
    title: '一元一次方程 · 天平模型',
    sub: '用“天平两边同时加减、同时分配”的图形法，理解解方程',
    badge: '数学 · 7 年级 · 母题',
    stage: '初中',
    question: '解方程：3x + 2 = 11。用天平模型理解“为什么两边可以同时减、同时除”。',
    steps: [
      { text: '把方程想成一架天平：左边放 3 个 x 和 2 个小方块，右边放 11，天平正好平衡。',
        async enter(fast) {
          appear(el('line', { x1: 250, y1: 200, x2: 550, y2: 200, stroke: '#64748b', 'stroke-width': 8, 'stroke-linecap': 'round' }), fast);
          appear(el('circle', { cx: 400, cy: 200, r: 7, fill: '#475569' }), fast);
          appear(el('polygon', { points: '400,200 368,270 432,270', fill: '#94a3b8' }), fast);
          appear(el('line', { x1: 356, y1: 270, x2: 444, y2: 270, stroke: '#94a3b8', 'stroke-width': 6, 'stroke-linecap': 'round' }), fast);
          appear(el('line', { x1: 250, y1: 200, x2: 250, y2: 250, stroke: '#94a3b8', 'stroke-width': 3 }), fast);
          appear(el('line', { x1: 550, y1: 200, x2: 550, y2: 250, stroke: '#94a3b8', 'stroke-width': 3 }), fast);
          appear(el('rect', { x: 150, y: 250, width: 200, height: 14, rx: 7, fill: '#cbd5e1' }), fast);
          appear(el('rect', { x: 450, y: 250, width: 200, height: 14, rx: 7, fill: '#cbd5e1' }), fast);
          appear(chip(182, 'x', '#3b82f6', 'tx1'), fast);
          appear(chip(230, 'x', '#3b82f6', 'tx2'), fast);
          appear(chip(278, 'x', '#3b82f6', 'tx3'), fast);
          appear(chip(326, '2', '#64748b', 't2'), fast);
          appear(chip(550, '11', '#ef4444', 'tR', 'eqR'), fast);
          label('eq-cap', 400, 385, '左边 3x + 2　=　右边 11（天平平衡）', { 'font-size': 19 });
          await wait(700, fast);
        } },
      { text: '两边同时减去 2：左边拿走“2”这个方块，右边 11 也变成 9。天平还是平衡的，得到 3x = 9。',
        async enter(fast) {
          await removeNode(scene.querySelector('#t2'), fast);
          const r = scene.querySelector('#eqR'); if (r) r.textContent = '9';
          label('eq-cap', 400, 385, '两边同时 − 2：3x = 9', { 'font-size': 19, fill: '#0f766e' });
          await wait(850, fast);
        } },
      { text: '两边同时除以 3：把 3 个 x 平均分成 3 份，右边 9 也平均分成 3 份。得到 x = 3。',
        async enter(fast) {
          await removeNode(scene.querySelector('#tx1'), fast);
          await removeNode(scene.querySelector('#tx2'), fast);
          await removeNode(scene.querySelector('#tx3'), fast);
          appear(chip(250, 'x', '#3b82f6', 'txnew'), fast);
          const r = scene.querySelector('#eqR'); if (r) r.textContent = '3';
          label('eq-cap', 400, 385, '两边同时 ÷ 3：x = 3', { 'font-size': 19, fill: '#2563eb' });
          await wait(850, fast);
        } },
      { text: '所以 x = 3。验证一下：3×3 + 2 = 9 + 2 = 11，正好相等！',
        async enter(fast) {
          const cap = scene.querySelector('#eq-cap'); if (cap) cap.remove();
          appear(el('rect', { x: 225, y: 330, width: 350, height: 96, rx: 16, fill: '#e7faf2', stroke: '#10b981', 'stroke-width': 2 }), fast);
          const t1 = el('text', { x: 400, y: 372, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 800, fill: '#047857' }); t1.textContent = '答案：x = 3'; appear(t1, fast);
          const t2 = el('text', { x: 400, y: 404, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 600, fill: '#047857' }); t2.textContent = '验证：3×3 + 2 = 11 ✓'; appear(t2, fast);
          await wait(500, fast);
        } },
    ],
  };

  /* ---------------- 等差数列求和：数形结合（高中） ---------------- */
  const sequence = {
    title: '等差数列求和 · 数形结合',
    sub: '把 1+2+…+n 摆成楼梯，两块拼成矩形，看懂 n(n+1)/2',
    badge: '数学 · 10 年级 · 母题',
    stage: '高中',
    question: '计算 1 + 2 + 3 + 4 + 5 + 6，并由此理解等差数列前 n 项和公式 Sₙ = n(n+1)/2。',
    steps: [
      { text: '把 1、2、3、4、5、6 分别摆成越来越高的“楼梯”，每列的格数就是这一项。',
        async enter(fast) {
          const n = 6, sq = 24, step = 40, startX = 280, baseY = 350;
          appear(el('line', { x1: startX - 12, y1: baseY, x2: startX + n * step, y2: baseY, stroke: '#cbd5e1', 'stroke-width': 4, 'stroke-linecap': 'round' }), fast);
          for (let i = 1; i <= n; i++) {
            const x = startX + (i - 1) * step;
            for (let j = 0; j < i; j++) {
              appear(el('rect', { x: x, y: baseY - (j + 1) * sq, width: 36, height: sq - 2, rx: 3, fill: '#3b82f6' }), fast, fast ? 0 : (i - 1) * 0.06);
            }
          }
          label('sq-cap', 400, 410, '1 + 2 + 3 + 4 + 5 + 6 = ？', { 'font-size': 19 });
          await wait(700, fast);
        } },
      { text: '再复制一模一样的一摞，倒过来拼在旁边，就能把楼梯补成一个长方形。',
        async enter(fast) {
          const n = 6, sq = 24, step = 40, startX = 280, baseY = 350;
          for (let i = 1; i <= n; i++) {
            const x = startX + (i - 1) * step;
            for (let j = i; j < n + 1; j++) {
              appear(el('rect', { x: x, y: baseY - (j + 1) * sq, width: 36, height: sq - 2, rx: 3, fill: '#f59e0b' }), fast, fast ? 0 : (i - 1) * 0.05);
            }
          }
          label('sq-cap', 400, 410, '复制一份倒过来拼上，两块合成一个长方形', { 'font-size': 18, fill: '#b45309' });
          await wait(850, fast);
        } },
      { text: '拼成的长方形宽 6 格、高 7 格，一共 6 × 7 = 42 个小格，正好是两个楼梯的和。',
        async enter(fast) {
          const sq = 24, step = 40, startX = 280, baseY = 350;
          appear(el('rect', { x: startX - 2, y: baseY - 7 * sq, width: 6 * step, height: 7 * sq, rx: 4, fill: 'none', stroke: '#0f172a', 'stroke-width': 2.5 }), fast);
          label('sq-w', startX + 3 * step - 20, baseY + 26, '宽 6 格', { 'font-size': 15, fill: '#0f172a' });
          label('sq-h', startX - 44, baseY - 3.5 * sq, '高 7 格', { 'font-size': 15, fill: '#0f172a' });
          label('sq-area', startX + 3 * step - 20, baseY - 3.5 * sq, '6 × 7 = 42 格', { 'font-size': 18, fill: '#0f172a' });
          label('sq-cap', 400, 410, '长方形共 6 × 7 = 42 格', { 'font-size': 18 });
          await wait(750, fast);
        } },
      { text: '所以 1+2+…+6 = 42 ÷ 2 = 21。推广到一般的 n：两块楼梯拼成 n×(n+1) 的长方形，于是 Sₙ = n(n+1)/2。',
        async enter(fast) {
          const cap = scene.querySelector('#sq-cap'); if (cap) cap.remove();
          appear(el('rect', { x: 150, y: 330, width: 500, height: 96, rx: 16, fill: '#e7faf2', stroke: '#10b981', 'stroke-width': 2 }), fast);
          const t1 = el('text', { x: 400, y: 366, 'text-anchor': 'middle', 'font-size': 21, 'font-weight': 800, fill: '#047857' }); t1.textContent = '1+2+…+6 = 42 ÷ 2 = 21'; appear(t1, fast);
          const t2 = el('text', { x: 400, y: 398, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#047857' }); t2.textContent = '一般地：Sₙ = n(n+1) ÷ 2'; appear(t2, fast);
          await wait(500, fast);
        } },
    ],
  };

  // 合并扩展课程（思维方法 / 速算技巧 / 韦神五步法，见 lessons-extra.js）
  const LESSONS = Object.assign({ chicken: chicken, meet: meet, sumdiff: sumdiff, equation: equation, sequence: sequence }, window.EXTRA_LESSONS || {});

  /* ---------------- 引擎 / UI ---------------- */
  const els = {
    list: document.getElementById('lessonList'),
    title: document.getElementById('lessonTitle'),
    sub: document.getElementById('lessonSub'),
    badge: document.getElementById('lessonBadge'),
    question: document.getElementById('lessonQuestion'),
    step: document.getElementById('narrationStep'),
    text: document.getElementById('narrationText'),
    prev: document.getElementById('prevBtn'),
    play: document.getElementById('playBtn'),
    next: document.getElementById('nextBtn'),
    replay: document.getElementById('replayBtn'),
    dots: document.getElementById('stepDots'),
    speech: document.getElementById('speechBtn'),
  };

  let key = 'chicken';
  let cur = -1;
  let builtStep = -1;
  let playing = false;
  let speechOn = false;
  let token = 0;
  let busy = false;

  function lastIndex() { return LESSONS[key].steps.length - 1; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function buildDots(n) { els.dots.innerHTML = ''; for (let i = 0; i < n; i++) els.dots.appendChild(document.createElement('i')); }
  function updateDots(i) { Array.from(els.dots.children).forEach(function (d, k) { d.classList.toggle('on', k <= i); }); }

  function setNarration(i, doSpeak) {
    const lesson = LESSONS[key];
    els.step.textContent = '第 ' + (i + 1) + ' 步 / 共 ' + lesson.steps.length + ' 步';
    els.text.textContent = lesson.steps[i] ? lesson.steps[i].text : '';
    updateDots(i);
    if (doSpeak && speechOn) speakCurrent();
  }
  function updateButtons() {
    els.prev.disabled = busy || cur <= 0;
    els.next.disabled = busy || cur >= lastIndex();
  }

  /* ---------- 语音讲解：神经音色优选 + 分句情感韵律 + 幽默脚本 ----------
     目标：脱离机械朗读，用“情绪 + 幽默 + 停顿节奏”带动注意力。
     说明：浏览器原生 TTS 无 SSML，用“分句 + 逐句设置 rate/pitch/volume + 停顿”模拟情感；
           生产环境建议替换为云端神经 TTS + SSML（见 docs/产品方案.md 第 16 章）。 */
  const EMO = { n: [1.03, 1.00, 180], e: [1.13, 1.22, 170], q: [0.97, 1.30, 330], w: [0.95, 1.00, 210], f: [1.13, 1.32, 200] };
  // 幽默情感脚本：前缀编码 e=兴奋 q=疑问悬念 w=温柔 f=搞笑 n=正常
  const VOICE_SCRIPTS = {
    'chicken:0': ['n:来，先看题。', 'e:鸡呀兔呀，一共 8 个头，26 条腿！', 'q:是不是有点晕？别急，我们画图搞定它！'],
    'chicken:1': ['n:第一步，假设全是鸡——', 'e:每只鸡 2 条腿，8 只就是 16 条腿。', 'f:数一数，是不是很简单？'],
    'chicken:2': ['q:等等，题目说 26 条腿！', 'q:比 16 多出 10 条，这 10 条腿哪儿来的呀？', 'f:秘密就藏在兔子身上！'],
    'chicken:3': ['e:因为兔子比鸡多 2 条腿呗！', 'n:把一只鸡升级成兔，就多 2 条腿，16 变 18。', 'f:叮！一只兔子诞生啦！'],
    'chicken:4': ['n:还差 10 条腿，每次加 2，10 除以 2 等于 5。', 'e:所以有 5 只兔子，剩下的 8 减 5 就是 3 只鸡。', 'f:搞定一大半！'],
    'chicken:5': ['n:最后验算一下：', 'e:5 只兔 20 条腿，3 只鸡 6 条腿，加起来正好 26！', 'f:完美，兔 5 只，鸡 3 只，收工！'],
    'meet:0': ['e:上车啦！', 'n:甲车在 A 地，乙车在 B 地，相隔 300 千米。', 'q:两车同时出发，相向而行，看谁先碰上谁？'],
    'meet:1': ['n:第一小时，甲走 60，乙走 40，', 'e:加起来一共接近 100 千米，还剩 200。'],
    'meet:2': ['n:第二小时，又接近 100，一共 200，', 'e:还剩 100 啦！'],
    'meet:3': ['e:第三小时——砰！相遇啦！', 'n:其实每过一小时，就接近 100 千米。'],
    'meet:4': ['n:所以关键就是速度和：60 加 40 等于 100。', 'e:300 除以 100，等于 3 小时。相遇问题，拿下！'],
    'sumdiff:0': ['n:来看两条线段。', 'n:长的是大数，短的是小数，', 'e:多出来的那一小段，就是差 20！'],
    'sumdiff:1': ['n:记住喽，两数的和是 100，也就是大数加小数等于 100。'],
    'sumdiff:2': ['f:聪明做法：把大数多出来的 20 砍掉，', 'e:100 减 20 等于 80，正好是两个小数！'],
    'sumdiff:3': ['n:80 除以 2，小数就是 40。', 'q:是不是豁然开朗？'],
    'sumdiff:4': ['n:大数就是 40 加 20 等于 60。', 'e:验证一下：40 加 60 是 100，60 减 40 是 20。全对，漂亮！'],
    'equation:0': ['e:把方程想成一架天平！', 'n:左边 3 个 x 加 2，右边 11，正好平衡。', 'f:我们要让 x 单独站出来！'],
    'equation:1': ['e:两边同时减 2！', 'n:左边拿走 2，右边 11 变 9，', 'n:天平不歪，方程还是相等，得到 3x 等于 9。'],
    'equation:2': ['e:两边同时除以 3！', 'n:3 个 x 分成 3 份，9 也分 3 份，', 'f:x 就露出真面目啦！'],
    'equation:3': ['e:答案是 x 等于 3。', 'n:验算一下：3 乘 3 加 2，正好 11！', 'f:天平不骗人，稳！'],
    'sequence:0': ['e:来搭楼梯！', 'n:1 层、2 层、3 层……一直到 6 层。', 'n:每一列的格子数，就是 1 到 6。'],
    'sequence:1': ['e:再复制一份，咻——倒过来盖上去！', 'f:楼梯瞬间补成一个长方形。'],
    'sequence:2': ['n:看！宽 6 格、高 7 格，', 'e:6 乘 7 等于 42 个格子，也就是两摞楼梯的和。'],
    'sequence:3': ['n:所以 1 加到 6，就是 42 除以 2，等于 21。', 'e:一般地，1 加到 n，就是 n 乘 n 加 1 再除以 2。', 'f:数列求和，就这么直观！'],
  };

  // 情感→韵律映射；P2：读取结构化脚本（含角色 who / 音效 sfx），供 Web Speech 兜底朗读
  const STYLE_CODE = { normal: 'n', cheerful: 'e', questioning: 'q', emphasis: 'e', gentle: 'w', playful: 'f' };
  const ROLE_TABLE = window.ROLES || {
    teacher: { name: '老师', emoji: '👩‍🏫', pitch: 1.0, rate: 1.0, color: '#2563eb', bg: '#e8f0ff' },
    doudou: { name: '豆豆', emoji: '🧒', pitch: 1.35, rate: 1.06, color: '#b45309', bg: '#fff4e0' },
  };
  function roleOf(who) { return ROLE_TABLE[who] || ROLE_TABLE.teacher; }
  if (window.VOICE_LINES) {
    Object.keys(window.VOICE_LINES).forEach(function (id) {
      (window.VOICE_LINES[id] || []).forEach(function (lines, si) {
        VOICE_SCRIPTS[id + ':' + si] = (lines || []).map(function (ln) { return (STYLE_CODE[ln.style] || 'n') + ':' + ln.text; });
      });
    });
  }

  const cachedVoiceRef = { v: undefined };
  function pickVoice() {
    if (cachedVoiceRef.v !== undefined) return cachedVoiceRef.v;
    let voices = [];
    try { voices = (window.speechSynthesis && window.speechSynthesis.getVoices()) || []; } catch (e) { voices = []; }
    const zh = voices.filter(function (v) { return /zh|cmn|Chinese/i.test(v.lang || '') || /中文|普通/.test(v.name || ''); });
    function score(v) {
      const n = (v.name || '').toLowerCase(); let s = 0;
      if (/natural|neural|online|premium/.test(n)) s += 100;
      if (/xiaoxiao|xiaoyi|yunxi|yunyang|yunye|yunjian|yunfeng|xiaomo|x4_/.test(n)) s += 80;
      if (/google/.test(n)) s += 40;
      if (/zh-cn/i.test(v.lang || '')) s += 20;
      if (/kangkang|huihui|yaoyao/.test(n)) s += 10;
      return s;
    }
    zh.sort(function (a, b) { return score(b) - score(a); });
    cachedVoiceRef.v = zh[0] || null;
    return cachedVoiceRef.v;
  }
  function toSegments(arr) {
    return arr.map(function (s) {
      const m = /^([newqf]):/.exec(s);
      const e = EMO[m ? m[1] : 'n'];
      return { s: m ? s.slice(2) : s, r: e[0], p: e[1], pause: e[2] };
    });
  }
  function autoSegments(text) {
    const parts = String(text).replace(/([。！？；，])/g, '$1|').split('|').filter(function (s) { return s.trim(); });
    const out = parts.map(function (c) {
      const emph = /[0-9一二三四五六七八九十]|答案|注意|其实|关键|多了|少|差|所以|因此/.test(c);
      return { s: c.trim(), r: emph ? 0.99 : 1.05, p: emph ? 1.2 : 1.03, pause: /[。！？]/.test(c) ? 260 : 150 };
    });
    if (out.length) out[0].s = '来，' + out[0].s;
    return out;
  }
  function buildSegments(k, idx, text) {
    const lines = window.VOICE_LINES && window.VOICE_LINES[k] && window.VOICE_LINES[k][idx];
    if (lines && lines.length) {
      return lines.map(function (ln) {
        const e = EMO[STYLE_CODE[ln.style] || 'n'];
        const who = ln.who || 'teacher';
        const role = roleOf(who);
        return {
          s: ln.text,
          r: (e[0] || 1) * (role.rate || 1),
          p: Math.min(2, (e[1] || 1) * (role.pitch || 1)),
          pause: e[2],
          who: who,
          sfx: ln.sfx || null,
        };
      });
    }
    const arr = VOICE_SCRIPTS[k + ':' + idx];
    return arr ? toSegments(arr) : autoSegments(text);
  }

  let speakToken = 0;
  let activeSpkKey = ''; // 正在朗读的步标识（key:cur），用于拦截同一步重复触发
  // 朗读完成跟踪：自动播放时等本步语音真正播完再切下一步，避免语音没说完字幕就被切走
  let narrating = false, narrWaiters = [];
  function startNarration() { narrating = true; }
  function endNarration() {
    if (!narrating) return;
    narrating = false;
    const ws = narrWaiters; narrWaiters = [];
    ws.forEach(function (fn) { fn(); });
  }
  function waitNarration() {
    if (!narrating) return Promise.resolve();
    return new Promise(function (r) { narrWaiters.push(r); });
  }
  function speakWebSpeech(keepNarr) {
    const canSpeak = ('speechSynthesis' in window) && LESSONS[key] && LESSONS[key].steps[cur];
    if (!canSpeak) { if (keepNarr) endNarration(); return; }
    const lesson = LESSONS[key]; const step = lesson && lesson.steps[cur];
    if (!step) { if (keepNarr) endNarration(); return; }
    stopSpeech(!!keepNarr);
    if (!keepNarr) startNarration();
    activeSpkKey = key + ':' + cur;
    const my = speakToken;
    const segs = buildSegments(key, cur, step.text);
    const voice = pickVoice();
    let i = 0;
    function next() {
      if (my !== speakToken) return;
      if (i >= segs.length) { showLive(''); endNarration(); return; }
      const s = segs[i++];
      if (s.sfx && window.SFX) window.SFX.play(s.sfx);
      showLive(s.s, s.who || 'teacher', null);
      const u = new SpeechSynthesisUtterance(s.s);
      u.lang = 'zh-CN';
      if (voice) u.voice = voice;
      u.rate = s.r || 1; u.pitch = s.p || 1; u.volume = (s.v == null ? 1 : s.v);
      let settled = false;
      const pause = s.pause == null ? 150 : s.pause;
      u.onend = function () { if (settled) return; settled = true; setTimeout(next, pause); };
      u.onerror = function () { if (settled) return; settled = true; next(); };
      try { window.speechSynthesis.speak(u); } catch (e) {}
    }
    next();
  }
  // 音频（云端预生成 mp3）播放 + 卡拉OK字幕同步
  let audioEl = null;
  function getAudio() { if (!audioEl) { audioEl = new Audio(); audioEl.preload = 'auto'; } return audioEl; }
  let liveSeq = 0, liveTimer = null;
  function ensureVoiceLive() {
    let e = document.getElementById('voiceLive');
    if (!e) {
      e = document.createElement('div');
      e.id = 'voiceLive';
      e.style.cssText = 'margin-top:10px;padding:8px 12px;border-radius:10px;background:#eef4ff;color:#1e293b;font-weight:700;font-size:15px;line-height:1.7;display:none;';
      const nav = document.querySelector('.narration'); if (nav) nav.appendChild(e);
    }
    return e;
  }
  // 卡拉OK字幕：角色徽标 + 逐字高亮（dur 秒内走完；无 dur 按语速估算）
  function showLive(t, who, dur) {
    const e = ensureVoiceLive(); if (!e) return;
    liveSeq++;
    if (liveTimer) { clearInterval(liveTimer); liveTimer = null; }
    if (!t) { e.style.display = 'none'; e.textContent = ''; return; }
    const role = roleOf(who);
    e.style.display = 'block';
    e.innerHTML = '';
    const tag = document.createElement('span');
    tag.textContent = (role.emoji ? role.emoji + ' ' : '') + (role.name || '老师');
    tag.style.cssText = 'display:inline-block;margin-right:8px;padding:1px 9px;border-radius:999px;font-size:12px;font-weight:800;vertical-align:middle;color:' + (role.color || '#2563eb') + ';background:' + (role.bg || '#eef4ff') + ';';
    const line = document.createElement('span');
    line.style.cssText = 'vertical-align:middle;';
    const chars = Array.from(String(t));
    const spans = chars.map(function (ch) {
      const sp = document.createElement('span');
      sp.textContent = ch; sp.style.opacity = '0.35'; sp.style.transition = 'opacity .12s';
      line.appendChild(sp); return sp;
    });
    e.appendChild(tag); e.appendChild(line);
    const totalMs = Math.max(600, (dur ? dur * 1000 : (chars.length / 4.5) * 1000));
    const per = totalMs / Math.max(1, chars.length);
    const my = liveSeq, n = spans.length; let i = 0;
    liveTimer = setInterval(function () {
      if (my !== liveSeq) { clearInterval(liveTimer); liveTimer = null; return; }
      if (i >= n) { clearInterval(liveTimer); liveTimer = null; return; }
      spans[i].style.opacity = '1'; i++;
    }, per);
  }
  function playAudioStep(lessonId, stepIdx, my) {
    const m = window.AUDIO_MANIFEST;
    const clips = (m.lessons[lessonId] && m.lessons[lessonId][stepIdx]) || [];
    if (!clips.length) { speakWebSpeech(); return; }
    const audio = getAudio();
    let i = 0, fellBack = false;
    // 音频失败只回退一次：onerror / play().catch 可能同时触发，避免同一句经 Web Speech 连读两遍
    function fallback() {
      if (fellBack || my !== speakToken) return;
      fellBack = true;
      audio.onended = null; audio.onerror = null;
      try { audio.pause(); } catch (e) {}
      showLive('');
      speakWebSpeech(true); // 保留 narrating 状态，等 Web Speech 读完后才结束本步
    }
    function next() {
      if (my !== speakToken || fellBack) return;
      if (i >= clips.length) { showLive(''); endNarration(); return; }
      const c = clips[i++];
      if (c.sfx && window.SFX) window.SFX.play(c.sfx);
      showLive(c.text, c.who || 'teacher', c.dur);
      audio.onended = function () { if (my !== speakToken || fellBack) return; setTimeout(next, 150); };
      audio.onerror = fallback;
      try {
        audio.src = '../assets/audio/' + c.file;
        const p = audio.play();
        if (p && p.catch) p.catch(fallback);
      } catch (e) { fallback(); }
    }
    next();
  }
  // 调度：有预生成音频则播放音频（音频优先），否则回退 Web Speech
  let lastSpkKey = '', lastSpkAt = 0;
  function speakCurrent() {
    const spkKey = key + ':' + cur, now = Date.now();
    // 同一步 500ms 内不重复触发：杜绝重复会话/叠音
    if (spkKey === lastSpkKey && (now - lastSpkAt) < 500) return;
    // 同一步正在朗读（语音或音频尚未结束）时不重入，避免叠加/重启造成重复输出
    const ss = window.speechSynthesis;
    const inFlight = (ss && (ss.speaking || ss.pending)) || (audioEl && !audioEl.paused && !audioEl.ended);
    if (spkKey === activeSpkKey && inFlight) return;
    lastSpkKey = spkKey; lastSpkAt = now;
    if (window.SFX && window.SFX.unlock) window.SFX.unlock();
    const m = window.AUDIO_MANIFEST;
    if (m && m.audioReady && m.lessons && m.lessons[key] && m.lessons[key][cur]) {
      stopSpeech();
      activeSpkKey = spkKey;
      startNarration();
      const my = speakToken;
      playAudioStep(key, cur, my);
    } else {
      speakWebSpeech();
    }
  }
  function stopSpeech(keepNarr) {
    speakToken++;
    activeSpkKey = '';
    if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    if (audioEl) { try { audioEl.onended = null; audioEl.onerror = null; audioEl.pause(); audioEl.removeAttribute('src'); } catch (e) {} }
    showLive('');
    if (!keepNarr) endNarration();
  }
  if (window.speechSynthesis) { try { window.speechSynthesis.onvoiceschanged = function () { cachedVoiceRef.v = undefined; pickVoice(); }; } catch (e) {} }

  async function runStep(i, fast) { await LESSONS[key].steps[i].enter(fast); }

  // 统一导航入口：忙碌锁防止并发；目标步为“下一步”时增量追加，否则清空快放重建
  async function navTo(i, animate) {
    if (busy) return;
    if (i < 0 || i > lastIndex()) return;
    busy = true; updateButtons();
    const my = ++token;
    try {
      if (i === builtStep + 1 && builtStep >= 0) {
        cur = i; setNarration(i, true);
        await runStep(i, !animate);
      } else {
        clearScene(); builtStep = -1;
        for (let k = 0; k < i; k++) {
          await runStep(k, true);
          if (my !== token) return;
        }
        cur = i; setNarration(i, true);
        await runStep(i, !animate);
      }
      if (my !== token) return;
      cur = i; builtStep = i;
      setNarration(i, false);
    } finally {
      if (my === token) { busy = false; updateButtons(); }
    }
  }

  function stopPlay() { playing = false; els.play.textContent = '▶ 播放'; stopSpeech(); }

  // 本步播报的理论上限（毫秒）：用于自动播放等待的兜底超时，防止个别浏览器 onend 不触发而卡住
  function stepNarrMaxMs() {
    const m = window.AUDIO_MANIFEST;
    const clips = (m && m.lessons && m.lessons[key] && m.lessons[key][cur]) || null;
    if (m && m.audioReady && clips && clips.length) {
      let ms = 0;
      clips.forEach(function (c) { ms += (c.dur || 2) * 1000 + 350; });
      return ms + 8000;
    }
    const st = LESSONS[key] && LESSONS[key].steps[cur];
    return (((st && st.text ? st.text.length : 20) / 3.2) * 1000) + 12000;
  }

  /* P0 埋点：播放开始 / 自然播完（仅当 window.MiaoTrack 存在时记录） */
  let lessonStarted = false, lessonCompleted = false;
  function miaoTrack(name, params) { try { if (window.MiaoTrack) window.MiaoTrack.track(name, params); } catch (e) {} }

  async function play() {
    if (playing) { stopPlay(); return; }
    if (cur >= lastIndex()) { await navTo(0, true); }
    if (busy) return; // 初始加载中
    if (!lessonStarted) { lessonStarted = true; miaoTrack('lesson_start', { lesson: key, detail: key }); }
    playing = true; els.play.textContent = '⏸ 暂停';
    while (playing && cur < lastIndex()) {
      await navTo(cur + 1, true);
      if (!playing) break;
      // 开启朗读时必须等本步讲解语音真正播完再切下一步（否则语音没说完字幕就被切走）；
      // 未开朗读时保持原来的节奏等待。
      if (speechOn) {
        const guard = sleep(stepNarrMaxMs());
        await Promise.race([waitNarration(), guard]);
        if (!playing) break;
        await sleep(450); // 两句之间的自然停顿
      } else {
        await sleep(2500);
      }
    }
    // 自然播完不调用 stopPlay()，否则会 stopSpeech() 掐掉最后一步的朗读
    playing = false; els.play.textContent = '▶ 播放';
    if (!lessonCompleted && cur >= lastIndex() && lessonStarted) {
      lessonCompleted = true;
      miaoTrack('lesson_complete', { lesson: key, detail: key, steps: lastIndex() + 1 });
    }
  }

  function loadLesson(k, animate) {
    if (!LESSONS[k]) k = 'chicken';
    token++; busy = false; stopPlay();
    key = k;
    lessonStarted = false; lessonCompleted = false;
    const lesson = LESSONS[key];
    els.title.textContent = lesson.title;
    els.sub.textContent = lesson.sub;
    els.badge.textContent = lesson.badge;
    els.question.textContent = '📌 ' + lesson.question;
    buildDots(lesson.steps.length);
    updateDots(-1);
    Array.from(els.list.children).forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-key') === key); });
    cur = -1; builtStep = -1;
    navTo(0, animate !== false);
  }

  // 经典母题归入「经典母题」分组，与 lessons-extra.js 的「思维方法 / 速算技巧」分组标题保持一致
  ['chicken', 'meet', 'sumdiff', 'equation', 'sequence'].forEach(function (k) {
    if (LESSONS[k] && !LESSONS[k].group) LESSONS[k].group = '经典母题';
  });

  function buildList() {
    els.list.innerHTML = '<div class="panel-title">📚 选择母题</div>';
    ['小学', '初中', '高中'].forEach(function (stage) {
      const keys = Object.keys(LESSONS).filter(function (k) { return LESSONS[k].stage === stage; });
      if (!keys.length) return;
      const h = document.createElement('div');
      h.className = 'li-stage';
      h.textContent = stage;
      h.style.cssText = 'font-size:12px;font-weight:800;color:var(--c-text-3);margin:12px 0 6px 4px;letter-spacing:1px;';
      els.list.appendChild(h);
      let lastGroup = null;
      keys.forEach(function (k) {
        const l = LESSONS[k];
        if (l.group && l.group !== lastGroup) {
          const g = document.createElement('div');
          g.className = 'li-group';
          g.textContent = '· ' + l.group;
          g.style.cssText = 'font-size:11px;font-weight:700;color:var(--c-text-3);margin:8px 0 4px 8px;letter-spacing:.5px;';
          els.list.appendChild(g);
        }
        lastGroup = l.group || null;
        const d = document.createElement('div');
        d.className = 'lesson-item';
        d.setAttribute('data-key', k);
        d.innerHTML = '<div class="li-title">' + l.title + '</div><div class="li-sub">' + l.badge + '</div>';
        d.onclick = function () { loadLesson(k, true); };
        els.list.appendChild(d);
      });
    });
  }

  els.prev.onclick = function () { stopPlay(); navTo(cur - 1, false); };
  els.next.onclick = function () { stopPlay(); navTo(cur + 1, true); };
  els.replay.onclick = function () { stopPlay(); navTo(0, true); };
  els.play.onclick = play;
  els.speech.onclick = function () {
    speechOn = !speechOn;
    els.speech.textContent = speechOn ? '🔊 朗读：开' : '🔊 朗读：关';
    if (speechOn && cur >= 0) speakCurrent(); else stopSpeech();
  };

  buildList();
  updateButtons();
  const params = new URLSearchParams(location.search);
  loadLesson(params.get('lesson') || 'chicken', true);
})();