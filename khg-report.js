/* KHG – Báo cáo quản trị (v138). KHGRPT.html({d,c,f,label}) → HTML.
   d = khg_ceo_public, c = calc(d) của ceo.html, f = khg_owner_flow. Chỉ trình bày, không tự tính lại số kế toán. */
(function(){
  const N=x=>Number(x)||0,fN=n=>{const v=Math.round(N(n));return (v<0?'−':'')+Math.abs(v).toLocaleString('vi-VN')},
    esc=s=>String(s??'').replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch])),
    fD=s=>{const m=String(s||'').match(/(\d{4})-(\d{2})-(\d{2})/);return m?`${m[3]}/${m[2]}/${m[1]}`:''},
    pc=(a,b)=>b?(Math.round(a/b*1000)/10).toString().replace('.',',')+'%':'–',dash=v=>N(v)?fN(v):'–',
    neg=v=>N(v)<0?' neg':'';
  const CAT={chi_chot_quy:'Chênh lệch chốt quỹ (chi từ tiền vay chưa có chứng từ)',chi_luong:'Lương nhân viên',chi_tam_ung:'Tạm ứng nhân viên',chi_nhien_lieu:'Nhiên liệu',chi_khac:'Cầu đường, bốc xếp, chi khác',chi_mua_hang:'Mua hàng',chi_xe_lien_ket:'Trả xe liên kết',chi_thue_kho:'Thuê kho',chi_bao_hiem:'Bảo hiểm',chi_thue:'Thuế, phí',chi_vay:'Trả nợ vay',khac:'Khác'};
  const SV={van_chuyen:'Vận tải hàng hóa',xe_cau:'Xe cẩu',xe_nang:'Cho thuê xe nâng',boc_xep:'Bốc xếp',tron_goi:'Logistics trọn gói',kho:'Kho theo đơn',kho_thue:'Cho thuê kho, bãi',phan_phoi:'Phân phối hàng hóa',cho_thue_xe:'Cho thuê xe',giam_tru:'Giảm trừ doanh thu'};
  const FK={so_huu:'Xe sở hữu',thue_xac:'Xe thuê xác (KHG vận hành)',lien_ket:'Xe liên kết (đối tác)',chung:'Chung',chua_ro:'Chưa phân loại'};
  const APK={khac:'Thuê xác xe, khác',xe_lien_ket:'Xe liên kết',nha_cung_cap:'Nhà cung cấp, thuê xe',luong:'Lương'};
  const CSS=`
.rp{--ink:#14201C;--mut:#5E6B66;--line:#E2E8E5;--soft:#F6F8F7;--g:#0B5D4B;--gd:#073F33;--pos:#067647;--neg:#B42318;--amb:#B54708;font-variant-numeric:tabular-nums;color:var(--ink)}
.rp *{box-sizing:border-box}
.rp .sec{background:#fff;border:1px solid var(--line);border-radius:12px;margin:0 0 14px;overflow:hidden}
.rp .sh{display:flex;align-items:baseline;gap:10px;padding:14px 16px 10px;border-bottom:1px solid var(--line)}
.rp .sh .no{font-size:12px;font-weight:700;color:#fff;background:var(--g);border-radius:6px;min-width:22px;height:22px;display:inline-grid;place-items:center;align-self:center}
.rp .sh h2{margin:0;font-size:15px;font-weight:700;color:var(--gd)}.rp .sh p{margin:0;font-size:12px;color:var(--mut);margin-left:auto;text-align:right}
.rp .sb{padding:14px 16px}
.rp .kpi{display:grid;grid-template-columns:repeat(6,minmax(0,1fr))}.rp .kpi>div{padding:14px 16px;border-left:1px solid var(--line);min-width:0}.rp .kpi>div:first-child{border-left:0;background:var(--g);color:#fff}
.rp .kpi small{display:block;font-size:11.5px;font-weight:600;color:var(--mut)}.rp .kpi>div:first-child small,.rp .kpi>div:first-child em{color:#C3E4D8}
.rp .kpi b{display:block;font-size:20px;font-weight:700;margin:4px 0 2px;white-space:nowrap;letter-spacing:-.01em}.rp .kpi em{display:block;font-style:normal;font-size:11px;color:var(--mut);line-height:1.4}
.rp .kpi b.neg{color:var(--neg)}.rp .kpi>div:first-child b.neg{color:#FECACA}
.rp .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:22px}.rp .two.w{grid-template-columns:minmax(0,.9fr) minmax(0,1.3fr)}
.rp h4{margin:0 0 8px;font-size:11.5px;font-weight:700;color:var(--g);text-transform:uppercase;letter-spacing:.5px}
.rp table{width:100%;border-collapse:collapse;font-size:12.5px}.rp th{font-size:11px;font-weight:600;color:var(--mut);text-align:left;padding:6px 6px;border-bottom:1px solid var(--line);white-space:nowrap}
.rp td{padding:6px 6px;border-bottom:1px solid #EEF2F0;vertical-align:top}.rp .n{text-align:right;white-space:nowrap}.rp td.neg,.rp b.neg,.rp span.neg{color:var(--neg)}.rp td.pos{color:var(--pos)}
.rp tr.sub td{color:var(--mut);font-size:12px}.rp tr.sub td:first-child{padding-left:20px}.rp tr.grp td{font-weight:600}
.rp tr.tot td{font-weight:700;border-top:1.5px solid var(--gd);border-bottom:0}.rp tr.key td{background:var(--soft);font-weight:700}.rp tr.mut td{color:var(--mut);font-size:11.5px;border:0}
.rp .tw{overflow-x:auto;-webkit-overflow-scrolling:touch}.rp .tw table{min-width:520px}
.rp .bk{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border:1px solid var(--line);border-radius:10px;overflow:hidden;margin-bottom:12px}.rp .bk>div{padding:9px 10px;border-left:1px solid var(--line);min-width:0}.rp .bk>div:first-child{border-left:0}
.rp .bk small{display:block;font-size:10.5px;color:var(--mut);font-weight:600}.rp .bk b{display:block;font-size:14px;margin-top:2px;white-space:nowrap}.rp .bk .hot{background:#FEF3F2}.rp .bk .hot b{color:var(--neg)}
.rp .note{font-size:11.5px;color:var(--mut);margin:10px 0 0;line-height:1.55}
.rp .verdict{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:12px;padding:12px 14px;border-radius:10px;border:1px solid}
.rp .verdict.bad{background:#FEF3F2;border-color:#FECDCA;color:var(--neg)}.rp .verdict.ok{background:#ECFDF3;border-color:#ABEFC6;color:var(--pos)}.rp .verdict span{font-size:12.5px;font-weight:600}.rp .verdict b{font-size:20px;white-space:nowrap}
.rp .al{list-style:none;margin:0;padding:0}.rp .al li{display:flex;gap:10px;padding:8px 0;border-bottom:1px solid #EEF2F0;font-size:12.5px;line-height:1.5}.rp .al li:last-child{border:0}
.rp .al i{flex:none;width:8px;height:8px;border-radius:50%;margin-top:6px;background:var(--amb)}.rp .al i.r{background:var(--neg)}.rp .al i.g{background:var(--pos)}
.rp .tag{font-size:11px;font-weight:600;color:var(--g);background:#EAF4F0;border:1px solid #CFE6DD;border-radius:999px;padding:2px 9px;white-space:nowrap}
.rp .bar{height:6px;border-radius:3px;background:#EDF1EF;overflow:hidden;margin-top:4px}.rp .bar i{display:block;height:100%;background:var(--g)}
@media(max-width:1000px){.rp .kpi{grid-template-columns:repeat(3,minmax(0,1fr))}.rp .kpi>div:nth-child(4){border-left:0}.rp .kpi>div:nth-child(n+4){border-top:1px solid var(--line)}}
@media(max-width:820px){.rp .two,.rp .two.w{grid-template-columns:minmax(0,1fr)}.rp .bk{grid-template-columns:repeat(4,minmax(0,1fr))}.rp .bk>div:nth-child(5){border-left:0}.rp .bk>div:nth-child(n+5){border-top:1px solid var(--line)}}
@media(max-width:560px){.rp .kpi{grid-template-columns:repeat(2,minmax(0,1fr))}.rp .kpi>div{border-left:1px solid var(--line)!important;border-top:1px solid var(--line)}.rp .kpi>div:nth-child(odd){border-left:0!important}.rp .kpi>div:nth-child(-n+2){border-top:0}
 .rp .kpi b{font-size:17px}.rp .sh{flex-wrap:wrap}.rp .sh p{margin-left:0;text-align:left;width:100%}.rp .sb{padding:12px}.rp .bk{grid-template-columns:repeat(2,minmax(0,1fr))}.rp .bk>div{border-left:1px solid var(--line)!important;border-top:1px solid var(--line)}.rp .bk>div:nth-child(odd){border-left:0!important}.rp .bk>div:nth-child(-n+2){border-top:0}}`;

  const sec=(no,title,sub,body)=>`<section class="sec"><div class="sh"><span class="no">${no}</span><h2>${title}</h2>${sub?`<p>${sub}</p>`:''}</div><div class="sb">${body}</div></section>`;

  function html({d,c,f,label}){
    d=d||{};c=c||{};f=f||{};const today=d.today||f.today,P=f.per||{},A=d.ar_sched||{},AP=d.ap||{},B01=((d.fs||{}).b01)||{},RV=d.rv||{};
    const per=`${fD(d.from||f.from)} – ${fD(d.to||f.end)}`;
    // ---- Dòng tiền (theo nguồn) ----
    const G=k=>k==='tien_vay'||k==='the_tin_dung'?'vay':k==='tien_khach_hang'?'kh':'kc';
    const card=N(P.card),inG={kh:{},vay:{},kc:{}};(f.in_party||[]).forEach(x=>{const v=N(x.p);if(v)inG[G(x.fs)][x.who]=(inG[G(x.fs)][x.who]||0)+v});
    if(card)inG.vay['Quẹt thẻ tín dụng mượn (trả thẳng cây xăng)']=(inG.vay['Quẹt thẻ tín dụng mượn (trả thẳng cây xăng)']||0)+card;
    const so=o=>Object.values(o).reduce((a,b)=>a+b,0),inT={kh:so(inG.kh),vay:so(inG.vay),kc:so(inG.kc)},IN=inT.kh+inT.vay+inT.kc;
    const M={},oT={kh:0,vay:0,kc:0};(f.out_cat_p||[]).forEach(x=>{const v=N(x.amt);if(!v)return;const g=G(x.fs),r=M[x.cat]=M[x.cat]||{kh:0,vay:0,kc:0};r[g]+=v;oT[g]+=v});
    const OUT=oT.kh+oT.vay+oT.kc,open=N(f.cash_open),cash=f.cash_end!=null?N(f.cash_end):N(B01.cash),calcEnd=open+IN-OUT,cl=(f.closes||[])[0];
    const lo=f.loans||[],lB=lo.reduce((a,l)=>a+N(l.amount),0),lR=lo.reduce((a,l)=>a+N(l.repaid),0),lL=lo.reduce((a,l)=>a+N(l.left),0);
    const lNext=lo.filter(l=>N(l.left)>0).map(l=>l.plan||l.due).filter(Boolean).sort()[0];
    // ---- Công nợ, nghĩa vụ ----
    const arT=N(B01.ar)||N(A.total),arLate=N(A.late),apOps=N((AP.xe||{}).total)+N((AP.ncc||{}).total)+N((AP.khac||{}).total),apLate=N((AP.xe||{}).overdue)+N((AP.ncc||{}).overdue)+N((AP.khac||{}).overdue);
    const sal=N(B01.sal)||N((AP.luong||{}).total);
    const rev=N(c.rev),pbt=N(c.pbt);
    // 1. Tổng quan
    const k=(l,v,sub,cls='')=>`<div><small>${l}</small><b class="${cls}">${fN(v)}</b><em>${sub}</em></div>`;
    const s1=`<div class="kpi">
      ${k('Tiền đang có',cash,`Số dư TK công ty tại ${fD(f.end||today)}${cl?` · đã chốt sổ đến ${fD(cl.end)}`:''}`,cash<0?'neg':'')}
      ${k('Doanh thu thuần (trong kỳ)',rev,`${N(RV.n)} đơn đã giao · ${N(RV.trips)} chuyến`)}
      ${k('Lợi nhuận trước thuế (trong kỳ)',pbt,`Biên ${pc(pbt,rev)} doanh thu`,pbt<0?'neg':'')}
      ${k('Khách còn nợ',arT,arLate?`Quá hạn <span class="neg">${fN(arLate)}</span>`:'Không có khoản quá hạn')}
      ${k('Phải trả nhà xe, NCC',apOps,apLate?`Quá hạn <span class="neg">${fN(apLate)}</span>`:'Không có khoản quá hạn')}
      ${k('Nợ vay còn phải trả',lL,lNext?`Kế hoạch trả gần nhất ${fD(lNext)}`:`Đã vay ${fN(lB)}`)}</div>`;
    // 2. Tình hình tài chính tại ngày (rút gọn)
    const asset=cash+arT,liab=apOps+N((AP.vay||{}).total||lL)+sal,eq=asset-liab;
    const s2=`<div class="two"><div><h4>Tài sản ngắn hạn</h4><table><tbody>
        <tr><td>Tiền trong tài khoản công ty</td><td class="n${neg(cash)}">${fN(cash)}</td></tr>
        <tr><td>Phải thu khách hàng</td><td class="n">${fN(arT)}</td></tr>${arLate?`<tr class="sub"><td>trong đó quá hạn</td><td class="n neg">${fN(arLate)}</td></tr>`:''}
        <tr class="tot"><td>Cộng tài sản</td><td class="n">${fN(asset)}</td></tr></tbody></table></div>
      <div><h4>Nợ phải trả</h4><table><tbody>
        <tr><td>Phải trả xe liên kết</td><td class="n">${fN((AP.xe||{}).total)}</td></tr>
        <tr><td>Phải trả thuê xác xe, khác</td><td class="n">${fN((AP.khac||{}).total)}</td></tr>
        <tr><td>Phải trả nhà cung cấp, thuê xe</td><td class="n">${fN((AP.ncc||{}).total)}</td></tr>
        <tr><td>Lương còn phải trả</td><td class="n">${fN(sal)}</td></tr>
        <tr><td>Nợ vay (tiền mặt + thẻ tín dụng)</td><td class="n">${fN(N((AP.vay||{}).total)||lL)}</td></tr>
        <tr class="tot"><td>Cộng nợ phải trả</td><td class="n">${fN(liab)}</td></tr></tbody></table></div></div>
      <div class="verdict ${eq<0?'bad':'ok'}"><span>Tài sản ngắn hạn − Nợ phải trả${eq<0?' (âm: nợ lớn hơn tài sản ngắn hạn)':''}</span><b>${fN(eq)}</b></div>`;
    // 3. Dòng tiền
    const n=v=>v?fN(v):'–',rows=Object.entries(M).map(([kk,r])=>[kk,r,r.kh+r.vay+r.kc]).sort((a,b)=>b[2]-a[2]);
    const inRows=g=>Object.entries(inG[g]).sort((a,b)=>b[1]-a[1]).map(([w,v])=>`<tr class="sub"><td>${esc(w)}</td><td class="n">${fN(v)}</td></tr>`).join('');
    const GL={kh:'Thu từ khách hàng',vay:'Thu từ vay ngoài',kc:'Thu khác'};
    const s3=`<div class="two w"><div><h4>Tiền vào từ đâu</h4><table><tbody>
        <tr><td>Số dư đầu kỳ${cl&&cl.end<(f.from||'')?' (theo số đã chốt)':''}</td><td class="n">${fN(open)}</td></tr>
        ${['kh','vay','kc'].filter(g=>inT[g]).map(g=>`<tr class="grp"><td>+ ${GL[g]}</td><td class="n">${fN(inT[g])}</td></tr>${inRows(g)}`).join('')}
        <tr class="grp"><td>− Tổng chi ra</td><td class="n">${fN(OUT)}</td></tr>
        <tr class="tot"><td>= Số dư cuối kỳ</td><td class="n${neg(calcEnd)}">${fN(calcEnd)}</td></tr></tbody></table></div>
      <div><h4>Chi cho gì · lấy từ nguồn nào</h4><div class="tw"><table><thead><tr><th>Khoản chi</th><th class="n">Từ tiền vay</th><th class="n">Từ tiền khách</th><th class="n">Nguồn khác</th><th class="n">Cộng</th></tr></thead><tbody>
        ${rows.map(([kk,r,t])=>`<tr><td>${esc(CAT[kk]||kk)}</td><td class="n">${n(r.vay)}</td><td class="n">${n(r.kh)}</td><td class="n">${n(r.kc)}</td><td class="n"><b>${fN(t)}</b></td></tr>`).join('')||'<tr><td colspan="5">Không có khoản chi trong kỳ</td></tr>'}
        <tr class="tot"><td>Tổng chi ra</td><td class="n">${n(oT.vay)}</td><td class="n">${n(oT.kh)}</td><td class="n">${n(oT.kc)}</td><td class="n">${fN(OUT)}</td></tr>
        <tr class="mut"><td>Tỷ trọng</td><td class="n">${pc(oT.vay,OUT)}</td><td class="n">${pc(oT.kh,OUT)}</td><td class="n">${pc(oT.kc,OUT)}</td><td class="n">100%</td></tr></tbody></table></div>
        <p class="note">Tiền vay đã nhận ${fN(inT.vay)} · đã chi ${fN(oT.vay)} · còn lại ${fN(inT.vay-oT.vay)}. Tiền khách đã thu ${fN(inT.kh)} · đã chi ${fN(oT.kh)} · còn lại ${fN(inT.kh-oT.kh)}.${card?` Quẹt thẻ ${fN(card)} trả thẳng cây xăng, ghi đồng thời vào tiền vay và khoản chi nên không làm thay đổi số dư tài khoản.`:''}</p></div></div>
      ${Math.abs(calcEnd-cash)>=1?`<div class="verdict bad"><span>Chênh lệch giữa bảng dòng tiền và số dư tài khoản – cần kiểm tra khoản thu chi chưa phân nguồn</span><b>${fN(calcEnd-cash)}</b></div>`:''}`;
    // 4. Khả năng thanh toán
    const nk=P.need_ap_kind||{},nSal=N(P.need_sal),nLoan=N(P.need_loan),nAp=Object.values(nk).reduce((a,b)=>a+N(b),0),need=nSal+nAp+nLoan,gap=cash-need;
    const in30=N(A.d7)+N(A.d15)+N(A.d30);
    const s4=`<div class="two"><div><h4>Nghĩa vụ đến hạn đến ${fD(d.to||f.to)}</h4><table><tbody>
        <tr class="key"><td>Tiền đang có</td><td class="n${neg(cash)}">${fN(cash)}</td></tr>
        <tr><td>− Lương còn phải trả</td><td class="n">${fN(nSal)}</td></tr>
        ${Object.entries(nk).filter(([,v])=>N(v)).map(([kk,v])=>`<tr><td>− Công nợ đến hạn: ${esc(APK[kk]||kk)}</td><td class="n">${fN(v)}</td></tr>`).join('')}
        <tr><td>− Nợ vay đến hạn</td><td class="n">${fN(nLoan)}</td></tr>
        <tr class="tot"><td>= ${gap<0?'Thiếu':'Dư'} sau khi trả đủ</td><td class="n${neg(gap)}">${fN(gap)}</td></tr></tbody></table></div>
      <div><h4>Tiền khách sẽ trả về</h4><table><tbody>
        <tr><td>Quá hạn – cần đòi ngay</td><td class="n${arLate?' neg':''}">${fN(arLate)}</td></tr>
        <tr><td>Đến hạn trong 7 ngày</td><td class="n">${fN(A.d7)}</td></tr><tr><td>Đến hạn 8 – 30 ngày</td><td class="n">${fN(N(A.d15)+N(A.d30))}</td></tr>
        <tr><td>Sau 30 ngày</td><td class="n">${fN(N(A.d60)+N(A.d99))}</td></tr><tr><td>Chưa hẹn ngày (chưa đối soát)</td><td class="n">${fN(A.nodue)}</td></tr>
        <tr class="tot"><td>Cộng khách còn nợ</td><td class="n">${fN(A.total)}</td></tr></tbody></table></div></div>
      <div class="verdict ${gap<0?'bad':'ok'}"><span>${gap<0?`Thiếu tiền để trả nghĩa vụ đến hạn – chủ công ty cần chuẩn bị chuyển vào TK công ty${arLate+in30?`; nếu thu được nợ quá hạn và nợ đến hạn 30 ngày (${fN(arLate+in30)}) thì ${arLate+in30+gap>=0?'đủ trả':'vẫn thiếu '+fN(-(arLate+in30+gap))}`:''}`:'Đủ tiền trả các nghĩa vụ đến hạn'}</span><b>${fN(Math.abs(gap))}</b></div>`;
    // 5. Kết quả kinh doanh
    const GV=c.GV||{},gvRows=[['Thuê xe đối tác (xe liên kết)',GV.partner],['Thuê xác xe',GV.lease],['Lương tài xế, bốc xếp',GV.labor],['Chi phí xe (dầu, cầu đường, sửa chữa…)',GV.expenses],['Khấu hao xe',GV.dep],['Giá vốn hàng bán',GV.cogs_goods]].filter(x=>N(x[1]));
    const cus=(d.top_cus||[]).slice(0,10);
    const s5=`<div class="two w"><div><h4>Báo cáo kết quả kinh doanh (mẫu B02-DNN)</h4><table><thead><tr><th>Chỉ tiêu</th><th class="n">Số tiền</th><th class="n">% DT</th></tr></thead><tbody>
        <tr class="grp"><td>Doanh thu thuần</td><td class="n">${fN(rev)}</td><td class="n">100%</td></tr>
        <tr class="grp"><td>Giá vốn</td><td class="n">${fN(c.gv)}</td><td class="n">${pc(N(c.gv),rev)}</td></tr>
        ${gvRows.map(([l,v])=>`<tr class="sub"><td>${l}</td><td class="n">${fN(v)}</td><td class="n">${pc(N(v),rev)}</td></tr>`).join('')}
        <tr class="key"><td>Lợi nhuận gộp</td><td class="n${neg(c.gp20)}">${fN(c.gp20)}</td><td class="n">${pc(N(c.gp20),rev)}</td></tr>
        <tr><td>Chi phí quản lý</td><td class="n">${fN(c.ql)}</td><td class="n">${pc(N(c.ql),rev)}</td></tr>
        <tr><td>Chi phí lãi vay</td><td class="n">${fN(c.fin)}</td><td class="n">${pc(N(c.fin),rev)}</td></tr>${N(c.oth)?`<tr><td>Chi phí khác</td><td class="n">${fN(c.oth)}</td><td class="n">${pc(N(c.oth),rev)}</td></tr>`:''}
        <tr class="tot"><td>Lợi nhuận trước thuế</td><td class="n${neg(pbt)}">${fN(pbt)}</td><td class="n${neg(pbt)}">${pc(pbt,rev)}</td></tr></tbody></table>
        <p class="note">Doanh thu ghi nhận theo đơn đã giao trong kỳ; chi phí và lương ghi nhận theo kỳ phát sinh (dồn tích), không theo ngày chi tiền.</p></div>
      <div><h4>Doanh thu và lãi gộp theo khách hàng</h4><div class="tw"><table><thead><tr><th>Khách hàng</th><th class="n">Chuyến</th><th class="n">Doanh thu</th><th class="n">Chi phí trực tiếp</th><th class="n">Lãi gộp</th><th class="n">Biên</th></tr></thead><tbody>
        ${cus.map(x=>{const g=N(x.rev)-N(x.cost);return `<tr><td>${esc(String(x.name).slice(0,40))}</td><td class="n">${fN(x.trips||x.n)}</td><td class="n">${fN(x.rev)}</td><td class="n">${fN(x.cost)}</td><td class="n${neg(g)}">${fN(g)}</td><td class="n${neg(g)}">${pc(g,N(x.rev))}</td></tr>`}).join('')||'<tr><td colspan="6">Chưa có doanh thu</td></tr>'}</tbody></table></div>
        <p class="note">Chi phí trực tiếp theo khách = tiền trả xe liên kết và chi phí gắn trực tiếp vào đơn; chưa phân bổ dầu, thuê xác xe, lương chung của xe KHG vận hành.</p></div></div>`;
    // 6. Công nợ phải thu
    const bk=[['Quá hạn',A.late,1],['≤ 7 ngày',A.d7],['8 – 15 ngày',A.d15],['16 – 30 ngày',A.d30],['31 – 60 ngày',A.d60],['Trên 60 ngày',A.d99],['Chưa hẹn ngày',A.nodue]];
    const top=((d.ar||{}).top||[]).slice().sort((a,b)=>N(b.overdue)-N(a.overdue)||N(b.open)-N(a.open));
    const s6=`<div class="bk">${bk.map(([l,v,h])=>`<div class="${h&&N(v)?'hot':''}"><small>${l}</small><b>${fN(v)}</b></div>`).join('')}</div>
      <div class="tw"><table><thead><tr><th>Khách hàng</th><th class="n">Số khoản</th><th class="n">Còn nợ</th><th class="n">Quá hạn</th><th>Hạn sớm nhất</th><th style="width:22%">Tỷ trọng</th></tr></thead><tbody>
      ${top.map(x=>`<tr><td>${esc(x.name)}</td><td class="n">${fN(x.n)}</td><td class="n">${fN(x.open)}</td><td class="n${N(x.overdue)?' neg':''}">${dash(x.overdue)}</td><td>${fD(x.first_due)||'Chưa hẹn'}</td><td><div class="bar"><i style="width:${Math.round(N(x.open)/Math.max(1,N(A.total))*100)}%"></i></div></td></tr>`).join('')||'<tr><td colspan="6">Không có công nợ</td></tr>'}
      <tr class="tot"><td>Cộng</td><td></td><td class="n">${fN(A.total)}</td><td class="n${arLate?' neg':''}">${dash(arLate)}</td><td></td><td></td></tr></tbody></table></div>`;
    // 7. Phải trả & tiền vay
    const apR=[['Xe liên kết',AP.xe],['Thuê xác xe, khác',AP.khac],['Nhà cung cấp, thuê xe',AP.ncc]].map(([l,x])=>[l,x||{}]);
    const s7=`<div class="two"><div><h4>Phải trả nhà xe, nhà cung cấp</h4><table><thead><tr><th>Loại</th><th class="n">Còn phải trả</th><th class="n">Quá hạn</th><th class="n">Đến hạn 7 ngày</th></tr></thead><tbody>
        ${apR.map(([l,x])=>`<tr><td>${l}</td><td class="n">${fN(x.total)}</td><td class="n${N(x.overdue)?' neg':''}">${dash(x.overdue)}</td><td class="n">${dash(x.due7)}</td></tr>`).join('')}
        <tr class="tot"><td>Cộng</td><td class="n">${fN(apOps)}</td><td class="n${apLate?' neg':''}">${dash(apLate)}</td><td class="n">${dash(apR.reduce((a,[,x])=>a+N(x.due7),0))}</td></tr></tbody></table></div>
      <div><h4>Tiền vay</h4><div class="tw"><table><thead><tr><th>Ngày vay</th><th>Bên cho vay · hình thức</th><th class="n">Số vay</th><th class="n">Còn nợ</th><th>Kế hoạch trả</th></tr></thead><tbody>
        ${lo.slice().sort((a,b)=>String(b.borrowed||'').localeCompare(String(a.borrowed||''))).map(l=>`<tr><td>${fD(l.borrowed)}</td><td>${esc(l.lender||'')} · ${l.form==='the_tin_dung'?'thẻ tín dụng':'tiền vay'}</td><td class="n">${fN(l.amount)}</td><td class="n">${fN(l.left)}</td><td>${fD(l.plan||l.due)}</td></tr>`).join('')||'<tr><td colspan="5">Không có khoản vay</td></tr>'}
        <tr class="tot"><td colspan="2">Cộng · đã trả ${fN(lR)}</td><td class="n">${fN(lB)}</td><td class="n">${fN(lL)}</td><td></td></tr></tbody></table></div></div></div>`;
    // 8. Hiệu quả theo loại xe
    const fk=((d.fleet_kind||{}).kinds||[]).filter(x=>N(x.trips)||N(x.revenue)||N(x.expenses));
    const s8=`<div class="tw"><table><thead><tr><th>Loại xe</th><th class="n">Chuyến</th><th class="n">Doanh thu</th><th class="n">Trả nhà xe</th><th class="n">Lương chuyến</th><th class="n">Chi phí xe</th><th class="n">Lãi gộp</th><th class="n">Biên</th></tr></thead><tbody>
      ${fk.map(x=>{const g=N(x.revenue)-N(x.partner_cost)-N(x.driver_pay)-N(x.expenses);return `<tr><td>${FK[x.kind]||x.kind}</td><td class="n">${fN(x.trips)}</td><td class="n">${fN(x.revenue)}</td><td class="n">${dash(x.partner_cost)}</td><td class="n">${dash(x.driver_pay)}</td><td class="n">${dash(x.expenses)}</td><td class="n${neg(g)}">${fN(g)}</td><td class="n${neg(g)}">${pc(g,N(x.revenue))}</td></tr>`}).join('')||'<tr><td colspan="8">Chưa có chuyến trong kỳ</td></tr>'}</tbody></table></div>
      <p class="note">Chi phí xe gồm dầu, cầu đường, sửa chữa và thuê xác xe gắn với biển số. Lãi gộp theo loại xe chưa trừ chi phí quản lý chung.</p>`;
    // 9. Điểm cần xử lý
    const AL=[],al=(lv,s)=>AL.push(`<li><i class="${lv}"></i><span>${s}</span></li>`),C=d.counts||{};
    if(gap<0)al('r',`Thiếu <b>${fN(-gap)}</b> để trả nghĩa vụ đến hạn – cần chuyển bổ sung vào TK công ty hoặc đốc thu khách.`);
    if(pbt<0&&rev)al('r',`Kỳ này <b>lỗ ${fN(-pbt)}</b> (biên ${pc(pbt,rev)}). Giá vốn ${pc(N(c.gv),rev)} doanh thu – rà soát giá bán và chi phí xe thuê xác.`);
    if(arLate)al('r',`Khách nợ quá hạn <b>${fN(arLate)}</b>: ${top.filter(x=>N(x.overdue)).map(x=>esc(x.name)+' '+fN(x.overdue)).join(', ')}.`);
    if(apLate)al('r',`Nợ nhà xe, nhà cung cấp quá hạn <b>${fN(apLate)}</b>.`);
    cus.filter(x=>N(x.rev)&&(N(x.rev)-N(x.cost))/N(x.rev)<0.1).forEach(x=>al('',`Khách <b>${esc(x.name)}</b> biên lãi gộp trực tiếp chỉ ${pc(N(x.rev)-N(x.cost),N(x.rev))}.`));
    if(N(A.nodue))al('',`${N(A.n_nodue)} khoản khách nợ <b>${fN(A.nodue)}</b> chưa có ngày trả – cần đối soát để chốt hạn thu.`);
    if(N(C.no_recon))al('',`${N(C.no_recon)} đơn đã giao chưa đối soát với khách.`);
    if(N(C.no_doc))al('',`${N(C.no_doc)} đơn chưa thu hồi chứng từ giao hàng.`);
    if(!AL.length)al('g','Không có điểm bất thường.');
    return `<div class="rp"><style>${CSS}</style>
      ${sec(1,'Tổng quan',`${esc(label||'')} · ${per}`,s1).replace('<div class="sb">','<div class="sb" style="padding:0">')}
      ${sec(2,'Tình hình tài chính',`tại ngày ${fD(today)}`,s2)}
      ${sec(3,'Dòng tiền – thu từ đâu, chi cho gì',`${fD(f.from)} – ${fD(f.end||today)} · thu chi 100% qua TK công ty${cl?` · <span class="tag">Đã chốt sổ đến ${fD(cl.end)}</span>`:''}`,s3)}
      ${sec(4,'Khả năng thanh toán',`tại ngày ${fD(today)}`,s4)}
      ${sec(5,'Kết quả kinh doanh',per,s5)}
      ${sec(6,'Công nợ phải thu',`tuổi nợ tính đến ${fD(today)}`,s6)}
      ${sec(7,'Công nợ phải trả và tiền vay',`tại ngày ${fD(today)}`,s7)}
      ${sec(8,'Hiệu quả theo loại xe',per,s8)}
      ${sec(9,'Điểm cần xử lý','',`<ul class="al">${AL.join('')}</ul>`)}
    </div>`;
  }
  window.KHGRPT={html};
})();
