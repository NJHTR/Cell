import { pathToFileURL, fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, 'assets/studio-bg.jpg');
let playwright; try { playwright = await import('playwright'); } catch { playwright = await import(pathToFileURL('D:/xm/rokid/wechat-miniprogram/node_modules/playwright/index.mjs').href); }
let browser; try { browser = await playwright.chromium.launch(); } catch { for (const c of ['chrome','msedge']) { try { browser = await playwright.chromium.launch({ channel: c }); break; } catch {} } }
const page = await browser.newPage();
const data = await page.evaluate(() => {
  const W = 1600, H = 1000;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const base = x.createLinearGradient(0, 0, 0, H);
  base.addColorStop(0, '#0e1a4e'); base.addColorStop(0.5, '#182f7a'); base.addColorStop(1, '#0b1640');
  x.fillStyle = base; x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'lighter';
  function blob(cx, cy, rx, ry, stops) {
    x.save(); x.translate(cx, cy); x.scale(1, ry / rx);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, rx);
    stops.forEach(s => g.addColorStop(s[0], s[1]));
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, rx, 0, Math.PI * 2); x.fill(); x.restore();
  }
  blob(360, 330, 680, 580, [[0, 'rgba(40,120,255,.90)'], [0.45, 'rgba(30,86,230,.48)'], [1, 'rgba(0,0,0,0)']]);
  blob(1290, 280, 600, 500, [[0, 'rgba(20,190,255,.72)'], [0.5, 'rgba(0,120,230,.30)'], [1, 'rgba(0,0,0,0)']]);
  blob(1400, 820, 520, 460, [[0, 'rgba(255,124,54,.78)'], [0.5, 'rgba(220,80,30,.30)'], [1, 'rgba(0,0,0,0)']]);
  blob(860, 150, 620, 420, [[0, 'rgba(150,90,255,.62)'], [0.55, 'rgba(90,50,230,.26)'], [1, 'rgba(0,0,0,0)']]);
  blob(800, 540, 560, 460, [[0, 'rgba(150,205,255,.46)'], [0.5, 'rgba(90,140,255,.20)'], [1, 'rgba(0,0,0,0)']]);
  blob(140, 880, 480, 360, [[0, 'rgba(0,190,220,.44)'], [1, 'rgba(0,0,0,0)']]);
  blob(760, 1000, 900, 420, [[0, 'rgba(36,96,240,.5)'], [0.55, 'rgba(24,60,180,.22)'], [1, 'rgba(0,0,0,0)']]);
  blob(1420, 980, 460, 320, [[0, 'rgba(255,120,50,.34)'], [1, 'rgba(0,0,0,0)']]);
  // subtle vertical light beams
  x.globalCompositeOperation = 'screen';
  for (const [bx, wdt, col, a] of [[260, 90, '80,150,255', .06], [470, 46, '160,200,255', .07], [1050, 70, '120,90,255', .05], [1340, 110, '255,150,90', .05]]) {
    const g = x.createLinearGradient(bx - wdt, 0, bx + wdt, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, `rgba(${col},${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(bx - wdt, 0, wdt * 2, H);
  }
  // fine grain
  x.globalCompositeOperation = 'overlay';
  const img = x.getImageData(0, 0, W, H); const d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 10; d[i] += n; d[i+1] += n; d[i+2] += n; }
  x.putImageData(img, 0, 0);
  // vignette
  x.globalCompositeOperation = 'source-over';
  const v = x.createRadialGradient(W/2, H*0.52, H*0.35, W/2, H*0.52, H*0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.26)');
  x.fillStyle = v; x.fillRect(0, 0, W, H);
  return c.toDataURL('image/jpeg', 0.93);
});
writeFileSync(OUT, Buffer.from(data.split(',')[1], 'base64'));
console.log('wrote', OUT);
await browser.close();
