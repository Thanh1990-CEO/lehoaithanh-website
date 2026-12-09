/* KHG – Dòng tiền & nguồn vốn (app Chủ công ty + CRM). Dữ liệu: RPC khg_owner_flow(p_token,p_from,p_to).
   Tiền đang có · tiền từ đâu – chi vào đâu · sổ vay (theo hình thức) · quẹt thẻ tín dụng · khoản chờ xác nhận nguồn · dự chi 7 ngày.
   KHGFLOW.html(f) · KHGFLOW.bind(root) · KHGFLOW.sheets(wb,f,ctx) */
(function(){
  const N=x=>Number(x)||0,R=x=>Math.round(N(x));
  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const fN=n=>R(n).toLocaleString('vi-VN');const fTr=n=>{const v=N(n),a=Math.abs(v);return a>=1e6?(v/1e6).toLocaleString('vi-VN',{maximumFractionDigits:1})+'tr':a>=1e3?Math.round(v/1e3).toLocaleString('vi-VN')+'k':fN(v)};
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

  const CSS2=`.fd{--ink:#0B1F1A;--mut:#64748B;--line:#E5ECEA;color:var(--ink);margin:6px 0 18px;font-variant-numeric:tabular-nums}.fd *{box-sizing:border-box}
.fd .card{background:#fff;border:1px solid var(--line);border-radius:20px;padding:16px;box-shadow:0 1px 2px rgba(16,40,34,.04),0 10px 28px -18px rgba(16,40,34,.25)}
.fd .hd{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:12px}.fd .hd h2{margin:0;font-size:17px}.fd .hd span{font-size:12px;color:var(--mut)}
.fd .kp{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.fd .kp>div{border-radius:14px;padding:11px 12px;background:#F7FAF9;border:1px solid var(--line);min-width:0}
.fd .kp small{display:block;font-size:11.5px;color:var(--mut);font-weight:600}.fd .kp b{display:block;font-size:20px;margin:3px 0 2px;white-space:nowrap}.fd .kp i{font-style:normal;font-size:11.5px;color:var(--mut);display:block;line-height:1.4}
.fd .kp .cash{background:#0F172A;border-color:#0F172A;color:#fff}.fd .kp .cash small,.fd .kp .cash i{color:#CBD5E1}
.fd .g{color:#047857}.fd .r{color:#BE123C}.fd .v{color:#6D28D9}
.fd .sec{margin-top:16px}.fd .sec h3{font-size:13px;margin:0 0 8px;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}.fd .sec h3 em{font-style:normal;text-transform:none;letter-spacing:0;font-weight:500}
.fd .bars{display:grid;gap:8px}.fd .br{display:grid;grid-template-columns:64px minmax(0,1fr) 104px;gap:8px;align-items:center;font-size:12.5px}.fd .br .tk{display:flex;height:14px;border-radius:7px;overflow:hidden;background:#EEF2F1}.fd .br .tk span{height:100%}.fd .br b{text-align:right;white-space:nowrap}
.fd .lg{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:11.5px;color:var(--mut);margin-top:6px}.fd .lg i{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:4px;vertical-align:-1px}
.fd .eq{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12.5px}.fd .eq span{background:#F7FAF9;border:1px solid var(--line);border-radius:10px;padding:5px 9px;white-space:nowrap}.fd .eq .res{background:#0F172A;color:#fff;border-color:#0F172A;font-weight:800}
.fd table{width:100%;border-collapse:collapse;font-size:12.5px}.fd th{text-align:left;font-size:10.5px;text-transform:uppercase;letter-spacing:.04em;color:var(--mut);padding:6px 6px;border-bottom:1px solid var(--line);white-space:nowrap}
.fd td{padding:7px 6px;border-bottom:1px solid #F0F4F3;white-space:nowrap}.fd td.n,.fd th.n{text-align:right}.fd td.w{white-space:normal;min-width:120px}.fd tfoot td{font-weight:800;background:#F7FAF9;border:0}
.fd .tw{overflow-x:auto;margin:0 -4px;padding:0 4px}.fd .bd{display:inline-block;white-space:nowrap;font-size:10.5px;font-weight:700;padding:1px 7px;border-radius:99px;background:#EEF2FF;color:#4338CA}.fd .bd.late{background:#FEE2E2;color:#B91C1C}.fd .bd.card{background:#FFE4E6;color:#BE123C}
.fd .fc{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;align-items:end}.fd .fc>div{text-align:center;font-size:11px;color:var(--mut)}.fd .fc .col{height:70px;display:flex;align-items:flex-end;justify-content:center}.fd .fc .col span{width:70%;max-width:34px;border-radius:6px 6px 2px 2px;background:#F59E0B}.fd .fc .col span.ap{background:#E11D48}
.fd .fc b{display:block;font-size:11.5px;margin-top:3px;white-space:nowrap}.fd .note{font-size:11.5px;color:var(--mut);line-height:1.55;margin:8px 2px 0}
.fd details.fold{margin-top:12px;border:1px solid var(--line);border-radius:14px;padding:11px 13px;background:#FBFCFC}.fd details.fold>summary{cursor:pointer;list-style:none;font-weight:700;font-size:14px;display:block}.fd details.fold>summary::-webkit-details-marker{display:none}.fd details.fold>summary::before{content:'▸ ';color:#0A5C4C}.fd details.fold[open]>summary::before{content:'▾ '}.fd details.fold>summary em{display:block;font-style:normal;font-weight:500;font-size:12px;color:var(--mut);margin:3px 0 0 18px}.fd details.fold .sec{margin-top:10px}.fd details.fold .sec>h3{justify-content:flex-end}
.fd details:not(.fold){margin-top:14px;border-top:1px dashed var(--line);padding-top:10px}.fd details:not(.fold)>summary{cursor:pointer;font-weight:700;font-size:13px;color:#0A5C4C;list-style:none}.fd details:not(.fold)>summary::before{content:'▸ '}.fd details:not(.fold)[open]>summary::before{content:'▾ '}.fd details .sub{margin-top:10px}
@media(max-width:760px){.fd .kp{grid-template-columns:repeat(2,minmax(0,1fr))}.fd .kp b{font-size:17px}.fd .br{grid-template-columns:52px minmax(0,1fr) 92px}.fd .card{padding:13px;border-radius:16px}}`;

  function html(f){if(!f)return '';const {T,fc,loans,plan,src}=calc(f),t=f.today,d5=s=>fD(s).slice(0,5);
    const SRCL=Object.fromEntries((f.sources||[]).map(x=>[x.code,x.label]));
    // Thu – chi theo nguồn (thanh xếp chồng)
    const ins=src.filter(s=>N(s.in_p)>0).map(s=>[s.code,N(s.in_p)]);const outs=src.filter(s=>N(s.out_p)>0).map(s=>[s.code,N(s.out_p)]);
    const mx=Math.max(1,T.pIn,T.pOut);const bar=(arr)=>arr.map(([c,v])=>`<span style="width:${v/mx*100}%;background:${SC[c]||'#94A3B8'}" title="${esc(SRCL[c]||c)} ${fN(v)}"></span>`).join('');
    const lgd=[...new Set([...ins,...outs].map(x=>x[0]))].map(c=>`<span><i style="background:${SC[c]||'#94A3B8'}"></i>${esc((SRCL[c]||c).replace(/ \(.*\)$/,''))}</span>`).join('');
    // khoản vay – bảng gọn
    const top=u=>{const e=Object.entries(u||{}).sort((a,b)=>N(b[1])-N(a[1]));return e.length?e.slice(0,2).map(([k,v])=>`${esc((CAT[k]||k).split(',')[0])} ${fTr(v)}`).join(' · '):''};
    const lrows=plan.map(l=>{const late=l.due&&l.due<=t;return `<tr><td>${l.rank}</td><td>${d5(l.borrowed)}</td><td>${l.form==='the_tin_dung'?'<span class="bd card">Thẻ tín dụng</span>':'<span class="bd">Tiền mặt</span>'}</td><td class="n">${fN(l.amount)}</td><td class="w">${top(l.uses)||esc(l.purpose||'')}</td>
      <td>${l.due?`<span class="${late?'bd late':''}">${d5(l.due)}</span>`:'–'}</td><td>${l.eta?d5(l.eta):'<span class="r">chưa rõ</span>'}</td><td class="n"><b>${fN(l.left)}</b></td></tr>`}).join('');
    const lenders=[...new Set(plan.map(l=>l.lender))].join(', ');
    const custSrc=plan.reduce((s,l)=>s+l.src.filter(x=>x.lb.startsWith('Tiền khách')).reduce((a,x)=>a+x.amt,0),0),cashSrc=plan.reduce((s,l)=>s+l.src.filter(x=>!x.lb.startsWith('Tiền khách')).reduce((a,x)=>a+x.amt,0),0),gap=plan.reduce((s,l)=>s+l.gap,0);
    const lateAR=((f.ar&&f.ar.list)||[]).filter(a=>a.due&&a.due<t);
    // dự chi 7 ngày – cột
    const fmx=Math.max(1,...fc.map(x=>x.out));const fcH=fc.map(x=>`<div><div class="col"><span class="${N(x.ap)+N(x.sal)+N(x.loan)>0?'ap':''}" style="height:${Math.max(4,x.out/fmx*100)}%" title="Chi ${fN(x.out)}"></span></div>${wd(x.d)} ${d5(x.d).slice(0,2)}<b class="${x.bal<0?'r':'g'}">${fTr(x.bal)}</b></div>`).join('');
    const od=f.overdue_now||{};
    const card=(f.card||[]).map(c=>`<tr><td>${d5(c.d)}</td><td>${esc(c.plate||'')}</td><td>${esc(short(c.driver||''))}</td><td class="n">${fN(c.amount)}</td></tr>`).join('');
    const sal=(f.sal_paid||[]).map(x=>`<tr><td>${esc(x.who)}</td><td>${d5(x.on)}</td><td class="n">${fN(x.paid)}</td><td class="w">${esc(x.src||'')}</td></tr>`).join('');
    const ocp=(f.out_cat_p||[]).slice().sort((a,b)=>N(b.amt)-N(a.amt)).map(x=>`<tr><td class="w">${esc(SRCL[x.fs]||x.fs)}</td><td class="w">${esc(CAT[x.cat]||x.cat)}</td><td class="n">${fN(x.amt)}</td></tr>`).join('');
    const pend=(f.pending||[]).map(x=>`<tr><td>${d5(x.d)}</td><td>${esc(ITEM[x.what]||CAT[x.what]||x.what)}</td><td class="n">${fN(x.amount)}</td></tr>`).join('');
    return `<div class="fd"><style>${CSS2}</style><section class="card">
      <div class="hd"><h2>💵 Thu – chi – vay & tồn quỹ</h2><span>${fD(f.from)} → ${fD(f.to)} · số dư đến ${fD(t)}</span></div>
      <div class="kp"><div class="cash"><small>Tiền đang có</small><b>${fN(T.cash)}</b><i>${(f.acc||[]).map(a=>`${a.acc==='tien_mat'?'TM':'NH'} ${fN(a.bal)}`).join(' · ')}</i></div>
        <div><small>Tiền thu vào</small><b class="g">${fN(T.pIn)}</b><i>khách ${fTr(T.pCust)} · vay ${fTr(T.pLoanCash)}</i></div>
        <div><small>Tiền chi ra</small><b class="r">${fN(T.pOut)}</b><i>gồm quẹt thẻ ${fTr(T.pCard)}${T.pend?` · chưa rõ nguồn ${fTr(T.pend)}`:''}</i></div>
        <div><small>Nợ vay còn lại</small><b class="v">${fN(T.loan)}</b><i>${T.loanLate?`<span class="r">đến hạn ${fTr(T.loanLate)}</span>`:'chưa đến hạn'} · ${plan.length} khoản</i></div></div>

      <div class="sec"><h3>Tiền vào – tiền ra theo nguồn</h3><div class="bars"><div class="br"><span>Thu vào</span><div class="tk">${bar(ins)}</div><b class="g">${fN(T.pIn)}</b></div><div class="br"><span>Chi ra</span><div class="tk">${bar(outs)}</div><b class="r">${fN(T.pOut)}</b></div></div><div class="lg">${lgd}</div></div>

      <div class="sec"><h3>Năng lực tài chính</h3><div class="eq"><span>Tiền có ${fTr(T.cash)}</span>+<span>Khách nợ ${fTr(T.ar)}</span>−<span>Phải trả ${fTr(T.ap)}</span>−<span>Nợ vay ${fTr(T.loan)}</span>${T.sal?`−<span>Lương nợ ${fTr(T.sal)}</span>`:''}=<span class="res ${T.net<0?'r':''}" style="${T.net<0?'background:#BE123C;border-color:#BE123C':''}">${fTr(T.net)}</span></div></div>

      <details class="fold"><summary>🏦 Tồn quỹ & tiền vay <em>còn nợ ${fTr(T.loan)} · ${plan.length} khoản${T.loanLate?` · <b class="r">đến hạn ${fTr(T.loanLate)}</b>`:''}</em></summary><div class="sec"><h3><em>${esc(lenders)} · đã vay ${fTr(T.loanAmt)} · đã dùng ${fTr(T.loanUsed)} · chưa dùng ${fN(T.loanIdle)}</em></h3>
        <div class="tw"><table><thead><tr><th>Trả thứ</th><th>Ngày vay</th><th>Hình thức</th><th class="n">Số vay</th><th>Dùng cho</th><th>Hạn trả</th><th>Dự kiến trả</th><th class="n">Còn nợ</th></tr></thead><tbody>${lrows||'<tr><td colspan="8">Không có khoản vay.</td></tr>'}</tbody>
        <tfoot><tr><td colspan="3">Tổng</td><td class="n">${fN(T.loanAmt)}</td><td colspan="3"></td><td class="n">${fN(T.loan)}</td></tr></tfoot></table></div>
        <p class="note">Nguồn trả dự kiến: ${cashSrc?`tiền đang có ${fTr(cashSrc)} · `:''}tiền khách đang nợ ${fTr(custSrc)}${gap?` · <b class="r">còn thiếu ${fTr(gap)}</b>`:''}.${lateAR.length?` Ưu tiên đòi ngay khách quá hạn: ${lateAR.slice(0,3).map(a=>esc(short(a.who))+' '+fTr(a.open)).join(', ')}.`:''} Trả theo thứ tự: khoản đến hạn trước, hạn sớm, lãi cao.</p></div></details>

      <details class="fold"><summary>📅 Dự chi 7 ngày tới <em>chi ${fTr(T.fcOut)} · còn <b class="${T.fcEnd<0?'r':'g'}">${fTr(T.fcEnd)}</b></em></summary><div class="sec"><h3><em>chi ${fTr(T.fcOut)} · tiền về ${fTr(T.fcIn)} · cuối kỳ <b class="${T.fcEnd<0?'r':'g'}">${fTr(T.fcEnd)}</b></em></h3><div class="fc">${fcH}</div>
        <p class="note">Cột cam = chi vận hành (TB ${f.basis_days} ngày), đỏ = có công nợ/lương/trả vay đến hạn; số dưới = tiền còn lại. Đã quá hạn chưa trả: NCC/xe liên kết ${fTr(od.ap)}${N(od.loan)?`, nợ vay ${fTr(od.loan)}`:''}.</p></div></details>

      <details><summary>Chi tiết: quẹt thẻ, lương đã chi, nguồn chi theo khoản${pend?', khoản chưa rõ nguồn':''}</summary><div class="sub">
        ${card?`<div class="sec"><h3>Quẹt thẻ tín dụng mượn <em>${fN(T.card)}</em></h3><div class="tw"><table><thead><tr><th>Ngày</th><th>Xe</th><th>Tài xế</th><th class="n">Số tiền</th></tr></thead><tbody>${card}</tbody></table></div></div>`:''}
        ${sal?`<div class="sec"><h3>Lương đã chi & nguồn tiền</h3><div class="tw"><table><thead><tr><th>Nhân viên</th><th>Ngày</th><th class="n">Số tiền</th><th>Nguồn</th></tr></thead><tbody>${sal}</tbody></table></div></div>`:''}
        <div class="sec"><h3>Nguồn chi theo khoản</h3><div class="tw"><table><thead><tr><th>Nguồn</th><th>Chi cho</th><th class="n">Số tiền</th></tr></thead><tbody>${ocp}</tbody></table></div></div>
        ${pend?`<div class="sec"><h3>Chưa rõ nguồn chi <em>${fN(T.pend)}</em></h3><div class="tw"><table><tbody>${pend}</tbody></table></div></div>`:''}
      </div></details></section></div>`}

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
