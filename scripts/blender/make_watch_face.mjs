import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const b64 = (p) => readFileSync(resolve(ROOT, p)).toString('base64');
const inter = b64('site/experiment/fonts/inter-tight-var.woff2');
const mono = b64('site/assets/fonts/geist-mono-400.woff2');
let playwright; try { playwright = await import('playwright'); } catch { playwright = await import(pathToFileURL('D:/xm/rokid/wechat-miniprogram/node_modules/playwright/index.mjs').href); }
let browser; try { browser = await playwright.chromium.launch(); } catch { for (const c of ['chrome', 'msedge']) { try { browser = await playwright.chromium.launch({ channel: c }); break; } catch {} } }
const page = await browser.newPage({ viewport: { width: 640, height: 724 }, deviceScaleFactor: 1 });
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:IT;src:url(data:font/woff2;base64,${inter}) format('woff2');font-weight:400 900;}
@font-face{font-family:GM;src:url(data:font/woff2;base64,${mono}) format('woff2');}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:640px;height:724px;overflow:hidden;background:#02040a;font-family:IT,'PingFang SC',sans-serif;color:#fff}
.bg{position:absolute;inset:0;background:radial-gradient(70% 55% at 30% 20%,#1c3fd8 0%,#0a1440 48%,#03050c 100%)}
.glow{position:absolute;left:-10%;bottom:-15%;width:80%;height:70%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,110,60,.55),transparent 70%);filter:blur(30px)}
.wrap{position:absolute;inset:0;padding:52px 48px 46px;display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:center;font-family:GM;font-size:19px;letter-spacing:.08em;color:rgba(255,255,255,.72)}
.date{font-size:30px;font-weight:600;color:#ff6a4a;letter-spacing:-.01em;text-transform:uppercase;margin-top:34px}
.clock{font-size:160px;font-weight:740;letter-spacing:-.06em;line-height:.84;margin-top:2px;text-shadow:0 8px 30px rgba(0,10,60,.5)}
.row{display:flex;gap:14px;margin-top:auto}
.card{flex:1;border-radius:30px;background:rgba(255,255,255,.11);border:1.5px solid rgba(255,255,255,.2);padding:18px 20px;box-shadow:inset 0 2px 0 rgba(255,255,255,.25)}
.card b{display:block;font-size:34px;font-weight:650;letter-spacing:-.03em}
.card span{display:flex;align-items:center;gap:6px;font-family:GM;font-size:13px;letter-spacing:.08em;color:rgba(255,255,255,.62);margin-top:4px;text-transform:uppercase}
.rings{position:relative;width:78px;height:78px;margin-left:auto}
.rings i{position:absolute;inset:0;border-radius:50%;border:8px solid transparent}
.rings i:nth-child(1){border-top-color:#ff4d6a;border-right-color:#ff4d6a;transform:rotate(40deg)}
.rings i:nth-child(2){inset:13px;border-top-color:#9dff4a;border-right-color:#9dff4a;border-bottom-color:#9dff4a;transform:rotate(-20deg)}
.rings i:nth-child(3){inset:26px;border-color:#38d6ff;border-left-color:transparent;transform:rotate(60deg)}
</style><div class="bg"></div><div class="glow"></div><div class="wrap">
<div class="top"><span>CELL UI</span><span>10:09</span></div>
<div class="date">Monday 28</div>
<div class="clock">10:09</div>
<div class="row">
<div class="card"><b>68°</b><span>Cupertino · Clear</span></div>
<div class="card" style="display:flex;align-items:center;gap:12px"><div><b>72</b><span>Move · BPM</span></div><div class="rings"><i></i><i></i><i></i></div></div>
</div></div>`;
await page.setContent(html, { waitUntil: 'load' });
await page.waitForTimeout(400);
let buf = await page.screenshot({ type: 'jpeg', quality: 94 });
writeFileSync(resolve(ROOT, 'scripts/blender/assets/watch-face.jpg'), buf);
await browser.close();
console.log('watch face written');
