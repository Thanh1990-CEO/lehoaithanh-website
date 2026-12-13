/* KHG – Tiền thật trong tài khoản công ty (sổ quỹ theo kỳ, chốt cuối mỗi ngày) – v139 */
(function(){
  const N=v=>Number(v)||0,fN=v=>Math.round(N(v)).toLocaleString('vi-VN'),
    fD=s=>s?String(s).slice(0,10).split('-').reverse().join('/'):'',
    esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const CSS=`.kc{font-family:inherit;margin:0 0 16px}
.kc-card{background:#fff;border:1px solid #D7E3DF;border-radius:20px;padding:18px 18px 14px;box-shadow:0 1px 2px rgba(16,24,40,.04)}
.kc-hd{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}
.kc-k{font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;font-weight:800;color:#0B5D4B}
.kc-p{font-size:12px;color:#5B6B66}.kc-lock{font-size:11.5px;background:#ECFDF5;color:#047857;border:1px solid #A7F3D0;border-radius:999px;padding:3px 9px;font-weight:700}
.kc-big{margin:10px 0 2px;font-size:34px;font-weight:800;color:#0B5D4B;letter-spacing:-.02em;line-height:1.1}.kc-big.neg{color:#C8102E}.kc-big i{font-style:normal;font-size:16px;color:#5B6B66;margin-left:4px}
.kc-sub{font-size:13px;color:#5B6B66}
.kc-eq{display:grid;grid-template-columns:1fr auto 1fr auto 1fr auto 1fr;gap:6px;align-items:center;margin:14px 0 6px}
.kc-eq>div{background:#F4F7F6;border-radius:12px;padding:9px 10px;min-width:0}.kc-eq small{display:block;font-size:11px;color:#5B6B66;white-space:nowrap}.kc-eq b{font-size:15px;font-variant-numeric:tabular-nums}
.kc-eq>span{font-weight:800;color:#5B6B66}.kc-eq .res{background:#0B5D4B;color:#fff}.kc-eq .res small{color:#CFE7E0}
.kc-2{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:10px}
.kc-t{border:1px solid #E3ECE9;border-radius:14px;padding:10px 12px}.kc-t h5{margin:0 0 6px;font-size:13px;display:flex;justify-content:space-between}
.kc-r{display:flex;justify-content:space-between;font-size:13px;padding:4px 0;border-top:1px dashed #E3ECE9}.kc-r:first-of-type{border-top:0}.kc-r b{font-variant-numeric:tabular-nums}
.kc-note{font-size:12px;color:#5B6B66;margin-top:8px}
.kc-need{margin-top:12px;border-radius:14px;padding:12px;background:#FFF8EC;border:1px solid #F8D9A8}.kc-need.ok{background:#F0FDF6;border-color:#A7F3D0}
.kc-need .r1{display:flex;justify-content:space-between;gap:8px;font-size:13px;padding:3px 0}.kc-need .tot{font-weight:800;font-size:15px;border-top:1px solid rgba(0,0,0,.08);margin-top:4px;padding-top:6px}
.kc-led{margin-top:12px}.kc-led>summary{cursor:pointer;font-weight:700;font-size:14px;color:#0B5D4B;list-style:none}.kc-led>summary::-webkit-details-marker{display:none}
.kc-tb{width:100%;border-collapse:collapse;margin-top:8px;font-size:12.5px}.kc-tb th{background:#F4F7F6;color:#33443F;font-weight:700;text-align:right;padding:7px 6px;border-bottom:1px solid #D7E3DF;white-space:nowrap}.kc-tb th:first-child,.kc-tb td:first-child{text-align:left}
.kc-tb td{padding:6px;border-bottom:1px solid #EEF3F1;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.kc-tb td.in{color:#047857}.kc-tb td.out{color:#B45309}.kc-tb td.cl{font-weight:700}
.kc-scr{overflow-x:auto}
@media(max-width:640px){.kc-eq{grid-template-columns:1fr 1fr}.kc-eq>span{display:none}.kc-eq>div:nth-of-type(2) small:before{content:'+ '}.kc-eq>div:nth-of-type(3) small:before{content:'− '}.kc-eq .res small:before{content:'= '}.kc-2{grid-template-columns:1fr}.kc-big{font-size:28px}.kc-tb .op{display:none}.kc-tb{font-size:12px}}
.kc-tb td.neg{color:#C8102E}`;
  function html(c,f){
    if(!c)return '';
    const I=c.in||{},O=c.out||{},tin=N(I.kh)+N(I.vay)+N(I.khac),tout=N(O.kh)+N(O.vay)+N(O.khac);
    const P=(f&&f.per)||{},nSal=N(P.need_sal),nAp=N(P.need_ap),nLoan=N(P.need_loan),need=nSal+nAp+nLoan,gap=N(c.close)-need;
    const lc=c.last_close,locked=d=>lc&&lc.end&&d<=lc.end;
    const row=(l,v)=>`<div class="kc-r"><span>${l}</span><b>${fN(v)}</b></div>`;
    const days=(c.days||[]).map(x=>`<tr><td>${locked(x.d)?'🔒 ':''}${fD(x.d)}</td><td class="op">${fN(x.open)}</td><td class="in">${x.in?'+'+fN(x.in):''}</td><td class="out">${x.out?'−'+fN(x.out):''}</td><td class="cl ${N(x.close)<0?'neg':''}">${fN(x.close)}</td></tr>`).join('');
    return `<style>${CSS}</style><div class="kc"><div class="kc-card">
      <div class="kc-hd"><span class="kc-k">📌 Tiền thật trong tài khoản công ty</span><span class="kc-p">Kỳ ${fD(c.from)} – ${fD(c.to)}</span>${lc&&lc.end?`<span class="kc-lock">🔒 Sổ quỹ đã chốt đến ${fD(lc.end)}</span>`:''}</div>
      <div class="kc-big ${N(c.close)<0?'neg':''}">${fN(c.close)}<i>đ</i></div>
      <div class="kc-sub">Số dư tài khoản công ty cuối ngày ${fD(c.to)} – theo sổ quỹ CRM (mọi khoản thu, chi, vay đã ghi), không cộng dồn ước tính.</div>
      <div class="kc-eq"><div><small>Tồn đầu kỳ</small><b>${fN(c.open)}</b></div><span>+</span><div><small>Thu vào</small><b>${fN(tin)}</b></div><span>−</span><div><small>Chi ra</small><b>${fN(tout)}</b></div><span>=</span><div class="res"><small>Tồn cuối kỳ</small><b>${fN(c.close)}</b></div></div>
      <div class="kc-2">
        <div class="kc-t"><h5><span>Tiền vào từ đâu</span><span>${fN(tin)}</span></h5>${row('Khách hàng trả',I.kh)}${row('Tiền vay',I.vay)}${row('Nguồn khác',I.khac)}</div>
        <div class="kc-t"><h5><span>Tiền ra lấy từ nguồn nào</span><span>${fN(tout)}</span></h5>${row('Chi từ tiền khách trả',O.kh)}${row('Chi từ tiền vay',O.vay)}${row('Chi từ nguồn khác',O.khac)}</div>
      </div>
      ${N(c.card)?`<div class="kc-note">💳 Quẹt thẻ tín dụng đi vay để đổ dầu trong kỳ: <b>${fN(c.card)} đ</b> – không đi qua tài khoản công ty, đã ghi vào nợ vay.</div>`:''}
      <div class="kc-need ${gap>=0?'ok':''}">
        <div class="r1"><span>Tồn cuối kỳ</span><b>${fN(c.close)}</b></div>
        ${nSal?`<div class="r1"><span>− Lương còn phải trả (kỳ này)</span><b>${fN(nSal)}</b></div>`:''}
        ${nAp?`<div class="r1"><span>− Phải trả nhà xe, nhà cung cấp đến hạn trong kỳ</span><b>${fN(nAp)}</b></div>`:''}
        ${nLoan?`<div class="r1"><span>− Nợ vay đến hạn trả trong kỳ</span><b>${fN(nLoan)}</b></div>`:''}
        ${need?'':'<div class="r1"><span>Không còn khoản phải chi đến hạn trong kỳ</span><b>0</b></div>'}
        <div class="r1 tot"><span>${gap>=0?'Còn dư sau khi trả hết':'Thiếu – chủ công ty cần chuẩn bị'}</span><b style="color:${gap>=0?'#047857':'#C8102E'}">${fN(Math.abs(gap))} đ</b></div>
      </div>
      <details class="kc-led"><summary>▸ Sổ quỹ từng ngày – chốt số dư cuối mỗi ngày (${(c.days||[]).length} ngày có phát sinh)</summary>
        <div class="kc-scr"><table class="kc-tb"><thead><tr><th>Ngày</th><th class="op">Tồn đầu ngày</th><th>Thu</th><th>Chi</th><th>Tồn cuối ngày</th></tr></thead><tbody>${days||'<tr><td colspan="5" style="text-align:center;color:#5B6B66">Không có phát sinh thu chi trong kỳ</td></tr>'}</tbody></table></div>
        <div class="kc-note">🔒 = ngày thuộc tháng đã chốt quỹ, không sửa được nếu chưa mở chốt. Tồn cuối ngày = tồn đầu ngày + thu − chi trong ngày.</div>
      </details>
    </div></div>`;
  }
  window.KHGCASH={html};
})();
