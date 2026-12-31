import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const b64 = (p) => readFileSync(resolve(ROOT, p)).toString('base64');
const inter = b64('site/experiment/fonts/inter-tight-var.woff2');
const mono = b64('site/assets/fonts/geist-mono-400.woff2');
let playwright; try { playwright = await import('playwright'); } catch { playwright = await import(pathToFileURL('D:/xm/rokid/wechat-miniprogram/node_modules/playwright/index.mjs').href); }
let browser; try { browser = await playwright.chromium.launch(); } catch { for (const c of ['chrome', 'msedge']) { try { browser = await playwright.chromium.launch({ channel: c }); break; } catch {} } }
const page = await browser.newPage({ viewport: { width: 772, height: 1123 }, deviceScaleFactor: 1 });
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:IT;src:url(data:font/woff2;base64,${inter}) format('woff2');font-weight:400 900;}
@font-face{font-family:GM;src:url(data:font/woff2;base64,${mono}) format('woff2');}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:772px;height:1123px;overflow:hidden;font-family:IT,'PingFang SC',sans-serif;color:#fff;background:#050814}
.bg{position:absolute;inset:0;background:
 radial-gradient(60% 42% at 24% 16%,#3d7cff 0%,rgba(28,70,220,.4) 48%,transparent 74%),
 radial-gradient(52% 36% at 88% 10%,#8f5cff 0%,rgba(80,44,200,.28) 50%,transparent 76%),
 radial-gradient(58% 42% at 80% 78%,#ff7a45 0%,rgba(220,80,40,.24) 52%,transparent 78%),
 radial-gradient(60% 42% at 12% 92%,#12a8e0 0%,transparent 74%),
 linear-gradient(180deg,#0b1640,#060a20 56%,#04060f)}
.wrap{position:absolute;inset:0;padding:64px 48px 46px}
.status{display:flex;justify-content:space-between;align-items:center;font-size:26px;font-weight:650;padding:0 8px;color:rgba(255,255,255,.92)}
.date{text-align:center;font-size:29px;font-weight:500;color:rgba(255,255,255,.7);margin-top:64px}
.clock{text-align:center;font-size:196px;font-weight:730;letter-spacing:-.055em;line-height:.86;margin-top:4px;text-shadow:0 8px 34px rgba(0,10,60,.5)}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:64px}
.card{border-radius:38px;background:rgba(255,255,255,.11);border:1.5px solid rgba(255,255,255,.22);box-shadow:inset 0 2px 0 rgba(255,255,255,.28),0 18px 40px rgba(0,8,40,.3);padding:26px 28px}
.card small{display:block;font-family:GM;font-size:13px;letter-spacing:.09em;color:rgba(255,255,255,.62);text-transform:uppercase}
.card b{display:block;font-size:52px;font-weight:660;letter-spacing:-.04em;margin-top:6px}
.card span{display:block;font-size:19px;font-weight:500;color:rgba(255,255,255,.66);margin-top:2px}
.wide{grid-column:span 2;display:flex;align-items:center;gap:22px}
.art{width:112px;height:112px;border-radius:28px;flex:none;background:radial-gradient(70% 70% at 25% 20%,#8fd0ff 0%,transparent 60%),radial-gradient(80% 80% at 80% 80%,#ff8a4a 0%,transparent 65%),linear-gradient(145deg,#2f6bff,#1a1f72 55%,#0a1030);box-shadow:inset 0 2px 0 rgba(255,255,255,.35)}
.wide .txt{flex:1}.wide .txt b{font-size:30px}.wide .txt span{font-size:18px}
.playbtn{width:78px;height:78px;border-radius:50%;background:#fff;display:grid;place-items:center;color:#0b1030;font-size:30px;font-weight:700;box-shadow:0 8px 18px rgba(0,10,50,.4)}
.ring{width:84px;height:84px;border-radius:50%;border:9px solid rgba(255,255,255,.18);border-top-color:#38d6ff;border-right-color:#38d6ff;margin-left:auto}
</style><div class="bg"></div><div class="wrap">
<div class="status"><span>9:41</span><span>CELL UI</span></div>
<div class="date">Tuesday, December 31</div>
<div class="clock">9:41</div>
<div class="grid">
<div class="card"><small>Weather</small><b>18°</b><span>San Francisco · Clear</span></div>
<div class="card"><small>Battery</small><b>86%</b><span>All day ease</span></div>
<div class="card wide"><div class="art"></div><div class="txt"><b>Glass &amp; Motion</b><span>Cell UI — Now Playing</span></div><div class="playbtn">▶</div></div>
</div></div>`;
await page.setContent(html, { waitUntil: 'load' });
await page.waitForTimeout(400);
writeFileSync(resolve(ROOT, 'scripts/blender/assets/duo-screen.jpg'), await page.screenshot({ type: 'jpeg', quality: 94 }));
await browser.close();
console.log('duo screen written');
