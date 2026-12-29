/* =========================================================
   扩展课程包：数学思维方法 / 速算技巧 / 韦神五步法
   - 与 animation.js 的步骤协议保持一致：每一步 enter(fast) 只做“追加”
   - 通过 window.EXTRA_LESSONS 暴露，由 animation.js 合并进 LESSONS
   ========================================================= */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const scene = document.getElementById('scene');
  if (!scene) return;
  const C = {
    blue: '#3b82f6', blueB: '#eaf1ff', orange: '#f59e0b', orangeB: '#fff4e0',
    green: '#10b981', greenB: '#e7faf2', red: '#ef4444', redB: '#fef2f2',
    purple: '#8b5cf6', purpleB: '#f3efff', ink: '#1f2a3d', sub: '#5b6779',
    gray: '#94a3b8', line: '#cbd5e1', white: '#ffffff'
  };
  const E = (window.EXTRA_LESSONS = window.EXTRA_LESSONS || {});

  /* ---------------- 基础工具（与主引擎同风格） ---------------- */
  function el(tag, attrs, kids) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (kids) kids.forEach(function (k) { if (k) e.appendChild(k); });
    return e;
  }
  function add(node, fast, delay) {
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
  function text(str, x, y, opts) {
    const t = el('text', Object.assign({ x: x, y: y, 'text-anchor': 'middle', 'font-size': '18', 'font-weight': '700', fill: C.ink }, opts || {}));
    t.textContent = str;
    return t;
  }
  function rect(x, y, w, h, opts) {
    return el('rect', Object.assign({ x: x, y: y, width: w, height: h, rx: 12, fill: C.blueB, stroke: C.blue, 'stroke-width': 2 }, opts || {}));
  }
  // 创建/更新居中文本（按 id 复用）
  function label(id, x, y, str, opts) {
    let t = scene.querySelector('#' + id);
    if (!t) {
      t = el('text', Object.assign({ id: id, x: x, y: y, 'text-anchor': 'middle', 'font-size': '20', 'font-weight': '700', fill: C.ink }, opts || {}));
      scene.appendChild(t);
    }
    if (opts) for (const k in opts) t.setAttribute(k, opts[k]);
    if (str != null) t.textContent = str;
    return t;
  }
  function hArrow(x1, y, x2, color) {
    const d = x2 > x1 ? 1 : -1;
    return el('g', null, [
      el('line', { x1: x1, y1: y, x2: x2 - d * 12, y2: y, stroke: color, 'stroke-width': 4, 'stroke-linecap': 'round' }),
      el('polygon', { points: x2 + ',' + y + ' ' + (x2 - d * 15) + ',' + (y - 8) + ' ' + (x2 - d * 15) + ',' + (y + 8), fill: color })
    ]);
  }
  // 错题擦除板：覆盖一块区域重画
  function wipe(x, y, w, h) { return rect(x, y, w, h, { fill: C.white, stroke: 'none', rx: 0 }); }
  // 答案卡：两行（主结论 + 口诀/提示）
  function resultCard(l1, l2, y) {
    y = y || 352;
    return el('g', null, [
      rect(110, y, 580, 96, { fill: C.greenB, stroke: C.green, 'stroke-width': 3, rx: 16 }),
      text(l1, 400, y + 38, { 'font-size': 25, fill: '#047857' }),
      text(l2, 400, y + 72, { 'font-size': 17, fill: '#065f46' })
    ]);
  }

  /* ---------------- 1. 有序思考 ---------------- */
  E.youxu = {
    title: '有序思考 · 不重不漏',
    sub: '固定一位，按顺序换另一位——把答案排好队',
    badge: '数学 · 3 年级 · 思维方法',
    stage: '小学', group: '思维方法',
    question: '用数字卡片 1、2、3 中的两张组成两位数（数字不重复），能组成多少个不同的两位数？',
    steps: [
      { text: '先看清题目：数字卡片 1、2、3，每次取两张组成两位数，数字不能重复。怎样才能不重不漏？——按顺序来。',
        async enter(fast) {
          [330, 400, 470].forEach(function (cx, i) {
            add(el('g', { id: 'yx-card' + i }, [
              rect(cx - 27, 60, 54, 70, { fill: '#fff', stroke: C.orange, 'stroke-width': 3 }),
              text(['1', '2', '3'][i], cx, 108, { 'font-size': 34, fill: C.orange })
            ]), fast, fast ? 0 : i * 0.12);
          });
          label('yx-tip', 400, 172, '有序：先固定十位，再按顺序走个位', { 'font-size': 20, fill: C.sub });
          await wait(800, fast);
        } },
      { text: '十位固定是 1：个位按顺序可以是 2、是 3，得到 12 和 13，一共 2 个。',
        async enter(fast) {
          label('yx-tip', 400, 172, '十位是 1 → 个位按顺序换：2、3', { 'font-size': 20, fill: C.blue });
          [['12', 218], ['13', 268]].forEach(function (a, i) {
            add(el('g', null, [
              rect(182, a[1], 96, 40, { fill: C.blueB, stroke: C.blue, rx: 10 }),
              text(a[0], 230, a[1] + 28, { 'font-size': 22 })
            ]), fast, fast ? 0 : i * 0.15);
          });
          label('yx-c1', 230, 204, '十位是 1', { 'font-size': 15, fill: C.blue });
          label('yx-n1', 230, 330, '2 个', { 'font-size': 17, fill: C.blue });
          await wait(800, fast);
        } },
      { text: '十位固定是 2：个位还是按顺序 1、3，得到 21 和 23，又是 2 个。',
        async enter(fast) {
          label('yx-tip', 400, 172, '十位是 2 → 个位按顺序换：1、3', { 'font-size': 20, fill: C.blue });
          [['21', 218], ['23', 268]].forEach(function (a, i) {
            add(el('g', null, [
              rect(352, a[1], 96, 40, { fill: C.blueB, stroke: C.blue, rx: 10 }),
              text(a[0], 400, a[1] + 28, { 'font-size': 22 })
            ]), fast, fast ? 0 : i * 0.15);
          });
          label('yx-c2', 400, 204, '十位是 2', { 'font-size': 15, fill: C.blue });
          label('yx-n2', 400, 330, '2 个', { 'font-size': 17, fill: C.blue });
          await wait(800, fast);
        } },
      { text: '十位固定是 3：个位按顺序 1、2，得到 31 和 32。',
        async enter(fast) {
          label('yx-tip', 400, 172, '十位是 3 → 个位按顺序换：1、2', { 'font-size': 20, fill: C.blue });
          [['31', 218], ['32', 268]].forEach(function (a, i) {
            add(el('g', null, [
              rect(522, a[1], 96, 40, { fill: C.blueB, stroke: C.blue, rx: 10 }),
              text(a[0], 570, a[1] + 28, { 'font-size': 22 })
            ]), fast, fast ? 0 : i * 0.15);
          });
          label('yx-c3', 570, 204, '十位是 3', { 'font-size': 15, fill: C.blue });
          label('yx-n3', 570, 330, '2 个', { 'font-size': 17, fill: C.blue });
          await wait(800, fast);
        } },
      { text: '每个十位都有 2 种个位，3 个十位就是 3 × 2 = 6 个。检查一下：12、13、21、23、31、32，没有重复，也没有漏掉。',
        async enter(fast) {
          label('yx-tip', 400, 172, '固定十位，个位有序换 —— 不重不漏', { 'font-size': 20, fill: C.green });
          label('yx-calc', 400, 362, '3 × 2 = 6（个）', { 'font-size': 24, fill: C.green });
          await wait(800, fast);
        } },
      { text: '所以一共能组成 6 个不同的两位数。记住口诀：固定一位，按顺序换另一位，不重不漏。',
        async enter(fast) {
          add(resultCard('共 6 个：12、13、21、23、31、32', '固定十位，按序换个位 —— 有序就不重不漏', 356), fast);
          if (!fast) await wait(500, false);
        } }
    ]
  };

  /* ---------------- 2. 转化 ---------------- */
  E.zhuanhua = {
    title: '转化 · 新题变旧题',
    sub: '把没学过的题，变成学过的题：小数除法 → 整数除法',
    badge: '数学 · 5 年级 · 思维方法',
    stage: '小学', group: '思维方法',
    question: '计算：7.2 ÷ 0.24 = ?',
    steps: [
      { text: '看题：7.2 除以 0.24，除数是小数，没有直接学过。别急，我们用“转化”，把它变成学过的旧题。',
        async enter(fast) {
          label('zh-eq', 400, 125, '7.2 ÷ 0.24 = ?', { 'font-size': 40, fill: C.orange });
          add(el('g', null, [
            rect(270, 162, 260, 46, { fill: C.orangeB, stroke: C.orange, rx: 23 }),
            text('新题：除数是小数', 400, 192, { 'font-size': 19, fill: '#b45309' })
          ]), fast);
          await wait(700, fast);
        } },
      { text: '回忆商不变的性质：被除数和除数同时乘 100，商不变。7.2 变 720，0.24 变 24，题目就变成了 720 ÷ 24。',
        async enter(fast) {
          add(wipe(30, 60, 740, 242), fast);
          label('zh-eq', 400, 118, '7.2 ÷ 0.24', { 'font-size': 34, fill: C.orange });
          add(el('g', null, [
            rect(246, 142, 308, 42, { fill: C.white, stroke: C.orange, rx: 21 }),
            text('被除数和除数同时 ×100（商不变）', 400, 169, { 'font-size': 17, fill: '#b45309' })
          ]), fast);
          add(el('g', null, [
            el('line', { x1: 400, y1: 192, x2: 400, y2: 230, stroke: C.orange, 'stroke-width': 4, 'stroke-linecap': 'round' }),
            el('polygon', { points: '400,244 390,228 410,228', fill: C.orange })
          ]), fast);
          label('zh-eq2', 400, 288, '720 ÷ 24', { 'font-size': 36, fill: C.blue });
          label('zh-a1', 250, 330, '7.2 × 100 = 720', { 'font-size': 16, fill: C.sub, 'font-weight': 600 });
          label('zh-a2', 550, 330, '0.24 × 100 = 24', { 'font-size': 16, fill: C.sub, 'font-weight': 600 });
          await wait(900, fast);
        } },
      { text: '现在它是学过的旧题了：720 ÷ 24。想 24 × 3 = 72，所以 720 ÷ 24 = 30。',
        async enter(fast) {
          label('zh-eq2', 400, 288, '720 ÷ 24 = 30', { 'font-size': 36, fill: C.green });
          label('zh-tag', 400, 375, '旧题：除数是整数的除法 → 想乘法算除法', { 'font-size': 19, fill: C.green });
          await wait(900, fast);
        } },
      { text: '验算一下：30 × 0.24 = 7.2，和原来的被除数一样，答案正确。',
        async enter(fast) {
          label('zh-tag', 400, 375, '验证：30 × 0.24 = 7.2 ✓ 答案正确', { 'font-size': 20, fill: C.green });
          await wait(700, fast);
        } },
      { text: '转化，就是遇到新题先问自己：它像哪道学过的题？用什么性质能把它变过去？这道题靠“商不变”变过去。',
        async enter(fast) {
          add(resultCard('7.2 ÷ 0.24 = 30', '转化三问：像什么旧题？用什么性质？变了以后商相等吗？', 352), fast);
          if (!fast) await wait(500, false);
        } }
    ]
  };

  /* ---------------- 3. 逆向思维 ---------------- */
  E.nixiang = {
    title: '逆向思维 · 倒推还原',
    sub: '从结果出发，一步一步反着做，再顺回去验算',
    badge: '数学 · 4 年级 · 思维方法',
    stage: '小学', group: '思维方法',
    question: '一个数加上 6，再乘 3，结果是 27。这个数原来是多少？',
    steps: [
      { text: '先看题目：一个数加上 6，再乘 3，结果是 27。要求“原来的数”，我们就画一条流程线。',
        async enter(fast) {
          add(el('g', null, [
            rect(120, 110, 120, 60, { fill: C.blueB, stroke: C.blue }),
            rect(340, 110, 120, 60, { fill: C.blueB, stroke: C.blue }),
            rect(560, 110, 120, 60, { fill: C.orangeB, stroke: C.orange })
          ]), fast);
          label('nx-b0', 180, 150, '?', { 'font-size': 28, fill: C.blue });
          label('nx-b1', 400, 150, '?', { 'font-size': 28, fill: C.blue });
          label('nx-b2', 620, 150, '27', { 'font-size': 28, fill: C.orange });
          label('nx-h0', 180, 98, '原来的数', { 'font-size': 16, fill: C.sub });
          label('nx-h1', 400, 98, '加 6 之后', { 'font-size': 16, fill: C.sub });
          label('nx-h2', 620, 98, '结果', { 'font-size': 16, fill: C.sub });
          add(el('g', null, [
            hArrow(246, 140, 332, C.orange), text('+6', 289, 128, { 'font-size': 20, fill: C.orange }),
            hArrow(466, 140, 552, C.orange), text('×3', 509, 128, { 'font-size': 20, fill: C.orange })
          ]), fast);
          await wait(800, fast);
        } },
      { text: '倒着想：最后一步是乘 3 得到 27，倒回去就除以 3：27 ÷ 3 = 9。',
        async enter(fast) {
          add(el('g', null, [
            hArrow(612, 226, 412, C.green), text('÷3', 512, 214, { 'font-size': 20, fill: C.green })
          ]), fast);
          label('nx-b1', 400, 150, '9', { 'font-size': 28, fill: C.green });
          label('nx-s1', 512, 258, '27 ÷ 3 = 9', { 'font-size': 22, fill: C.green });
          await wait(800, fast);
        } },
      { text: '再倒一步：前一步是加 6 得到 9，倒回去就减 6：9 − 6 = 3。',
        async enter(fast) {
          add(el('g', null, [
            hArrow(392, 302, 192, C.green), text('−6', 292, 290, { 'font-size': 20, fill: C.green })
          ]), fast);
          label('nx-b0', 180, 150, '3', { 'font-size': 28, fill: C.green });
          label('nx-s2', 292, 334, '9 − 6 = 3', { 'font-size': 22, fill: C.green });
          await wait(800, fast);
        } },
      { text: '所以原来的数是 3。倒推的顺序是：先逆最后一步，再逆前一步，直到回到一开始。',
        async enter(fast) {
          label('nx-cap', 620, 220, '原来的数 = 3', { 'font-size': 24, fill: C.green });
          await wait(700, fast);
        } },
      { text: '别忘了验算：顺回去看看，3 加 6 等于 9，9 乘 3 等于 27，完全正确。',
        async enter(fast) {
          label('nx-cap', 400, 390, '顺推验证：(3 + 6) × 3 = 27 ✓', { 'font-size': 22, fill: C.green });
          await wait(700, fast);
        } },
      { text: '口诀：倒着想，逆着做，回代验一验。以后看到“原来是多少”“倒过来”这类题，就用倒推。',
        async enter(fast) {
          add(resultCard('原来的数 = 3', '逆向思维：倒着想，逆着做，再顺推验算', 356), fast);
          if (!fast) await wait(500, false);
        } }
    ]
  };

  /* ---------------- 4. 等量代换（换一换） ---------------- */
  function ball(cx, cy, r, fill, stroke, str) {
    return el('g', null, [
      el('circle', { cx: cx, cy: cy, r: r, fill: fill, stroke: stroke, 'stroke-width': 2.5 }),
      text(str, cx, cy + 5, { 'font-size': 13, fill: C.ink })
    ]);
  }
  E.daibiao = {
    title: '等量代换 · 换一换',
    sub: '相等的量可以整体替换：把未知换成已知',
    badge: '数学 · 2 年级 · 思维方法',
    stage: '小学', group: '思维方法',
    question: '1 个火龙果 = 2 个苹果，1 个苹果 = 3 个桃。1 个火龙果等于几个桃？',
    steps: [
      { text: '先看两个等量关系：1 个火龙果等于 2 个苹果，1 个苹果等于 3 个桃。画圆圈表示它们。',
        async enter(fast) {
          add(ball(150, 100, 30, C.redB, C.red, '火龙果'), fast);
          add(text('=', 215, 108, { 'font-size': 26 }), fast);
          add(ball(285, 100, 26, C.orangeB, C.orange, '苹果'), fast, fast ? 0 : 0.1);
          add(ball(350, 100, 26, C.orangeB, C.orange, '苹果'), fast, fast ? 0 : 0.2);
          add(text('1 个火龙果 = 2 个苹果', 585, 108, { 'font-size': 18, fill: C.sub }), fast);
          add(ball(150, 192, 26, C.orangeB, C.orange, '苹果'), fast);
          add(text('=', 215, 200, { 'font-size': 26 }), fast);
          [285, 350, 415].forEach(function (cx, i) {
            add(ball(cx, 192, 22, '#fce7f3', '#ec4899', '桃'), fast, fast ? 0 : i * 0.1);
          });
          add(text('1 个苹果 = 3 个桃', 600, 200, { 'font-size': 18, fill: C.sub }), fast);
          await wait(800, fast);
        } },
      { text: '用第一条：1 个火龙果等于 2 个苹果。现在把 2 个苹果，每一个都换成 3 个桃。',
        async enter(fast) {
          add(ball(140, 280, 28, C.redB, C.red, '火龙果'), fast);
          add(text('=', 198, 288, { 'font-size': 24 }), fast);
          var j = 0;
          [[265, 315, 365], [435, 485, 535]].forEach(function (grp) {
            grp.forEach(function (cx) { add(ball(cx, 280, 20, '#fce7f3', '#ec4899', '桃'), fast, fast ? 0 : (j++) * 0.08); });
          });
          label('db-t1', 400, 324, '2 个苹果 → 每个都换成 3 个桃', { 'font-size': 19, fill: '#b45309' });
          await wait(1000, fast);
        } },
      { text: '数一数：2 组，每组 3 个桃，2 × 3 = 6 个桃。所以 1 个火龙果等于 6 个桃。',
        async enter(fast) {
          label('db-t2', 400, 358, '2 × 3 = 6（个桃）', { 'font-size': 24, fill: C.green });
          await wait(700, fast);
        } },
      { text: '检查一下：6 个桃等于 2 个苹果，2 个苹果又等于 1 个火龙果，换得完全相等。',
        async enter(fast) {
          label('db-t3', 400, 392, '6 个桃 = 2 个苹果 = 1 个火龙果 ✓', { 'font-size': 19, fill: C.green });
          await wait(700, fast);
        } },
      { text: '口诀：相等的量就可以换。换的时候要整体换：一个换几个，两个就换几组。',
        async enter(fast) {
          add(resultCard('1 个火龙果 = 6 个桃', '等量代换：相等的量，整体换；一个换几个，几个就几组', 336), fast);
          if (!fast) await wait(500, false);
        } }
    ]
  };

  /* ---------------- 5. 一一对应 ---------------- */
  E.duiying = {
    title: '一一对应 · 配对数线段',
    sub: '每条线段 ↔ 一对端点：用配对把“数”变成“算”',
    badge: '数学 · 4 年级 · 思维方法',
    stage: '小学', group: '思维方法',
    question: '一条线段上有 A、B、C、D、E 五个点（包括两端），一共能数出多少条线段？',
    steps: [
      { text: '先画一条线段，标上 A、B、C、D、E 五个点。每一条线段，都要由两个端点决定。',
        async enter(fast) {
          add(el('line', { x1: 120, y1: 130, x2: 680, y2: 130, stroke: C.ink, 'stroke-width': 5, 'stroke-linecap': 'round' }), fast);
          [120, 260, 400, 540, 680].forEach(function (x, i) {
            add(el('circle', { cx: x, cy: 130, r: 8, fill: C.blue }), fast, fast ? 0 : i * 0.1);
            label('dy-p' + i, x, 110, 'ABCDE'[i], { 'font-size': 20, fill: C.blue });
          });
          label('dy-tip', 400, 90, '有序数：按“左端点”分类，不重不漏', { 'font-size': 18, fill: C.sub });
          await wait(800, fast);
        } },
      { text: '以 A 为左端点的线段：AB、AC、AD、AE，一共 4 条。',
        async enter(fast) {
          label('dy-tip', 400, 90, '按左端点分类：从左往右，一个一个数', { 'font-size': 18, fill: C.blue });
          var row = function (y, tag, arr, col, cnt, cntId) {
            label('dy-tag' + cntId, 72, y + 22, tag, { 'font-size': 15, fill: col });
            arr.forEach(function (s, i) {
              add(el('g', null, [
                rect(150 + i * 60, y, 54, 32, { fill: '#fff', stroke: col, rx: 8 }),
                text(s, 177 + i * 60, y + 22, { 'font-size': 16, fill: col })
              ]), fast, fast ? 0 : i * 0.08);
            });
            label('dy-cnt' + cntId, 690, y + 22, cnt + ' 条', { 'font-size': 16, fill: col });
          };
          row(172, 'A 开头', ['AB', 'AC', 'AD', 'AE'], C.blue, 4, 'A');
          await wait(800, fast);
        } },
      { text: '以 B 为左端点：BC、BD、BE，一共 3 条。',
        async enter(fast) {
          label('dy-tagB', 72, 236, 'B 开头', { 'font-size': 15, fill: C.blue });
          ['BC', 'BD', 'BE'].forEach(function (s, i) {
            add(el('g', null, [
              rect(150 + i * 60, 214, 54, 32, { fill: '#fff', stroke: C.blue, rx: 8 }),
              text(s, 177 + i * 60, 236, { 'font-size': 16, fill: C.blue })
            ]), fast, fast ? 0 : i * 0.08);
          });
          label('dy-cntB', 690, 236, '3 条', { 'font-size': 16, fill: C.blue });
          await wait(700, fast);
        } },
      { text: '以 C 为左端点：CD、CE，2 条；以 D 为左端点：DE，1 条；E 后面没有点了，0 条。',
        async enter(fast) {
          label('dy-tagC', 72, 278, 'C 开头', { 'font-size': 15, fill: C.blue });
          ['CD', 'CE'].forEach(function (s, i) {
            add(el('g', null, [
              rect(150 + i * 60, 256, 54, 32, { fill: '#fff', stroke: C.blue, rx: 8 }),
              text(s, 177 + i * 60, 278, { 'font-size': 16, fill: C.blue })
            ]), fast, fast ? 0 : i * 0.08);
          });
          label('dy-cntC', 690, 278, '2 条', { 'font-size': 16, fill: C.blue });
          label('dy-tagD', 72, 320, 'D 开头', { 'font-size': 15, fill: C.blue });
          add(el('g', null, [
            rect(150, 298, 54, 32, { fill: '#fff', stroke: C.blue, rx: 8 }),
            text('DE', 177, 320, { 'font-size': 16, fill: C.blue })
          ]), fast, fast ? 0 : 0.1);
          label('dy-cntD', 690, 320, '1 条', { 'font-size': 16, fill: C.blue });
          await wait(700, fast);
        } },
      { text: '把它们加起来：4 + 3 + 2 + 1 = 10，一共 10 条线段。',
        async enter(fast) {
          label('dy-sum', 400, 378, '4 + 3 + 2 + 1 = 10（条）', { 'font-size': 24, fill: C.green });
          await wait(700, fast);
        } },
      { text: '换一个眼光：每一条线段，都对应唯一的一对端点；每一对端点，也只画出一条线段。这就是一一对应。所以只要数“点对”，就能算出线段数。',
        async enter(fast) {
          add(el('g', null, [
            rect(100, 340, 600, 108, { fill: C.greenB, stroke: C.green, 'stroke-width': 3, rx: 16 }),
            text('一共 10 条线段', 400, 378, { 'font-size': 25, fill: '#047857' }),
            text('线段 ↔ 一对端点（一一对应）：5 个点两两配对 → 10 对', 400, 412, { 'font-size': 17, fill: '#065f46' })
          ]), fast);
          if (!fast) await wait(500, false);
        } }
    ]
  };

  /* ---------------- 6. 考虑最坏情况 ---------------- */
  E.zuihuai = {
    title: '考虑最坏情况 · 保证摸到',
    sub: '“至少、保证”类题的万能招：想最坏，算倒霉，再加要求数',
    badge: '数学 · 4 年级 · 思维方法',
    stage: '小学', group: '思维方法',
    question: '盒子里有 5 个红球、5 个白球。至少摸出几个球，才能保证摸到 2 个红球？',
    steps: [
      { text: '先看关键词：“至少”和“保证”。保证的意思是：就算运气最差，这件事也必须成立。盒子里有 5 个红球、5 个白球。',
        async enter(fast) {
          [150, 198, 246, 294, 342].forEach(function (cx, i) {
            add(el('circle', { cx: cx, cy: 78, r: 20, fill: C.redB, stroke: C.red, 'stroke-width': 2.5 }), fast, fast ? 0 : i * 0.06);
          });
          [430, 478, 526, 574, 622].forEach(function (cx, i) {
            add(el('circle', { cx: cx, cy: 78, r: 20, fill: '#fff', stroke: C.gray, 'stroke-width': 2.5 }), fast, fast ? 0 : 0.3 + i * 0.06);
          });
          label('zh-h1', 246, 122, '5 个红球', { 'font-size': 15, fill: C.red });
          label('zh-h2', 526, 122, '5 个白球', { 'font-size': 15, fill: '#64748b' });
          label('zh-intro', 400, 164, '关键词：“至少”“保证” → 运气最差也必须成立', { 'font-size': 19, fill: C.sub });
          await wait(800, fast);
        } },
      { text: '想最坏的情况：手气特别差，先摸出来的全是白球，把 5 个白球全摸完了，一个红球都还没有。',
        async enter(fast) {
          add(rect(130, 196, 350, 74, { fill: '#f1f5f9', stroke: C.line, rx: 14 }), fast);
          [180, 235, 290, 345, 400].forEach(function (cx, i) {
            add(el('g', null, [
              el('circle', { cx: cx, cy: 233, r: 22, fill: '#fff', stroke: C.gray, 'stroke-width': 2.5 }),
              text('白', cx, 238, { 'font-size': 15, fill: '#475569' })
            ]), fast, fast ? 0 : i * 0.1);
          });
          label('zh-t1', 305, 188, '最坏：先把 5 个白球全摸完', { 'font-size': 17, fill: '#b45309' });
          await wait(900, fast);
        } },
      { text: '这时手里 5 个全是白球，还没有红球，不够 2 个。那就再摸——因为白球已经摸完了，剩下的全是红球。',
        async enter(fast) {
          add(rect(510, 196, 190, 74, { fill: C.redB, stroke: '#fecaca', rx: 14 }), fast);
          [560, 650].forEach(function (cx, i) {
            add(el('g', null, [
              el('circle', { cx: cx, cy: 233, r: 22, fill: C.redB, stroke: C.red, 'stroke-width': 2.5 }),
              text('红', cx, 238, { 'font-size': 15, fill: C.red })
            ]), fast, fast ? 0 : i * 0.15);
          });
          label('zh-t2', 605, 188, '再摸 2 个红球', { 'font-size': 17, fill: C.red });
          await wait(800, fast);
        } },
      { text: '验证一下：摸 6 个，最坏是 5 个白加 1 个红，不够 2 个红；摸 7 个，最坏是 5 个白加 2 个红，一定满足。',
        async enter(fast) {
          label('zh-ver', 400, 312, '摸 6 个：最坏 5 白 1 红，不够 ✗', { 'font-size': 19, fill: '#b45309' });
          label('zh-ver2', 400, 346, '摸 7 个：最坏 5 白 2 红，保证 ✓', { 'font-size': 19, fill: C.green });
          await wait(800, fast);
        } },
      { text: '所以至少摸出 7 个球。口诀：想最坏，算倒霉，再加要求的数量——5 个白球加 2 个红球，等于 7。',
        async enter(fast) {
          add(resultCard('5 + 2 = 7（个）', '口诀：想最坏，算倒霉，再加要求数', 366), fast);
          if (!fast) await wait(500, false);
        } }
    ]
  };

  /* ---------------- 7. 空间想象 ---------------- */
  E.kongjian = {
    title: '空间想象 · 涂色的小方块',
    sub: '在脑海里切开、分层、数位置：角、棱、面、心',
    badge: '数学 · 5 年级 · 思维方法',
    stage: '小学', group: '思维方法',
    question: '把一个大正方体的表面涂成红色，再切成 3×3×3 的 27 个小正方体。涂色面数是 3 面、2 面、1 面、0 面的小正方体各有多少个？',
    steps: [
      { text: '先想象一下：一个大正方体，表面涂红，然后横竖各切两刀，变成 3 乘 3 乘 3，一共 27 个小方块。我们把它分成上、中、下三层摊开来看。',
        async enter(fast) {
          var x0s = [140, 346, 552], names = ['上层', '中层', '下层'];
          x0s.forEach(function (x0, L) {
            for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) {
              add(el('rect', { id: 'kj-' + L + '-' + r + '-' + c, x: x0 + c * 36, y: 100 + r * 36, width: 36, height: 36, rx: 4, fill: '#e2e8f0', stroke: C.line, 'stroke-width': 1.5 }), fast);
            }
            label('kj-l' + L, x0 + 54, 92, names[L], { 'font-size': 18, fill: C.sub });
          });
          await wait(700, fast);
        } },
      { text: '三面涂色的，一定在顶点上——也就是大正方体的 8 个角。数一数上层 4 个角、下层 4 个角，一共 8 个。',
        async enter(fast) {
          [0, 2].forEach(function (L) {
            [[0, 0], [0, 2], [2, 0], [2, 2]].forEach(function (rc) {
              var n = scene.querySelector('#kj-' + L + '-' + rc[0] + '-' + rc[1]);
              if (n) { n.setAttribute('fill', C.red); n.setAttribute('stroke', '#dc2626'); }
            });
          });
          label('kj-c3', 400, 266, '3 面涂色：8 个角（顶点）→ 8 个', { 'font-size': 19, fill: '#dc2626' });
          await wait(800, fast);
        } },
      { text: '两面涂色的，藏在每条棱的中间。每条棱上只有 1 个，大正方体有 12 条棱，所以有 12 个。',
        async enter(fast) {
          [0, 2].forEach(function (L) {
            [[0, 1], [1, 0], [1, 2], [2, 1]].forEach(function (rc) {
              var n = scene.querySelector('#kj-' + L + '-' + rc[0] + '-' + rc[1]);
              if (n) { n.setAttribute('fill', C.orange); n.setAttribute('stroke', '#d97706'); }
            });
          });
          [[0, 0], [0, 2], [2, 0], [2, 2]].forEach(function (rc) {
            var n = scene.querySelector('#kj-1-' + rc[0] + '-' + rc[1]);
            if (n) { n.setAttribute('fill', C.orange); n.setAttribute('stroke', '#d97706'); }
          });
          label('kj-c2', 400, 304, '2 面涂色：每条棱中间 1 个 × 12 条棱 → 12 个', { 'font-size': 19, fill: '#d97706' });
          await wait(800, fast);
        } },
      { text: '一面涂色的，在每一个面的正中间。上、下两层的中心，加上中层四条边的中点，一共 6 个。',
        async enter(fast) {
          [[0, 1, 1], [2, 1, 1], [1, 0, 1], [1, 1, 0], [1, 1, 2], [1, 2, 1]].forEach(function (a) {
            var n = scene.querySelector('#kj-' + a[0] + '-' + a[1] + '-' + a[2]);
            if (n) { n.setAttribute('fill', '#fde047'); n.setAttribute('stroke', '#ca8a04'); }
          });
          label('kj-c1', 400, 342, '1 面涂色：每个面的中心 1 个 × 6 个面 → 6 个', { 'font-size': 19, fill: '#a16207' });
          await wait(800, fast);
        } },
      { text: '最后，一个面都没涂色的，藏在最里面，被层层包住——就是最中心的那一块，只有 1 个。',
        async enter(fast) {
          var n = scene.querySelector('#kj-1-1-1');
          if (n) { n.setAttribute('fill', '#fff'); n.setAttribute('stroke', '#475569'); n.setAttribute('stroke-width', 2.5); }
          label('kj-c0', 400, 380, '0 面涂色：藏在最中心 → 1 个', { 'font-size': 19, fill: '#475569' });
          await wait(700, fast);
        } },
      { text: '加起来检查：8 加 12 加 6 加 1，正好等于 27，不多不少。口诀：角 8、棱 12、面 6、心 1，脑子里切一刀，答案就出来。',
        async enter(fast) {
          label('kj-sum', 400, 420, '8 + 12 + 6 + 1 = 27 ✓', { 'font-size': 21, fill: C.green });
          add(text('口诀：角 8、棱 12、面 6、心 1 —— 切开、分层、找位置', 400, 448, { 'font-size': 17, fill: C.sub }), fast);
          if (!fast) await wait(500, false);
        } }
    ]
  };

  /* ---------------- 8. 韦神五步法 ---------------- */
  E.weshen = {
    title: '韦神五步法 · 从读题到验算',
    sub: '慢读定锚 → 翻译建模 → 寻桥化归 → 试错构造 → 验证升华',
    badge: '数学 · 5 年级 · 解题方法',
    stage: '小学', group: '思维方法',
    question: '计算：1 + 2 + 3 + … + 100 = ? 用“韦神五步法”把题目想清楚、写简洁。',
    steps: [
      { text: '今天学“韦神五步法”：慢读定锚、翻译建模、寻桥化归、试错构造、验证升华。题目是：1 加到 100 等于多少？',
        async enter(fast) {
          var names = ['① 慢读定锚', '② 翻译建模', '③ 寻桥化归', '④ 试错构造', '⑤ 验证升华'];
          [131, 263, 395, 527, 659].forEach(function (cx, i) {
            add(el('g', null, [
              rect(cx - 58, 70, 116, 54, { id: 'ws-c' + i, fill: C.blueB, stroke: '#bfdbfe', rx: 14 }),
              text(names[i], cx, 103, { 'font-size': 15, fill: C.sub })
            ]), fast, fast ? 0 : i * 0.08);
          });
          label('ws-prob', 400, 182, '1 + 2 + 3 + … + 100 = ?', { 'font-size': 34 });
          await wait(800, fast);
        } },
      { text: '第一步，慢读定锚。读慢一点：已知 1 到 100 的所有整数，求它们的和。圈出关键词：“所有整数”和“和”。',
        async enter(fast) {
          var c0 = scene.querySelector('#ws-c0');
          if (c0) { c0.setAttribute('fill', C.orangeB); c0.setAttribute('stroke', C.orange); }
          label('ws-l1', 400, 236, '已知：1、2、3、……、100 这一串数', { 'font-size': 20, fill: C.ink });
          label('ws-l2', 400, 274, '求：把它们全部加起来 —— 关键词“所有整数”“和”', { 'font-size': 19, fill: '#b45309' });
          await wait(900, fast);
        } },
      { text: '第二步，翻译建模。把这串数翻译成图形：一头一尾配成一对——1 和 100，2 和 99，3 和 98。',
        async enter(fast) {
          var c0 = scene.querySelector('#ws-c0'), c1 = scene.querySelector('#ws-c1');
          if (c0) { c0.setAttribute('fill', C.blueB); c0.setAttribute('stroke', '#bfdbfe'); }
          if (c1) { c1.setAttribute('fill', C.blueB); c1.setAttribute('stroke', C.blue); }
          add(wipe(30, 196, 740, 110), fast);
          [[100, '1', '100'], [330, '2', '99'], [560, '3', '98']].forEach(function (g, i) {
            add(el('g', null, [
              rect(g[0], 212, 48, 42, { fill: C.blueB, stroke: C.blue, rx: 10 }),
              text(g[1], g[0] + 24, 240, { 'font-size': 19 }),
              text('+', g[0] + 58, 240, { 'font-size': 22, fill: C.sub }),
              rect(g[0] + 72, 212, 58, 42, { fill: C.blueB, stroke: C.blue, rx: 10 }),
              text(g[2], g[0] + 101, 240, { 'font-size': 19 }),
              text('= 101', g[0] + 180, 240, { 'font-size': 20, fill: C.orange })
            ]), fast, fast ? 0 : i * 0.15);
          });
          label('ws-note2', 400, 300, '…… 一直配到 50 和 51', { 'font-size': 19, fill: C.sub });
          await wait(1000, fast);
        } },
      { text: '每对的和都是 101。一共 100 个数，两两配对就是 50 对。这一步叫寻桥化归：把新题变成“每对一样”的旧题。再试小的：1 加到 10 等于 55，和配对算法一致，方法靠谱。',
        async enter(fast) {
          var c1 = scene.querySelector('#ws-c1'), c2 = scene.querySelector('#ws-c2'), c3 = scene.querySelector('#ws-c3');
          if (c1) { c1.setAttribute('fill', C.blueB); c1.setAttribute('stroke', '#bfdbfe'); }
          if (c2) { c2.setAttribute('fill', C.purpleB); c2.setAttribute('stroke', C.purple); }
          if (c3) { c3.setAttribute('fill', C.greenB); c3.setAttribute('stroke', C.green); }
          label('ws-note2', 400, 300, '③ 首尾配对：一一对应，每对都是 101，共 100 ÷ 2 = 50 对', { 'font-size': 18, fill: C.purple });
          label('ws-n3', 400, 338, '④ 先试小的：1 + 2 + … + 10 = 55 ✓ 方法靠谱', { 'font-size': 18, fill: C.green });
          await wait(900, fast);
        } },
      { text: '第五步，验证升华。101 乘 50 等于 5050。再用平均数检查：平均数是 50.5，50.5 乘 100 也是 5050，答案正确。',
        async enter(fast) {
          var c2 = scene.querySelector('#ws-c2'), c3 = scene.querySelector('#ws-c3'), c4 = scene.querySelector('#ws-c4');
          if (c2) { c2.setAttribute('fill', C.blueB); c2.setAttribute('stroke', '#bfdbfe'); }
          if (c3) { c3.setAttribute('fill', C.blueB); c3.setAttribute('stroke', '#bfdbfe'); }
          if (c4) { c4.setAttribute('fill', C.greenB); c4.setAttribute('stroke', C.green); }
          label('ws-note2', 400, 290, '⑤ 101 × 50 = 5050', { 'font-size': 30, fill: C.green });
          label('ws-n3', 400, 328, '另解：平均数 50.5 × 100 = 5050 ✓ 两种方法互相验证', { 'font-size': 17, fill: C.sub });
          await wait(900, fast);
        } },
      { text: '韦神五步法：读得慢，想得清，写得简，必检验。记住这四句话，下次做难题也一步不慌。',
        async enter(fast) {
          add(resultCard('1 + 2 + 3 + … + 100 = 5050', '读得慢 · 想得清 · 写得简 · 必检验', 352), fast);
          if (!fast) await wait(500, false);
        } }
    ]
  };

  /* ---------------- 9. 速算 · 加减巧算 ---------------- */
  E['suan-add'] = {
    title: '加减巧算 · 凑整与基准数',
    sub: '多加要减、多减要加；几个数都接近同一个数，就选它当基准',
    badge: '数学 · 3 年级 · 速算技巧',
    stage: '小学', group: '速算技巧',
    question: '① 298 + 357 = ?　② 83 + 78 + 82 + 79 + 81 = ?',
    steps: [
      { text: '第一题：298 加 357。看到 298，马上想到它离 300 只差 2——凑整就好算了。',
        async enter(fast) {
          label('sa-eq1', 400, 86, '298 + 357 = ?', { 'font-size': 34 });
          add(el('g', null, [
            rect(250, 146, 130, 46, { fill: C.orangeB, stroke: C.orange }),
            text('+', 400, 176, { 'font-size': 26, fill: C.sub }),
            rect(420, 146, 130, 46, { fill: C.blueB, stroke: C.blue })
          ]), fast);
          label('sa-b1', 315, 176, '298', { 'font-size': 22, fill: C.orange });
          label('sa-b2', 485, 176, '357', { 'font-size': 22, fill: C.blue });
          label('sa-tag0', 400, 226, '298 接近 300：多加了 2，要减回来', { 'font-size': 18, fill: '#b45309' });
          await wait(700, fast);
        } },
      { text: '把 298 换成 300，多加的 2 再减掉：300 加 357 等于 657，657 减 2 等于 655。',
        async enter(fast) {
          label('sa-eq1', 400, 86, '298 + 357 = 300 + 357 − 2', { 'font-size': 28 });
          label('sa-b1', 315, 176, '300', { 'font-size': 22, fill: C.green });
          label('sa-tag0', 400, 226, '多加要减：凑整多加了几，最后就减几 ✓', { 'font-size': 18, fill: C.green });
          label('sa-r1', 400, 262, '= 657 − 2 = 655', { 'font-size': 24, fill: C.green });
          await wait(800, fast);
        } },
      { text: '第二题：83、78、82、79、81。这五个数都接近 80，就选 80 当基准数，5 个 80 是 400，再看每个数多了还是少了。',
        async enter(fast) {
          add(wipe(30, 274, 740, 186), fast);
          label('sa-eq2', 400, 300, '83 + 78 + 82 + 79 + 81 = ?', { 'font-size': 28 });
          var nums = ['83', '78', '82', '79', '81'], dev = ['+3', '−2', '+2', '−1', '+1'];
          [200, 290, 380, 470, 560].forEach(function (cx, i) {
            add(el('g', null, [
              rect(cx - 36, 314, 72, 44, { fill: C.blueB, stroke: C.blue, rx: 10 }),
              text(nums[i], cx, 344, { 'font-size': 21 })
            ]), fast, fast ? 0 : i * 0.08);
            add(text(dev[i], cx, 380, { 'font-size': 17, fill: C.orange }), fast, fast ? 0 : 0.5 + i * 0.06);
          });
          label('sa-base', 400, 408, '基准数 80：5 × 80 = 400', { 'font-size': 18, fill: C.sub });
          await wait(900, fast);
        } },
      { text: '把偏差加起来：加 3、减 2、加 2、减 1、加 1，正好抵消得只剩加 3。400 加 3 等于 403。',
        async enter(fast) {
          label('sa-base', 400, 408, '偏差和：+3 − 2 + 2 − 1 + 1 = +3 → 400 + 3 = 403 ✓', { 'font-size': 18, fill: C.green });
          await wait(800, fast);
        } },
      { text: '记住口诀：多加要减，多减要加；几个数都接近同一个数，就找基准数，只算偏差。',
        async enter(fast) {
          add(el('g', null, [
            rect(70, 420, 660, 36, { fill: C.greenB, stroke: C.green, rx: 12 }),
            text('口诀：多加要减，多减要加；找基准，算偏差', 400, 444, { 'font-size': 17, fill: '#047857' })
          ]), fast);
          if (!fast) await wait(500, false);
        } }
    ]
  };

  /* ---------------- 10. 速算 · 减法巧算 ---------------- */
  E['suan-sub'] = {
    title: '减法巧算 · 多减要加与连减',
    sub: '减数接近整百：先减整、再加回；连续减：合起来一起减',
    badge: '数学 · 3 年级 · 速算技巧',
    stage: '小学', group: '速算技巧',
    question: '① 234 − 98 = ?　② 200 − 137 − 63 = ?',
    steps: [
      { text: '第一题：234 减 98。98 离 100 只差 2，先减 100 试试。',
        async enter(fast) {
          label('ss-eq1', 400, 86, '234 − 98 = ?', { 'font-size': 34 });
          add(el('g', null, [
            rect(250, 142, 130, 46, { fill: C.blueB, stroke: C.blue }),
            text('−', 400, 172, { 'font-size': 28, fill: C.sub }),
            rect(420, 142, 130, 46, { fill: C.orangeB, stroke: C.orange })
          ]), fast);
          label('ss-b1', 315, 172, '234', { 'font-size': 22, fill: C.blue });
          label('ss-b2', 485, 172, '98', { 'font-size': 22, fill: C.orange });
          label('ss-n1', 400, 222, '98 接近 100：减 100 比减 98 多减了 2', { 'font-size': 19, fill: '#b45309' });
          await wait(700, fast);
        } },
      { text: '234 减 100 等于 134。刚才多减了 2，就要加回来：134 加 2 等于 136。这就是“多减要加”。',
        async enter(fast) {
          label('ss-eq1', 400, 86, '234 − 98 = 234 − 100 + 2', { 'font-size': 28 });
          label('ss-b2', 485, 172, '100', { 'font-size': 22, fill: C.green });
          label('ss-n1', 400, 222, '多减了 2 → 要加回来 2 ✓', { 'font-size': 19, fill: C.green });
          label('ss-r1', 400, 264, '= 134 + 2 = 136 ✓', { 'font-size': 24, fill: C.green });
          await wait(800, fast);
        } },
      { text: '第二题：200 减 137 再减 63。先看看 137 加 63——正好凑成 200！',
        async enter(fast) {
          add(wipe(30, 272, 740, 188), fast);
          label('ss-eq2', 400, 300, '200 − 137 − 63 = ?', { 'font-size': 30 });
          label('ss-n2', 400, 340, '137 + 63 = 200（正好凑成 200！）', { 'font-size': 20, fill: '#b45309' });
          await wait(700, fast);
        } },
      { text: '连续减两个数，等于减它们的和：200 减 137 加 63 的和，就是 200 减 200，等于 0。',
        async enter(fast) {
          label('ss-eq2', 400, 300, '200 − (137 + 63)', { 'font-size': 30 });
          label('ss-n2', 400, 340, '= 200 − 200 = 0 ✓（连续减，合起来减）', { 'font-size': 22, fill: C.green });
          await wait(800, fast);
        } },
      { text: '口诀：多加要减，多减要加；连续减两个数，就把它们合起来一起减。',
        async enter(fast) {
          add(el('g', null, [
            rect(60, 396, 680, 44, { fill: C.greenB, stroke: C.green, rx: 12 }),
            text('口诀：多加要减，多减要加；连续减，合起来一起减', 400, 424, { 'font-size': 17, fill: '#047857' })
          ]), fast);
          if (!fast) await wait(500, false);
        } }
    ]
  };

  /* ---------------- 11. 速算 · 乘法巧算 ---------------- */
  E['suan-mul'] = {
    title: '乘法巧算 · 拆整百与好朋友',
    sub: '99 看成 100 − 1；见 25 找 4，见 125 找 8',
    badge: '数学 · 4 年级 · 速算技巧',
    stage: '小学', group: '速算技巧',
    question: '① 99 × 36 = ?　② 25 × 7 × 4 = ?',
    steps: [
      { text: '第一题：99 乘 36。99 离 100 只差 1，把它看成 100 减 1。',
        async enter(fast) {
          label('sm-eq1', 400, 86, '99 × 36 = ?', { 'font-size': 34 });
          add(el('g', null, [
            rect(250, 142, 130, 46, { fill: C.orangeB, stroke: C.orange }),
            text('×', 400, 172, { 'font-size': 26, fill: C.sub }),
            rect(420, 142, 130, 46, { fill: C.blueB, stroke: C.blue })
          ]), fast);
          label('sm-b1', 315, 172, '99', { 'font-size': 22, fill: C.orange });
          label('sm-b2', 485, 172, '36', { 'font-size': 22, fill: C.blue });
          label('sm-tag0', 400, 224, '99 接近 100 → 看成 100 − 1', { 'font-size': 19, fill: '#b45309' });
          await wait(700, fast);
        } },
      { text: '用乘法分配：100 乘 36 等于 3600，再减掉多出来的 1 个 36，就是 3564。',
        async enter(fast) {
          label('sm-eq1', 400, 86, '99 × 36 = (100 − 1) × 36', { 'font-size': 28 });
          label('sm-tag0', 400, 224, '= 100 × 36 − 36 = 3600 − 36 = 3564 ✓', { 'font-size': 22, fill: C.green });
          label('sm-t1', 400, 262, '接近整百：先凑整，再减掉多算的部分', { 'font-size': 17, fill: C.sub });
          await wait(800, fast);
        } },
      { text: '第二题：25 乘 7 乘 4。看到 25，马上找 4——25 乘 4 等于 100，它们是好朋友。',
        async enter(fast) {
          add(wipe(30, 272, 740, 188), fast);
          label('sm-eq2', 400, 304, '25 × 7 × 4 = ?', { 'font-size': 30 });
          var nums = ['25', '7', '4'];
          [240, 400, 560].forEach(function (cx, i) {
            add(el('g', null, [
              rect(cx - 42, 322, 84, 46, { id: 'sm-c' + i, fill: i === 1 ? C.blueB : C.greenB, stroke: i === 1 ? C.blue : C.green, rx: 12 }),
              text(nums[i], cx, 353, { 'font-size': 23, fill: i === 1 ? C.ink : C.green })
            ]), fast, fast ? 0 : i * 0.1);
          });
          label('sm-n2', 400, 400, '25 和 4 是好朋友：25 × 4 = 100', { 'font-size': 20, fill: '#b45309' });
          await wait(800, fast);
        } },
      { text: '交换位置，让 25 先乘 4：25 乘 4 等于 100，100 再乘 7 等于 700。',
        async enter(fast) {
          label('sm-n2', 400, 400, '= (25 × 4) × 7 = 100 × 7 = 700 ✓', { 'font-size': 22, fill: C.green });
          await wait(800, fast);
        } },
      { text: '变式练一练：125 乘 32 乘 25。把 32 拆成 8 乘 4，125 乘 8 等于 1000，4 乘 25 等于 100，结果是十万。',
        async enter(fast) {
          label('sm-n3', 400, 438, '变式：125 × 32 × 25 = 125 × 8 × 4 × 25 = 100000', { 'font-size': 17, fill: C.sub });
          await wait(800, fast);
        } },
      { text: '口诀：见 25 找 4，见 125 找 8；99 看成 100 减 1，先凑整再调整。',
        async enter(fast) {
          add(el('g', null, [
            rect(60, 414, 680, 40, { fill: C.greenB, stroke: C.green, rx: 12 }),
            text('口诀：见 25 找 4，见 125 找 8；99 看成 100 − 1', 400, 440, { 'font-size': 17, fill: '#047857' })
          ]), fast);
          if (!fast) await wait(500, false);
        } }
    ]
  };

  /* ---------------- 12. 速算 · 除法巧算 ---------------- */
  E['suan-div'] = {
    title: '除法巧算 · 除以 25 与拆数连除',
    sub: '÷25 就先 ×4 再 ÷100；除数拆成两个数，连除更简单',
    badge: '数学 · 4 年级 · 速算技巧',
    stage: '小学', group: '速算技巧',
    question: '① 3200 ÷ 25 = ?　② 720 ÷ 24 = ?',
    steps: [
      { text: '第一题：3200 除以 25。看到 25，想到 25 乘 4 等于 100。',
        async enter(fast) {
          label('sd-eq1', 400, 86, '3200 ÷ 25 = ?', { 'font-size': 34 });
          add(el('g', null, [
            rect(160, 142, 190, 48, { fill: C.orangeB, stroke: C.orange }),
            text('→', 400, 174, { 'font-size': 30, fill: C.sub }),
            rect(450, 142, 190, 48, { fill: C.greenB, stroke: C.green })
          ]), fast);
          text('÷ 25', 255, 173, { 'font-size': 22, fill: '#b45309' });
          text('× 4，再 ÷ 100', 545, 173, { 'font-size': 20, fill: C.green });
          label('sd-n1', 400, 222, '25 × 4 = 100，所以除以 25 可以变成乘 4 再除以 100', { 'font-size': 18, fill: '#b45309' });
          await wait(700, fast);
        } },
      { text: '被除数也乘 4：3200 乘 4 等于 12800，再除以 100 等于 128。',
        async enter(fast) {
          label('sd-eq1', 400, 86, '3200 ÷ 25 = 3200 × 4 ÷ 100', { 'font-size': 28 });
          label('sd-n2', 400, 258, '= 12800 ÷ 100 = 128 ✓', { 'font-size': 26, fill: C.green });
          await wait(800, fast);
        } },
      { text: '第二题：720 除以 24。24 可以拆成 8 乘 3，连续除以它们就好算了。',
        async enter(fast) {
          add(wipe(30, 272, 740, 188), fast);
          label('sd-eq2', 400, 304, '720 ÷ 24 = ?', { 'font-size': 30 });
          label('sd-n3', 400, 344, '把 24 拆成 8 × 3，连除更简单', { 'font-size': 20, fill: '#b45309' });
          await wait(700, fast);
        } },
      { text: '720 除以 8 等于 90，90 再除以 3 等于 30。也可以想乘法：24 乘 30 等于 720。',
        async enter(fast) {
          label('sd-eq2', 400, 304, '720 ÷ 24 = 720 ÷ 8 ÷ 3 = 90 ÷ 3 = 30', { 'font-size': 25 });
          label('sd-n3', 400, 344, '= 30 ✓（拆开连除；想乘算除：24 × 30 = 720）', { 'font-size': 20, fill: C.green });
          await wait(800, fast);
        } },
      { text: '口诀：除以 25，就先乘 4 再除以 100；除数拆成两个数，连续除更简单；还可以想乘法来算除法。',
        async enter(fast) {
          add(resultCard('3200 ÷ 25 = 128　720 ÷ 24 = 30', '÷25 → ×4 再 ÷100；除数拆开连除；想乘算除', 366), fast);
          if (!fast) await wait(500, false);
        } }
    ]
  };

  /* ---------------- 13. 速算 · 分数小数巧算 ---------------- */
  E['suan-frac'] = {
    title: '分数巧算 · 借 1 与裂项',
    sub: '补上缺的那一块，整条就是 1；拆开裂项，中间全抵消',
    badge: '数学 · 5 年级 · 速算技巧',
    stage: '小学', group: '速算技巧',
    question: '① 1/2 + 1/4 + 1/8 + 1/16 = ?　② 1/(1×2) + 1/(2×3) + … + 1/(9×10) = ?',
    steps: [
      { text: '第一题：二分之一加四分之一，加八分之一，加十六分之一。看这条长条，它被平均分成了 16 格。',
        async enter(fast) {
          label('sf-eq1', 400, 68, '1/2 + 1/4 + 1/8 + 1/16 = ?', { 'font-size': 30 });
          var shades = ['#3b82f6', '#60a5fa', '#93c5fd', '#dbeafe'];
          for (var i = 0; i < 16; i++) {
            var fill = i < 8 ? shades[0] : i < 12 ? shades[1] : i < 14 ? shades[2] : i < 15 ? shades[3] : '#fde68a';
            add(el('rect', { x: 110 + i * 38, y: 96, width: 38, height: 40, fill: fill, stroke: i === 15 ? C.orange : '#fff', 'stroke-width': i === 15 ? 2.5 : 1.5 }), fast);
          }
          label('sf-l1', 262, 158, '1/2', { 'font-size': 15, fill: C.blue });
          label('sf-l2', 490, 158, '1/4', { 'font-size': 15, fill: '#2563eb' });
          label('sf-l3', 604, 158, '1/8', { 'font-size': 15, fill: '#2563eb' });
          label('sf-l4', 661, 158, '1/16', { 'font-size': 15, fill: '#2563eb' });
          label('sf-l5', 699, 158, '?', { 'font-size': 15, fill: C.orange });
          label('sf-n1', 400, 204, '最后还差 1 格 = 1/16，补上它就是整条“1”', { 'font-size': 19, fill: '#b45309' });
          await wait(900, fast);
        } },
      { text: '借 1 法：整条是 1，缺的那块是十六分之一，所以它们的和等于 1 减十六分之一，等于十六分之十五。',
        async enter(fast) {
          label('sf-l5', 699, 158, '1/16', { 'font-size': 13, fill: C.orange });
          label('sf-n2', 400, 250, '和 = 1 − 1/16 = 15/16 ✓（借 1 法）', { 'font-size': 24, fill: C.green });
          await wait(800, fast);
        } },
      { text: '第二题：1 乘 2 分之一，加 2 乘 3 分之一，一直加到 9 乘 10 分之一。找到裂项规律：它等于 1 减二分之一，二乘三分之一等于二分之一减三分之一。',
        async enter(fast) {
          label('sf-q2', 400, 304, '1/(1×2) + 1/(2×3) + … + 1/(9×10) = ?', { 'font-size': 23 });
          label('sf-n3', 400, 342, '裂项：1/(1×2) = 1 − 1/2　1/(2×3) = 1/2 − 1/3', { 'font-size': 18, fill: '#b45309' });
          await wait(900, fast);
        } },
      { text: '拆开以后，中间的减二分之一、加二分之一全部抵消，只剩下头一个 1 和尾一个负十分之一：1 减十分之一等于十分之九。',
        async enter(fast) {
          label('sf-n4', 400, 384, '原式 = 1 − 1/10 = 9/10 ✓（中间全部抵消）', { 'font-size': 22, fill: C.green });
          await wait(800, fast);
        } },
      { text: '口诀：分数求和，可以先借 1 看整条；分母是相邻两数相乘，就裂项，中间消掉、首尾留下。',
        async enter(fast) {
          add(el('g', null, [
            rect(70, 352, 660, 92, { fill: C.greenB, stroke: C.green, 'stroke-width': 3, rx: 16 }),
            text('答案：① 15/16　② 9/10', 400, 388, { 'font-size': 24, fill: '#047857' }),
            text('口诀：借 1 看整条；裂项消中间，首尾留下来', 400, 422, { 'font-size': 17, fill: '#065f46' })
          ]), fast);
          if (!fast) await wait(500, false);
        } }
    ]
  };

  /* __MORE__ */
})();
