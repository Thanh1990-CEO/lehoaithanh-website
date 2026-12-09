/* KHG – Dòng tiền & nguồn vốn (app Chủ công ty + CRM). Dữ liệu: RPC khg_owner_flow(p_token,p_from,p_to).
   Tiền đang có · tiền từ đâu – chi vào đâu · sổ vay (theo hình thức) · quẹt thẻ tín dụng · khoản chờ xác nhận nguồn · dự chi 7 ngày.
   KHGFLOW.html(f) · KHGFLOW.bind(root) · KHGFLOW.sheets(wb,f,ctx) */
(function(){
  const N=x=>Number(x)||0,R=x=>Math.round(N(x));
  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const fN=n=>R(n).toLocaleString('vi-VN');
  const fD=d=>{const m=String(d||'').match(/(\d{4})-(\d{2})-(\d{2})/);return m?`${m[3]}/${m[2]}/${m[1]}`:''};
  const U=s=>new Date(String(s).slice(0,10)+'T12:00:00Z'),dd=(a,b)=>Math.round((U(b)-U(a))/864e5);
  const WD=['CN','T2','T3','T4','T5','T6','T7'],wd=s=>WD[U(s).getUTCDay()];
  const ACC={tien_mat:'Tiền mặt (Giám đốc giữ)',ngan_hang:'Tài khoản ngân hàng'};
  const CAT={chi_luong:'Lương nhân viên',chi_nhien_lieu:'Nhiên liệu',chi_khac:'Cầu đường, bốc xếp, chi khác',chi_mua_hang:'Mua hàng',chi_xe_lien_ket:'Trả xe liên kết',chi_thue_kho:'Thuê kho',chi_bao_hiem:'Bảo hiểm',chi_thue:'Thuế, phí',chi_vay:'Trả nợ vay',khac:'Khác'};
  const ITEM={nhien_lieu:'Nhiên liệu',cau_duong:'Vé cầu đường',boc_xep_thue:'Bốc xếp thuê',sua_chua:'Sửa chữa',khac:'Chi khác',mua_hang:'Mua hàng',an_ca:'Ăn ca',phi_ben_bai:'Phí bến bãi'};
  const APK={xe_lien_ket:'Xe liên kết',nha_cung_cap:'Nhà cung cấp',khac:'Khác'};
  const short=s=>String(s||'').replace(/^(CÔNG TY|Công ty)\s+(TNHH|Cổ phần|CỔ PHẦN|CP)\s*(MTV|Một thành viên)?\s*/i,'').slice(0,40);
  const SC={tien_khach_hang:'#059669',tien_vay:'#6366F1',the_tin_dung:'#E11D48',von_chu_so_huu:'#0EA5E9',giam_doc_ung:'#F59E0B',tai_xe_ung:'#F59E0B',tam_ung:'#14B8A6',khac:'#64748B',chua_ro:'#9CA3AF',cong_no_ncc:'#A16207'};

  function calc(f){
    const loans=(f.loans||[]).filter(l=>l.status!=='da_tra'),T={};
    T.cash=N(f.cash_now);T.ar=N(f.ar&&f.ar.open);T.arLate=N(f.ar&&f.ar.late);T.ap=N(f.ap&&f.ap.open);T.apLate=N(f.ap&&f.ap.late);T.sal=N(f.sal&&f.sal.open);
    T.loan=loans.reduce((s,l)=>s+N(l.left),0);T.loanLate=loans.filter(l=>l.due&&l.due<=f.today).reduce((s,l)=>s+N(l.left),0);
    T.net=T.cash+T.ar-T.ap-T.sal-T.loan;T.pend=(f.pending||[]).reduce((s,x)=>s+N(x.amount),0);T.card=(f.card||[]).reduce((s,x)=>s+N(x.amount),0);
    let bal=T.cash;const fc=(f.fc||[]).map(x=>{const out=N(x.ops)+N(x.ap)+N(x.sal)+N(x.loan),inn=N(x.ar);bal+=inn-out;return {...x,out,inn,bal}});
    T.fcOut=fc.reduce((s,x)=>s+x.out,0);T.fcIn=fc.reduce((s,x)=>s+x.inn,0);T.fcOps=fc.reduce((s,x)=>s+N(x.ops),0);T.fcEnd=bal;
    const od=f.overdue_now||{};T.odOut=N(od.ap)+N(od.sal)+N(od.loan);T.afterOd=T.fcEnd-T.odOut;
    const lenders={};loans.forEach(l=>{const k=l.lender||'Khác';(lenders[k]=lenders[k]||{n:0,amt:0,left:0,forms:new Set()});lenders[k].n++;lenders[k].amt+=N(l.amount);lenders[k].left+=N(l.left);lenders[k].forms.add(l.form_label)});
    const src=(f.src||[]).filter(s=>N(s.in_p)||N(s.out_p)||N(s.in_all)||N(s.out_all));
    // Kế hoạch trả nợ: ưu tiên do kế toán đặt → khoản đã đến/quá hạn → hạn sớm → lãi cao → vay trước
    const today=f.today,rk=l=>[l.prio!=null?0:1,N(l.prio),(l.due&&l.due<=today)?0:1,l.due||'9999',-N(l.rate),String(l.borrowed||'')];
    const cmp=(a,b)=>{const A=rk(a),B=rk(b);for(let i=0;i<A.length;i++){if(A[i]<B[i])return -1;if(A[i]>B[i])return 1}return 0};
    const plan=loans.filter(l=>N(l.left)>0).slice().sort(cmp);
    const pool=[],free=Math.max(0,T.afterOd);if(free>0)pool.push({lb:'Tiền đang có còn dư (sau chi vận hành 7 ngày và các khoản phải trả đã quá hạn)',amt:free,d:today});
    ((f.ar&&f.ar.list)||[]).slice().sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999')).forEach(a=>pool.push({lb:'Tiền khách '+short(a.who)+(a.ref?' · '+a.ref:''),amt:N(a.open),d:a.due?(a.due<today?today:a.due):null,late:!!(a.due&&a.due<today),nodue:!a.due}));
    plan.forEach((l,i)=>{l.rank=i+1;let need=N(l.left);l.src=[];while(need>0.5&&pool.length){const p=pool[0],take=Math.min(need,p.amt);l.src.push({...p,amt:take});p.amt-=take;need-=take;if(p.amt<=0.5)pool.shift()}
      l.gap=Math.max(0,Math.round(need));const ds=l.src.filter(x=>x.d).map(x=>x.d).sort();l.eta=l.plan||(l.gap>0||l.src.some(x=>x.nodue)?null:(ds[ds.length-1]||null))});
    T.loanAmt=loans.reduce((s,l)=>s+N(l.amount),0);T.loanUsed=loans.reduce((s,l)=>s+N(l.used),0);T.loanIdle=loans.reduce((s,l)=>s+N(l.idle),0);T.loanRepaid=loans.reduce((s,l)=>s+N(l.repaid),0);
    const S=(k,c)=>src.filter(x=>x.code===c).reduce((a,x)=>a+N(x[k]),0);
    T.pIn=src.reduce((a,x)=>a+N(x.in_p),0);T.pCust=S('in_p','tien_khach_hang');T.pLoanCash=S('in_p','tien_vay');T.pCard=S('out_p','the_tin_dung');T.pLoan=T.pLoanCash+T.pCard;T.pOut=src.reduce((a,x)=>a+N(x.out_p),0);
    return {T,fc,loans,lenders,src,plan}}

  const CSS=`.fl{--ow-ink:#0B1F1A;--ow-mut:#62736E;--ow-line:#E3EBE8;--ow-card:#fff;--ow-sh:0 1px 2px rgba(16,40,34,.04),0 8px 24px -12px rgba(16,40,34,.18);color:var(--ow-ink);margin-top:16px}.fl *{box-sizing:border-box}.fl .num{font-variant-numeric:tabular-nums;white-space:nowrap}
.fl .ow-c{background:var(--ow-card);border:1px solid var(--ow-line);border-radius:18px;padding:16px;box-shadow:var(--ow-sh);min-width:0}.fl .ow-c h4{margin:0 0 12px;font-size:14px;display:flex;justify-content:space-between;gap:8px;align-items:baseline;flex-wrap:wrap}.fl .ow-c h4 span{font-size:12px;color:var(--ow-mut);font-weight:500}
.fl .ow-emp{padding:20px;text-align:center;color:var(--ow-mut);font-size:13px}.fl details.more{margin-top:18px}.fl details.more>summary{cursor:pointer;list-style:none;background:#fff;border:1px dashed #C9D6D2;border-radius:14px;padding:12px 14px;font-weight:700;color:#0A5C4C;text-align:center}.fl details.more[open]>summary{margin-bottom:12px}.fl h2.fl-t{font-size:17px;margin:22px 2px 10px;display:flex;gap:8px;align-items:center}.fl h2.fl-t small{font-size:12px;color:var(--ow-mut);font-weight:500}
.fl-hero{border-radius:22px;padding:18px 20px;color:#fff;background:radial-gradient(120% 140% at 0% 0%,#1E3A8A 0%,rgba(30,58,138,0) 55%),linear-gradient(150deg,#0F172A 0%,#1E293B 60%,#334155 100%);box-shadow:0 18px 40px -22px rgba(15,23,42,.8)}
.fl-hero .eb{font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;opacity:.75;font-weight:700;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
.fl-hero .big{font-size:38px;font-weight:800;line-height:1.1;margin:6px 0 2px}.fl-hero .big i{font-style:normal;font-size:17px;opacity:.6;margin-left:4px}
.fl-acc{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.fl-acc span{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.15);border-radius:99px;padding:4px 10px;font-size:12.5px}.fl-acc b{margin-left:4px}.fl-acc .neg b{color:#FCA5A5}
.fl-pos{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-top:14px}.fl-pos div{background:rgba(255,255,255,.07);border-radius:14px;padding:9px 10px;min-width:0}.fl-pos small{display:block;font-size:11px;opacity:.7;line-height:1.3}.fl-pos b{display:block;font-size:15px;margin-top:2px}
.fl-pos .op{text-align:center;align-self:center;background:none;font-size:18px;opacity:.6;padding:0}.fl-pos .res{background:#fff;color:#0F172A}.fl-pos .res small{opacity:.65}.fl-pos .res.bad b{color:#BE123C}.fl-pos .res.ok b{color:#047857}
.fl-note{font-size:12px;opacity:.8;margin-top:10px;line-height:1.5}
.fl-g2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}
.fl-src{display:grid;gap:10px}.fl-sr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;align-items:center;font-size:13px}.fl-sr .nm{display:flex;gap:8px;align-items:center;font-weight:600;min-width:0}.fl-sr .nm i{width:10px;height:10px;border-radius:3px;flex:none}
.fl-sr .vv{text-align:right;font-size:12px;color:var(--ow-mut);white-space:nowrap}.fl-sr .vv b{color:var(--ow-ink);font-size:13.5px}.fl-sr .tr{grid-column:1/-1;height:6px;border-radius:99px;background:#F1F5F4;overflow:hidden;display:flex}.fl-sr .tr span{display:block;height:100%}
.fl-tb{width:100%;border-collapse:collapse;font-size:12.5px}.fl-tb th{text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:var(--ow-mut);font-weight:700;padding:7px 8px;border-bottom:1px solid var(--ow-line);white-space:nowrap}
.fl-tb td{padding:8px;border-bottom:1px solid #EEF3F1;vertical-align:top}.fl-tb td.n,.fl-tb th.n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}.fl-tb tfoot td{font-weight:800;background:#F8FAF9;border-bottom:0}
.fl-tw{overflow-x:auto;margin:0 -4px;padding:0 4px}.fl-bd{display:inline-block;font-size:11px;font-weight:700;padding:2px 8px;border-radius:99px;background:#EEF2FF;color:#4338CA;white-space:nowrap}.fl-bd.card{background:#FFE4E6;color:#BE123C}.fl-bd.late{background:#FEE2E2;color:#B91C1C}.fl-bd.ok{background:#D1FAE5;color:#065F46}
.fl-mut{color:var(--ow-mut);font-size:11.5px}.fl-warn{border-radius:18px;padding:14px 16px;background:#FFFBEB;border:1px solid #FDE68A}.fl-warn h4{margin:0 0 8px;font-size:14px;color:#92400E}
.fl-fc .neg{color:#BE123C;font-weight:800}.fl-fc .pos{color:#047857;font-weight:800}.fl-fct{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:12px}.fl-fct div{background:#F8FAF9;border:1px solid var(--ow-line);border-radius:14px;padding:10px 12px}.fl-fct small{display:block;font-size:11.5px;color:var(--ow-mut)}.fl-fct b{font-size:16px}
.fl-tcv{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}.fl-tcv div{border-radius:14px;padding:10px 12px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.14);min-width:0}.fl-tcv small{display:block;font-size:11.5px;opacity:.75}.fl-tcv b{display:block;font-size:19px;margin:2px 0}.fl-tcv span{font-size:11.5px;opacity:.75}
.fl-tcv .in b{color:#6EE7B7}.fl-tcv .out b{color:#FCA5A5}.fl-tcv .ln b{color:#C4B5FD}
.fl-ln{border:1px solid var(--ow-line);border-radius:16px;padding:12px 14px;margin-top:10px;background:#fff}.fl-ln.late{border-color:#FCA5A5;background:#FFFBFB}
.fl-ln .hd{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center}.fl-ln .rk{width:28px;height:28px;border-radius:9px;display:grid;place-items:center;font-weight:800;color:#fff;background:#6366F1;flex:none}.fl-ln.late .rk{background:#E11D48}
.fl-ln .hd .lf{margin-left:auto;text-align:right}.fl-ln .hd .lf small{display:block;font-size:11px;color:var(--ow-mut)}.fl-ln .hd .lf b{font-size:17px}
.fl-ln .g4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:10px}.fl-ln .g4>div{background:#F8FAF9;border-radius:12px;padding:9px 10px;font-size:12.5px;min-width:0;line-height:1.5}.fl-ln .g4 small{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:var(--ow-mut);font-weight:700;margin-bottom:2px}
.fl-ln .gap{color:#BE123C;font-weight:700}
.fl-forms{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px}.fl-forms div{border:1px solid var(--ow-line);border-radius:12px;padding:9px 11px;font-size:12.5px;background:#fff}.fl-forms b{display:block;font-size:13px;margin-bottom:2px}
@media(max-width:860px){.fl-ln .g4{grid-template-columns:repeat(2,minmax(0,1fr))}.fl-g2{grid-template-columns:minmax(0,1fr)}.fl-pos{grid-template-columns:repeat(2,minmax(0,1fr))}.fl-pos .op{display:none}.fl-pos .res{grid-column:1/-1}.fl-fct{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:520px){.fl-tcv{grid-template-columns:minmax(0,1fr)}.fl-ln .g4{grid-template-columns:minmax(0,1fr)}.fl-sr{grid-template-columns:minmax(0,1fr)}.fl-sr .vv{text-align:left;white-space:normal}.fl h2.fl-t{flex-wrap:wrap}.fl-hero{padding:16px;border-radius:18px}.fl-hero .big{font-size:30px}.fl-tb{font-size:12px}.fl-tb td,.fl-tb th{padding:7px 6px}}`;

  function html(f){if(!f)return '';const {T,fc,loans,lenders,src,plan}=calc(f),t=f.today;
    const accs=(f.acc||[]).map(a=>`<span class="${N(a.bal)<0?'neg':''}">${esc(ACC[a.acc]||a.acc)}<b class="num">${fN(a.bal)}</b></span>`).join('');
    const tmNeg=(f.acc||[]).find(a=>a.acc==='tien_mat'&&N(a.bal)<0);
    const maxS=Math.max(1,...src.map(s=>Math.max(N(s.in_all),N(s.out_all))));
    const srcH=src.map(s=>{const c=SC[s.code]||'#64748B',left=N(s.in_all)-N(s.out_all);return `<div class="fl-sr"><div class="nm"><i style="background:${c}"></i><span>${esc(s.label)}</span></div>
      <div class="vv">${N(s.in_all)?`vào <b class="num">${fN(s.in_all)}</b> · `:''}chi <b class="num">${fN(s.out_all)}</b>${N(s.in_all)?` · còn <b class="num" style="color:${left<0?'#BE123C':'#047857'}">${fN(left)}</b>`:''}</div>
      <div class="tr"><span style="width:${N(s.in_all)/maxS*100}%;background:${c};opacity:.35"></span></div><div class="tr"><span style="width:${N(s.out_all)/maxS*100}%;background:${c}"></span></div></div>`}).join('');
    const loanRows=loans.map(l=>{const late=l.due&&l.due<=t&&N(l.left)>0;return `<tr><td><b>${esc(l.lender)}</b><div class="fl-mut">${esc(l.purpose||'')}</div></td><td><span class="fl-bd ${l.form==='the_tin_dung'?'card':''}">${esc(l.form_label||l.form)}</span><div class="fl-mut">${esc(l.to||'')}</div></td>
      <td>${fD(l.borrowed)}</td><td class="n">${fN(l.amount)}</td><td class="n">${fN(l.used)}${N(l.idle)>0?`<div class="fl-mut">chưa dùng ${fN(l.idle)}</div>`:''}</td><td class="n">${fN(l.repaid)}</td><td class="n"><b>${fN(l.left)}</b></td>
      <td>${l.due?`<span class="fl-bd ${late?'late':'ok'}">${late?'Quá hạn ':''}${fD(l.due)}</span>`:'<span class="fl-mut">Chưa hẹn</span>'}${N(l.rate)?`<div class="fl-mut">lãi ${l.rate}%/tháng</div>`:''}</td></tr>`}).join('');
    const USE=u=>Object.entries(u||{}).sort((a,b)=>N(b[1])-N(a[1])).map(([k,v])=>`${esc(CAT[k]||k)} <b>${fN(v)}</b>`).join('<br>');
    const SRCL=Object.fromEntries((f.sources||[]).map(x=>[x.code,x.label]));
    const planH=plan.map(l=>{const late=l.due&&l.due<=t;return `<div class="fl-ln ${late?'late':''}"><div class="hd"><span class="rk">${l.rank}</span><div><b>${esc(l.lender)}</b> · vay <b class="num">${fN(l.amount)}</b> ngày ${fD(l.borrowed)}<div class="fl-mut">${esc(l.form_label||l.form)}${l.to?' · '+esc(l.to):''}</div></div>
        <div class="lf"><small>Còn nợ</small><b class="num">${fN(l.left)}</b></div></div>
      <div class="g4"><div><small>Dùng vào việc gì</small>${esc(l.purpose||'')}${Object.keys(l.uses||{}).length?'<br>'+USE(l.uses):''}${N(l.idle)>0?`<br>Chưa dùng (còn trong quỹ) <b>${fN(l.idle)}</b>`:''}</div>
        <div><small>Hạn trả</small>${l.due?`<span class="fl-bd ${late?'late':'ok'}">${late?'Đã đến hạn ':''}${fD(l.due)}</span>`:'<span class="fl-mut">Chưa hẹn hạn trả</span>'}${N(l.rate)?`<br>Lãi ${String(l.rate).replace('.',',')}%/tháng`:'<br><span class="fl-mut">Không tính lãi</span>'}${N(l.repaid)?`<br>Đã trả ${fN(l.repaid)}`:''}</div>
        <div><small>Dự kiến trả</small>${l.eta?`<b>${fD(l.eta)}</b>${l.plan?' <span class="fl-mut">(kế toán hẹn)</span>':' <span class="fl-mut">(khi tiền khách về)</span>'}`:'<span class="gap">Chưa xác định được ngày</span>'}<br><span class="fl-mut">Thứ tự trả: ${l.rank}${l.prio!=null?' (kế toán đặt)':''}</span></div>
        <div><small>Nguồn tiền trả</small>${l.rsrc?`<b>${esc(SRCL[l.rsrc]||l.rsrc)}</b>${l.rnote?' – '+esc(l.rnote):''}<br><span class="fl-mut">Gợi ý theo dòng tiền:</span><br>`:''}${l.src.map(x=>`${esc(x.lb)}: <b>${fN(x.amt)}</b>${x.late?' <span class="fl-bd late">khách quá hạn – đòi ngay</span>':x.nodue?' <span class="fl-mut">(khách chưa hẹn ngày trả)</span>':x.d?` <span class="fl-mut">(${fD(x.d)})</span>`:''}`).join('<br>')||''}${l.gap?`<br><span class="gap">Còn thiếu ${fN(l.gap)} – chưa có nguồn trả</span>`:''}</div></div></div>`}).join('');
    const lend=Object.entries(lenders).map(([k,v])=>`<span class="fl-bd" style="background:#F1F5F9;color:#0F172A">${esc(k)}: ${v.n} khoản · còn nợ <b>${fN(v.left)}</b></span>`).join(' ');
    const cardRows=(f.card||[]).map((c,i)=>`<tr><td>${i+1}</td><td>${fD(c.d)}</td><td>${esc(c.plate||'')}</td><td>${esc(c.driver||'')}</td><td>${esc(c.station||'')}</td><td class="n">${c.liters?String(c.liters).replace('.',','):''}</td><td class="n">${c.price?fN(c.price):''}</td><td class="n"><b>${fN(c.amount)}</b></td></tr>`).join('');
    const pend=(f.pending||[]).map(x=>`<tr><td>${fD(x.d)}</td><td>${esc(ITEM[x.what]||CAT[x.what]||x.what)}</td><td>${esc(x.who||'')}</td><td class="n"><b>${fN(x.amount)}</b></td></tr>`).join('');
    const fcRows=fc.map(x=>`<tr><td><b>${wd(x.d)}</b> ${fD(x.d).slice(0,5)}</td><td class="n">${fN(x.ops)}</td><td class="n">${N(x.ap)?fN(x.ap):'–'}</td><td class="n">${N(x.sal)?fN(x.sal):'–'}</td><td class="n">${N(x.loan)?fN(x.loan):'–'}</td><td class="n">${N(x.inn)?'+'+fN(x.inn):'–'}</td><td class="n ${x.bal<0?'neg':'pos'}">${fN(x.bal)}</td></tr>`).join('');
    const ops=(f.ops||[]).map(o=>`${esc(o.g)} ~${fN(o.per_day)}/ngày`).join(' · ');
    const od=f.overdue_now||{};
    const salPaid=(f.sal_paid||[]).map(s=>`<tr><td>${esc(s.who)}</td><td>${esc(s.per)}</td><td>${fD(s.on)}</td><td class="n">${fN(s.paid)}</td><td>${esc(s.src||'')}</td></tr>`).join('');
    const apK=Object.entries((f.ap&&f.ap.kind)||{}).map(([k,v])=>`${APK[k]||k} ${fN(v)}`).join(' · ');
    return `<div class="ow fl"><style>${CSS}</style>
    <h2 class="fl-t">💵 Dòng tiền & nguồn vốn <small>số dư tính đến ${fD(t)}</small></h2>
    <section class="fl-hero"><div class="eb"><span>Tiền đang có (thực tế trong quỹ)</span><span>${esc(f.from?fD(f.from):'')} → ${fD(t)}</span></div>
      <div class="big num">${fN(T.cash)}<i>đ</i></div><div class="fl-acc">${accs}</div>
      <div class="fl-tcv"><div class="in"><small>Tiền thu vào ${fD(f.from).slice(0,5)}–${fD(f.to).slice(0,5)}</small><b class="num">${fN(T.pIn)}</b><span>khách trả ${fN(T.pCust)} · vay tiền mặt ${fN(T.pLoanCash)}</span></div>
        <div class="out"><small>Tiền chi ra (kể cả quẹt thẻ)</small><b class="num">${fN(T.pOut)}</b><span>chưa rõ nguồn ${fN(T.pend)}</span></div>
        <div class="ln"><small>Vay mới trong kỳ</small><b class="num">${fN(T.pLoan)}</b><span>tiền mặt ${fN(T.pLoanCash)} · quẹt thẻ ${fN(T.pCard)}</span></div></div>
      <div class="fl-pos"><div><small>Tiền đang có</small><b class="num">${fN(T.cash)}</b></div><div><small>+ Khách còn nợ${T.arLate?` (quá hạn ${fN(T.arLate)})`:''}</small><b class="num">${fN(T.ar)}</b></div>
        <div><small>− Còn phải trả NCC, xe liên kết${T.apLate?` (quá hạn ${fN(T.apLate)})`:''}</small><b class="num">${fN(T.ap)}</b></div><div><small>− Nợ vay còn phải trả${T.loanLate?` (đến hạn ${fN(T.loanLate)})`:''}</small><b class="num">${fN(T.loan)}</b></div>
        <div class="res ${T.net<0?'bad':'ok'}"><small>= Năng lực tài chính ròng${T.sal?` (đã trừ lương nợ ${fN(T.sal)})`:''}</small><b class="num">${fN(T.net)}</b></div></div>
      <div class="fl-note">Tiền đang có = tổng tiền đã vào (vay, khách trả) − tổng tiền đã chi ra khỏi quỹ. Quẹt thẻ tín dụng mượn <b>không</b> trừ tiền quỹ mà tính vào nợ vay.${tmNeg?` Tiền mặt đang âm vì ${fN(T.pend)} đ chi phí chưa xác định ai đã chi (xem mục “Chờ xác nhận nguồn chi”).`:''}</div></section>

    <h2 class="fl-t">🏦 Tồn quỹ & tiền vay <small>${lend}</small></h2>
    <section class="ow-c"><div class="fl-fct"><div><small>Tổng đã vay</small><b class="num">${fN(T.loanAmt)}</b></div><div><small>Đã dùng</small><b class="num">${fN(T.loanUsed)}</b></div><div><small>Tiền vay chưa dùng (còn trong quỹ)</small><b class="num">${fN(T.loanIdle)}</b></div><div><small>Còn nợ${T.loanLate?' · đến hạn '+fN(T.loanLate):''}</small><b class="num ${T.loanLate?'neg':''}">${fN(T.loan)}</b></div></div>
      <p class="fl-mut" style="margin:0 2px 4px;line-height:1.6">Thứ tự trả: khoản kế toán đặt ưu tiên → khoản đã đến/quá hạn → hạn sớm hơn → lãi cao hơn → vay trước. Nguồn trả gợi ý lấy lần lượt tiền đang có còn dư (sau khi giữ đủ tiền chi vận hành 7 ngày và trả các khoản đã quá hạn) rồi tiền khách trả theo hạn thanh toán. Kế toán có thể đặt thứ tự, ngày dự kiến trả và nguồn trả cho từng khoản vay trên CRM.</p>
      ${planH||'<div class="ow-emp">Không có khoản vay đang mở.</div>'}</section>

    <h2 class="fl-t">📅 Dự chi 7 ngày tới <small>chi vận hành tính theo trung bình ${f.basis_days} ngày gần nhất</small></h2>
    <section class="ow-c fl-fc"><div class="fl-fct"><div><small>Dự chi 7 ngày</small><b class="num">${fN(T.fcOut)}</b></div><div><small>Tiền khách hẹn trả</small><b class="num">${fN(T.fcIn)}</b></div>
      <div><small>Tiền dự kiến cuối ngày ${fD((fc[fc.length-1]||{}).d)}</small><b class="num ${T.fcEnd<0?'neg':'pos'}">${fN(T.fcEnd)}</b></div><div><small>Nếu trả luôn khoản đã quá hạn (${fN(T.odOut)})</small><b class="num ${T.afterOd<0?'neg':'pos'}">${fN(T.afterOd)}</b></div></div>
      <div class="fl-tw"><table class="fl-tb"><thead><tr><th>Ngày</th><th class="n">Chi vận hành</th><th class="n">Công nợ đến hạn</th><th class="n">Lương</th><th class="n">Trả vay</th><th class="n">Tiền về</th><th class="n">Tiền còn lại</th></tr></thead><tbody>${fcRows}</tbody></table></div>
      <p class="fl-mut" style="margin:10px 2px 0;line-height:1.6">Cơ sở: ${ops||'chưa có chi vận hành'}. Đã quá hạn chưa trả: công nợ NCC/xe liên kết <b>${fN(od.ap)}</b>${N(od.loan)?`, nợ vay <b>${fN(od.loan)}</b>`:''}${N(od.sal)?`, lương <b>${fN(od.sal)}</b>`:''}; khách quá hạn chưa trả <b>${fN(od.ar)}</b>.${apK?` Công nợ phải trả theo nhóm: ${apK}.`:''}</p></section>

    ${cardRows?`<h2 class="fl-t">💳 Quẹt thẻ tín dụng mượn <small>tổng đã quẹt ${fN(T.card)} đ</small></h2>
    <section class="ow-c"><div class="fl-tw"><table class="fl-tb"><thead><tr><th>#</th><th>Ngày</th><th>Xe</th><th>Tài xế</th><th>Cây xăng</th><th class="n">Lít</th><th class="n">Đơn giá</th><th class="n">Số tiền</th></tr></thead><tbody>${cardRows}</tbody>
      <tfoot><tr><td colspan="7">Tổng nợ thẻ tín dụng (${esc([...new Set((f.card||[]).map(c=>c.lender))].join(', '))})</td><td class="n">${fN(T.card)}</td></tr></tfoot></table></div></section>`:''}

    ${pend?`<h2 class="fl-t">⚠️ Chờ xác nhận nguồn chi <small>${fN(T.pend)} đ</small></h2><section class="fl-warn"><h4>Các khoản đã chi nhưng chưa rõ tiền từ đâu (Giám đốc ứng? tài xế ứng? tiền khách?) – kế toán cập nhật ô “Nguồn chi” trên CRM.</h4>
      <div class="fl-tw"><table class="fl-tb"><thead><tr><th>Ngày</th><th>Khoản</th><th>Người chi</th><th class="n">Số tiền</th></tr></thead><tbody>${pend}</tbody></table></div></section>`:''}

    <h2 class="fl-t">🔀 Tiền từ đâu – chi vào đâu <small>lũy kế từ ${fD(f.from)}</small></h2>
    <div class="fl-g2"><section class="ow-c"><h4>Theo nguồn tiền <span>vạch nhạt = tiền vào · vạch đậm = đã chi</span></h4><div class="fl-src">${srcH||'<div class="ow-emp">Chưa có dữ liệu.</div>'}</div></section>
      <section class="ow-c"><h4>Nguồn chi theo khoản <span>trong kỳ đang xem</span></h4><div class="fl-tw"><table class="fl-tb"><thead><tr><th>Nguồn</th><th>Chi cho</th><th class="n">Số tiền</th></tr></thead><tbody>
        ${(f.out_cat_p||[]).sort((a,b)=>N(b.amt)-N(a.amt)).map(x=>`<tr><td>${esc(((f.sources||[]).find(s=>s.code===x.fs)||{}).label||x.fs)}</td><td>${esc(CAT[x.cat]||x.cat)}</td><td class="n">${fN(x.amt)}</td></tr>`).join('')||'<tr><td colspan="3" class="fl-mut">Không có khoản chi trong kỳ.</td></tr>'}</tbody>
        <tfoot><tr><td colspan="2">Tổng đã chi</td><td class="n">${fN((f.out_cat_p||[]).reduce((s,x)=>s+N(x.amt),0))}</td></tr></tfoot></table></div></section></div>

    ${salPaid?`<h2 class="fl-t">👷 Lương đã chi & nguồn tiền <small>60 ngày gần nhất</small></h2><section class="ow-c"><div class="fl-tw"><table class="fl-tb"><thead><tr><th>Nhân viên</th><th>Kỳ</th><th>Ngày chi</th><th class="n">Số tiền</th><th>Nguồn tiền</th></tr></thead><tbody>${salPaid}</tbody>
      <tfoot><tr><td colspan="3">Tổng</td><td class="n">${fN((f.sal_paid||[]).reduce((s,x)=>s+N(x.paid),0))}</td><td></td></tr></tfoot></table></div></section>`:''}

    <details class="more"><summary>📚 Các hình thức vay / nguồn tiền doanh nghiệp đang ghi nhận</summary><div class="fl-forms">${(f.forms||[]).map(x=>`<div><b>${esc(x.label)}</b><span class="fl-mut">${x.cash_in?'Có tiền vào quỹ':'Không có tiền vào quỹ'} · ${esc(x.hint||'')}</span></div>`).join('')}</div>
      <p class="fl-mut" style="margin:10px 2px">Nguồn chi mỗi khoản chi phí phải chọn: ${(f.sources||[]).filter(s=>s.code!=='chua_ro').map(s=>esc(s.label)).join(' · ')}.</p></details></div>`}

  function bind(){}

  // ---------- Excel: thêm các sheet dòng tiền vào workbook báo cáo ----------
  function sheets(wb,f,ctx){if(!f)return;const {T,fc,loans,src}=calc(f);const {F,FB,NUM,DF,HF,TF,B,dt}=ctx;
    const mk=(name,title,cols,rows,tot)=>{const ws=wb.addWorksheet(name,{views:[{state:'frozen',ySplit:4}],pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0}});
      ws.getCell('A1').value=title;ws.getCell('A1').font={...FB,size:13};ws.getCell('A2').value='Nguồn: CRM KHG – tính đến '+fD(f.today);ws.getCell('A2').font={...F,italic:true,size:9,color:{argb:'FF595959'}};
      cols.forEach((c,j)=>{const x=ws.getCell(4,j+1);x.value=c.h;x.font={...FB,color:{argb:'FFFFFFFF'}};x.fill=HF;x.border=B;x.alignment={horizontal:'center',vertical:'middle',wrapText:true};ws.getColumn(j+1).width=c.w});ws.getRow(4).height=30;
      rows.forEach((r,i)=>cols.forEach((c,j)=>{const x=ws.getCell(5+i,j+1);let v=c.f?{formula:c.f(5+i),result:c.res?c.res(r):undefined}:c.v(r,i);if(c.t==='d')v=dt(v);x.value=v==null||v===''?null:v;x.font=F;x.border=B;if(c.t==='m')x.numFmt=NUM;if(c.t==='d')x.numFmt=DF}));
      const L=j=>String.fromCharCode(65+j),last=4+Math.max(rows.length,1),tr=last+1;if(tot!==false){ws.getCell(tr,1).value='TỔNG CỘNG';ws.getCell(tr,1).font=FB;cols.forEach((c,j)=>{const x=ws.getCell(tr,j+1);x.fill=TF;x.border=B;if(c.t==='m'&&!c.nt){x.value={formula:`SUM(${L(j)}5:${L(j)}${last})`,result:rows.reduce((s,r)=>s+N(c.res?c.res(r):c.v(r)),0)};x.numFmt=NUM;x.font=FB}})}return ws};
    const ws=mk('DÒNG TIỀN','DÒNG TIỀN & NĂNG LỰC TÀI CHÍNH',[{h:'Khoản mục',w:58,v:r=>r[0]},{h:'Số tiền (đ)',w:18,t:'m',nt:1,v:r=>r[1]},{h:'Ghi chú',w:60,v:r=>r[2]}],[
      ['TIỀN ĐANG CÓ (thực tế trong quỹ)',T.cash,'Tổng tiền đã vào − tổng tiền đã chi ra khỏi quỹ'],...(f.acc||[]).map(a=>['   – '+(ACC[a.acc]||a.acc),N(a.bal),'']),
      ['+ Khách hàng còn nợ',T.ar,'Trong đó quá hạn: '+fN(T.arLate)],['− Còn phải trả nhà cung cấp, xe liên kết',T.ap,'Trong đó quá hạn: '+fN(T.apLate)],['− Nợ vay còn phải trả',T.loan,'Gồm vay tiền mặt và thẻ tín dụng mượn'],['− Lương còn nợ nhân viên',T.sal,''],
      ['= NĂNG LỰC TÀI CHÍNH RÒNG',T.net,'Tiền đang có + khách nợ − phải trả − nợ vay − lương nợ'],['Dự chi 7 ngày tới',T.fcOut,'Chi vận hành trung bình + công nợ / lương / trả vay đến hạn'],['Tiền khách hẹn trả 7 ngày tới',T.fcIn,''],['Tiền dự kiến sau 7 ngày',T.fcEnd,''],
      ['Khoản chi chưa xác định nguồn',T.pend,'Cần kế toán xác nhận'],['Tổng đã quẹt thẻ tín dụng mượn',T.card,'']],false);
    [5,5+(f.acc||[]).length+5].forEach(r=>[1,2,3].forEach(c=>{ws.getCell(r,c).font=FB}));
    mk('NGUỒN TIỀN','TIỀN VÀO – TIỀN CHI THEO NGUỒN (LŨY KẾ)',[{h:'Nguồn tiền',w:40,v:r=>r.label},{h:'Tiền vào',w:16,t:'m',v:r=>N(r.in_all)},{h:'Đã chi',w:16,t:'m',v:r=>N(r.out_all)},{h:'Còn lại',w:16,t:'m',f:R=>`B${R}-C${R}`,res:r=>N(r.in_all)-N(r.out_all)}],src);
    const {plan}=calc(f);mk('KẾ HOẠCH TRẢ NỢ','KẾ HOẠCH TRẢ NỢ VAY (THEO THỨ TỰ ƯU TIÊN)',[{h:'Thứ tự',w:7,v:r=>r.rank},{h:'Người cho vay',w:18,v:r=>r.lender},{h:'Hình thức',w:28,v:r=>r.form_label},{h:'Ngày vay',w:11,t:'d',v:r=>r.borrowed},{h:'Dùng vào việc',w:40,v:r=>[r.purpose,...Object.entries(r.uses||{}).map(([k,v])=>(CAT[k]||k)+' '+fN(v))].filter(Boolean).join('; ')},{h:'Còn nợ',w:14,t:'m',v:r=>N(r.left)},{h:'Hạn trả',w:11,t:'d',v:r=>r.due},{h:'Dự kiến trả',w:11,t:'d',v:r=>r.eta},{h:'Nguồn tiền trả',w:60,v:r=>[r.rsrc?'Kế toán: '+r.rsrc+(r.rnote?' – '+r.rnote:''):'',...r.src.map(x=>x.lb+' '+fN(x.amt)),r.gap?'Thiếu '+fN(r.gap):''].filter(Boolean).join('; ')}],plan);
    mk('KHOẢN VAY','SỔ VAY – CHI TIẾT TỪNG KHOẢN',[{h:'Người cho vay',w:20,v:r=>r.lender},{h:'Hình thức',w:34,v:r=>r.form_label},{h:'Tiền nhận vào',w:30,v:r=>r.to},{h:'Ngày vay',w:11,t:'d',v:r=>r.borrowed},{h:'Số tiền vay',w:14,t:'m',v:r=>N(r.amount)},{h:'Đã dùng',w:14,t:'m',v:r=>N(r.used)},{h:'Đã trả',w:12,t:'m',v:r=>N(r.repaid)},{h:'Còn nợ',w:14,t:'m',f:R=>`E${R}-G${R}`,res:r=>N(r.left)},{h:'Hạn trả',w:11,t:'d',v:r=>r.due},{h:'Mục đích',w:50,v:r=>r.purpose}],loans);
    if((f.card||[]).length)mk('QUẸT THẺ','CÁC LẦN QUẸT THẺ TÍN DỤNG MƯỢN',[{h:'STT',w:5,v:(r,i)=>i+1},{h:'Ngày',w:11,t:'d',v:r=>r.d},{h:'Xe',w:12,v:r=>r.plate},{h:'Tài xế',w:22,v:r=>r.driver},{h:'Cây xăng',w:26,v:r=>r.station},{h:'Số lít',w:9,v:r=>N(r.liters)||null},{h:'Đơn giá',w:10,t:'m',nt:1,v:r=>N(r.price)||null},{h:'Số tiền',w:14,t:'m',v:r=>N(r.amount)},{h:'Chủ thẻ',w:18,v:r=>r.lender}],f.card);
    mk('DỰ CHI 7 NGÀY','DỰ CHI 7 NGÀY TỚI',[{h:'Ngày',w:11,t:'d',v:r=>r.d},{h:'Chi vận hành (TB)',w:16,t:'m',v:r=>N(r.ops)},{h:'Công nợ đến hạn',w:16,t:'m',v:r=>N(r.ap)},{h:'Lương',w:13,t:'m',v:r=>N(r.sal)},{h:'Trả vay',w:13,t:'m',v:r=>N(r.loan)},{h:'Tiền về',w:13,t:'m',v:r=>N(r.inn)},{h:'Tiền còn lại',w:16,t:'m',nt:1,v:r=>r.bal}],fc);
    if((f.pending||[]).length)mk('CHỜ XÁC NHẬN','KHOẢN CHI CHƯA XÁC ĐỊNH NGUỒN TIỀN',[{h:'Ngày',w:11,t:'d',v:r=>r.d},{h:'Khoản',w:24,v:r=>ITEM[r.what]||CAT[r.what]||r.what},{h:'Người chi',w:24,v:r=>r.who},{h:'Số tiền',w:14,t:'m',v:r=>N(r.amount)}],f.pending)}

  window.KHGFLOW={html,bind,sheets,calc};
})();
