#!/usr/bin/env python3
"""小苗学堂 · edge-tts 神经语音批量合成桥（无需 Key）

用法：
  python tools/tts/edge_gen.py <jobs.json> <out_dir>

jobs.json 为数组，每项：
  { "file": "chicken/0-0.mp3", "text": "来，先看题。",
    "voice": "zh-CN-XiaoxiaoNeural", "rate": "+10%", "pitch": "+12Hz" }

说明：edge-tts 是微软 Edge 的神经语音（与 Azure TTS 同源音色），个人学习项目免费使用。
依赖：python -m pip install edge-tts
"""
import asyncio
import json
import os
import sys

try:
    import edge_tts
except ImportError:
    print("[!] 缺少 edge-tts：请先执行  python -m pip install edge-tts", file=sys.stderr)
    sys.exit(2)

CONCURRENCY = 3   # 并发数，避免触发限流
RETRIES = 4       # 单段失败重试次数


async def synth(job, out_dir, sem):
    path = os.path.join(out_dir, job["file"])
    os.makedirs(os.path.dirname(path), exist_ok=True)
    # 断点续跑：已生成且非空的片段直接跳过（改音色/文本后如需重生成，删除对应 mp3 即可）
    if os.path.exists(path) and os.path.getsize(path) > 1500:
        print("  SKIP " + job["file"])
        return True, ""
    kwargs = {}
    if job.get("rate"):
        kwargs["rate"] = job["rate"]
    if job.get("pitch"):
        kwargs["pitch"] = job["pitch"]
    last = ""
    async with sem:
        for attempt in range(1, RETRIES + 1):
            try:
                c = edge_tts.Communicate(job["text"], job["voice"], **kwargs)
                await c.save(path)
                if os.path.getsize(path) > 1500:
                    print("  OK " + job["file"])
                    return True, ""
                last = "音频为空"
            except Exception as e:  # 网络/限流/端点异常
                last = str(e)[:160]
            await asyncio.sleep(1.0 * attempt)
    print("  FAIL " + job["file"] + " : " + last, file=sys.stderr)
    return False, last


async def run(jobs, out_dir):
    sem = asyncio.Semaphore(CONCURRENCY)
    results = await asyncio.gather(*[synth(j, out_dir, sem) for j in jobs])
    failed = [j["file"] for j, (ok, _) in zip(jobs, results) if not ok]
    if failed:
        print("[!] 失败 %d 段：%s" % (len(failed), ", ".join(failed)), file=sys.stderr)
        return 1
    return 0


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        return 2
    jobs_file, out_dir = sys.argv[1], sys.argv[2]
    with open(jobs_file, "r", encoding="utf-8") as f:
        jobs = json.load(f)
    print("edge-tts: 共 %d 段，并发 %d" % (len(jobs), CONCURRENCY))
    return asyncio.run(run(jobs, out_dir))


if __name__ == "__main__":
    sys.exit(main())
