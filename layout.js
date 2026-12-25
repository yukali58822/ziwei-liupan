// 手機版面：命盤自動縮到一個畫面，流年流月流日不用往下滑。設定勾「放大命盤」就恢復大圖
const CSS = `<style>
.fit header.top{padding:0 6px}.fit header.top h1{font-size:20px}.fit header.top button{min-height:38px;font-size:15px}
.fit[data-v=chart] header.top{display:flex;gap:3px;padding:0 4px}.fit[data-v=chart] header.top h1,.fit[data-v=chart] #h-cases{display:none}.fit:not([data-v=chart]) header #jump{display:none}
.fit #jump{display:flex;flex:1;padding:0;gap:3px}.fit header.top #jump button{padding:0 6px;font-size:14px;white-space:nowrap}.fit #jump input{min-height:30px;height:30px;font-size:14px;align-self:center;background:#ffffff1f;border-color:#ffffff4d;color:#fff;color-scheme:dark;padding:0 4px}
.fit[data-v=chart] #h-set{padding:0 6px;font-size:14px;white-space:nowrap}
.fit #note{font-size:12px;line-height:18px;padding:1px 10px}
.fit nav,.fit nav button{height:44px;min-height:44px;font-size:15px;border-top-width:3px}
.fit #bar{bottom:44px}.fit #bar>div{padding:2px 8px;gap:6px}.fit #bar button{min-height:34px;font-size:14px}.fit #menu{bottom:40px}.fit #menu button{min-height:44px;font-size:16px}
body.fit[data-v=chart] main{padding-bottom:83px}
.fit #selbar{display:none}
.fit .row{grid-template-columns:40px 28px minmax(0,1fr) 28px}.fit .row>button{font-size:13px;line-height:1.1;min-height:30px}.fit .row>.ar{min-height:30px;font-size:13px}
.fit .chips button{min-height:30px;padding:0 1px;font-size:13px;line-height:1.12}.fit .chips small{font-size:11px}
.fit #frame{padding:12px 11px}.fit .dir{font-size:10px}.fit #board{grid-template-rows:repeat(4,auto)}
.fit .p{min-height:0;padding:1px}.fit .st{gap:1px 0}.fit .s{display:grid;grid-auto-columns:max-content;justify-items:center;justify-content:start;width:auto;min-width:13.5px;font-size:13.5px;line-height:1}.fit .s.a{min-width:0;width:11px;font-size:11px}.fit .s i{font-size:9.5px}
.fit .hua{width:12px;height:12px;line-height:12px;font-size:10.5px;margin-top:0}.fit .s i{grid-area:2/1}.fit .hua:nth-of-type(1){grid-area:3/1}.fit .hua:nth-of-type(2){grid-area:4/1}.fit .hua:nth-of-type(3){grid-area:3/2}.fit .hua:nth-of-type(4){grid-area:4/2}.fit .hua:nth-of-type(5){grid-area:3/3}.fit .hua:nth-of-type(6){grid-area:4/3}
.fit .ag{display:none}.fit .bt{padding-top:0}.fit .body{position:absolute;right:1px;bottom:42px;width:24px;padding:0;line-height:1.05;background:var(--bg)}
.fit .body:has(+.lay:not(:empty)){bottom:55px}
.fit .fl{margin-top:0;line-height:1.08;gap:0 2px;letter-spacing:-.3px}.fit .lay{line-height:1.1;font-size:11px;gap:0 3px;letter-spacing:-.3px}
.fit .ft{line-height:1.06;font-size:11px;gap:0}.fit .ft .c em{line-height:1.05;font-size:12px}.fit .pn{font-size:13.5px}.fit .ft .r{width:auto;white-space:nowrap;font-size:10.5px}.fit .ft .r b{font-size:15px;line-height:1}
.fit #mid{display:block;align-content:center;padding:2px;font-size:12px;line-height:1.2}.fit #mid b.n{font-size:16px}.fit #mid b.n+div{display:inline-block;margin-left:8px}
.fit .pil div>span{font-size:15px;line-height:1;width:18px}.fit .pil small{font-size:10px;line-height:1.05}.fit .yun{line-height:1.08;font-size:9.5px}.fit .yun b{font-size:13px;line-height:1}
.fit #mid #adj,.fit .leg{display:none}
@media(max-height:700px){.fit header.top button{min-height:34px}.fit .row>button,.fit .row>.ar,.fit .chips button{min-height:27px}.fit .chips button{line-height:1.04}.fit #bar button{min-height:31px}.fit nav,.fit nav button{height:40px;min-height:40px}.fit #bar{bottom:40px}body.fit[data-v=chart] main{padding-bottom:76px}}
</style>`;
export const FIT = {
  '/': [
    ['<button id="detail">宮位詳情</button></div>', '</div>'],
    ['<button id="today">今天</button></div>', '<button id="today">今天</button><button id="detail">詳情</button></div>'],
    ['<div id="rows"></div>', '<div id="rows"></div>' + CSS],
    ['放大命盤（可左右滑動）', '放大命盤（字比較大，要上下左右滑動）']
  ],
  '/app.js': [
    ['const overlay=()=>{', `let noFit=0;const fit=()=>{const F=$('frame'),B=$('board'),on=!noFit&&!DS.big&&innerWidth<720;document.body.classList.toggle('fit',on);if(!noFit){const J=$('jump'),h=$('h-set');if(on!==(J.parentNode===h.parentNode))on?h.before(J):$('rows').before(J)}F.style.zoom='';B.style.height='';if(!on||!F.clientWidth)return;
const room=document.documentElement.clientHeight-F.getBoundingClientRect().top-scrollY-['#rows','#bar','nav'].reduce((a,q)=>a+document.querySelector(q).offsetHeight,0)-1;
let z=1.3;for(;z>.6;z-=.02){F.style.zoom=z;if(F.getBoundingClientRect().height<=room)break}
if(room/z-24>B.offsetHeight)B.style.height=Math.floor(room/z-24)+'px'};
addEventListener('resize',()=>X&&overlayFresh());
const overlay=()=>{`],
    ["$('zoom').className=DS.big?'big':'';", "$('zoom').className=DS.big?'big':'';fit();"],
    ["if(X&&$('frame').clientWidth)overlay()", "if(X&&$('frame').clientWidth){fit();overlay()}"],
    ["const shot=async()=>{", "const shot=async()=>{noFit=1;overlayFresh();"],
    ["cl.style.width=w+'px';", "noFit=0;overlayFresh();cl.style.width=w+'px';"]
  ]
};
