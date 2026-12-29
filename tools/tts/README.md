# 母题语音 TTS 预生成工具（P1）

把 `data/voice-scripts.js` 里的**结构化情感脚本**，生成 **SSML**，并（可选）调用**云端神经 TTS**合成
每句/每步的 `mp3`，最后产出 `assets/audio/manifest.js|json` 供前端做「音频播放 + 字幕同步」。

## 三种运行方式

### 1) 免 Key 神经语音（默认，推荐）
```powershell
python -m pip install -U edge-tts     # 仅首次；若遇到 403 请升级到最新版
node tools/tts/generate-audio.mjs
```
- 默认 `provider=edge`：通过 `tools/tts/edge_gen.py` 调用 `edge-tts`（微软 Edge 神经语音，与 Azure 同源音色），**无需任何 Key**；
- 按角色选音色：老师 `--voice`（默认 `zh-CN-XiaoxiaoNeural`）、豆豆 `--doudou-voice`（默认 `zh-CN-YunxiaNeural`）；
- 脚本 `style` 会映射为 `rate/pitch`（与前端 Web Speech 的 `EMO`/角色倍率一致）；
- 支持**断点续跑**：已存在且非空的 mp3 自动跳过；改了脚本/音色要重生成时，删除对应 mp3（或整个 `<lesson>` 目录）再跑；
- 完成后 `manifest.audioReady=true`，`dur` 由 mp3 实际大小换算（24kHz/48kbps），前端即走音频路径。

### 2) 无 Key 干跑（只验证结构）
```powershell
node tools/tts/generate-audio.mjs --dry-run
```
- 只生成 `assets/audio/ssml/<lesson>/<step>-<line>.ssml` 和 `assets/audio/manifest.js|json`；
- `manifest.audioReady = false`，前端会自动回退到浏览器 Web Speech（情感分句版），站点照常可用。

### 3) Azure 官方神经 TTS（可选，需 Key）
```powershell
setx AZURE_SPEECH_KEY    "你的Key"
setx AZURE_SPEECH_REGION "eastasia"   # 或 chinaeast2 等
# 重新打开终端后：
node tools/tts/generate-audio.mjs --provider=azure
```
- 也可复制 `config.example.json` 为 `config.json` 填 `azure.key/region`（已 gitignore）；或 `--key=xxx --region=eastasia`（不推荐）。

可选参数：`--lesson=chicken`（只生成某母题）、`--voice=zh-CN-XiaoxiaoNeural`、`--doudou-voice=zh-CN-YunxiaNeural`、`--out=assets/audio`。

### 常见问题
- **全部 403 / `Invalid response status`**：`edge-tts` 版本过旧，执行 `python -m pip install -U edge-tts` 后重试（已实测：7.2.8 报 403，升级 7.4.3 正常）。
- **个别段失败**（如 `close code 1006`）：多为临时抖动，直接重跑同一命令，已有片段会跳过，只补失败段。
- **找不到 python**：用环境变量 `PYTHON` 指定解释器路径，例如 `$env:PYTHON='C:\Python314\python.exe'`。

## 输出结构
```
assets/audio/
├─ manifest.js              前端读取（window.AUDIO_MANIFEST）
├─ manifest.json            同内容，便于审阅
├─ ssml/<lesson>/<step>-<line>.ssml   逐句 SSML（可核对情绪/韵律，Azure 通道使用）
└─ <lesson>/<step>-<line>.mp3         真实合成时生成（edge/azure）
```
`manifest.js` 中每个 clip 含：`file, text(字幕), who, style(情绪), dur(时长秒), sfx?`，
前端按 `dur`/`onended` 逐句播放并高亮字幕（卡拉OK式）。

## 情绪与 SSML 映射
脚本 `style` → SSML：`cheerful`→`<mstts:express-as style="cheerful" styledegree="1.6">`，
`playful`→`cheerful styledegree=2.0`，`gentle`→`gentle`，`questioning`→`chat + 升调`，
`emphasis`→`prosody rate=92% pitch=+12%`；音色默认 `zh-CN-XiaoxiaoNeural`（支持多情感）。

## 成本提示
5 个母题共约 60 段、1000+ 字；神经 TTS 按字符计费，**整套预生成通常仅几元**，音频可缓存/CDN 分发。

## 安全
**永远不要把 Key 提交到仓库或粘贴到公开聊天**。使用环境变量或本地 `config.json`（已 gitignore）。

## P2：双角色 / 音效 / LLM 润色（骨架）

- **双角色**：`data/voice-scripts.js` 每行可带 `who: teacher|doudou`（缺省 teacher），角色表 `ROLES` 含显示名、云端音色、网页朗读 pitch/rate、字幕配色。生成器会按角色选音色：
  `--voice=zh-CN-XiaoxiaoNeural`（老师，默认）、`--doudou-voice=zh-CN-YunxiaNeural`（豆豆，儿童音色）。
- **音效**：脚本行 `sfx: ding|whoosh|clap|laugh` 会写入 manifest；前端 `assets/js/sfx.js` 用 WebAudio 实时合成，**无需准备音频素材**，音频/网页朗读两条路径都会触发。
- **LLM 润色**：`node tools/tts/polish-scripts.mjs --dry-run` 生成提示词 `polish-prompt.md`；设置 `LLM_API_KEY`（或 `OPENAI_API_KEY`/`DEEPSEEK_API_KEY`）与可选 `LLM_BASE_URL`/`LLM_MODEL` 后运行，产出 `data/voice-scripts.polished.js`（**不自动覆盖**原脚本，人工审阅后替换）。
