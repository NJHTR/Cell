import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const b64 = (p) => readFileSync(resolve(ROOT, p)).toString('base64');
const inter = b64('site/experiment/fonts/inter-tight-var.woff2');
const mono = b64('site/assets/fonts/geist-mono-400.woff2');
let playwright; try { playwright = await import('playwright'); } catch { playwright = await import(pathToFileURL('D:/xm/rokid/wechat-miniprogram/node_modules/playwright/index.mjs').href); }
let browser; try { browser = await playwright.chromium.launch(); } catch { for (const c of ['chrome', 'msedge']) { try { browser = await playwright.chromium.launch({ channel: c }); break; } catch {} } }
const page = await browser.newPage({ viewport: { width: 1280, height: 830 }, deviceScaleFactor: 1 });
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:IT;src:url(data:font/woff2;base64,${inter}) format('woff2');font-weight:400 900;}
@font-face{font-family:GM;src:url(data:font/woff2;base64,${mono}) format('woff2');}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1280px;height:830px;overflow:hidden;font-family:IT,'PingFang SC',sans-serif;color:#fff;background:#050914}
.bg{position:absolute;inset:0;background:
 radial-gradient(60% 55% at 22% 28%,#2f6bff 0%,rgba(28,70,220,.45) 42%,transparent 72%),
 radial-gradient(48% 46% at 82% 24%,#9a5bff 0%,rgba(80,44,200,.28) 48%,transparent 74%),
 radial-gradient(55% 50% at 72% 86%,#ff7a45 0%,rgba(220,80,40,.22) 50%,transparent 76%),
 radial-gradient(60% 50% at 10% 92%,#0ea6d8 0%,transparent 72%),
 linear-gradient(180deg,#0b1540,#050814 62%,#03050c)}
.bar{position:absolute;left:0;right:0;top:0;height:30px;display:flex;align-items:center;justify-content:space-between;padding:0 20px;font-size:13px;font-weight:600;background:rgba(10,14,30,.42);backdrop-filter:blur(18px);color:rgba(255,255,255,.9)}
.bar b{font-weight:700}
.nav{display:flex;gap:18px;font-size:12.5px;font-weight:500;color:rgba(255,255,255,.78)}
.win{position:absolute;left:120px;top:96px;width:620px;height:400px;border-radius:20px;background:rgba(16,22,48,.62);border:1px solid rgba(255,255,255,.2);box-shadow:0 30px 70px rgba(0,6,30,.55),inset 0 1px 0 rgba(255,255,255,.22);backdrop-filter:blur(30px);padding:22px 26px;overflow:hidden}
.dots{display:flex;gap:8px}.dots i{width:11px;height:11px;border-radius:50%;background:rgba(255,255,255,.32)}.dots i:first-child{background:#ff5f57}.dots i:nth-child(2){background:#febc2e}.dots i:nth-child(3){background:#28c840}
.win h2{font-size:34px;font-weight:720;letter-spacing:-.04em;margin-top:26px;line-height:1.02}.win h2 em{font-weight:400;color:#9db9ff}
.win p{margin-top:12px;font-size:14px;line-height:1.7;color:rgba(255,255,255,.62);max-width:38ch}
.chips{display:flex;gap:8px;margin-top:20px;flex-wrap:wrap}.chips span{font-family:GM;font-size:10px;letter-spacing:.08em;padding:7px 11px;border-radius:999px;border:1px solid rgba(255,255,255,.24);color:rgba(255,255,255,.8)}
.glass{position:absolute;right:100px;top:150px;width:330px;height:250px;border-radius:26px;background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.28);box-shadow:0 30px 60px rgba(0,6,30,.45),inset 0 1px 0 rgba(255,255,255,.35);backdrop-filter:blur(26px);padding:22px}
.glass .big{font-size:64px;font-weight:720;letter-spacing:-.05em;line-height:.9}.glass small{display:block;font-family:GM;font-size:11px;letter-spacing:.1em;color:rgba(255,255,255,.6);margin-top:8px}
.dock{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);height:58px;padding:0 14px;display:flex;align-items:center;gap:12px;border-radius:20px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.24);box-shadow:inset 0 1px 0 rgba(255,255,255,.3)}
.dock i{width:38px;height:38px;border-radius:11px;display:block;box-shadow:0 6px 12px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.4)}
</style><div class="bg"></div>
<div class="bar"><div class="nav"><b>Cell UI</b><span>File</span><span>Edit</span><span>View</span><span>Window</span><span>Help</span></div><span>Mon Dec 28 10:09</span></div>
<div class="win"><div class="dots"><i></i><i></i><i></i></div><h2>Liquid glass,<br><em>on the big screen.</em></h2><p>同一套令牌，同一束折射光，从手机延伸到 16 英寸的玻璃之后。</p><div class="chips"><span>40 COMPONENTS</span><span>0 DEPENDENCIES</span><span>WEBGL LENS</span></div></div>
<div class="glass"><div class="big">9:41</div><small>CELL UI · EXPERIMENT 01</small></div>
<div class="dock"><i style="background:linear-gradient(145deg,#4b86ff,#1a55ff)"></i><i style="background:linear-gradient(145deg,#9be7ff,#2687ff)"></i><i style="background:linear-gradient(145deg,#ffd27a,#ff7a45)"></i><i style="background:linear-gradient(145deg,#b28bff,#5b36d6)"></i><i style="background:linear-gradient(145deg,#7ef0c4,#1aa97a)"></i></div>`;
await page.setContent(html, { waitUntil: 'load' });
await page.waitForTimeout(400);
writeFileSync(resolve(ROOT, 'scripts/blender/assets/laptop-screen.jpg'), await page.screenshot({ type: 'jpeg', quality: 94 }));
await browser.close();
console.log('laptop screen written');
