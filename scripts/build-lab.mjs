/**
 * 打包交互式 3D 实验室（scripts/lab/main.js + three.js → site/lab.bundle.js）
 * 用法：npm run build:lab
 */
import { build } from 'esbuild';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const res = await build({
  entryPoints: [resolve(ROOT, 'scripts/lab/main.js')],
  bundle: true,
  format: 'esm',
  minify: true,
  target: ['es2020'],
  outfile: resolve(ROOT, 'site/lab.bundle.js'),
  legalComments: 'none',
  banner: { js: '/* Cell UI · Interactive 3D Lab — bundled with three.js (MIT) */' },
  logLevel: 'info',
});
if (res.errors.length) process.exit(1);
console.log('✓ site/lab.bundle.js');
