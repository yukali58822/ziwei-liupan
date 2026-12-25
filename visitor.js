// 後台：點訪客代號，看這位訪客依時間排列的完整操作；並記錄點了哪個宮位、看哪個年月日（不記生日與歲數）
import { FIT } from './prompt.js';

FIT['/admin'] = [
  ['</style>', '.e .vl,#vd .vl{justify-self:start;border:0;background:none;padding:0;min-height:32px;color:var(--ac);text-decoration:underline;font-size:14px}#vd{border:0;border-radius:14px;padding:0;width:min(640px,calc(100vw - 16px));max-height:92dvh;background:var(--bg);color:var(--ink)}#vd::backdrop{background:#170b24b0}#vb{padding:16px;display:grid;gap:14px}#vb h3{font-size:16px;margin:8px 0 0;padding-top:10px;border-top:2px solid var(--ac)}#vb p{margin:0}.vh{display:flex;justify-content:space-between;align-items:center;gap:8px}.vt{display:grid;grid-template-columns:72px 1fr;gap:2px 8px;padding:7px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere}.vt small{color:var(--mut);font-variant-numeric:tabular-nums}.vt .q,.vt .w{grid-column:2}.vt .w{font-size:13px;color:var(--mut)}</style>'],
  ['<script src="/admin.js">', '<dialog id="vd" aria-label="單一訪客"><div id="vb"></div></dialog><script src="/admin.js">']
];
FIT['/admin.js'] = [
  ["const s=el('small',`訪客 ${e.vid.slice(0,6)}${e.country?'・'+e.country:''}`),", "const s=el('button',`訪客 ${e.vid.slice(0,6)}${e.country?'・'+e.country:''}　看全部操作`,'vl');s.onclick=()=>seeV(e.vid);const "],
  ['`${T[e.type]||e.type}　', "`${/^[點看]/.test(d.scope||'')?'點宮位':T[e.type]||e.type}　"],
  ['let last=null;', `const DO={visit:d=>'打開網站'+(d.device?'（'+d.device+'）':''),page:d=>'切到「'+(PG[d.page]||d.page||'')+'」頁',scope:d=>/^[點看]/.test(d.scope||'')?d.scope:'看'+(d.scope||''),mode:d=>'切換成'+(d.mode||'')+'盤',menu:d=>'使用「'+(d.item||'')+'」',chart:d=>'輸入生日排盤（'+[d.cal,d.saved?'有存成命例':'沒有存'].filter(Boolean).join('、')+'）',ask:d=>'複製 AI 指令：'+[d.scope,d.topic].filter(Boolean).join('・'),zhan:d=>'紫占起盤：'+[d.topic,d.way].filter(Boolean).join('・'),pair:d=>'合盤：'+(d.topic||'')};
const tw=(t,o)=>new Date(t).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',hour12:false,...o}),clock=t=>tw(t,{hour:'2-digit',minute:'2-digit',second:'2-digit'}),dura=ms=>{const s=Math.round(ms/1000);return s<60?s+' 秒':Math.floor(s/60)+' 分'+(s%60?' '+s%60+' 秒':'')};
const tally=(l,f)=>{const m={};for(const e of l){const k=f(e);if(k)m[k]=(m[k]||0)+1}return Object.entries(m).sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' '+n+' 次').join('、')||'沒有'};
const seeV=async vid=>{const B=$('vb'),head=el('div','','vh'),x=el('button','關閉');x.onclick=()=>$('vd').close();head.append(el('h2','訪客 '+vid.slice(0,6)),x);B.replaceChildren(head,el('p','讀取中…','sm'));if(!$('vd').open)$('vd').showModal();
let l=[],bf='',full=true;try{for(let i=0;i<20;i++){const j=await api('events?days=180&q='+vid+bf);l.push(...j.rows.filter(e=>e.vid===vid));if(j.rows.length<50)break;bf='&before='+j.rows.at(-1).id;if(i===19)full=false}}catch(e){B.replaceChildren(head,el('p','讀取失敗，請關閉後再試一次。','err'));return}
l=l.map(e=>({...e,d:JSON.parse(e.data||'{}')})).sort((a,b)=>a.at-b.at||a.id-b.id);if(!l.length){B.replaceChildren(head,el('p','沒有這位訪客的紀錄','sm'));return}
const G=[];for(const e of l){const g=G.at(-1);g&&e.at-g.at(-1).at<18e5?g.push(e):G.push([e])}
const day={month:'numeric',day:'numeric',weekday:'short',hour:'2-digit',minute:'2-digit'},qs=l.filter(e=>e.d.q),sum=el('div');
for(const t of ['第一次：'+tw(l[0].at,day),'最近一次：'+tw(l.at(-1).at,day),'共來 '+G.length+' 次、'+l.length+' 個操作、'+qs.length+' 個問題','頁面：'+tally(l.filter(e=>e.type==='page'),e=>PG[e.d.page]||e.d.page),'盤別：'+tally(l.filter(e=>e.type==='scope'&&!/^[點看]/.test(e.d.scope||'')),e=>(e.d.scope||'').split(' ')[0]),'點過的宮位：'+tally(l.filter(e=>e.type==='scope'&&/^點/.test(e.d.scope||'')),e=>e.d.scope.slice(1)),'複製指令的主題：'+tally(l.filter(e=>e.type==='ask'),e=>e.d.topic)])sum.append(el('p',t));
B.replaceChildren(head,sum);if(!full)B.append(el('p','紀錄太多，只列出最近 1000 筆。','sm'));
[...G].reverse().forEach((g,i)=>{const box=el('div');box.append(el('h3','第 '+(G.length-i)+' 次　'+tw(g[0].at,day)+(g.length>1?'　前後約 '+dura(g.at(-1).at-g[0].at):'')));g.forEach((e,k)=>{const r=el('div','','vt');r.append(el('small',clock(e.at)),el('span',(DO[e.type]||(()=>T[e.type]||e.type))(e.d)));if(e.d.q)r.append(el('p',e.d.q,'q'));const n=g[k+1];if(n&&n.at-e.at>=1e4)r.append(el('span','隔 '+dura(n.at-e.at)+'才有下一個操作','w'));box.append(r)});B.append(box)});
B.append(el('p','只列出已記錄的操作。姓名、生日和「目前狀況」都沒有記錄。間隔時間不一定是在看畫面。','sm'))};
let last=null;`]
];
// 停在某個年月日 0.8 秒才記一筆，連按箭頭不會洗版；剛載入命盤時的預設畫面不記
FIT['/app.js'].push(
  ['const draw=()=>{calc();', `let seeX,seeL,seeT=0;const seeName=()=>{const k=S.sc;if(!k)return SC[0];const t=fromN(S.n),L=s2l(S.n),d=t.y+'-'+pad(t.m)+'-'+pad(t.d);if(k===1){const a=L.y-X.L.y+1,c=X.a.palaces.find(p=>a>=p.decadal.range[0]&&a<=p.decadal.range[1]);return SC[1]+' '+(c?c.decadal.range.map(v=>X.L.y+v-1).join('～')+'年':'起限前')}return SC[k]+' '+(k===2?L.y+'年':k===3?L.y+'年農曆'+(L.leap?'閏':'')+MN[L.m-1]+'月':k===4?d:d+' '+(S.ti===12?'夜子時':Z[S.ti]+'時'))};
const seeNow=()=>{if(!seeT)return;clearTimeout(seeT);seeT=0;const v=seeName();if(v!==seeL){seeL=v;track('scope',{scope:v})}},seeDate=()=>{if(seeX!==X){clearTimeout(seeT);seeT=0;seeX=X;seeL=seeName();return}clearTimeout(seeT);seeT=setTimeout(seeNow,800)};
const seePal=(i,more)=>{seeNow();const n=pn(X.a.palaces[i].name);track('scope',{scope:(more?'看':'點')+(S.sc?SC[S.sc]+pn(layerNames(i)):n)+(more?'詳情':'')+(S.sc?'（本命'+n+'）':'')})};
document.addEventListener('visibilitychange',()=>{if(document.hidden)seeNow()});
const draw=()=>{calc();seeDate();`],
  ["S.sel=null;track('scope',{scope:SC[S.sc]});return draw()", 'S.sel=null;return draw()'],
  ["S.sc=k;track('scope',{scope:SC[k]})}", 'S.sc=k}'],
  ['if(S.sel===i)palace(i);else{S.sel=i;drawBoard()}', 'if(S.sel===i){seePal(i,1);palace(i)}else{S.sel=i;seePal(i);drawBoard()}'],
  ["$('detail').onclick=()=>palace(cur())", "$('detail').onclick=()=>{seePal(cur(),1);palace(cur())}"]
);
export { FIT };
