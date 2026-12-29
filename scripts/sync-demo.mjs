/**
 * 把 miniprogram_dist 同步到 demo/cell，示例小程序即可直接用微信开发者工具打开。
 * miniprogram_dist 是唯一事实来源，demo/cell 是生成产物（已提交，方便直接拉下来就能跑）。
 */
import { cpSync, rmSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = resolve(ROOT, 'miniprogram_dist');
const DEST = resolve(ROOT, 'demo/cell');

if (!existsSync(SRC)) {
  console.error('找不到 miniprogram_dist，请先执行 npm run build:tokens');
  process.exit(1);
}

rmSync(DEST, { recursive: true, force: true });
cpSync(SRC, DEST, { recursive: true });
console.log('✓ demo/cell 已同步（来源 miniprogram_dist）');
