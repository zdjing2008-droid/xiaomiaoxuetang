/* =========================================================
   小苗学堂 · 18 节动画微课独立静态页生成器
   用法：node tools/seo/build-lessons.mjs
   输入：
     assets/js/animation.js  （经典母题 5 节：title/sub/badge/stage/question）
     assets/js/lessons-extra.js（思维方法 9 节 + 速算技巧 4 节 = 13 节，group 字段齐全）
     data/voice-scripts.js   （每步讲解第一句，用于“动画会怎么讲”提纲）
   输出：
     pages/lessons/<key>.html（18 个独立 SEO 页，含 meta / OG / JSON-LD / 内链 / 转化 CTA）
     pages/lessons.html      （全部课程目录页）
     sitemap.xml、robots.txt
   上线前：把 tools/seo/site.config.json 的 origin 改成你的正式域名后重新运行本脚本
   ========================================================= */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..', '..');
const require = createRequire(import.meta.url);

const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'site.config.json'), 'utf8'));
const ORIGIN = String(cfg.origin || '').replace(/\/+$/, '');
const SITE_NAME = cfg.siteName || '小苗学堂';
const TODAY = new Date().toISOString().slice(0, 10);

const { VOICE_LINES } = require(path.join(ROOT, 'data', 'voice-scripts.js'));

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
function escAttr(s) { return esc(s).replace(/'/g, '&#39;'); }

function pickFields(body) {
  const f = (name) => {
    const m = body.match(new RegExp(name + ":\\s*'((?:[^'\\\\]|\\\\.)*)'"));
    return m ? m[1].replace(/\\'/g, "'") : '';
  };
  return { title: f('title'), sub: f('sub'), badge: f('badge'), stage: f('stage'), group: f('group'), question: f('question') };
}

/* ---------- 1. 读取 18 节 meta ---------- */
const lessons = [];

// 经典母题（animation.js）
{
  const src = fs.readFileSync(path.join(ROOT, 'assets/js/animation.js'), 'utf8');
  for (const key of ['chicken', 'meet', 'sumdiff', 'equation', 'sequence']) {
    const re = new RegExp('const\\s+' + key + '\\s*=\\s*\\{([\\s\\S]*?)steps:\\s*\\[');
    const m = src.match(re);
    if (!m) { console.warn('[warn] animation.js 未找到 ' + key); continue; }
    const meta = pickFields(m[1]);
    if (!meta.group) meta.group = '经典母题';
    lessons.push({ key, ...meta });
  }
}

// 思维方法 + 速算技巧（lessons-extra.js）
{
  const src = fs.readFileSync(path.join(ROOT, 'assets/js/lessons-extra.js'), 'utf8');
  const re = /E(?:\.([A-Za-z0-9_-]+)|\[\s*'([A-Za-z0-9_-]+)'\s*\])\s*=\s*\{([\s\S]*?)\n\s*steps:\s*\[/g;
  let m;
  while ((m = re.exec(src))) {
    const key = m[1] || m[2];
    const meta = pickFields(m[3]);
    if (!meta.title) continue;
    lessons.push({ key, ...meta });
  }
}

if (lessons.length !== 18) {
  console.warn('[warn] 期望 18 节课程，实际解析到 ' + lessons.length + ' 节');
}

/* ---------- 2. 每步讲解提纲 ---------- */
function stepSummary(key) {
  const steps = VOICE_LINES && VOICE_LINES[key];
  if (!Array.isArray(steps) || !steps.length) return [];
  const out = [];
  for (const lines of steps) {
    if (!Array.isArray(lines)) continue;
    const teacher = lines.filter((l) => (l.who || 'teacher') === 'teacher');
    const t = (teacher[0] || lines[0] || {}).text || '';
    let s = String(t).replace(/\s+/g, ' ').trim();
    if (s.length > 96) s = s.slice(0, 94) + '……';
    if (s) out.push(s);
  }
  return out;
}

/* ---------- 3. 模板 ---------- */
const GROUP_DESC = {
  '经典母题': '经典母题动画',
  '思维方法': '数学思维方法',
  '速算技巧': '速算技巧动画'
};

function relatedOf(lesson) {
  return lessons.filter((l) => l.key !== lesson.key && l.group === lesson.group).slice(0, 6);
}

function lessonPage(l) {
  const steps = stepSummary(l.key);
  const stepCount = steps.length || 3;
  const mins = Math.max(2, Math.round(stepCount * 0.6));
  const url = ORIGIN + '/pages/lessons/' + l.key + '.html';
  const pageTitle = `${l.title}｜${GROUP_DESC[l.group] || l.group} · ${SITE_NAME}`;
  const desc = `${l.title}：${l.sub}。${l.badge}，动画微课约 ${mins} 分钟，含例题「${l.question}」分步图解，适合小学 3–6 年级。`;
  const rel = relatedOf(l);
  const stepsHtml = steps.length
    ? `<ol class="anim-steps">${steps.map((s) => `<li><span>${esc(s)}</span></li>`).join('')}</ol>`
    : '<p class="lesson-lead">点击下方按钮，进入动画页查看完整分步讲解。</p>';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: l.title,
    description: l.sub,
    inLanguage: 'zh-CN',
    learningResourceType: '动画微课',
    educationalLevel: '小学',
    typicalAgeRange: '8-13',
    timeRequired: 'PT' + mins + 'M',
    url,
    isPartOf: { '@type': 'Course', name: SITE_NAME + ' · 数学思维与速算动画微课', provider: { '@type': 'Organization', name: SITE_NAME } },
    teaches: [l.group, l.badge].filter(Boolean),
    abstract: l.question
  };
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: '首页', item: ORIGIN + '/' },
      { '@type': 'ListItem', position: 2, name: '动画微课', item: ORIGIN + '/pages/animation.html' },
      { '@type': 'ListItem', position: 3, name: l.title, item: url }
    ]
  };

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(pageTitle)}</title>
  <meta name="description" content="${escAttr(desc)}">
  <meta name="keywords" content="${escAttr(l.title)},${escAttr(l.group)},${escAttr(l.badge)},小学数学,动画微课,${escAttr(SITE_NAME)}">
  <meta name="robots" content="index,follow">
  <link rel="canonical" href="${escAttr(url)}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${escAttr(pageTitle)}">
  <meta property="og:description" content="${escAttr(l.sub)}">
  <meta property="og:url" content="${escAttr(url)}">
  <meta property="og:site_name" content="${escAttr(SITE_NAME)}">
  <link rel="stylesheet" href="../../assets/css/style.css">
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <script type="application/ld+json">${JSON.stringify(breadcrumb)}</script>
</head>
<body data-base="../../" data-page="animation">
  <div id="site-header"></div>

  <main>
    <section class="section" style="padding-top:34px;">
      <div class="wrap">
        <article class="lesson-article">
          <a class="back-link" href="../lessons.html">← 全部 ${lessons.length} 节动画微课</a>
          <div class="lesson-meta">
            <span class="chip">${esc(l.badge)}</span>
            <span class="chip">${esc(l.group)}</span>
            <span class="chip">约 ${mins} 分钟</span>
          </div>
          <h1>${esc(l.title)}</h1>
          <p class="lesson-lead">${esc(l.sub)}</p>

          <div class="question-box">
            <div class="q-label">本节例题 / 母题</div>
            <p>${esc(l.question)}</p>
          </div>

          <div class="cta-box" style="margin-top:18px;">
            <h3>用动画把这道题“画”出来</h3>
            <p>分步动画 + 逐句讲解，可以单步暂停、重播，也可以先自己想一想再看下一步。</p>
            <div class="btns">
              <a class="btn btn-primary" href="../animation.html?lesson=${escAttr(l.key)}" data-cta="lesson_play" data-detail="${escAttr(l.key)}">播放本节动画 →</a>
              <a class="btn btn-ghost" href="../practice.html" data-cta="lesson_to_practice" data-detail="${escAttr(l.key)}">去做练习</a>
            </div>
          </div>

          <h2 style="font-size:21px;margin:26px 0 10px;">动画会怎么讲</h2>
          <p class="lesson-lead">一共 ${stepCount} 步，每一步只讲清一个小问题：</p>
          ${stepsHtml}

          <h2 style="font-size:21px;margin:28px 0 10px;">看完这一节，孩子能学到</h2>
          <ul class="offer-list">
            <li><span>读懂「${esc(l.title)}」这类题的题意，知道先问什么、再算什么；</span></li>
            <li><span>${esc(l.sub)}；</span></li>
            <li><span>能独立复述解题步骤，并尝试完成本节例题：${esc(l.question)}</span></li>
          </ul>

          <div class="cta-box">
            <h3>需要可打印的讲义？</h3>
            <p>先免费看《数学思维·打印讲义》2 页样张（在线可打印）；也可以直接看 9.9 元体验包：1 个专题 6 步动画精讲 + 8 页完整讲义 + 10 道分层练习。</p>
            <div class="btns">
              <a class="btn btn-amber" href="../free.html" data-cta="lesson_free_lesson" data-detail="${escAttr(l.key)}">免费看讲义样张</a>
              <a class="btn btn-primary" href="../trial.html" data-cta="lesson_trial" data-detail="${escAttr(l.key)}">9.9 元体验包详情</a>
            </div>
          </div>

          ${rel.length ? `<h2 style="font-size:21px;margin:28px 0 10px;">同一系列的其它课程</h2>
          <div class="lesson-related">${rel.map((r) => `<a href="lessons/${r.key}.html">${esc(r.title)}</a>`).join('')}</div>` : ''}

          <p style="margin-top:26px;"><a class="back-link" href="../animation.html" data-cta="lesson_all_animation">查看全部动画微课 →</a></p>
        </article>
      </div>
    </section>
  </main>

  <div id="site-footer"></div>

  <script src="../../assets/js/site-config.js"></script>
  <script src="../../assets/js/analytics.js"></script>
  <script src="../../assets/js/main.js"></script>
</body>
</html>
`;
}

function lessonsIndexPage() {
  const groups = [];
  for (const l of lessons) {
    let g = groups.find((x) => x.name === l.group);
    if (!g) { g = { name: l.group, items: [] }; groups.push(g); }
    g.items.push(l);
  }
  const title = `全部 ${lessons.length} 节数学思维与速算动画微课 · ${SITE_NAME}`;
  const desc = `小苗学堂 ${lessons.length} 节动画微课目录：${groups.map((g) => g.name + '（' + g.items.length + ' 节）').join('、')}。每节配例题、分步动画与讲解提纲，适合小学 3–6 年级。`;
  const url = ORIGIN + '/pages/lessons.html';
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${escAttr(desc)}">
  <meta name="robots" content="index,follow">
  <link rel="canonical" href="${escAttr(url)}">
  <link rel="stylesheet" href="../assets/css/style.css">
</head>
<body data-base="../" data-page="animation">
  <div id="site-header"></div>

  <main>
    <section class="section">
      <div class="wrap">
        <div class="section-head">
          <span class="eyebrow">动画微课目录</span>
          <h1 style="font-size:30px;margin:6px 0 8px;">全部 ${lessons.length} 节：数学思维 · 速算技巧 · 经典母题</h1>
          <p>每节 2–5 分钟，用图形把“为什么”讲清楚。点进任意一节可看例题与讲解提纲，再进入动画页播放。</p>
        </div>
        ${groups.map((g) => `
        <h2 style="font-size:21px;margin:26px 0 12px;">${esc(g.name)}（${g.items.length} 节）</h2>
        <div class="toc-list">
          ${g.items.map((l) => `<a href="lessons/${l.key}.html" data-cta="toc_lesson" data-detail="${escAttr(l.key)}">${esc(l.title)}<small>${esc(l.badge)} · ${esc(l.sub)}</small></a>`).join('\n          ')}
        </div>`).join('')}
        <div class="cta-box" style="margin-top:30px;">
          <h3>想要可打印的讲义和练习？</h3>
          <p>先免费看一份《数学思维·打印讲义》样张，或者看看 9.9 元体验包。</p>
          <div class="btns">
            <a class="btn btn-amber" href="free.html" data-cta="toc_free_lesson">免费看讲义样张</a>
            <a class="btn btn-primary" href="trial.html" data-cta="toc_trial">9.9 元体验包详情</a>
          </div>
        </div>
      </div>
    </section>
  </main>

  <div id="site-footer"></div>

  <script src="../assets/js/site-config.js"></script>
  <script src="../assets/js/analytics.js"></script>
  <script src="../assets/js/main.js"></script>
</body>
</html>
`;
}

function sitemap() {
  const urls = [
    ['/', '1.0', 'weekly'],
    ['/pages/lessons.html', '0.9', 'weekly'],
    ...lessons.map((l) => ['/pages/lessons/' + l.key + '.html', '0.8', 'monthly']),
    ['/pages/animation.html', '0.8', 'monthly'],
    ['/pages/practice.html', '0.7', 'monthly'],
    ['/pages/resources.html', '0.7', 'weekly'],
    ['/pages/trial.html', '0.7', 'monthly'],
    ['/pages/free.html', '0.7', 'monthly'],
    ['/pages/handout-sample.html', '0.7', 'monthly'],
    ['/pages/about.html', '0.4', 'monthly'],
    ['/pages/privacy.html', '0.2', 'yearly'],
    ['/pages/disclaimer.html', '0.2', 'yearly'],
    ['/pages/copyright.html', '0.2', 'yearly']
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([p, pr, cf]) => `  <url>
    <loc>${escAttr(ORIGIN + p)}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${cf}</changefreq>
    <priority>${pr}</priority>
  </url>`).join('\n')}
</urlset>
`;
}

const robotsTxt = `User-agent: *
Allow: /
Disallow: /tools/
Disallow: /docs/

Sitemap: ${ORIGIN}/sitemap.xml
`;

/* ---------- 4. 写文件 ---------- */
const outDir = path.join(ROOT, 'pages', 'lessons');
fs.mkdirSync(outDir, { recursive: true });
for (const l of lessons) {
  fs.writeFileSync(path.join(outDir, l.key + '.html'), lessonPage(l), 'utf8');
}
fs.writeFileSync(path.join(ROOT, 'pages', 'lessons.html'), lessonsIndexPage(), 'utf8');
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap(), 'utf8');
fs.writeFileSync(path.join(ROOT, 'robots.txt'), robotsTxt, 'utf8');

console.log(`[ok] 生成 ${lessons.length} 个课程页 + lessons.html + sitemap.xml + robots.txt`);
console.log('     课程：' + lessons.map((l) => `${l.key}(${l.group})`).join(', '));
console.log('     站点 origin：' + ORIGIN + '（如为占位域名，请修改 tools/seo/site.config.json 后重跑）');
