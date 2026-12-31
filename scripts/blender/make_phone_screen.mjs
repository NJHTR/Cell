import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const b64 = (p) => readFileSync(resolve(ROOT, p)).toString('base64');
const inter = b64('site/experiment/fonts/inter-tight-var.woff2');
const serif = b64('site/experiment/fonts/instrument-serif-italic.woff2');
const mono = b64('site/assets/fonts/geist-mono-400.woff2');
let playwright; try { playwright = await import('playwright'); } catch { playwright = await import(pathToFileURL('D:/xm/rokid/wechat-miniprogram/node_modules/playwright/index.mjs').href); }
let browser; try { browser = await playwright.chromium.launch(); } catch { for (const c of ['chrome','msedge']) { try { browser = await playwright.chromium.launch({ channel: c }); break; } catch {} } }
const page = await browser.newPage({ viewport: { width: 1080, height: 2288 }, deviceScaleFactor: 1 });
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:IT;src:url(data:font/woff2;base64,${inter}) format('woff2');font-weight:400 900;}
@font-face{font-family:IS;src:url(data:font/woff2;base64,${serif}) format('woff2');font-style:italic;}
@font-face{font-family:GM;src:url(data:font/woff2;base64,${mono}) format('woff2');}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:2288px;overflow:hidden;background:#050814;font-family:IT,'PingFang SC',sans-serif;color:#fff}
.bg{position:absolute;inset:0;background:
 radial-gradient(55% 38% at 22% 18%, rgba(44,110,255,.95) 0%, rgba(28,70,220,.35) 45%, transparent 72%),
 radial-gradient(48% 32% at 86% 12%, rgba(130,76,255,.8) 0%, rgba(80,44,200,.25) 48%, transparent 74%),
 radial-gradient(55% 34% at 82% 72%, rgba(255,124,64,.55) 0%, rgba(220,80,40,.18) 50%, transparent 75%),
 radial-gradient(50% 36% at 14% 88%, rgba(20,170,230,.5) 0%, transparent 72%),
 linear-gradient(180deg,#0b1640 0%,#070b22 48%,#04060f 100%);}
.grain{position:absolute;inset:0;opacity:.10;mix-blend-mode:overlay;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.wrap{position:absolute;inset:0;padding:62px 58px 44px;display:flex;flex-direction:column}
.status{display:flex;justify-content:space-between;align-items:center;padding:0 26px;font-size:34px;font-weight:650;letter-spacing:-.01em}
.icons{display:flex;align-items:center;gap:14px}
.icons svg{display:block}
.lock{text-align:center;margin-top:92px}
.date{font-size:38px;font-weight:500;color:rgba(255,255,255,.72);letter-spacing:-.01em}
.clock{font-size:252px;font-weight:720;letter-spacing:-.055em;line-height:.86;margin-top:6px;text-shadow:0 10px 40px rgba(0,10,60,.45)}
.tag{font-family:GM;font-size:24px;letter-spacing:.16em;color:rgba(255,255,255,.55);margin-top:24px;text-transform:uppercase}
.widgets{display:flex;gap:26px;margin-top:76px}
.card{background:rgba(255,255,255,.105);border:1.5px solid rgba(255,255,255,.22);border-radius:58px;box-shadow:inset 0 2px 0 rgba(255,255,255,.28),inset 0 -20px 40px rgba(0,10,50,.18),0 24px 50px rgba(0,8,40,.28);backdrop-filter:blur(26px) saturate(140%);-webkit-backdrop-filter:blur(26px) saturate(140%);}
.w-wx{flex:1;padding:38px 42px;display:flex;flex-direction:column;justify-content:space-between;height:330px}
.w-wx .city{font-size:30px;font-weight:600;color:rgba(255,255,255,.82)}
.w-wx .temp{font-size:118px;font-weight:600;letter-spacing:-.05em;line-height:.9}
.w-wx .cond{font-size:26px;font-weight:500;color:rgba(255,255,255,.68)}
.w-mu{flex:1.12;padding:30px 32px;display:flex;gap:24px;align-items:center;height:330px}
.art{width:190px;height:190px;border-radius:44px;flex:none;position:relative;overflow:hidden;background:radial-gradient(70% 70% at 25% 20%,#8fd0ff 0%,transparent 60%),radial-gradient(80% 80% at 80% 80%,#ff8a4a 0%,transparent 65%),linear-gradient(145deg,#2f6bff,#1a1f72 55%,#0a1030);box-shadow:0 14px 26px rgba(0,6,30,.45),inset 0 2px 0 rgba(255,255,255,.35)}
.art:after{content:"";position:absolute;left:50%;top:50%;width:74px;height:74px;transform:translate(-50%,-50%) rotate(45deg);border-radius:18px 4px 18px 4px;background:rgba(255,255,255,.88);box-shadow:0 6px 18px rgba(0,20,80,.4)}
.w-mu .txt{min-width:0}
.w-mu b{display:block;font-size:39px;font-weight:650;letter-spacing:-.02em;white-space:nowrap}
.w-mu span{display:block;font-size:25px;color:rgba(255,255,255,.62);margin-top:6px;font-weight:500}
.w-mu .eq{display:flex;align-items:flex-end;gap:6px;height:44px;margin-top:22px}
.w-mu .eq i{display:block;width:7px;border-radius:99px;background:rgba(255,255,255,.72)}
.player{margin-top:26px;padding:30px 34px;display:flex;align-items:center;gap:30px;border-radius:64px}
.player .art{width:158px;height:158px;border-radius:38px}
.player .ptxt{flex:1;min-width:0}
.player .ptxt b{display:block;font-size:42px;font-weight:650;letter-spacing:-.025em}
.player .ptxt span{display:block;font-size:27px;color:rgba(255,255,255,.62);margin-top:4px;font-weight:500}
.prog{height:10px;border-radius:99px;background:rgba(255,255,255,.22);margin-top:22px;overflow:hidden}
.prog i{display:block;width:42%;height:100%;border-radius:99px;background:rgba(255,255,255,.9)}
.btns{display:flex;align-items:center;gap:22px;margin-left:8px}
.pbtn{width:104px;height:104px;border-radius:50%;background:rgba(255,255,255,.16);border:1.5px solid rgba(255,255,255,.26);display:grid;place-items:center;box-shadow:inset 0 2px 0 rgba(255,255,255,.3)}
.pbtn.main{background:#fff}
.pbtn svg{display:block}

.widgets.small{margin-top:26px}
.w-cal{flex:1.25;padding:30px 36px;height:232px;display:flex;flex-direction:column;justify-content:space-between}
.w-cal .hd{font-family:GM;font-size:21px;letter-spacing:.14em;color:rgba(255,255,255,.55);text-transform:uppercase}
.w-cal .tm{font-size:62px;font-weight:650;letter-spacing:-.04em;line-height:1}
.w-cal .tt{font-size:28px;font-weight:550;color:rgba(255,255,255,.86);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.w-cal .mt{font-size:23px;color:rgba(255,255,255,.55);font-weight:500}
.w-bat{flex:.82;padding:30px 34px;height:232px;display:flex;align-items:center;gap:26px}
.w-bat .ring{width:132px;height:132px;border-radius:50%;flex:none;background:conic-gradient(#7fe3ff 0 86%, rgba(255,255,255,.16) 86% 100%);position:relative;display:grid;place-items:center}
.w-bat .ring:before{content:"";position:absolute;inset:15px;border-radius:50%;background:#0a1433}
.w-bat .ring b{position:relative;font-size:33px;font-weight:650;letter-spacing:-.03em}
.w-bat .lbl{font-size:29px;font-weight:600}
.w-bat .sub{font-size:22px;color:rgba(255,255,255,.56);margin-top:4px;font-weight:500}
.spacer{flex:1}
.bottom{display:flex;align-items:center;justify-content:space-between;padding:0 34px}
.round{width:150px;height:150px;border-radius:50%;background:rgba(255,255,255,.13);border:1.5px solid rgba(255,255,255,.24);display:grid;place-items:center;box-shadow:inset 0 2px 0 rgba(255,255,255,.3),0 14px 30px rgba(0,8,40,.3);backdrop-filter:blur(20px)}
.homebar{position:absolute;left:50%;bottom:26px;width:330px;height:12px;border-radius:99px;background:rgba(255,255,255,.82);transform:translateX(-50%)}
</style>
<div class="bg"></div><div class="grain"></div>
<div class="wrap">
 <div class="status"><span>9:41</span><span class="icons">
  <svg width="46" height="30" viewBox="0 0 46 30"><rect x="0" y="19" width="8" height="11" rx="2" fill="#fff"/><rect x="12" y="13" width="8" height="17" rx="2" fill="#fff"/><rect x="24" y="7" width="8" height="23" rx="2" fill="#fff"/><rect x="36" y="1" width="8" height="29" rx="2" fill="#fff"/></svg>
  <svg width="40" height="30" viewBox="0 0 40 30"><path d="M2 10c10-9 26-9 36 0M8 17c7-6 17-6 24 0M14 24c4-3.5 8-3.5 12 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="20" cy="28" r="3" fill="#fff"/></svg>
  <svg width="64" height="30" viewBox="0 0 64 30"><rect x="1" y="2" width="54" height="26" rx="8" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="3"/><rect x="6" y="7" width="40" height="16" rx="4" fill="#fff"/><rect x="59" y="10" width="4" height="10" rx="2" fill="rgba(255,255,255,.6)"/></svg>
 </span></div>
 <div class="lock"><div class="date">Tuesday, December 31</div><div class="clock">9:41</div><div class="tag">Cell UI · Liquid Glass</div></div>
 <div class="widgets">
  <div class="card w-wx"><div class="city">San Francisco</div><div><div class="temp">18°</div><div class="cond">Clear · H:21° L:12°</div></div></div>
  <div class="card w-mu"><div class="art"></div><div class="txt"><b>Liquid Dreams</b><span>Cell UI Radio</span><div class="eq">${[16,30,22,42,28,38,18,32,24].map(h=>`<i style="height:${h}px"></i>`).join('')}</div></div></div>
 </div>
 <div class="card player"><div class="art"></div><div class="ptxt"><b>Glass &amp; Motion</b><span>Cell UI — Now Playing</span><div class="prog"><i></i></div></div><div class="btns"><div class="pbtn"><svg width="34" height="34" viewBox="0 0 24 24"><path d="M6 5v14l12-7Z" fill="#fff" transform="rotate(180 12 12)"/><rect x="4" y="5" width="2.6" height="14" rx="1" fill="#fff"/></svg></div><div class="pbtn main"><svg width="38" height="38" viewBox="0 0 24 24"><path d="M8 5v14l11-7Z" fill="#081024"/></svg></div><div class="pbtn"><svg width="34" height="34" viewBox="0 0 24 24"><path d="M6 5v14l12-7Z" fill="#fff"/><rect x="17.4" y="5" width="2.6" height="14" rx="1" fill="#fff"/></svg></div></div></div>

 <div class="widgets small">
  <div class="card w-cal"><div class="hd">Up Next</div><div class="tm">10:00</div><div class="tt">Design review — Liquid Glass</div><div class="mt">Studio · 45 min</div></div>
  <div class="card w-bat"><div class="ring"><b>86%</b></div><div><div class="lbl">Battery</div><div class="sub">All day ease</div></div></div>
 </div>
 <div class="spacer"></div>
 <div class="bottom">
  <div class="round"><svg width="56" height="56" viewBox="0 0 24 24"><path d="M9 3h6v4l-1 3v9a2 2 0 0 1-4 0v-9L9 7Z" fill="none" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/><path d="M9 11h6" stroke="#fff" stroke-width="1.7"/></svg></div>
  <div class="round"><svg width="58" height="58" viewBox="0 0 24 24"><rect x="3" y="6.5" width="18" height="13" rx="3.4" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="12" cy="13" r="3.4" fill="none" stroke="#fff" stroke-width="1.7"/><path d="M8.5 6.5 10 4.2h4l1.5 2.3" fill="none" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/></svg></div>
 </div>
</div>
<div class="homebar"></div>`;
await page.setContent(html, { waitUntil: 'load' });
await page.waitForTimeout(500);
const outJpg = resolve(ROOT, 'scripts/blender/assets/phone-screen.jpg');
await page.screenshot({ path: outJpg, type: 'jpeg', quality: 94 });
writeFileSync(resolve(ROOT, 'scripts/.site-preview/phone-screen-preview.jpg'), readFileSync(outJpg));
console.log('screen saved', outJpg);
await browser.close();
