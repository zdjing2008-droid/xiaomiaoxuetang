#!/usr/bin/env node
/* =========================================================
   小苗学堂 · LLM 润色/扩写讲解脚本（P2 骨架）
   作用：把 data/voice-scripts.js 的「老师/豆豆」脚本喂给 LLM，
         让它润色得更幽默、更像对话、并补充情绪与音效建议；
         结果写入 data/voice-scripts.polished.js（不自动覆盖原脚本，人工审阅后自行替换）。

   用法：
     node tools/tts/polish-scripts.mjs --dry-run     # 只生成 prompt 到 tools/tts/polish-prompt.md
     setx LLM_API_KEY  "sk-..."                     # 或 OPENAI_API_KEY / DEEPSEEK_API_KEY
     setx LLM_BASE_URL "https://api.openai.com/v1"  # 可兼容 DeepSeek 等
     setx LLM_MODEL    "gpt-4o-mini"                # 模型名
     node tools/tts/polish-scripts.mjs               # 调用模型并产出 .polished.js
   安全：Key 仅从环境变量读取，不写入仓库、不打印。
   ========================================================= */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..', '..');
const require = createRequire(import.meta.url);

const arg = (name, dft) => {
  const hit = process.argv.find((a) => a === '--' + name || a.startsWith('--' + name + '='));
  if (!hit) return dft;
  if (hit.includes('=')) return hit.split('=').slice(1).join('=');
  return process.argv[process.argv.indexOf(hit) + 1] ?? dft;
};
const hasFlag = (name) => process.argv.includes('--' + name);

const { VOICE_LINES, ROLES } = require(path.join(ROOT, 'data', 'voice-scripts.js'));
const DRY = hasFlag('dry-run');

const ALLOWED_STYLE = ['normal', 'cheerful', 'questioning', 'emphasis', 'gentle', 'playful'];
const ALLOWED_SFX = ['ding', 'whoosh', 'clap', 'laugh'];
const ALLOWED_WHO = ['teacher', 'doudou'];

const prompt = [
  '你是少儿数学科普短视频的文案导演。下面是一部小学/初中数学「母题讲解」的分步脚本，',
  '每步的台词由两位角色共同完成：teacher（老师，亲切专业）与 doudou（豆豆，好奇的小学生）。',
  '',
  '请对脚本进行润色与扩写，要求：',
  '1. 保持原有解题步骤与知识准确性，不改变数学结论；',
  '2. 语言更口语、幽默、有画面感，适当加入豆豆的“哇/咦/等等/让我试试”类反应，形成一问一答的对话感；',
  '3. 每步 2~4 行；每行都必须标注 who（teacher 或 doudou）与 style（' + ALLOWED_STYLE.join(' / ') + '）；',
  '4. 关键步骤可选加 sfx（' + ALLOWED_SFX.join(' / ') + '），非必要不要滥用；',
  '5. 每行文本尽量 ≤ 38 个字，适合朗读与字幕；不要出现表情符号；',
  '6. 只输出 JSON，不要任何解释文字或 Markdown 代码块。',
  '',
  '输出 JSON 结构（与输入一致）：{ "lessonId": [ [ { who, style, text, sfx? }, ... ], ... ] }',
  '',
  '【原脚本】',
  JSON.stringify(VOICE_LINES),
].join('\n');

if (DRY) {
  const out = path.join(__dirname, 'polish-prompt.md');
  fs.writeFileSync(out, prompt, 'utf8');
  console.log('已生成润色提示词：' + out);
  console.log('提示：设置 LLM_API_KEY 后运行 node tools/tts/polish-scripts.mjs 即可调用模型。');
  process.exit(0);
}

const API_KEY = process.env.LLM_API_KEY || process.env.OPENAI_API_KEY || process.env.DEEPSEEK_API_KEY || '';
if (!API_KEY) {
  console.error('未找到 LLM_API_KEY / OPENAI_API_KEY / DEEPSEEK_API_KEY。先用 --dry-run 查看提示词，或设置环境变量后重试。');
  process.exit(1);
}
const BASE_URL = (arg('base-url', process.env.LLM_BASE_URL || 'https://api.openai.com/v1')).replace(/\/$/, '');
const MODEL = arg('model', process.env.LLM_MODEL || 'gpt-4o-mini');

function validate(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('返回不是对象');
  const out = {};
  for (const id of Object.keys(VOICE_LINES)) {
    const steps = data[id];
    if (!Array.isArray(steps)) throw new Error('缺少母题：' + id);
    out[id] = steps.map((lines, si) => {
      if (!Array.isArray(lines) || !lines.length) throw new Error(id + ' 第 ' + si + ' 步为空');
      return lines.map((ln, li) => {
        if (!ln || typeof ln.text !== 'string' || !ln.text.trim()) throw new Error(id + ' ' + si + '-' + li + ' 缺少 text');
        const who = ALLOWED_WHO.includes(ln.who) ? ln.who : 'teacher';
        const style = ALLOWED_STYLE.includes(ln.style) ? ln.style : 'normal';
        const row = { who, style, text: ln.text.trim().slice(0, 60) };
        if (ALLOWED_SFX.includes(ln.sfx)) row.sfx = ln.sfx;
        return row;
      });
    });
  }
  return out;
}

const res = await fetch(BASE_URL + '/chat/completions', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + API_KEY },
  body: JSON.stringify({
    model: MODEL,
    temperature: 0.8,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: '你是严谨的少儿数学科普文案导演，只输出 JSON。' },
      { role: 'user', content: prompt },
    ],
  }),
});
if (!res.ok) {
  console.error('模型调用失败：HTTP ' + res.status + ' ' + (await res.text()).slice(0, 300));
  process.exit(1);
}
const json = await res.json();
const content = json.choices && json.choices[0] && json.choices[0].message && json.choices[0].message.content;
let parsed;
try { parsed = JSON.parse(content); } catch (e) {
  console.error('模型返回不是合法 JSON：' + String(content).slice(0, 300));
  process.exit(1);
}
let clean;
try { clean = validate(parsed); } catch (e) { console.error('脚本校验失败：' + e.message); process.exit(1); }

const js = [
  '/* 由 tools/tts/polish-scripts.mjs 生成（LLM 润色），请人工审阅后再替换 data/voice-scripts.js */',
  '(function (root) {',
  '  const ROLES = ' + JSON.stringify(ROLES, null, 2).replace(/\n/g, '\n  ') + ';',
  '  const VOICE_LINES = ' + JSON.stringify(clean, null, 2).replace(/\n/g, '\n  ') + ';',
  "  if (typeof module !== 'undefined' && module.exports) { module.exports = { VOICE_LINES, ROLES }; }",
  '  else { root.VOICE_LINES = VOICE_LINES; root.ROLES = ROLES; }',
  "})(typeof window !== 'undefined' ? window : globalThis);",
  '',
].join('\n');
const out = path.join(ROOT, 'data', 'voice-scripts.polished.js');
fs.writeFileSync(out, js, 'utf8');
console.log('已生成：' + out + '（请审阅后手动替换 data/voice-scripts.js）');
