/* =========================================================
   小苗学堂 · 一键发布脚本（给不熟悉 Git 的同学用）
   用法：
     node tools/publish.mjs "这次改了什么（可不填）"
     node tools/publish.mjs "更新了周三的练习" --no-seo   # 跳过 SEO 页重建
   做了什么：
     1. 重新生成 18 节课程页 / lessons.html / sitemap.xml / robots.txt（除非加 --no-seo）
     2. 把本次所有改动 git add / commit
     3. git push 到 GitHub，GitHub Pages 会在 1–2 分钟内自动上线
   ========================================================= */
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const skipSeo = args.includes('--no-seo');
const msgArg = args.find((a) => !a.startsWith('--'));
const now = new Date();
const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
const message = (msgArg && msgArg.trim()) ? msgArg.trim() : `更新站点内容（${stamp}）`;

function run(cmd, cmdArgs, opts = {}) {
  return execFileSync(cmd, cmdArgs, { cwd: ROOT, stdio: opts.capture ? ['ignore', 'pipe', 'pipe'] : 'inherit', encoding: 'utf8' });
}

try {
  if (!skipSeo) {
    console.log('① 重新生成 SEO 页面（18 节课程页 + lessons.html + sitemap.xml + robots.txt）...');
    run(process.execPath, [path.join(ROOT, 'tools', 'seo', 'build-lessons.mjs')]);
  } else {
    console.log('① 已跳过 SEO 页面重建（--no-seo）');
  }

  console.log('② 检查改动并提交...');
  const status = run('git', ['status', '--porcelain'], { capture: true }).trim();
  if (!status) {
    console.log('没有需要发布的改动，已结束。');
    process.exit(0);
  }
  run('git', ['add', '-A']);
  run('git', ['commit', '-m', message]);

  console.log('③ 推送到 GitHub ...');
  run('git', ['push', 'origin', 'main']);

  console.log('\n✅ 发布完成！');
  console.log('   GitHub Pages 通常 1–2 分钟后生效，稍等片刻后刷新线上地址即可：');
  console.log('   https://zdjing2008-droid.github.io/xiaomiaoxuetang/');
  console.log('   查看部署进度：https://github.com/zdjing2008-droid/xiaomiaoxuetang/actions 或仓库 Settings → Pages');
} catch (err) {
  console.error('\n❌ 发布失败：' + (err && err.message ? err.message : err));
  if (err && err.stderr) console.error(String(err.stderr).trim());
  console.error('常见原因：网络波动、未登录 GitHub、或与远程仓库有冲突。可把上面的报错发给我排查。');
  process.exit(1);
}
