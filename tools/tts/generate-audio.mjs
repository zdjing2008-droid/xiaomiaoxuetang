#!/usr/bin/env node
/* =========================================================
   小苗学堂 · 母题语音 TTS 预生成工具（P1）
   作用：读取 data/voice-scripts.js 的结构化脚本 → 生成 SSML →（可选）调用云端
        神经 TTS 合成 mp3 → 输出 manifest（含每句字幕、时长、情绪）供前端同步播放。

   用法：
     # 1) 无 Key 干跑：只生成 SSML + manifest（audioReady=false），验证结构
     node tools/tts/generate-audio.mjs --dry-run

     # 2) 免费神经语音（edge-tts，无需 Key，推荐；需 python + pip install edge-tts）：
     node tools/tts/generate-audio.mjs --provider=edge

     # 3) 真实合成（Azure 神经 TTS，需 Key）：
     #    setx AZURE_SPEECH_KEY   "你的key"
     #    setx AZURE_SPEECH_REGION "eastasia"   # 或 chinaeast2 等
     node tools/tts/generate-audio.mjs --provider=azure
     #    也可 --key=xxx --region=eastasia 直接传（不推荐写进历史）

   可选参数：--lesson=chicken --voice=zh-CN-XiaoxiaoNeural --doudou-voice=zh-CN-YunxiaNeural --out=assets/audio
   双角色：每行 who=teacher(老师)|doudou(豆豆)，自动套用角色音色（见 data/voice-scripts.js 的 ROLES）
   ========================================================= */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const require = createRequire(import.meta.url);
const { VOICE_LINES, ROLES: _ROLES } = require(path.join(ROOT, 'data', 'voice-scripts.js'));
const ROLES = _ROLES || { teacher: { name: '老师', voice: 'zh-CN-XiaoxiaoNeural' } };

/* ---------- 参数解析 ---------- */
const argv = process.argv.slice(2);
const arg = (name, def) => {
  const hit = argv.find((a) => a === '--' + name || a.startsWith('--' + name + '='));
  if (!hit) return def;
  if (hit.includes('=')) return hit.split('=').slice(1).join('=');
  const i = argv.indexOf(hit); return argv[i + 1];
};
const DRY = argv.includes('--dry-run');
const PROVIDER = arg('provider', 'edge'); // edge=免费神经语音（无需 Key，推荐）| azure=官方（需 Key）
const VOICE = arg('voice', 'zh-CN-XiaoxiaoNeural');
// 双角色音色：老师沿用 --voice；豆豆用儿童音色，可用 --doudou-voice 覆盖
const TEACHER_VOICE = VOICE;
const DOUDOU_VOICE = arg('doudou-voice', (ROLES.doudou && ROLES.doudou.voice) || 'zh-CN-YunxiaNeural');
const roleVoice = (who) => (who === 'doudou' ? DOUDOU_VOICE : TEACHER_VOICE);
const OUT = path.resolve(ROOT, arg('out', 'assets/audio'));
const ONLY = arg('lesson', '');
const KEY = arg('key', process.env.AZURE_SPEECH_KEY || '');
const REGION = arg('region', process.env.AZURE_SPEECH_REGION || '');
// 可选：读取 tools/tts/config.json（本地私有，勿提交）覆盖/补充 Key 与 Region
let _K = KEY, _R = REGION;
try {
  const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
  if (cfg.azure) { _K = _K || cfg.azure.key; _R = _R || cfg.azure.region; }
} catch (e) { /* 无配置文件则忽略 */ }
const AZ_KEY = _K, AZ_REGION = _R;

const STYLE_MAP = {
  cheerful: ['cheerful', '1.6'],
  gentle: ['gentle', '1.2'],
  playful: ['cheerful', '2.0'],
};

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function buildSSML(line, voice) {
  const text = esc(line.text);
  let inner;
  if (line.style === 'emphasis') {
    inner = '<prosody rate="92%" pitch="+12%">' + text + '</prosody>';
  } else if (line.style === 'questioning') {
    inner = '<mstts:express-as style="chat" styledegree="1.2"><prosody pitch="+10%">' + text + '</prosody></mstts:express-as>';
  } else if (STYLE_MAP[line.style]) {
    const m = STYLE_MAP[line.style];
    inner = '<mstts:express-as style="' + m[0] + '" styledegree="' + m[1] + '">' + text + '</mstts:express-as>';
  } else {
    inner = text;
  }
  const tail = line.sfx ? '<break time="150ms"/>' : '';
  return '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="zh-CN">' +
    '<voice name="' + voice + '">' + inner + tail + '</voice></speak>';
}

// 中文估算：约 4.5 字/秒（含标点停顿）
function estimateDur(text) { return Math.max(0.8, Math.round((text.length / 4.5) * 10) / 10); }

// 风格 → edge-tts 的 rate/pitch（与前端 Web Speech 的 EMO/角色倍率保持一致）
const EMO = {
  normal: [1.03, 1.00], cheerful: [1.13, 1.22], questioning: [0.97, 1.30],
  gentle: [0.95, 1.00], playful: [1.13, 1.32], emphasis: [1.13, 1.22],
};
function edgeParams(line, who, role) {
  const e = EMO[line.style || 'normal'] || EMO.normal;
  const r = e[0] * (role.rate || 1), p = e[1] * (role.pitch || 1);
  const rate = (r >= 1 ? '+' : '-') + Math.round(Math.abs(r - 1) * 100) + '%';
  const hz = Math.round((p - 1) * 80);
  const pitch = (hz >= 0 ? '+' : '-') + Math.abs(hz) + 'Hz';
  return { rate, pitch };
}

async function azureSynth(ssml) {
  const url = 'https://' + AZ_REGION + '.tts.speech.microsoft.com/cognitiveservices/v1';
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': AZ_KEY,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-16khz-32kbitrate-mono-mp3',
      'User-Agent': 'miao-xuetang-tts',
    },
    body: ssml,
  });
  if (!res.ok) {
    const t = await res.text().catch(() => '');
    throw new Error('Azure TTS HTTP ' + res.status + ' ' + t.slice(0, 300));
  }
  const buf = Buffer.from(await res.arrayBuffer());
  // 16kHz 32kbps 单声道 mp3：时长 ≈ 字节数*8 / 32000
  const dur = Math.round((buf.length * 8 / 32000) * 10) / 10;
  return { buf, dur };
}

async function main() {
  if (!DRY && PROVIDER === 'azure' && (!AZ_KEY || !AZ_REGION)) {
    console.error('\n[!] provider=azure 需要 AZURE_SPEECH_KEY / AZURE_SPEECH_REGION。');
    console.error('    想免 Key 直接用神经语音：node tools/tts/generate-audio.mjs --provider=edge（或先 --dry-run）。\n');
    process.exit(2);
  }
  if (!['edge', 'azure'].includes(PROVIDER)) {
    console.error('\n[!] 未知 provider：' + PROVIDER + '（可选 edge | azure）\n');
    process.exit(2);
  }
  fs.mkdirSync(OUT, { recursive: true });
  fs.rmSync(path.join(OUT, 'ssml'), { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT, 'ssml'), { recursive: true });

  const manifest = {
    generator: 'miao-xuetang-tts',
    audioReady: false,
    provider: PROVIDER,
    voice: VOICE,
    voices: { teacher: TEACHER_VOICE, doudou: DOUDOU_VOICE },
    roles: ROLES,
    generatedAt: new Date().toISOString(),
    audioBase: 'assets/audio/',
    lessons: {},
  };

  let totalChars = 0, totalClips = 0;
  const edgeJobs = [];
  const lessonIds = ONLY ? [ONLY] : Object.keys(VOICE_LINES);
  console.log('\n=== 小苗学堂 TTS 预生成 ' + (DRY ? '(dry-run)' : '(live)') + ' ===');

  for (const lessonId of lessonIds) {
    const steps = VOICE_LINES[lessonId] || [];
    const lessonOut = path.join(OUT, lessonId);
    fs.mkdirSync(lessonOut, { recursive: true });
    fs.mkdirSync(path.join(OUT, 'ssml', lessonId), { recursive: true });
    manifest.lessons[lessonId] = [];

    for (let s = 0; s < steps.length; s++) {
      const lines = steps[s] || [];
      const stepClips = [];
      for (let l = 0; l < lines.length; l++) {
        const line = lines[l];
        totalChars += line.text.length;
        totalClips++;
        const who = line.who || 'teacher';
        const role = ROLES[who] || ROLES.teacher || { name: who, voice: VOICE };
        const ssml = buildSSML(line, roleVoice(who));
        const baseName = lessonId + '/' + s + '-' + l;
        fs.writeFileSync(path.join(OUT, 'ssml', lessonId, s + '-' + l + '.ssml'), ssml);

        const clip = {
          file: baseName + '.mp3',
          ssml: 'ssml/' + lessonId + '/' + s + '-' + l + '.ssml',
          text: line.text,
          style: line.style || 'normal',
          who,
          roleName: role.name,
        };
        if (line.sfx) clip.sfx = line.sfx;

        if (DRY) {
          clip.dur = estimateDur(line.text);
        } else if (PROVIDER === 'edge') {
          const ep = edgeParams(line, who, role);
          edgeJobs.push({ file: baseName + '.mp3', text: line.text, voice: roleVoice(who), rate: ep.rate, pitch: ep.pitch });
          clip.dur = estimateDur(line.text); // 生成后按 mp3 实际大小重算
        } else {
          process.stdout.write('  合成 ' + baseName + ' ... ');
          const { buf, dur } = await azureSynth(ssml);
          fs.writeFileSync(path.join(OUT, lessonId, s + '-' + l + '.mp3'), buf);
          clip.dur = dur;
          console.log('OK (' + dur + 's)');
          await new Promise((r) => setTimeout(r, 250)); // 轻微限流
        }
        stepClips.push(clip);
      }
      manifest.lessons[lessonId].push(stepClips);
    }
    console.log('  · ' + lessonId + '：' + steps.length + ' 步');
  }

  // edge-tts 批量合成（python 桥），按 mp3 实际字节数重算时长（edge 输出 24kHz 48kbps 单声道 mp3）
  if (!DRY && PROVIDER === 'edge' && edgeJobs.length) {
    const jobsFile = path.join(OUT, '.edge-jobs.json');
    fs.writeFileSync(jobsFile, JSON.stringify(edgeJobs));
    const py = process.env.PYTHON || 'python';
    console.log('\n调用 edge-tts（' + edgeJobs.length + ' 段）...');
    const r = spawnSync(py, [path.join(__dirname, 'edge_gen.py'), jobsFile, OUT], { stdio: 'inherit' });
    fs.rmSync(jobsFile, { force: true });
    if (r.error || r.status !== 0) {
      throw new Error('edge-tts 合成失败：' + (r.error ? r.error.message : '退出码 ' + r.status) +
        '（需安装 python 与 edge-tts：python -m pip install edge-tts）');
    }
    for (const lid of Object.keys(manifest.lessons)) {
      for (const step of manifest.lessons[lid]) {
        for (const c of step) {
          const p = path.join(OUT, c.file);
          if (!fs.existsSync(p)) throw new Error('缺少生成的音频：' + c.file);
          const sz = fs.statSync(p).size;
          c.dur = Math.max(0.5, Math.round((sz * 8 / 48000) * 10) / 10);
        }
      }
    }
  }

  manifest.audioReady = !DRY;
  manifest.stats = { clips: totalClips, chars: totalChars };

  fs.writeFileSync(path.join(OUT, 'manifest.js'), 'window.AUDIO_MANIFEST = ' + JSON.stringify(manifest, null, 2) + ';\n');
  fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));

  console.log('\n完成：' + totalClips + ' 段 / ' + totalChars + ' 字');
  console.log('输出：' + path.relative(ROOT, OUT) + '\\manifest.js（前端读取）');
  if (DRY) console.log('提示：这是 dry-run，audioReady=false，前端会自动回退 Web Speech。直接运行 node tools/tts/generate-audio.mjs（默认 provider=edge，免 Key）即可生成真实 mp3。\n');
  else console.log('前端已切换为「音频优先」：' + manifest.provider + ' 神经语音，共 ' + totalClips + ' 段 mp3。\n');
}

// 让每个 lesson 的 ssml 文件名不冲突：加 lesson 前缀目录已足够，这里退化为空
function provideSuffix(_lessonId) { return ''; }

main().catch((e) => { console.error('\n生成失败：', e.message); process.exit(1); });
