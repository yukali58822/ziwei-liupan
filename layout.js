// 手機版面：命盤自動縮到一個畫面，流年流月流日不用往下滑。設定勾「放大命盤」就恢復大圖
const CSS = `<style>
.fit header.top{padding:0 6px}.fit header.top h1{font-size:20px}.fit header.top button{min-height:38px;font-size:15px}
.fit #note{font-size:12px;line-height:18px;padding:1px 10px}
.fit nav,.fit nav button{height:46px;min-height:46px;font-size:14px;border-top-width:3px}
.fit #bar{bottom:46px}.fit #bar>div{padding:3px 8px;gap:6px}.fit #bar button{min-height:36px;font-size:13.5px}.fit #menu{bottom:44px}.fit #menu button{min-height:44px;font-size:16px}
body.fit[data-v=chart] main{padding-bottom:89px}
.fit #selbar{display:none}
.fit #jump{padding:3px 8px;gap:4px}.fit #jump button{min-height:34px;padding:0 8px;font-size:13.5px}.fit #jump input{min-height:34px;height:34px;font-size:14px}
.fit .row{grid-template-columns:40px 30px minmax(0,1fr) 30px}.fit .row>button{font-size:12px;line-height:1.1;min-height:30px}.fit .row>.ar{min-height:30px;font-size:13px}
.fit .chips button{min-height:30px;padding:1px;font-size:12px;line-height:1.15}.fit .chips small{font-size:10px}
.fit #frame{padding:14px 13px}.fit #board{grid-template-rows:repeat(4,auto)}
.fit .p{min-height:0;padding:2px 1px 1px}.fit .s{width:13.5px;font-size:13px;line-height:1.02}.fit .s.a{width:11.5px;font-size:11px}.fit .s i{font-size:9.5px}
.fit .hua{width:12px;height:12px;line-height:12px;font-size:10px;margin-top:0}
.fit .ag{display:none}.fit .bt{padding-top:1px}.fit .body{width:23px;padding:0;line-height:1.05}.fit .fl{margin-top:0;line-height:1.12}.fit .lay{line-height:1.12}.fit .ft{line-height:1.08}.fit .ft .c em{line-height:1.1}
.fit #mid{display:block;align-content:center;padding:11px 2px 2px;font-size:11px;line-height:1.25}.fit #mid b.n{font-size:15px}.fit #mid b.n+div{display:inline-block;margin-left:8px}.fit #mid>div:nth-child(4) br{display:none}
.fit .pil div>span{font-size:13.5px;line-height:1.04;width:17px}.fit .pil small{line-height:1.1}.fit .yun{line-height:1.1}.fit .yun b{font-size:12px;line-height:1.02}
.fit #adj{margin-top:2px}.fit #adj button{min-height:28px}
@media(max-height:720px){.fit header.top button{min-height:34px}.fit .row>button,.fit .row>.ar,.fit .chips button{min-height:26px;padding-block:0}.fit .chips button{line-height:1.08}.fit #jump{padding-block:2px}.fit #jump button,.fit #jump input{min-height:31px;height:31px}.fit #bar button{min-height:32px}.fit nav,.fit nav button{height:42px;min-height:42px}.fit #bar{bottom:42px}body.fit[data-v=chart] main{padding-bottom:81px}}
</style>`;
export const FIT = {
  '/': [
    ['<button id="detail">宮位詳情</button></div>', '</div>'],
    ['<button id="today">今天</button></div>', '<button id="today">今天</button><button id="detail">詳情</button></div>'],
    ['<div id="rows"></div>', '<div id="rows"></div>' + CSS],
    ['放大命盤（可左右滑動）', '放大命盤（字比較大，要上下左右滑動）']
  ],
  '/app.js': [
    ['const overlay=()=>{', `let noFit=0;const fit=()=>{const F=$('frame'),B=$('board'),on=!noFit&&!DS.big&&innerWidth<720;document.body.classList.toggle('fit',on);F.style.zoom='';B.style.height='';if(!on||!F.clientWidth)return;
const room=document.documentElement.clientHeight-F.getBoundingClientRect().top-scrollY-['#jump','#rows','#bar','nav'].reduce((a,q)=>a+document.querySelector(q).offsetHeight,0)-1;
let z=1;for(;z>.6;z-=.02){F.style.zoom=z;if(F.getBoundingClientRect().height<=room)break}
if(room/z-28>B.offsetHeight)B.style.height=Math.floor(room/z-28)+'px'};
addEventListener('resize',()=>X&&overlayFresh());
const overlay=()=>{`],
    ["$('zoom').className=DS.big?'big':'';", "$('zoom').className=DS.big?'big':'';fit();"],
    ["if(X&&$('frame').clientWidth)overlay()", "if(X&&$('frame').clientWidth){fit();overlay()}"],
    ["const shot=async()=>{", "const shot=async()=>{noFit=1;overlayFresh();"],
    ["cl.style.width=w+'px';", "noFit=0;overlayFresh();cl.style.width=w+'px';"]
  ]
};
