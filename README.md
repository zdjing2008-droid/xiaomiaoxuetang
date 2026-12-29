# 小苗学堂 · 小学 · 初中 · 高中 学习成长站

把从**小学到高中（K-12）**的优质免费学习资源分学段、分学科整理好，用「分层练习 + 母题动画讲解（图形法）」帮学生看懂思路、轻松进步。

## 线上地址

**https://zdjing2008-droid.github.io/xiaomiaoxuetang/** （GitHub Pages 自动托管，推送 `main` 后 1–2 分钟生效）

日常发布一条命令：`node tools/publish.mjs "改了什么"`。部署、填开关、绑域名、回滚等完整说明见 [`docs/部署上线指南.md`](docs/部署上线指南.md)。

## 快速开始

纯静态站点，无需安装依赖、无需后端。

- **方式一**：直接双击 `index.html`，用浏览器（Chrome / Edge / Safari / Firefox）打开。
- **方式二**：在本目录启动静态服务器（推荐，外链与埋点调试更佳）：
  ```powershell
  node tools/serve.mjs 8080      # 项目自带零依赖静态服务器（推荐）
  # 或 python -m http.server 8080
  # 或 npx serve .
  ```
  然后访问 http://localhost:8080

> 说明：站点框架与内置题库/动画离线可用；「资源导航」外链需联网访问。

## 学段结构

| 学段 | 年级 | 学科 |
|---|---|---|
| 小学 | 1–6 | 语文·数学·英语·科学·素质 |
| 初中 | 初一–初三 | 语数英 + 物理·化学·生物·历史·地理·道德与法治 |
| 高中 | 高一–高三 | 语数英 + 物理·化学·生物·历史·地理·思想政治 |

资源导航、练习中心均按「学段 → 学科 → 年级」联动；母题动画按学段分组展示。

## 目录结构

```
小学学习网站/
├─ index.html                 首页（含学段入口）
├─ sitemap.xml / robots.txt    SEO 产物（由生成脚本输出，替换正式域名后重跑）
├─ pages/
│  ├─ resources.html          资源导航（学段/学科/年级/类型筛选 + 搜索 + 收藏）
│  ├─ practice.html           练习中心（题库/口算/错题本，按学段联动）
│  ├─ animation.html          思维方法 / 速算 / 母题动画（共 18 节，含分组列表）
│  ├─ lessons.html            动画微课目录（18 节，SEO 静态页）
│  ├─ lessons/<id>.html       18 节独立 SEO 落地页（自动生成，勿手改）
│  ├─ free.html               免费看《数学思维·打印讲义》样张（说明页）
│  ├─ handout-sample.html     免费 2 页样张（在线可打印，A4 黑白友好）
│  ├─ trial.html              9.9 元体验包 / 打印资料包落地页
│  ├─ privacy.html            隐私政策
│  ├─ disclaimer.html         免责声明
│  ├─ copyright.html          版权声明
│  └─ about.html              使用指南 / 审核机制 / 隐私
├─ assets/
│  ├─ css/style.css
│  ├─ img/                    favicon.svg、lead-qr-placeholder.svg（二维码占位图）
│  └─ js/  main.js / resources.js / practice.js / animation.js / lessons-extra.js
│          site-config.js（站点/价格/购买链接配置）· analytics.js（埋点）· offer.js（体验包页交互）
├─ data/
│  ├─ resources.js            结构化资源库（含 stage 字段）
│  └─ problems.js             结构化题库（小学/初中/高中）
├─ tools/
│  ├─ serve.mjs               本地预览静态服务器
│  ├─ seo/site.config.json    站点域名与 SEO 配置（上线前必改 origin）
│  └─ seo/build-lessons.mjs   生成 18 节课程页 + lessons.html + sitemap + robots
└─ docs/产品方案.md            完整产品方案（含第 15 章 K-12 学段细化）
```

## 功能一览

- **资源导航**：学段 / 学科 / 年级 / 类型多维筛选 + 搜索 + 收藏（本地）；跨学段通用资源自动出现在各学段。
- **练习中心**：切换小学/初中/高中，学科年级联动；即时判分 + 解析 + 自动错题本；口算速算计时挑战。
- **母题动画**：共 18 节图形法动画——经典母题（鸡兔同笼、相遇问题、和差问题、等式代换、数列求和）、思维方法（有序思考、转化、逆向、等量代换、一一对应、最坏情况、空间想象、韦神五步法）、速算技巧（加减凑整与基准数、减法巧算、乘法拆整百与好朋友、除法巧算、分数借 1 与裂项）；左侧列表按「经典母题 / 思维方法 / 速算技巧」分组；支持播放/暂停、单步、重播、语音朗读（云端 mp3 + 逐字卡拉OK字幕）。
- **使用指南**：学生/家长用法、资源采集与审核机制、隐私说明。

## 技术说明

- 原生 HTML/CSS/JavaScript，零第三方依赖。
- 交互动画：SVG + 声明式“分步脚本”引擎 + JS 补间（详见 `docs/产品方案.md` 第 8 章与第 15 章）。
- 学习数据（收藏/错题本）保存在浏览器 localStorage，不上传服务器。

## 语音讲解（P1：神经 TTS 预生成 + 字幕同步）

母题讲解的声音分两层，**有音频优先、无音频自动回退**，保证任何环境都有声音：

1. **神经 TTS 预生成（已生成 61 段 mp3，开箱有声）**：把 `data/voice-scripts.js` 的结构化情感脚本 → 合成 mp3（双角色神经音色：老师 `zh-CN-XiaoxiaoNeural` / 豆豆 `zh-CN-YunxiaNeural`）：
   ```powershell
   # 零 Key 方案（默认，推荐；需 python + pip install edge-tts）
   node tools/tts/generate-audio.mjs
   # 或只验证结构、不合成音频
   node tools/tts/generate-audio.mjs --dry-run
   # 可选：Azure 官方通道（需 Key/Region）
   node tools/tts/generate-audio.mjs --provider=azure
   ```
   产物：`assets/audio/manifest.js|json` + 逐句 `mp3`（`manifest.audioReady=true`，前端自动优先播放音频）。
   详见 `tools/tts/README.md`。
2. **Web Speech 回退（零成本）**：若某母题缺少 mp3 或音频加载失败，前端自动回退到浏览器 Web Speech 朗读（神经音色优选 + 分句情感韵律 + 双角色 pitch/rate）。

> 动画页右上「🔊 朗读：开/关」控制语音；开启后按句播放并高亮字幕（卡拉OK式）。用 Edge 浏览器可获得更自然的中文神经音色。**切勿把 TTS Key 提交到仓库（已在 .gitignore 排除 `tools/tts/config.json`）。**

**P2 骨架（双角色 · 音效 · 卡拉OK · LLM 润色）**
- **双角色**：台词标注 `who: teacher|doudou`，云端音色分别为 `zh-CN-XiaoxiaoNeural` / `zh-CN-YunxiaNeural`；网页朗读按角色调整音高，字幕显示角色徽标（👩‍🏫 老师 / 🧒 豆豆）。
- **音效**：`ding / whoosh / clap / laugh` 由 `assets/js/sfx.js` 用 WebAudio 实时合成，零素材、离线可用。
- **卡拉OK字幕**：当前句逐字点亮（有 mp3 时长按 `dur`，否则按语速估算）。
- **LLM 润色**：`node tools/tts/polish-scripts.mjs --dry-run` 生成提示词；配置 `LLM_API_KEY` 后产出 `data/voice-scripts.polished.js` 供审阅（不自动覆盖）。
- **已修复**：同一步朗读被触发两次导致的“重复会话/叠音”（进入步只朗读一次 + 500ms 同一步防抖）。

## 增长基础设施（P0 改造）

- **SEO 静态页**：`node tools/seo/build-lessons.mjs` 读取 `assets/js/animation.js` + `lessons-extra.js` 的 18 节课程，生成：
  - `pages/lessons/<id>.html`（每节独立 title/description/keywords/canonical/OG + `LearningResource` 与 `BreadcrumbList` JSON-LD）
  - `pages/lessons.html`（微课目录）、`sitemap.xml`、`robots.txt`
  - 上线前先把 `tools/seo/site.config.json` 的 `origin` 从占位域名改成正式域名，再重跑本脚本。
- **统计埋点**（`assets/js/analytics.js`，零依赖；未配置上报目标时只记在本地，不发任何网络请求）：
  - 事件：`page_view` / `cta_click` / `lesson_start` / `lesson_complete` / `practice_start` / `practice_done` / `lead`
  - 页面元素加 `data-cta="id"` + `data-detail="说明"` 即自动记录点击；课程播放/练习开始与完成已在 `animation.js`、`practice.js` 内埋点
  - 调试：浏览器控制台执行 `window.__miaoEvents` 或 `MiaoTrack.all()` 查看事件
  - 上报目标（可选）：在 `assets/js/site-config.js` 的 `analytics` 中填 `baiduHmId`（百度统计）/ `ga4Id`（GA4）/ `endpoint`（自建接口）；体验包价格/购买链接也在该文件统一维护
- **转化路径**：首页与页头 CTA → `pages/free.html` → `pages/handout-sample.html`（2 页免费样张，打开即看/直接打印，无需加微信、无需注册）→ `pages/trial.html`（9.9 元体验包落地页，`buyTrialUrl` 填第三方平台购买链接，改价/改文案集中在 `site-config.js`）。付费完整讲义源文件放在本地 `deliverables/`（已 gitignore，不随站点公开）
- **合规页**：`privacy.html` / `disclaimer.html` / `copyright.html`，已接入全站页脚；上线 ICP 备案后请把备案号补进 `site-config.js`（如启用）。

## 隐私

不收集个人身份信息；学习数据（收藏、错题本）仅存于本地浏览器。埋点默认只写入本地内存，仅在站点管理员于 `site-config.js` 主动配置第三方统计/接口后才会上报。外部资源版权归原作者所有，本站仅作导航。

---

更多设计与落地方案见 **`docs/产品方案.md`**。

增长、竞品对标与变现落地见 **`docs/增长与商业化方案.md`**（对标 / 定位 / 变现路径 / 30-60-90 天计划）。
