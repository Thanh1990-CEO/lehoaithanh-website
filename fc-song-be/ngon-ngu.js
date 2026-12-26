// Chọn ngôn ngữ xem: vi (gốc), en, zh. Bản dịch áp lên chữ đang hiện, kể cả phần vẽ sau. Tên người, tên đội và bài báo giữ nguyên.
(()=>{
const K='fcsb-lang',L={vi:['VI','Tiếng Việt','vi'],en:['EN','English','en'],zh:['中','中文','zh-Hans']};let l='vi';
try{const q=new URLSearchParams(location.search).get('lang');if(L[q])localStorage.setItem(K,q);l=localStorage.getItem(K)||q||'vi'}catch{}if(!L[l])l='vi';
window.FCLang=l;document.documentElement.lang=L[l][2];
const chon=()=>{const h=document.querySelector('header.top .w');if(!h||h.querySelector('.nn'))return;const e=document.createElement('label');e.className='nn';e.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg><b>${L[l][0]}</b><select aria-label="Ngôn ngữ / Language / 语言">${Object.entries(L).map(([k,v])=>`<option value="${k}" lang="${v[2]}"${k===l?' selected':''}>${v[1]}</option>`).join('')}</select>`;h.append(e);e.lastChild.onchange=x=>{try{localStorage.setItem(K,x.target.value)}catch{}const u=new URL(location.href);if(u.searchParams.has('lang')||!localStorage.getItem(K))u.searchParams.set('lang',x.target.value);u.href===location.href?location.reload():(location.href=u.href,u.search===location.search&&location.reload())}};
document.addEventListener('DOMContentLoaded',chon);
if(l==='vi')return;
const NB='\\d[\\d.,:/–-]*\\d|\\d',rn=new RegExp(NB,'g'),M=new Map(),TP=[],R=new Map(),so=n=>/^\d+,\d+$/.test(n)?n.replace(',','.'):n,sep=l==='zh'?'，':', ';
const fill=(o,a)=>{let i=0;return o.replace(/\{(\d)\}|\{\}|#/g,(_,n)=>a[n?n-1:i++]??'')};
const NG=new Map(),TH=/^(Hai|Ba|Tư|Năm|Sáu|Bảy|CN|Nay)$/;
window.FCDich=t=>{for(const d of t.trim().split('\n')){const p=d.split('|');if(p.length<3)continue;const v=p[0],o=p[l==='en'?1:2];if(v.includes('{}'))TP.push([new RegExp('^'+v.replace(/[.*+?^$()[\]\\]/g,'\\$&').replace(/\{\}|#/g,x=>x==='#'?`(${NB})`:'(.{1,70}?)')+'$'),o]);else(TH.test(v)?NG:M).set(v,o)}
try{const V=new Intl.DisplayNames('vi',{type:'region'}),O=new Intl.DisplayNames(L[l][2],{type:'region'}),A='ABCDEFGHIJKLMNOPQRSTUVWXYZ';for(const a of A)for(const b of A){const c=a+b,n=V.of(c);if(n!==c&&!M.has(n))M.set(n,O.of(c))}}catch{}
// Trang đội có tên người trùng tên nước, nên bỏ các tên ngắn này ở đó
if(!location.pathname.includes('the-gioi'))for(const n of['Anh','Nga','Đức','Pháp','Ý','Úc','Áo','Bỉ','Séc','Lào','Ba Lan','Hà Lan'])M.delete(n)};
const w1=s=>{if(l==='zh'){const e=/^([\d.,]+) (triệu|tỷ) €$/.exec(s);if(e){const v=e[2]==='tỷ'?parseFloat(e[1].replace(',','.'))*1000:parseFloat(e[1].replace(',','.'));return v>=100?+(v/100).toFixed(2)+'亿欧元':Math.round(v*100)+'万欧元'}}const a=[],k=s.replace(rn,x=>(a.push(so(x)),'#'));const o=M.get(k)??M.get(s);if(o!=null)return fill(o,a)};
const w2=(s,d)=>{for(const[r,o]of TP){const m=r.exec(s);if(m)return fill(o,m.slice(1).map(x=>/^[\d.,:/–-]+$/.test(x)?so(x):dich(x,d+1)??x))}};
const CO=/^((?:\p{RI}{2}|🏴[\u{E0020}-\u{E007F}]+)\s*)?(.*?)(\s*(?:\p{RI}{2}|🏴[\u{E0020}-\u{E007F}]+))?$/u;
const dich=(s,d=0)=>{if(R.has(s))return R.get(s);let o;if(!/\p{L}/u.test(s))o=/^[▲▼\d.,%\s]+$/.test(s)&&/\d,\d/.test(s)?s.replace(/(\d),(\d)/g,'$1.$2'):undefined;else{o=w1(s);if(o==null&&d<4){let m;if(m=/^(.*?)\s*:$/.exec(s))(o=dich(m[1],d+1))!=null&&(o+=l==='zh'?'：':':');if(o==null&&(m=/^(\d+\. ?)(.+)$/.exec(s))&&(o=dich(m[2],d+1))!=null)o=m[1]+o;if(o==null&&(m=CO.exec(s))&&(m[1]||m[3])&&(o=dich(m[2],d+1))!=null)o=(m[1]||'')+o+(m[3]||'');if(o==null)o=w2(s,d);
if(o==null&&s.length<400){for(const q of[' – ','. ',', ',' - ',': ']){if(!s.includes(q))continue;const p=s.split(q),t=p.map(x=>dich(x.trim(),d+1));if(t.some(x=>x!=null)&&p.every((x,i)=>t[i]!=null||x.trim().split(' ').length<=5)){o=t.map((x,i)=>x??p[i]).join(q===', '?sep:q==='. '&&l==='zh'?'。':q===': '&&l==='zh'?'：':q);break}}}}}R.set(s,o);return o};
const SK='script,style,textarea,.nn,[data-v=quan-tri],#ng button,.cr,.fa,.kh';
const chu=n=>{const p=n.parentElement;if(!p||p.closest(SK))return;const r=n.data,s=r.replace(/\s+/g,' ').trim();if(!s)return;const x=p.closest('a[href^="http"]'),o=NG.has(s)?(p.closest('[data-d]')?NG.get(s):null):x&&!p.closest('small,.mxh,.src,footer')?w1(s):dich(s);if(o==null||o===s)return;const op=p.closest('option');if(op&&!op.hasAttribute('value'))op.value=op.text;n.data=(/^\s/.test(r)?' ':'')+o+(/\s$/.test(r)?' ':'')};
const AT=['placeholder','aria-label','title','alt'],tt=e=>{if(e.closest(SK))return;for(const a of AT){const v=e.getAttribute(a);if(v){const o=dich(v);if(o!=null&&o!==v)e.setAttribute(a,o)}}};
const di=n=>{if(n.nodeType===3)return chu(n);if(n.nodeType!==1)return;tt(n);n.querySelectorAll('[placeholder],[aria-label],[title],[alt]').forEach(tt);const w=document.createTreeWalker(n,4);let t;while(t=w.nextNode())chu(t)};
window.FCT=s=>dich(s)??s;
const chay=()=>{if(document.title){const o=document.title.split(' | ').map(FCT).join(' | ');if(o!==document.title)document.title=o}};
new MutationObserver(q=>{for(const m of q){if(m.type==='characterData')chu(m.target);else if(m.type==='attributes')tt(m.target);else m.addedNodes.forEach(di)}}).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:AT});
document.addEventListener('DOMContentLoaded',()=>{di(document.body);chay();const nw=document.getElementById('nw')||document.getElementById('wn');if(nw){const p=document.createElement('p');p.className='nnb';p.textContent=l==='en'?'News articles come from Vietnamese newspapers and stay in Vietnamese.':'新闻来自越南媒体，保留越南语原文。';nw.before(p)}});
document.write('<script src="dich.js?v=13"><\/script>');
})();
