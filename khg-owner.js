/* KHG – Báo cáo gửi Chủ công ty (app CEO). Dữ liệu: RPC khg_owner_simple (cùng cách tính B02-DNN trên CRM).
   7 mục: 1 Doanh thu · 2 Đã thu · 3 Chưa thu · 4 Chi phí · 5 Lương · 6 Lợi nhuận · 7 Tiền chủ công ty chi cho CEO trả lương.
   KHGOWN.model(d) · KHGOWN.html(m) · KHGOWN.bind(root) · KHGOWN.excel(m,label) */
(function(){
  const N=x=>Number(x)||0,R=x=>Math.round(N(x));
  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const fN=n=>R(n).toLocaleString('vi-VN');
  const fD=d=>{const m=String(d||'').match(/(\d{4})-(\d{2})-(\d{2})/);return m?`${m[3]}/${m[2]}/${m[1]}`:''};
  const U=s=>new Date(String(s).slice(0,10)+'T12:00:00Z'),dd=(a,b)=>Math.round((U(b)-U(a))/864e5);
  const dt=s=>{const m=String(s||'').match(/(\d{4})-(\d{2})-(\d{2})/);return m?new Date(Date.UTC(+m[1],+m[2]-1,+m[3])):null};
  const LAB=['Lương tài xế','Lương nhân viên'],RL={tai_xe:'Tài xế',boc_xep:'Bốc xếp',dieu_phoi:'Điều phối',ke_toan:'Kế toán',kinh_doanh:'Kinh doanh',kho:'Thủ kho',quan_ly:'Quản lý',admin:'Quản trị',khac:'Khác'};
  const dueSt=(due,today)=>{if(!due)return 'Chưa có hạn thu';const n=dd(today,due);return n<0?'Quá hạn':n===0?'Đến hạn hôm nay':'Trong hạn'};

  function model(d){
    const rows=d.rows||[],ord=d.ord||{},today=d.today;
    const rev=rows.filter(r=>r.ma==='01'||r.ma==='02').map(r=>{const o=ord[r.ref]||{},neg=r.ma==='02',amt=neg?-R(r.amt):R(r.amt),paid=neg?0:R(r.paid);
      return {d:r.d,ref:r.ref||'',who:r.who||'',note:r.note||'',grp:r.grp,amt,paid,open:neg?0:amt-paid,due:o.due||null,paid_on:o.paid_on||null,trips:o.trips}}).sort((a,b)=>String(b.d).localeCompare(a.d)||String(b.ref).localeCompare(a.ref));
    const cost=rows.filter(r=>['11','22','24','32'].includes(r.ma)&&!LAB.includes(r.grp)).map(r=>({d:r.d,grp:r.grp,who:r.who||'',note:[r.ref,r.note].filter(Boolean).join(' · '),amt:R(r.amt)})).sort((a,b)=>String(b.d).localeCompare(a.d)||a.grp.localeCompare(b.grp));
    const lab=rows.filter(r=>LAB.includes(r.grp)),isDaily=r=>/chấm công/i.test(r.how||'');const labBy={},labDay={};lab.forEach(r=>{const o=isDaily(r)?labDay:labBy;o[r.who]=(o[r.who]||0)+R(r.amt)});
    const sal=(d.sal||[]).map(s=>({code:s.code||'',name:s.name,role:RL[s.role]||s.role||'',per:fD(s.from)+' – '+fD(s.to),days:N(s.days),gross:R(s.gross),ins:R(s.ins),ded:R(s.ded),adv:R(s.adv),paid:R(s.paid),pay_on:s.pay_on,status:s.status,alloc:0}));
    // lương tính vào kỳ (B02): phần theo bảng lương gắn vào bảng lương của người đó; phần tạm tính theo chấm công (tháng chưa chốt lương) là dòng riêng, chưa đến kỳ trả
    const used={};sal.forEach(s=>{if(labBy[s.name]!=null&&!used[s.name]){s.alloc=labBy[s.name];used[s.name]=1}});
    Object.entries(labBy).forEach(([n,v])=>{if(!used[n])sal.push({code:'',name:n,role:'',per:'Theo bảng lương',days:0,gross:v,ins:0,ded:0,adv:0,paid:0,pay_on:null,status:'',alloc:v})});
    Object.entries(labDay).forEach(([n,v])=>sal.push({code:'',name:n,role:'',per:'Tạm tính theo chấm công – tháng chưa chốt lương',days:0,gross:v,ins:0,ded:0,adv:0,paid:0,pay_on:null,status:'',alloc:v,accr:1}));
    sal.forEach(s=>{s.net=s.gross-s.ins-s.ded-s.adv;s.left=s.accr?0:s.net-s.paid;if(s.accr)s.paid=0});
    const S=(a,k)=>a.reduce((x,y)=>x+N(y[k]),0);
    const T={rev:S(rev,'amt'),n:rev.filter(r=>r.ma!=='02'&&r.amt>0).length,paid:S(rev,'paid'),open:S(rev,'open'),cost:S(cost,'amt'),lab:S(sal,'alloc'),adv:S(sal,'adv'),salLeft:S(sal,'left'),accr:S(sal.filter(x=>x.accr),'alloc')};
    T.late=rev.filter(r=>r.open>0&&dueSt(r.due,today)==='Quá hạn').reduce((x,y)=>x+y.open,0);
    T.nodue=rev.filter(r=>r.open>0&&!r.due).reduce((x,y)=>x+y.open,0);
    T.profit=T.rev-T.cost-T.lab;const salM=sal.filter(x=>!x.accr);T.salNet=S(salM,'net');T.salPaid=S(salM,'paid');T.diff7=T.paid-T.salNet;T.owner=Math.max(0,T.salNet-T.paid);
    const groups={};cost.forEach(c=>{groups[c.grp]=(groups[c.grp]||0)+c.amt});
    const crm=N(((d.fs&&d.fs.lines)||[]).find(x=>x.ma==='50')?.v);
    return {d,today,from:d.from,to:d.to,rev,cost,sal,T,groups:Object.entries(groups).sort((a,b)=>b[1]-a[1]),crm,payOn:(sal.map(s=>s.pay_on).filter(Boolean).sort()[0])||null};
  }

  const CSS=`.ow{--ow-ink:#0B1F1A;--ow-mut:#62736E;--ow-line:#E3EBE8;--ow-card:#fff;--ow-gr:#059669;--ow-am:#F59E0B;--ow-in:#6366F1;--ow-ro:#E11D48;--ow-sh:0 1px 2px rgba(16,40,34,.04),0 8px 24px -12px rgba(16,40,34,.18);color:var(--ow-ink);font-variant-numeric:tabular-nums}
.ow *{box-sizing:border-box}.ow .num{font-variant-numeric:tabular-nums;letter-spacing:-.02em;white-space:nowrap}
.ow-hero{position:relative;overflow:hidden;border-radius:22px;padding:20px 20px 18px;color:#fff;background:radial-gradient(120% 140% at 100% 0%,#14876F 0%,rgba(20,135,111,0) 55%),linear-gradient(150deg,#06372F 0%,#0A5C4C 55%,#0B6B58 100%);box-shadow:0 18px 40px -22px rgba(6,55,47,.75)}
.ow-hero:after{content:"";position:absolute;right:-60px;bottom:-80px;width:240px;height:240px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.10),rgba(255,255,255,0) 70%)}
.ow-eb{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;opacity:.8;font-weight:600}
.ow-hg{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:18px;margin-top:12px;position:relative;z-index:1}
.ow-hl small{display:block;font-size:13px;opacity:.75}.ow-hl .big{font-size:40px;font-weight:800;line-height:1.1;margin:2px 0 4px}.ow-hl .big i{font-style:normal;font-size:18px;opacity:.6;margin-left:4px;font-weight:600}
.ow-hl .meta{font-size:13px;opacity:.85}
.ow-flow{margin-top:16px}.ow-flow .lb{font-size:12px;opacity:.75;margin-bottom:6px}
.ow-fb{display:flex;height:14px;border-radius:99px;overflow:hidden;background:rgba(255,255,255,.12);gap:2px}
.ow-fb span{display:block;width:0;transition:width .9s cubic-bezier(.2,.8,.2,1)}.ow.in .ow-fb span{width:var(--w)}
.ow-lg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}.ow-lg div{font-size:12px;opacity:.95;min-width:0}.ow-lg b{display:block;font-size:14.5px}.ow-lg em{font-style:normal;opacity:.65}
.ow-lg i{display:inline-block;width:8px;height:8px;border-radius:3px;margin-right:6px;vertical-align:1px}
.ow-pf{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);border-radius:18px;padding:14px;display:flex;gap:14px;align-items:center;backdrop-filter:blur(6px)}
.ow-ring{--p:0;flex:none;width:84px;height:84px;border-radius:50%;background:conic-gradient(#34D399 calc(var(--p)*1%),rgba(255,255,255,.14) 0);display:grid;place-items:center;transition:--p 1s}
.ow-ring:before{content:"";grid-area:1/1;width:66px;height:66px;border-radius:50%;background:#0A5446}.ow-ring b{grid-area:1/1;font-size:15px;position:relative}
.ow-pf small{display:block;font-size:12px;opacity:.75}.ow-pf .v{font-size:24px;font-weight:800;line-height:1.15}.ow-ok{display:inline-flex;gap:5px;align-items:center;margin-top:6px;font-size:11.5px;font-weight:600;padding:3px 9px;border-radius:99px;background:rgba(52,211,153,.18);color:#A7F3D0}.ow-ok.bad{background:rgba(244,63,94,.2);color:#FECDD3}
.ow-kp{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:14px}
.ow-t{all:unset;box-sizing:border-box;cursor:pointer;background:var(--ow-card);border:1px solid var(--ow-line);border-radius:18px;padding:14px 14px 12px;box-shadow:var(--ow-sh);position:relative;overflow:hidden;transition:transform .15s,box-shadow .15s;min-width:0;display:block}
.ow-t:hover{transform:translateY(-2px);box-shadow:0 2px 4px rgba(16,40,34,.05),0 14px 30px -14px rgba(16,40,34,.28)}.ow-t:focus-visible{outline:2px solid var(--ow-gr);outline-offset:2px}
.ow-t:before{content:"";position:absolute;left:0;top:14px;bottom:14px;width:3px;border-radius:0 3px 3px 0;background:var(--c)}
.ow-th{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--ow-mut);font-weight:600}.ow-no{width:20px;height:20px;border-radius:7px;display:grid;place-items:center;font-size:11px;font-weight:800;background:color-mix(in srgb,var(--c) 14%,#fff);color:var(--c)}
.ow-t .v{font-size:22px;font-weight:800;margin:6px 0 4px;line-height:1.15}.ow-t .f{font-size:12px;color:var(--ow-mut);display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center}
.ow-t .go{position:absolute;right:12px;top:12px;font-size:14px;color:#B6C4BF;transition:transform .15s}.ow-t:hover .go{transform:translateX(2px);color:var(--c)}
.ow-mb{height:6px;border-radius:99px;background:#EEF3F1;overflow:hidden;margin-top:8px}.ow-mb span{display:block;height:100%;width:0;border-radius:99px;background:var(--c);transition:width .9s cubic-bezier(.2,.8,.2,1)}.ow.in .ow-mb span{width:var(--w)}
.ow-tag{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;padding:2px 8px;border-radius:99px;background:#F1F5F4;color:#475569}.ow-tag.rd{background:#FFE4E6;color:#BE123C}.ow-tag.am{background:#FEF3C7;color:#92400E}.ow-tag.gn{background:#D1FAE5;color:#065F46}
.ow-7{margin-top:14px;border-radius:22px;padding:18px 20px;background:linear-gradient(135deg,#FFF8EC 0%,#FFEFD6 100%);border:1px solid #F8D9A8;box-shadow:var(--ow-sh);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:18px;align-items:center}
.ow-pin .ow-7{margin:0 0 16px}
.ow-7.ok{background:linear-gradient(135deg,#F0FDF6,#DCFCE9);border-color:#A7F3D0}
.ow-7 .k{font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:#9A5B00;display:flex;gap:8px;align-items:center}.ow-7.ok .k{color:#047857}
.ow-7 .k .ow-no{background:#F59E0B;color:#fff}.ow-7.ok .k .ow-no{background:#10B981}
.ow-7 h3{margin:6px 0 2px;font-size:15px;font-weight:700;color:#3B2A12}.ow-7 .big{font-size:36px;font-weight:800;color:var(--ow-ro);line-height:1.1;margin:4px 0}.ow-7.ok .big{color:#047857}
.ow-7 .pd{display:inline-flex;gap:6px;align-items:center;font-size:12.5px;font-weight:600;color:#7A4A00;background:rgba(255,255,255,.7);border-radius:99px;padding:4px 10px;margin-top:4px}
.ow-eq{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr) auto minmax(0,1fr);gap:8px;align-items:stretch}
.ow-eq>div{background:#fff;border-radius:14px;padding:10px 12px;box-shadow:0 1px 2px rgba(0,0,0,.04);min-width:0}.ow-eq small{display:block;font-size:11.5px;color:var(--ow-mut);line-height:1.3}.ow-eq b{display:block;font-size:16px;margin-top:3px}
.ow-eq>span{align-self:center;font-size:20px;font-weight:800;color:#C08A3E}.ow-eq .res{background:#111827;color:#fff}.ow-eq .res small{color:#D1D5DB}.ow-7.ok .ow-eq .res{background:#065F46}
.ow-2{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:12px;margin-top:14px}
.ow-c{background:var(--ow-card);border:1px solid var(--ow-line);border-radius:18px;padding:16px;box-shadow:var(--ow-sh);min-width:0}.ow-c h4{margin:0 0 12px;font-size:14px;display:flex;justify-content:space-between;gap:8px;align-items:baseline}.ow-c h4 span{font-size:12px;color:var(--ow-mut);font-weight:500}
.ow-bar{margin:10px 0}.ow-bar .r1{display:flex;justify-content:space-between;gap:10px;font-size:13px}.ow-bar .r1 span{min-width:0;overflow-wrap:anywhere}.ow-bar .r1 b{font-weight:700}.ow-bar .r1 em{font-style:normal;color:var(--ow-mut);font-size:12px;margin-left:6px;font-weight:500}
.ow-bar .tr{height:8px;border-radius:99px;background:#F1F5F4;margin-top:5px;overflow:hidden}.ow-bar .tr span{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#FBBF24,#F59E0B);transition:width .9s cubic-bezier(.2,.8,.2,1)}.ow.in .ow-bar .tr span{width:var(--w)}
.ow-dn{display:flex;gap:16px;align-items:center}.ow-donut{flex:none;width:132px;height:132px;border-radius:50%;display:grid;place-items:center;background:var(--bg)}
.ow-donut:before{content:"";grid-area:1/1;width:96px;height:96px;border-radius:50%;background:#fff}.ow-donut div{grid-area:1/1;text-align:center;position:relative}.ow-donut b{display:block;font-size:22px;font-weight:800}.ow-donut small{font-size:11px;color:var(--ow-mut)}
.ow-dl{flex:1;min-width:0;display:grid;gap:8px}.ow-dl div{display:grid;grid-template-columns:10px minmax(0,1fr) auto;gap:8px;align-items:center;font-size:12.5px}.ow-dl i{width:10px;height:10px;border-radius:3px}.ow-dl b{font-weight:700}
.ow-dt{margin-top:18px}.ow-sg{position:sticky;top:70px;z-index:3;background:rgba(243,246,245,.92);backdrop-filter:blur(8px);padding:8px 0;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.ow-seg{display:flex;gap:4px;padding:4px;background:#E7EEEB;border-radius:14px;overflow-x:auto;scrollbar-width:none;max-width:100%}.ow-seg::-webkit-scrollbar{display:none}
.ow-seg button{all:unset;cursor:pointer;flex:none;padding:7px 12px;border-radius:10px;font-size:13px;font-weight:700;color:var(--ow-mut);display:flex;gap:6px;align-items:center;transition:background .15s,color .15s}
.ow-seg button em{font-style:normal;font-size:11px;font-weight:700;background:rgba(0,0,0,.06);border-radius:99px;padding:0 6px}.ow-seg button.on{background:#fff;color:var(--ow-ink);box-shadow:0 1px 3px rgba(0,0,0,.08)}.ow-seg button.on em{background:#D1FAE5;color:#065F46}
.ow-q{flex:1;min-width:160px;position:relative}.ow-q input{width:100%;font:inherit;font-size:13.5px;border:1px solid var(--ow-line);border-radius:12px;padding:8px 12px 8px 32px;background:#fff;outline:none}.ow-q input:focus{border-color:#10B981;box-shadow:0 0 0 3px rgba(16,185,129,.15)}.ow-q:before{content:"⌕";position:absolute;left:11px;top:50%;transform:translateY(-52%);color:#94A3B8;font-size:16px}
.ow-ls{background:var(--ow-card);border:1px solid var(--ow-line);border-radius:18px;overflow:hidden;box-shadow:var(--ow-sh)}
.ow-lh{display:flex;justify-content:space-between;gap:8px;padding:12px 16px;font-weight:700;font-size:13.5px;border-bottom:1px solid var(--ow-line);background:linear-gradient(180deg,#FAFCFB,#F4F8F6)}.ow-lh b{font-size:15px}
.ow-gh{display:flex;justify-content:space-between;gap:8px;padding:9px 16px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:#92400E;background:#FFFBEB;border-top:1px solid var(--ow-line)}
.ow-it{display:grid;grid-template-columns:36px minmax(0,1fr) auto;gap:2px 12px;padding:11px 16px;border-top:1px solid #EEF3F1;align-items:center;transition:background .12s}.ow-it:first-child{border-top:0}.ow-it:hover{background:#FAFCFB}
.ow-av{grid-row:span 2;width:36px;height:36px;border-radius:12px;display:grid;place-items:center;font-weight:800;font-size:13px;color:#fff;background:var(--av)}
.ow-it .nm{font-weight:600;font-size:13.5px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}.ow-it .am{font-weight:800;text-align:right;font-size:14px}
.ow-it .mt{font-size:12px;color:var(--ow-mut);overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}.ow-it .st{text-align:right}
.ow-emp{padding:28px;text-align:center;color:var(--ow-mut);font-size:13px}
details.ow-fold{margin-top:14px}details.ow-fold>summary{cursor:pointer;list-style:none;background:var(--ow-card,#fff);border:1px solid #E3EBE8;border-radius:14px;padding:12px 14px;font-weight:700;font-size:14px;display:block}details.ow-fold>summary::-webkit-details-marker{display:none}details.ow-fold>summary::before{content:'▸';color:#0A5C4C;margin-right:2px}details.ow-fold[open]>summary::before{content:'▾'}details.ow-fold>summary span{display:block;font-weight:500;font-size:12px;color:#64748B;margin:3px 0 0 16px}details.ow-fold[open]>summary{margin-bottom:10px}details.more{margin-top:18px}details.more>summary{cursor:pointer;list-style:none;background:var(--ow-card,#fff);border:1px dashed #C9D6D2;border-radius:14px;padding:12px 14px;font-weight:700;color:#0A5C4C;text-align:center}details.more>summary::-webkit-details-marker{display:none}details.more[open]>summary{margin-bottom:12px}
@media(max-width:860px){.ow-hg,.ow-7,.ow-2{grid-template-columns:minmax(0,1fr)}.ow-kp{grid-template-columns:repeat(2,minmax(0,1fr))}.ow-hl .big{font-size:34px}}
@media(max-width:520px){.ow-hero{padding:16px;border-radius:18px}.ow-hl .big{font-size:30px}.ow-lg b{font-size:13px}.ow-kp{gap:10px}.ow-t{padding:12px 12px 10px;border-radius:16px}.ow-t .v{font-size:18px}.ow-t .f{font-size:11.5px}
 .ow-7{padding:16px}.ow-7 .big{font-size:30px}.ow-eq{grid-template-columns:minmax(0,1fr)}.ow-eq>span{display:none}.ow-eq>div{display:flex;justify-content:space-between;align-items:center;gap:8px}.ow-eq b{margin:0}
 .ow-donut{width:112px;height:112px}.ow-donut:before{width:80px;height:80px}.ow-sg{top:62px}.ow-it{padding:10px 12px;gap:2px 10px}}
@media(prefers-reduced-motion:reduce){.ow *{transition:none!important}}`;

  const AVC=['#0EA5E9','#6366F1','#10B981','#F59E0B','#EC4899','#14B8A6','#8B5CF6','#EF4444'];
  const STOP=new Set('công ty tnhh cổ phần cp dịch vụ công nghệ và giải pháp chuỗi cung ứng đầu tư thương mại phát triển vận tải sản xuất xuất nhập khẩu tm dv mtv một thành viên'.split(' '));
  const av=s=>{const w=String(s||'?').split(/[\s\-–,.()]+/).filter(Boolean);const k=w.find(x=>!STOP.has(x.toLowerCase()))||w[0]||'?';let h=0;for(const c of k)h=(h*31+c.charCodeAt(0))|0;return {t:(k.match(/[A-Za-zÀ-ỹĐđ0-9]/)||['?'])[0].toUpperCase(),c:AVC[Math.abs(h)%AVC.length]}};
  const pc=(a,b)=>b?Math.round(a/b*1000)/10:0,pcs=(a,b)=>String(pc(a,b)).replace('.',',')+'%';
  const short=s=>String(s||'').replace(/Công ty (TNHH|Cổ phần|CP)\s*/i,'').replace(/CÔNG TY (TNHH|CỔ PHẦN|CP)\s*/,'');

  function html(m){const T=m.T,t=m.today;
    const crmOk=Math.abs(T.profit-m.crm)<=10,rev=Math.max(T.rev,1),base=Math.max(rev,T.cost+T.lab);
    const cu=(v,cls='')=>`<span class="num cu ${cls}" data-v="${R(v)}">${fN(v)}</span>`;
    const tag=(s)=>s==='Quá hạn'?'<span class="ow-tag rd">Quá hạn</span>':s==='Chưa có hạn thu'?'<span class="ow-tag am">Chưa có hạn</span>':s==='Đến hạn hôm nay'?'<span class="ow-tag am">Hôm nay</span>':'<span class="ow-tag gn">Trong hạn</span>';
    const it=(name,amt,meta,st='',key='')=>{const a=av(key||name);return `<div class="ow-it" data-q="${esc((name+' '+meta).toLowerCase().replace(/<[^>]+>/g,''))}"><span class="ow-av" style="--av:${a.c}">${a.t}</span><span class="nm">${esc(name)}</span><span class="am num">${fN(amt)}</span><span class="mt">${meta}</span><span class="st">${st}</span></div>`};
    const open=m.rev.filter(r=>r.open>0),openOnTime=T.open-T.late-T.nodue,paidL=m.rev.filter(r=>r.paid>0).sort((a,b)=>String(b.paid_on||b.d).localeCompare(String(a.paid_on||a.d)));
    const pay=m.payOn?dd(t,m.payOn):null;
    const tiles=[
      {n:1,go:'dt',c:'#0A5C4C',l:'Doanh thu',v:T.rev,f:`<span>${T.n} đơn đã giao</span>`},
      {n:2,go:'da',c:'#059669',l:'Đã thu',v:T.paid,f:`<span>${pcs(T.paid,T.rev)} doanh thu</span>`,bar:pc(T.paid,T.rev)},
      {n:3,go:'ct',c:'#D97706',l:'Chưa thu',v:T.open,f:`${T.late?`<span class="ow-tag rd">Quá hạn ${fN(T.late)}</span>`:'<span class="ow-tag gn">Không quá hạn</span>'}${T.nodue?`<span class="ow-tag am">Chưa hẹn ${fN(T.nodue)}</span>`:''}`},
      {n:4,go:'cp',c:'#F59E0B',l:'Chi phí',v:T.cost,f:`<span>${pcs(T.cost,T.rev)} doanh thu · chưa gồm lương</span>`,bar:pc(T.cost,T.rev)},
      {n:5,go:'lg',c:'#6366F1',l:'Lương nhân viên',v:T.lab,f:`<span>Còn phải trả <b>${fN(T.salLeft)}</b></span>${T.adv?`<span>· tạm ứng ${fN(T.adv)}</span>`:''}${T.accr?`<span>· gồm ${fN(T.accr)} tạm tính tháng chưa chốt</span>`:''}`},
      {n:6,go:'',c:T.profit<0?'#E11D48':'#10B981',l:'Lợi nhuận',v:T.profit,f:`<span>Biên ${pcs(T.profit,T.rev)}</span><span class="ow-tag ${crmOk?'gn':'rd'}">${crmOk?'✓ khớp CRM':'lệch CRM'}</span>`}];
    const donut=[['Đã thu',T.paid,'#10B981'],['Chưa thu · trong hạn',openOnTime,'#FBBF24'],['Chưa hẹn ngày thu',T.nodue,'#CBD5E1'],['Quá hạn',T.late,'#F43F5E']];let acc=0;
    const cg=donut.map(([,v,c])=>{const a=acc;acc+=pc(v,T.rev);return `${c} ${a}% ${acc}%`}).join(',');
    const lists={
      dt:{l:'Doanh thu',n:m.rev.length,h:`<div class="ow-lh"><span>Doanh thu · ${T.n} đơn</span><b class="num">${fN(T.rev)}</b></div>${m.rev.map(r=>it(short(r.who),r.amt,`${fD(r.d)} · ${esc(r.ref)}${r.note?' · '+esc(r.note):''}`,r.amt<0?'<span class="ow-tag">Giảm trừ</span>':r.open<=0?'<span class="ow-tag gn">Đã thu</span>':'<span class="ow-tag am">Chưa thu</span>',r.who)).join('')||'<div class="ow-emp">Chưa có doanh thu trong kỳ.</div>'}`},
      da:{l:'Đã thu',n:paidL.length,h:`<div class="ow-lh"><span>Đã thu</span><b class="num">${fN(T.paid)}</b></div>${paidL.map(r=>it(short(r.who),r.paid,`Thu ${fD(r.paid_on)||'—'} · ${esc(r.ref)} · giao ${fD(r.d)}`,'<span class="ow-tag gn">Đã thu</span>',r.who)).join('')||'<div class="ow-emp">Chưa thu được khoản nào của doanh thu kỳ này.</div>'}`},
      ct:{l:'Chưa thu',n:open.length,h:`<div class="ow-lh"><span>Chưa thu</span><b class="num">${fN(T.open)}</b></div>${open.slice().sort((a,b)=>(a.due||'9').localeCompare(b.due||'9')).map(r=>{const n=r.due?dd(t,r.due):null;return it(short(r.who),r.open,`${esc(r.ref)} · ${r.due?`hạn ${fD(r.due)} · ${n<0?'quá '+(-n)+' ngày':n===0?'hôm nay':'còn '+n+' ngày'}`:'giao '+fD(r.d)}`,tag(dueSt(r.due,t)),r.who)}).join('')||'<div class="ow-emp">🎉 Đã thu hết.</div>'}`},
      cp:{l:'Chi phí',n:m.cost.length,h:`<div class="ow-lh"><span>Chi phí (chưa gồm lương)</span><b class="num">${fN(T.cost)}</b></div>${m.groups.map(([g,v])=>`<div class="ow-gh"><span>${esc(g)}</span><span class="num">${fN(v)}</span></div>${m.cost.filter(c=>c.grp===g).map(c=>it(c.who||g,c.amt,`${fD(c.d)}${c.note?' · '+esc(c.note):''}`,'',g)).join('')}`).join('')||'<div class="ow-emp">Chưa có chi phí.</div>'}`},
      lg:{l:'Lương',n:m.sal.length,h:`<div class="ow-lh"><span>Lương · còn phải trả</span><b class="num">${fN(T.salLeft)}</b></div>${m.sal.map(s=>it(s.name,s.left,`${s.role?esc(s.role)+' · ':''}${s.days?s.days+' công · ':''}tổng ${fN(s.gross)}${s.adv?' · ứng '+fN(s.adv):''}${s.paid?' · đã trả '+fN(s.paid):''}`,s.accr?'<span class="ow-tag">Tạm tính</span>':s.left>0?`<span class="ow-tag am">${s.pay_on?'Chi '+fD(s.pay_on).slice(0,5):'Chưa trả'}</span>`:'<span class="ow-tag gn">Xong</span>')).join('')||'<div class="ow-emp">Chưa có lương.</div>'}`}};
    const S7=`    <section class="ow-7 ${T.owner?'':'ok'}"><div><div class="k"><span class="ow-no">${m._onlyPrep?'📌':'7'}</span>Cần chuẩn bị${m._onlyPrep?' · '+fD(m.from)+' – '+fD(m.to):''}</div><h3>Tiền chủ công ty phải chuẩn bị để bù chi lương kỳ này</h3>
      <div class="big">${T.owner?cu(T.owner)+' đ':'0 đ'}</div><div style="font-size:13px;color:#5B4524">${T.owner?'Tiền thu được từ doanh thu kỳ chưa đủ trả lương nhân viên – chủ công ty cần bù phần thiếu.':'Tiền đã thu đủ trả lương, còn dư '+fN(T.diff7)+' đ.'}</div>
      ${T.salNet?`<div style="font-size:12.5px;color:#5B4524;margin-top:4px">${T.salPaid>=T.salNet?'✅ Đã chi đủ lương '+fN(T.salNet)+' đ':'Lương đã chi '+fN(T.salPaid)+' đ · còn phải chi <b>'+fN(T.salNet-T.salPaid)+' đ</b>'}</div>`:''}
      ${m.payOn?`<span class="pd">📅 Ngày chi lương ${fD(m.payOn)}${pay!=null?(pay>0?' · còn '+pay+' ngày':pay===0?' · hôm nay':' · đã qua'):''}</span>`:''}</div>
      <div class="ow-eq"><div><small>Tiền đã thu</small><b class="num">${fN(T.paid)}</b></div><span>−</span><div><small>Lương thực lĩnh kỳ này</small><b class="num">${fN(T.salNet)}</b></div><span>=</span><div class="res"><small>${T.diff7<0?'Thiếu – chủ công ty chi':'Dư'}</small><b class="num">${fN(Math.abs(T.diff7))}</b></div></div></section>`;
    if(m._onlyPrep)return `<style>${CSS}</style><div class="ow ow-pin">${S7}</div>`;
    return `<style>${CSS}</style><div class="ow">
    <section class="ow-hero"><div class="ow-eb"><span>Kết quả kinh doanh</span><span>${fD(m.from)} – ${fD(m.to)}</span></div>
     <div class="ow-hg"><div class="ow-hl"><small>Doanh thu</small><div class="big">${cu(T.rev)}<i>đ</i></div><div class="meta">${T.n} đơn đã giao · đã thu ${pcs(T.paid,T.rev)}</div>
       <div class="ow-flow"><div class="lb">Mỗi đồng doanh thu đi đâu</div><div class="ow-fb"><span style="--w:${pc(T.cost,base)}%;background:#FBBF24"></span><span style="--w:${pc(T.lab,base)}%;background:#A5B4FC"></span>${T.profit>0?`<span style="--w:${pc(T.profit,base)}%;background:#34D399"></span>`:''}</div>
       <div class="ow-lg"><div><i style="background:#FBBF24"></i>Chi phí<b class="num">${fN(T.cost)}</b><em>${pcs(T.cost,T.rev)}</em></div><div><i style="background:#A5B4FC"></i>Lương<b class="num">${fN(T.lab)}</b><em>${pcs(T.lab,T.rev)}</em></div><div><i style="background:${T.profit<0?'#FB7185':'#34D399'}"></i>${T.profit<0?'Lỗ':'Lợi nhuận'}<b class="num">${fN(T.profit)}</b><em>${pcs(T.profit,T.rev)}</em></div></div></div></div>
      <div class="ow-pf"><div class="ow-ring" data-p="${Math.max(0,Math.min(100,pc(T.paid,T.rev)))}"><b>${pcs(T.paid,T.rev)}</b></div><div><small>Lợi nhuận</small><div class="v">${cu(T.profit)}</div><small>Vòng tròn = phần doanh thu đã thu tiền</small><span class="ow-ok ${crmOk?'':'bad'}">${crmOk?'✓ Khớp báo cáo B02 trên CRM':'⚠ Lệch CRM '+fN(T.profit-m.crm)}</span></div></div></div></section>
    <div class="ow-kp">${tiles.map(x=>`<button class="ow-t" style="--c:${x.c}" ${x.go?`data-go="${x.go}"`:'data-go="dt"'}><span class="go">›</span><div class="ow-th"><span class="ow-no">${x.n}</span>${x.l}</div><div class="v">${cu(x.v)}</div><div class="f">${x.f}</div>${x.bar!=null?`<div class="ow-mb"><span style="--w:${Math.min(100,x.bar)}%"></span></div>`:''}</button>`).join('')}</div>
    ${m._noPrep?'':S7}
    <details class="ow-fold"><summary>📊 Chi phí theo nhóm & tình hình thu tiền <span>${fN(T.cost)} đ · đã thu ${pcs(T.paid,T.rev)}</span></summary><div class="ow-2"><section class="ow-c"><h4>Chi phí theo nhóm <span>${fN(T.cost)} đ</span></h4>${m.groups.map(([g,v])=>`<div class="ow-bar"><div class="r1"><span>${esc(g)}</span><b class="num">${fN(v)}<em>${pcs(v,T.cost)}</em></b></div><div class="tr"><span style="--w:${pc(v,m.groups[0][1])}%"></span></div></div>`).join('')||'<div class="ow-emp">Chưa có chi phí.</div>'}</section>
     <section class="ow-c"><h4>Tình hình thu tiền <span>trên doanh thu kỳ</span></h4><div class="ow-dn"><div class="ow-donut" style="--bg:conic-gradient(${cg||'#E5E7EB 0 100%'})"><div><b>${pcs(T.paid,T.rev)}</b><small>đã thu</small></div></div>
      <div class="ow-dl">${donut.map(([l,v,c])=>`<div><i style="background:${c}"></i><span>${l}</span><b class="num">${fN(v)}</b></div>`).join('')}</div></div></section></div></details>
    <details class="ow-fold" id="owDtF"><summary>📋 Danh sách chi tiết: doanh thu, đã thu, chưa thu, chi phí, lương <span>bấm để xem · mới nhất trước</span></summary><section class="ow-dt" id="owDt"><div class="ow-sg"><div class="ow-seg" id="owTabs">${Object.entries(lists).map(([k,x],i)=>`<button data-t="${k}" class="${i?'':'on'}">${x.l}<em>${x.n}</em></button>`).join('')}</div><label class="ow-q"><input id="owQ" type="search" placeholder="Tìm khách, mã đơn, nhân viên…" aria-label="Tìm kiếm"></label></div>
     ${Object.entries(lists).map(([k,x],i)=>`<div class="ow-ls owp" data-p="${k}"${i?' hidden':''}>${x.h}</div>`).join('')}</section></details></div>`}

  function needHtml(m){const T=m.T;if(!T||!(T.salNet||T.paid))return '';const ok=!T.owner;
    return `<section class="ow ow-7 ${ok?'ok':''}" style="margin:0 0 14px"><div><div class="k"><span class="ow-no">!</span>Chủ công ty cần chuẩn bị · ${esc(fD(m.from))} – ${esc(fD(m.to))}</div><h3>Tiền phải chuẩn bị để bù các khoản phải chi (lương) trong kỳ</h3>
      <div class="big">${cu(T.owner)} đ</div><div style="font-size:13px;color:#5B4524">${ok?'Tiền đã thu đủ trả lương, còn dư '+fN(T.diff7)+' đ.':'Tiền thu được từ doanh thu kỳ chưa đủ trả lương – chủ công ty cần bù phần thiếu.'}</div>
      ${T.salNet?`<div style="font-size:12.5px;color:#5B4524;margin-top:4px">${T.salPaid>=T.salNet?'✅ Đã chi đủ lương':'Còn phải chi lương <b>'+fN(T.salNet-T.salPaid)+' đ</b>'}${m.payOn?' · ngày chi '+fD(m.payOn):''}</div>`:''}</div>
      <div class="ow-eq"><div><small>Tiền đã thu</small><b class="num">${fN(T.paid)}</b></div><span>−</span><div><small>Lương thực lĩnh</small><b class="num">${fN(T.salNet)}</b></div><span>=</span><div class="res"><small>${T.diff7<0?'Thiếu – chủ công ty bù':'Dư'}</small><b class="num">${fN(Math.abs(T.diff7))}</b></div></div></section>`}
  function bind(root){const ow=root.querySelector('.ow');if(!ow)return;
    const tab=k=>{root.querySelectorAll('#owTabs button').forEach(x=>x.classList.toggle('on',x.dataset.t===k));root.querySelectorAll('.owp').forEach(p=>p.hidden=p.dataset.p!==k);filt()};
    const filt=()=>{const q=(root.querySelector('#owQ').value||'').trim().toLowerCase();root.querySelectorAll('.owp:not([hidden]) .ow-it').forEach(e=>e.style.display=!q||e.dataset.q.includes(q)?'':'none')};
    root.querySelectorAll('#owTabs button').forEach(b=>b.onclick=()=>tab(b.dataset.t));root.querySelector('#owQ').oninput=filt;
    root.querySelectorAll('.ow-t').forEach(b=>b.onclick=()=>{const fd=root.querySelector('#owDtF');if(fd)fd.open=true;tab(b.dataset.go);root.querySelector('#owDt').scrollIntoView({behavior:'smooth',block:'start'})});
    const red=matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(()=>requestAnimationFrame(()=>ow.classList.add('in')));
    const ring=root.querySelector('.ow-ring'),P=N(ring&&ring.dataset.p);
    const els=[...root.querySelectorAll('.cu')];if(red){if(ring)ring.style.setProperty('--p',P);return}
    const t0=performance.now(),D=900,ease=x=>1-Math.pow(1-x,3);
    const step=now=>{const k=Math.min(1,(now-t0)/D),e=ease(k);els.forEach(el=>{el.textContent=fN(N(el.dataset.v)*e)});if(ring)ring.style.setProperty('--p',P*e);if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}

  async function lib(){if(window.ExcelJS)return window.ExcelJS;await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});return window.ExcelJS}
  async function excel(m,label){const EX=await lib(),wb=new EX.Workbook();wb.creator='CRM KHG';wb.calcProperties.fullCalcOnLoad=true;const T=m.T;
    const F={name:'Arial',size:10},FB={...F,bold:true},NUM='#,##0;(#,##0);"-"',DF='dd/mm/yyyy',HF={type:'pattern',pattern:'solid',fgColor:{argb:'FF1F4E78'}},TF={type:'pattern',pattern:'solid',fgColor:{argb:'FFDDEBF7'}};
    const th={style:'thin',color:{argb:'FFBFBFBF'}},B={top:th,left:th,bottom:th,right:th};const L=n=>{let s='';while(n>0){const r=(n-1)%26;s=String.fromCharCode(65+r)+s;n=Math.floor((n-1)/26)}return s};
    const per=`${label?label+' · ':''}${fD(m.from)} – ${fD(m.to)}`;const rep=wb.addWorksheet('BÁO CÁO',{views:[{showGridLines:false,state:'frozen',ySplit:4}],pageSetup:{paperSize:9,fitToPage:true,fitToWidth:1,fitToHeight:0}});
    // cols: {h,w,t:'m'|'d'|'n',v:(r)=>val | f:(R)=>formula, res:(r)=>result}
    const sheet=(name,title,cols,rows,opt={})=>{const ws=wb.addWorksheet(name,{views:[{state:'frozen',ySplit:4}],pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0}});
      ws.getCell('A1').value=title;ws.getCell('A1').font={...FB,size:13};ws.getCell('A2').value='Nguồn: CRM KHG – '+per;ws.getCell('A2').font={...F,italic:true,size:9,color:{argb:'FF595959'}};
      const all=[{h:'STT',w:5,t:'n',v:(r,i)=>i+1},...cols];all.forEach((c,j)=>{const x=ws.getCell(4,j+1);x.value=c.h;x.font={...FB,color:{argb:'FFFFFFFF'}};x.fill=HF;x.border=B;x.alignment={horizontal:'center',vertical:'middle',wrapText:true};ws.getColumn(j+1).width=c.w});ws.getRow(4).height=30;
      rows.forEach((r,i)=>{const R=5+i;all.forEach((c,j)=>{const x=ws.getCell(R,j+1);let v=c.f?{formula:c.f(R,r),result:c.res?c.res(r):undefined}:c.v(r,i);if(c.t==='d'&&!c.f)v=dt(v);x.value=v==null||v===''?null:v;x.font={...F};x.border=B;if(c.t==='m')x.numFmt=NUM;if(c.t==='d'){x.numFmt=DF;x.alignment={horizontal:'center'}}})});
      const last=4+Math.max(rows.length,1),tr=last+1;ws.getCell(tr,2).value='TỔNG CỘNG';ws.getCell(tr,2).font=FB;const ref={};
      all.forEach((c,j)=>{const x=ws.getCell(tr,j+1);x.fill=TF;x.border=B;const col=L(j+1);ref[c.k||c.h]=`'${name}'!${col}5:${col}${last}`;if(c.t==='m'&&!c.nt){x.value={formula:`SUM(${col}5:${col}${last})`,result:rows.reduce((s,r)=>s+N(c.res?c.res(r):c.v(r)),0)};x.numFmt=NUM;x.font=FB;ref['T:'+(c.k||c.h)]=`'${name}'!${col}${tr}`}});
      if(opt.note){ws.getCell(tr+2,2).value=opt.note;ws.getCell(tr+2,2).font={...F,italic:true,size:9}}return {ws,ref,tr,last}};
    const D1=sheet('DOANH THU','DOANH THU – ĐƠN HÀNG ĐÃ GIAO',[{h:'Ngày giao',w:11,t:'d',v:r=>r.d},{h:'Mã đơn',w:17,v:r=>r.ref},{h:'Khách hàng',w:42,v:r=>r.who},{h:'Tuyến / nội dung',w:38,v:r=>r.note},{h:'Doanh thu',w:14,t:'m',v:r=>r.amt},{h:'Đã thu',w:13,t:'m',v:r=>r.paid},{h:'Còn phải thu',w:14,t:'m',f:R=>`F${R}-G${R}`,res:r=>r.amt-r.paid},{h:'Hạn thu',w:11,t:'d',v:r=>r.due},{h:'Tình trạng',w:10,f:R=>`IF(H${R}<=0,"Đã thu","Chưa thu")`,res:r=>r.amt-r.paid<=0?'Đã thu':'Chưa thu'}],m.rev);
    const D2=sheet('ĐÃ THU','CÁC KHOẢN ĐÃ THU',[{h:'Ngày thu',w:11,t:'d',v:r=>r.paid_on},{h:'Mã đơn',w:17,v:r=>r.ref},{h:'Khách hàng',w:42,v:r=>r.who},{h:'Ngày giao',w:11,t:'d',v:r=>r.d},{h:'Doanh thu đơn',w:14,t:'m',v:r=>r.amt},{h:'Số tiền đã thu',w:14,t:'m',v:r=>r.paid}],m.rev.filter(r=>r.paid>0));
    const open=m.rev.filter(r=>r.open>0).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9'));
    const D3=sheet('CHƯA THU','CÁC KHOẢN CHƯA THU (CÔNG NỢ PHẢI THU)',[{h:'Mã đơn',w:17,v:r=>r.ref},{h:'Khách hàng',w:42,v:r=>r.who},{h:'Ngày giao',w:11,t:'d',v:r=>r.d},{h:'Doanh thu',w:13,t:'m',v:r=>r.amt},{h:'Đã thu',w:12,t:'m',v:r=>r.paid},{h:'Còn phải thu',w:14,t:'m',k:'open',f:R=>`E${R}-F${R}`,res:r=>r.open},{h:'Hạn thu',w:11,t:'d',v:r=>r.due},{h:'Số ngày còn lại đến hạn',w:12,t:'n',f:R=>`IF(H${R}="","",H${R}-$I$2)`,res:r=>r.due?dd(m.today,r.due):''},{h:'Tình trạng',w:18,k:'st',f:R=>`IF(H${R}="","Chưa có hạn thu",IF(I${R}<0,"Quá hạn",IF(I${R}=0,"Đến hạn hôm nay","Trong hạn")))`,res:r=>dueSt(r.due,m.today)}],open);
    D3.ws.getCell('H2').value='Ngày tính:';D3.ws.getCell('H2').font={...FB,size:9};D3.ws.getCell('I2').value=dt(m.today);D3.ws.getCell('I2').numFmt=DF;D3.ws.getCell('I2').font={...F,size:9,color:{argb:'FF0000FF'}};
    const D4=sheet('CHI PHÍ','CHI PHÍ (KHÔNG GỒM LƯƠNG – xem sheet LƯƠNG NHÂN VIÊN)',[{h:'Ngày',w:11,t:'d',v:r=>r.d},{h:'Nhóm chi phí',w:30,k:'grp',v:r=>r.grp},{h:'Đối tượng / nơi chi',w:34,v:r=>r.who},{h:'Diễn giải / xe',w:56,v:r=>r.note},{h:'Số tiền',w:14,t:'m',k:'amt',v:r=>r.amt}],m.cost,{note:'Không gồm các khoản CRM không tính vào chi phí (mua hàng nhập kho, trả gốc vay…) – giống Báo cáo tài chính B02 trên CRM.'});
    const D5=sheet('LƯƠNG NHÂN VIÊN','BẢNG LƯƠNG NHÂN VIÊN',[{h:'Mã NV',w:8,v:r=>r.code},{h:'Họ tên',w:24,v:r=>r.name},{h:'Chức danh',w:10,v:r=>r.role},{h:'Kỳ lương',w:24,v:r=>r.per},{h:'Ngày công',w:8,t:'n',v:r=>r.days||null},{h:'Tổng lương',w:13,t:'m',v:r=>r.gross},{h:'BHXH',w:10,t:'m',v:r=>r.ins},{h:'Khấu trừ',w:10,t:'m',v:r=>r.ded},{h:'Tạm ứng',w:11,t:'m',k:'adv',v:r=>r.adv},{h:'Thực lĩnh',w:13,t:'m',k:'net',f:R=>`G${R}-H${R}-I${R}-J${R}`,res:r=>r.net},{h:'Đã trả',w:11,t:'m',v:r=>r.paid},{h:'Còn phải trả',w:13,t:'m',k:'left',f:(R,r)=>r.accr?'0':`K${R}-L${R}`,res:r=>r.left},{h:'Ngày chi',w:11,t:'d',v:r=>r.pay_on},{h:'Lương tính vào kỳ báo cáo',w:14,t:'m',k:'alloc',v:r=>r.alloc}],m.sal,{note:'Cột "Lương tính vào kỳ báo cáo" = phần lương thuộc kỳ đang xem (phân bổ theo ngày như CRM). Xem cả tháng thì bằng Tổng lương.'});
    // BÁO CÁO
    [5,52,18,36].forEach((w,i)=>rep.getColumn(i+1).width=w);rep.getCell('A1').value='BÁO CÁO TÓM TẮT – CÔNG TY TNHH KIM HOÀNG GIA';rep.getCell('A1').font={...FB,size:14};
    rep.getCell('A2').value=per+' · Mọi số là công thức lấy từ các sheet chi tiết.';rep.getCell('A2').font={...F,italic:true,size:9,color:{argb:'FF595959'}};
    ['STT','Khoản mục','Số tiền (đ)','Lấy từ sheet'].forEach((h,j)=>{const x=rep.getCell(4,j+1);x.value=h;x.font={...FB,color:{argb:'FFFFFFFF'}};x.fill=HF;x.border=B;x.alignment={horizontal:'center'}});
    let r=5;const row=(no,lb,fm,res,src,bold,o={})=>{const c=[no,lb,{formula:fm,result:res},src];c.forEach((v,j)=>{const x=rep.getCell(r,j+1);x.value=v;x.border=B;x.font={...F,bold:!!bold,...(o.color&&j===2?{color:{argb:o.color}}:{})};if(bold)x.fill=TF});rep.getCell(r,3).numFmt=o.fmt||NUM;return 'C'+(r++)};
    const q=s=>'"'+String(s).replace(/"/g,'""')+'"';
    const cDT=row('1','DOANH THU',D1.ref['T:Doanh thu'],T.rev,'DOANH THU',1);row('','Số đơn hàng đã giao',`COUNTIF(${D1.ref['Doanh thu']},">0")`,T.n,'DOANH THU',0,{fmt:'0'});
    const cDA=row('2','ĐÃ THU',D2.ref['T:Số tiền đã thu'],T.paid,'ĐÃ THU',1);
    const cCT=row('3','CHƯA THU',D3.ref['T:open'],T.open,'CHƯA THU',1);row('','   – trong đó đã quá hạn',`SUMIFS(${D3.ref.open},${D3.ref.st},"Quá hạn")`,T.late,'CHƯA THU');row('','   – chưa có hạn thu',`SUMIFS(${D3.ref.open},${D3.ref.st},"Chưa có hạn thu")`,T.nodue,'CHƯA THU');
    row('','Kiểm tra: Doanh thu − Đã thu − Chưa thu',`${cDT}-${cDA}-${cCT}`,T.rev-T.paid-T.open,'0 là khớp');
    const cCP=row('4','CHI PHÍ (không gồm lương)',D4.ref['T:amt'],T.cost,'CHI PHÍ',1);m.groups.forEach(([g,v])=>row('','   – '+g,`SUMIFS(${D4.ref.amt},${D4.ref.grp},${q(g)})`,v,'CHI PHÍ'));
    const cLG=row('5','LƯƠNG NHÂN VIÊN (tổng lương)',D5.ref['T:alloc'],T.lab,'LƯƠNG NHÂN VIÊN',1);row('','   – đã tạm ứng',D5.ref['T:adv'],T.adv,'LƯƠNG NHÂN VIÊN');const cLeft=row('','   – còn phải trả',D5.ref['T:left'],T.salLeft,'LƯƠNG NHÂN VIÊN');
    const cLN=row('6','LỢI NHUẬN = Doanh thu − Chi phí − Lương',`${cDT}-${cCP}-${cLG}`,T.profit,'',1);
    const c7=r;row('7','TIỀN CHỦ CÔNG TY PHẢI CHUẨN BỊ (BÙ CHI LƯƠNG)',`C${c7+4}`,T.owner,'',1,{color:'FFC00000'});
    row('','   – Tiền đã thu (mục 2)',cDA,T.paid,'ĐÃ THU');row('','   – Lương thực lĩnh phải chi nhân viên (mục 5)',`${D5.ref['T:net']}-SUMIFS(${D5.ref.net},${D5.ref['Kỳ lương']},"Tạm tính*")`,T.salNet,'LƯƠNG NHÂN VIÊN');
    row('','   – Đã thu trừ lương phải chi (âm = thiếu)',`C${c7+1}-C${c7+2}`,T.diff7,'');row('','   → Chủ công ty phải chuẩn bị bù',`MAX(0,C${c7+2}-C${c7+1})`,T.owner,(m.payOn?'Ngày chi lương: '+fD(m.payOn):'')+(T.salNet&&T.salPaid>=T.salNet?' · đã chi đủ lương':T.salNet?' · còn phải chi '+fN(T.salNet-T.salPaid):''),1,{color:'FFC00000'});
    r++;rep.getCell(r,2).value='Đối chiếu – lợi nhuận trước thuế trên CRM (B02):';rep.getCell(r,2).font={...F,italic:true,size:9};rep.getCell(r,3).value=m.crm;rep.getCell(r,3).numFmt=NUM;rep.getCell(r,3).font={...F,size:9,color:{argb:'FF0000FF'}};r++;
    rep.getCell(r,2).value='Chênh lệch so với CRM (0 là khớp):';rep.getCell(r,2).font={...F,italic:true,size:9};rep.getCell(r,3).value={formula:`${cLN}-C${r-1}`,result:T.profit-m.crm};rep.getCell(r,3).numFmt=NUM;
    if(window.KHGFLOW&&m.flow)try{KHGFLOW.sheets(wb,m.flow,{F,FB,NUM,DF,HF,TF,B,dt})}catch(e){console.error(e)}
    const buf=await wb.xlsx.writeBuffer();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));a.download=`KHG_Bao_cao_${m.from}_${m.to}.xlsx`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);return buf}
  function prep(m){return html(Object.assign({},m,{_onlyPrep:true}))}
  window.KHGOWN={model,html,bind,excel,needHtml,prep};
})();
