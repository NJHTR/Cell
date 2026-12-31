/**
 * 用 Blender 重新生成 3D 资产（scripts/blender/*.py → 3d/ 与 site/assets/3d/）
 * 需要本机安装 Blender 4.5+（自带 Cycles / OptiX 即可，无第三方 Python 依赖）。
 * 用法：
 *   BLENDER_BIN="C:/Program Files/Blender Foundation/Blender 4.5/blender.exe" npm run render:3d
 * 未设置 BLENDER_BIN 时依次尝试：PATH 里的 blender、D:/xm/tools/blender-4.5.18/.../blender.exe
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const candidates = [
  process.env.BLENDER_BIN,
  'blender',
  'D:/xm/tools/blender-4.5.18/blender-4.5.18-windows-x64/blender.exe',
  'C:/Program Files/Blender Foundation/Blender 4.5/blender.exe',
].filter(Boolean);

let bin = null;
for (const c of candidates) {
  if (c.includes('/') || c.includes('\\')) {
    if (existsSync(c)) { bin = c; break; }
  } else {
    try { execFileSync(c, ['--version'], { stdio: 'ignore' }); bin = c; break; } catch (e) {}
  }
}
if (!bin) {
  console.error('找不到 Blender：请设置 BLENDER_BIN 环境变量指向 blender 可执行文件');
  process.exit(1);
}

const scripts = readdirSync(resolve(ROOT, 'scripts/blender'))
  .filter((f) => f.startsWith('build_') && f.endsWith('.py'))
  .sort();
for (const name of scripts) {
  console.log('▶ blender -b --python scripts/blender/' + name);
  execFileSync(bin, ['-b', '--python', resolve(ROOT, 'scripts/blender', name)], { stdio: 'inherit' });
}
console.log('✓ 3D 资产已重新生成：3d/ 与 site/assets/3d/');
