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
      return {d:r.d,ref:r.ref||'',who:r.who||'',note:r.note||'',grp:r.grp,amt,paid,open:neg?0:amt-paid,due:o.due||null,paid_on:o.paid_on||null,trips:o.trips}}).sort((a,b)=>String(a.d).localeCompare(b.d)||String(a.ref).localeCompare(b.ref));
    const cost=rows.filter(r=>['11','22','24','32'].includes(r.ma)&&!LAB.includes(r.grp)).map(r=>({d:r.d,grp:r.grp,who:r.who||'',note:[r.ref,r.note].filter(Boolean).join(' · '),amt:R(r.amt)})).sort((a,b)=>String(a.d).localeCompare(b.d)||a.grp.localeCompare(b.grp));
    const lab=rows.filter(r=>LAB.includes(r.grp));const labBy={};lab.forEach(r=>{labBy[r.who]=(labBy[r.who]||0)+R(r.amt)});
    const sal=(d.sal||[]).map(s=>({code:s.code||'',name:s.name,role:RL[s.role]||s.role||'',per:fD(s.from)+' – '+fD(s.to),days:N(s.days),gross:R(s.gross),ins:R(s.ins),ded:R(s.ded),adv:R(s.adv),paid:R(s.paid),pay_on:s.pay_on,status:s.status,alloc:0}));
    // lương tính vào kỳ (B02) gắn theo người; người chưa có bảng lương -> thêm dòng theo chấm công
    const used={};sal.forEach(s=>{if(labBy[s.name]!=null&&!used[s.name]){s.alloc=labBy[s.name];used[s.name]=1}});
    Object.entries(labBy).forEach(([n,v])=>{if(!used[n])sal.push({code:'',name:n,role:'',per:'Theo chấm công (chưa lập bảng lương)',days:0,gross:v,ins:0,ded:0,adv:0,paid:0,pay_on:null,status:'',alloc:v})});
    sal.forEach(s=>{s.net=s.gross-s.ins-s.ded-s.adv;s.left=s.net-s.paid});
    const S=(a,k)=>a.reduce((x,y)=>x+N(y[k]),0);
    const T={rev:S(rev,'amt'),n:rev.filter(r=>r.ma!=='02'&&r.amt>0).length,paid:S(rev,'paid'),open:S(rev,'open'),cost:S(cost,'amt'),lab:S(sal,'alloc'),adv:S(sal,'adv'),salLeft:S(sal,'left')};
    T.late=rev.filter(r=>r.open>0&&dueSt(r.due,today)==='Quá hạn').reduce((x,y)=>x+y.open,0);
    T.nodue=rev.filter(r=>r.open>0&&!r.due).reduce((x,y)=>x+y.open,0);
    T.profit=T.rev-T.cost-T.lab;T.diff7=T.paid-T.salLeft;T.owner=Math.max(0,T.salLeft-T.paid);
    const groups={};cost.forEach(c=>{groups[c.grp]=(groups[c.grp]||0)+c.amt});
    const crm=N(((d.fs&&d.fs.lines)||[]).find(x=>x.ma==='50')?.v);
    return {d,today,from:d.from,to:d.to,rev,cost,sal,T,groups:Object.entries(groups).sort((a,b)=>b[1]-a[1]),crm,payOn:(sal.map(s=>s.pay_on).filter(Boolean).sort()[0])||null};
  }

  const CSS=`.rp{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden}
.rp h2{margin:0;padding:14px 16px;font-size:16px;background:#063F35;color:#fff;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}.rp h2 small{font-weight:500;opacity:.8;font-size:12px;align-self:center}
.rl{display:grid;grid-template-columns:30px minmax(0,1fr) auto;gap:8px;align-items:center;padding:10px 16px;border-top:1px solid var(--line)}
.rl .no{width:26px;height:26px;border-radius:8px;background:var(--gs);color:var(--g);display:grid;place-items:center;font-weight:800;font-size:13px}
.rl .lb{font-weight:700;overflow-wrap:anywhere}.rl .v{font-weight:800;font-size:16px;font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}
.rl.sb{padding:4px 16px 4px 54px;border-top:0;grid-template-columns:minmax(0,1fr) auto}.rl.sb .lb{font-weight:500;color:var(--mut);font-size:13px}.rl.sb .v{font-weight:600;font-size:13.5px}
.rl.pf .v{font-size:18px}.rl.ck{padding:6px 16px 10px 54px;border-top:0;grid-template-columns:minmax(0,1fr)}.rl.ck span{font-size:12px;color:#15803D}.rl.ck span.bad{color:var(--red)}
.o7{margin:10px 12px 14px;border-radius:14px;padding:14px;background:#FFF7E6;border:1.5px solid #F5C26B}
.o7 .t{font-weight:800;color:#7A4A00;font-size:14px;display:flex;gap:8px;align-items:center}.o7 .big{font-size:26px;font-weight:800;color:#B91C1C;margin:6px 0 2px;font-variant-numeric:tabular-nums}.o7 .big.ok{color:#15803D}
.o7 .eq{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 10px;font-size:13px;margin-top:8px;padding-top:8px;border-top:1px dashed #E9C98A}.o7 .eq b{text-align:right;font-variant-numeric:tabular-nums}
.tb{display:flex;gap:6px;flex-wrap:wrap;margin:14px 0 8px}.tb button{flex:none;border:1px solid var(--line);background:#fff;border-radius:99px;padding:7px 12px;font:inherit;font-size:13px;font-weight:700;color:var(--mut);cursor:pointer}.tb button.on{background:var(--g);color:#fff;border-color:var(--g)}
.dl{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden}.dl .hd{display:flex;justify-content:space-between;gap:8px;padding:11px 14px;background:var(--gs);font-weight:800}
.it{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;padding:9px 14px;border-top:1px solid var(--line)}.it .iw{font-weight:600;overflow-wrap:anywhere;font-size:13.5px}.it .m{font-weight:800;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.it .s{grid-column:1/-1;font-size:12px;color:var(--mut);overflow-wrap:anywhere}.gh{padding:9px 14px;border-top:1px solid var(--line);background:#F7FAF9;display:flex;justify-content:space-between;gap:8px;font-weight:700;font-size:13px}
details.more{margin-top:16px}details.more>summary{cursor:pointer;list-style:none;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px;font-weight:700;color:var(--g)}details.more>summary::-webkit-details-marker{display:none}details.more[open]>summary{margin-bottom:12px}`;

  function html(m){const T=m.T,t=m.today;
    const L=(no,lb,v,cls='')=>`<div class="rl ${cls}"><span class="no">${no}</span><span class="lb">${lb}</span><span class="v">${fN(v)}</span></div>`;
    const S=(lb,v,st='')=>`<div class="rl sb"><span class="lb">${lb}</span><span class="v"${st?` style="${st}"`:''}>${fN(v)}</span></div>`;
    const chk=Math.abs(T.rev-T.paid-T.open)<1,crmOk=Math.abs(T.profit-m.crm)<1;
    const pill=(s)=>s==='Quá hạn'?'<span class="pill r">quá hạn</span>':s==='Chưa có hạn thu'?'<span class="pill a">chưa có hạn</span>':s==='Đến hạn hôm nay'?'<span class="pill a">hôm nay</span>':'<span class="pill g">trong hạn</span>';
    const it=(a,mv,s)=>`<div class="it"><span class="iw">${a}</span><span class="m">${mv}</span><span class="s">${s}</span></div>`;
    const tabs={
      dt:`<div class="dl"><div class="hd"><span>Doanh thu · ${T.n} đơn</span><span>${fN(T.rev)}</span></div>${m.rev.map(r=>it(esc(r.who),fN(r.amt),`${fD(r.d)} · ${esc(r.ref)}${r.note?' · '+esc(r.note):''} · ${r.amt<0?'giảm trừ':r.open<=0?'<span class="pill g">đã thu</span>':'<span class="pill a">chưa thu</span>'}`)).join('')||'<div class="empty">Chưa có doanh thu.</div>'}</div>`,
      da:`<div class="dl"><div class="hd"><span>Đã thu</span><span>${fN(T.paid)}</span></div>${m.rev.filter(r=>r.paid>0).map(r=>it(esc(r.who),fN(r.paid),`Thu ngày ${fD(r.paid_on)||'—'} · ${esc(r.ref)} · giao ${fD(r.d)}`)).join('')||'<div class="empty">Chưa thu được khoản nào của doanh thu kỳ này.</div>'}</div>`,
      ct:`<div class="dl"><div class="hd"><span>Chưa thu</span><span>${fN(T.open)}</span></div>${m.rev.filter(r=>r.open>0).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9')).map(r=>{const s=dueSt(r.due,t),n=r.due?dd(t,r.due):null;return it(esc(r.who),fN(r.open),`${esc(r.ref)} · giao ${fD(r.d)} · ${r.due?`hạn ${fD(r.due)} (${n<0?'quá '+(-n)+' ngày':n===0?'hôm nay':'còn '+n+' ngày'}) `:''}${pill(s)}`)}).join('')||'<div class="empty">Đã thu hết.</div>'}</div>`,
      cp:`<div class="dl"><div class="hd"><span>Chi phí (không gồm lương)</span><span>${fN(T.cost)}</span></div>${m.groups.map(([g,v])=>`<div class="gh"><span>${esc(g)}</span><span>${fN(v)}</span></div>${m.cost.filter(c=>c.grp===g).map(c=>it(esc(c.who||c.note||g),fN(c.amt),`${fD(c.d)}${c.note&&c.who?' · '+esc(c.note):''}`)).join('')}`).join('')||'<div class="empty">Chưa có chi phí.</div>'}</div>`,
      lg:`<div class="dl"><div class="hd"><span>Lương nhân viên</span><span>${fN(T.lab)}</span></div>${m.sal.map(s=>it(esc(s.name)+(s.role?` <span style="color:var(--mut);font-weight:400">· ${esc(s.role)}</span>`:''),fN(s.left),`${esc(s.per)}${s.days?` · ${s.days} công`:''} · tổng lương ${fN(s.gross)}${s.adv?` · tạm ứng ${fN(s.adv)}`:''}${s.paid?` · đã trả ${fN(s.paid)}`:''} · <b>còn phải trả ${fN(s.left)}</b>${s.pay_on?` · ngày chi ${fD(s.pay_on)}`:''}`)).join('')||'<div class="empty">Chưa có lương.</div>'}</div>`};
    return `<style>${CSS}</style>
    <div class="rp"><h2><span>📋 BÁO CÁO KẾT QUẢ</span><small>${fD(m.from)} – ${fD(m.to)} · đơn vị: đồng</small></h2>
     ${L(1,'Doanh thu',T.rev)}${S('Số đơn hàng đã giao',T.n).replace(/<span class="v">[^<]*/,`<span class="v">${T.n}`)}
     ${L(2,'Đã thu',T.paid)}
     ${L(3,'Chưa thu',T.open)}${S('– trong đó đã quá hạn',T.late,T.late?'color:var(--red)':'')}${S('– chưa có hạn thu',T.nodue)}
     <div class="rl ck"><span class="${chk?'':'bad'}">${chk?'✓ Doanh thu = Đã thu + Chưa thu':'⚠ Doanh thu chưa khớp Đã thu + Chưa thu'}</span></div>
     ${L(4,'Chi phí (không gồm lương)',T.cost)}${m.groups.map(([g,v])=>S('– '+esc(g),v)).join('')}
     ${L(5,'Lương nhân viên (tổng lương)',T.lab)}${S('– đã tạm ứng',T.adv)}${S('– còn phải trả',T.salLeft)}
     <div class="rl pf"><span class="no">6</span><span class="lb">Lợi nhuận = Doanh thu − Chi phí − Lương</span><span class="v" style="color:${T.profit<0?'var(--red)':'#15803D'}">${fN(T.profit)}</span></div>
     <div class="rl ck"><span class="${crmOk?'':'bad'}">${crmOk?'✓ Khớp Báo cáo tài chính B02 trên CRM':'⚠ Lệch CRM '+fN(T.profit-m.crm)+' (lợi nhuận CRM '+fN(m.crm)+')'}</span></div>
     <div class="o7"><div class="t"><span class="no" style="width:26px;height:26px;border-radius:8px;background:#F5C26B;color:#5A3700;display:grid;place-items:center">7</span>Tiền chủ công ty cần chi cho CEO để trả lương</div>
      <div class="big ${T.owner?'':'ok'}">${T.owner?fN(T.owner)+' đ':'0 đ – tiền đã thu đủ trả lương'}</div>
      <div style="font-size:12.5px;color:#7A4A00">${m.payOn?'Ngày chi lương: '+fD(m.payOn):''}</div>
      <div class="eq"><span>Tiền đã thu (mục 2)</span><b>${fN(T.paid)}</b><span>Lương còn phải trả nhân viên (mục 5)</span><b>${fN(T.salLeft)}</b><span>Đã thu − lương phải trả</span><b style="color:${T.diff7<0?'var(--red)':'#15803D'}">${fN(T.diff7)}</b></div></div>
    </div>
    <div class="tb" id="owTabs">${[['dt','Doanh thu'],['da','Đã thu'],['ct','Chưa thu'],['cp','Chi phí'],['lg','Lương nhân viên']].map(([k,l],i)=>`<button data-t="${k}" class="${i?'':'on'}">${l}</button>`).join('')}</div>
    ${Object.entries(tabs).map(([k,h],i)=>`<div class="owp" data-p="${k}"${i?' hidden':''}>${h}</div>`).join('')}`}

  function bind(root){root.querySelectorAll('#owTabs button').forEach(b=>b.onclick=()=>{root.querySelectorAll('#owTabs button').forEach(x=>x.classList.toggle('on',x===b));root.querySelectorAll('.owp').forEach(p=>p.hidden=p.dataset.p!==b.dataset.t)})}

  async function lib(){if(window.ExcelJS)return window.ExcelJS;await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});return window.ExcelJS}
  async function excel(m,label){const EX=await lib(),wb=new EX.Workbook();wb.creator='CRM KHG';wb.calcProperties.fullCalcOnLoad=true;const T=m.T;
    const F={name:'Arial',size:10},FB={...F,bold:true},NUM='#,##0;(#,##0);"-"',DF='dd/mm/yyyy',HF={type:'pattern',pattern:'solid',fgColor:{argb:'FF1F4E78'}},TF={type:'pattern',pattern:'solid',fgColor:{argb:'FFDDEBF7'}};
    const th={style:'thin',color:{argb:'FFBFBFBF'}},B={top:th,left:th,bottom:th,right:th};const L=n=>{let s='';while(n>0){const r=(n-1)%26;s=String.fromCharCode(65+r)+s;n=Math.floor((n-1)/26)}return s};
    const per=`${label?label+' · ':''}${fD(m.from)} – ${fD(m.to)}`;const rep=wb.addWorksheet('BÁO CÁO',{views:[{showGridLines:false,state:'frozen',ySplit:4}],pageSetup:{paperSize:9,fitToPage:true,fitToWidth:1,fitToHeight:0}});
    // cols: {h,w,t:'m'|'d'|'n',v:(r)=>val | f:(R)=>formula, res:(r)=>result}
    const sheet=(name,title,cols,rows,opt={})=>{const ws=wb.addWorksheet(name,{views:[{state:'frozen',ySplit:4}],pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0}});
      ws.getCell('A1').value=title;ws.getCell('A1').font={...FB,size:13};ws.getCell('A2').value='Nguồn: CRM KHG – '+per;ws.getCell('A2').font={...F,italic:true,size:9,color:{argb:'FF595959'}};
      const all=[{h:'STT',w:5,t:'n',v:(r,i)=>i+1},...cols];all.forEach((c,j)=>{const x=ws.getCell(4,j+1);x.value=c.h;x.font={...FB,color:{argb:'FFFFFFFF'}};x.fill=HF;x.border=B;x.alignment={horizontal:'center',vertical:'middle',wrapText:true};ws.getColumn(j+1).width=c.w});ws.getRow(4).height=30;
      rows.forEach((r,i)=>{const R=5+i;all.forEach((c,j)=>{const x=ws.getCell(R,j+1);let v=c.f?{formula:c.f(R),result:c.res?c.res(r):undefined}:c.v(r,i);if(c.t==='d'&&!c.f)v=dt(v);x.value=v==null||v===''?null:v;x.font={...F};x.border=B;if(c.t==='m')x.numFmt=NUM;if(c.t==='d'){x.numFmt=DF;x.alignment={horizontal:'center'}}})});
      const last=4+Math.max(rows.length,1),tr=last+1;ws.getCell(tr,2).value='TỔNG CỘNG';ws.getCell(tr,2).font=FB;const ref={};
      all.forEach((c,j)=>{const x=ws.getCell(tr,j+1);x.fill=TF;x.border=B;const col=L(j+1);ref[c.k||c.h]=`'${name}'!${col}5:${col}${last}`;if(c.t==='m'&&!c.nt){x.value={formula:`SUM(${col}5:${col}${last})`,result:rows.reduce((s,r)=>s+N(c.res?c.res(r):c.v(r)),0)};x.numFmt=NUM;x.font=FB;ref['T:'+(c.k||c.h)]=`'${name}'!${col}${tr}`}});
      if(opt.note){ws.getCell(tr+2,2).value=opt.note;ws.getCell(tr+2,2).font={...F,italic:true,size:9}}return {ws,ref,tr,last}};
    const D1=sheet('DOANH THU','DOANH THU – ĐƠN HÀNG ĐÃ GIAO',[{h:'Ngày giao',w:11,t:'d',v:r=>r.d},{h:'Mã đơn',w:17,v:r=>r.ref},{h:'Khách hàng',w:42,v:r=>r.who},{h:'Tuyến / nội dung',w:38,v:r=>r.note},{h:'Doanh thu',w:14,t:'m',v:r=>r.amt},{h:'Đã thu',w:13,t:'m',v:r=>r.paid},{h:'Còn phải thu',w:14,t:'m',f:R=>`F${R}-G${R}`,res:r=>r.amt-r.paid},{h:'Hạn thu',w:11,t:'d',v:r=>r.due},{h:'Tình trạng',w:10,f:R=>`IF(H${R}<=0,"Đã thu","Chưa thu")`,res:r=>r.amt-r.paid<=0?'Đã thu':'Chưa thu'}],m.rev);
    const D2=sheet('ĐÃ THU','CÁC KHOẢN ĐÃ THU',[{h:'Ngày thu',w:11,t:'d',v:r=>r.paid_on},{h:'Mã đơn',w:17,v:r=>r.ref},{h:'Khách hàng',w:42,v:r=>r.who},{h:'Ngày giao',w:11,t:'d',v:r=>r.d},{h:'Doanh thu đơn',w:14,t:'m',v:r=>r.amt},{h:'Số tiền đã thu',w:14,t:'m',v:r=>r.paid}],m.rev.filter(r=>r.paid>0));
    const open=m.rev.filter(r=>r.open>0).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9'));
    const D3=sheet('CHƯA THU','CÁC KHOẢN CHƯA THU (CÔNG NỢ PHẢI THU)',[{h:'Mã đơn',w:17,v:r=>r.ref},{h:'Khách hàng',w:42,v:r=>r.who},{h:'Ngày giao',w:11,t:'d',v:r=>r.d},{h:'Doanh thu',w:13,t:'m',v:r=>r.amt},{h:'Đã thu',w:12,t:'m',v:r=>r.paid},{h:'Còn phải thu',w:14,t:'m',k:'open',f:R=>`E${R}-F${R}`,res:r=>r.open},{h:'Hạn thu',w:11,t:'d',v:r=>r.due},{h:'Số ngày còn lại đến hạn',w:12,t:'n',f:R=>`IF(H${R}="","",H${R}-$I$2)`,res:r=>r.due?dd(m.today,r.due):''},{h:'Tình trạng',w:18,k:'st',f:R=>`IF(H${R}="","Chưa có hạn thu",IF(I${R}<0,"Quá hạn",IF(I${R}=0,"Đến hạn hôm nay","Trong hạn")))`,res:r=>dueSt(r.due,m.today)}],open);
    D3.ws.getCell('H2').value='Ngày tính:';D3.ws.getCell('H2').font={...FB,size:9};D3.ws.getCell('I2').value=dt(m.today);D3.ws.getCell('I2').numFmt=DF;D3.ws.getCell('I2').font={...F,size:9,color:{argb:'FF0000FF'}};
    const D4=sheet('CHI PHÍ','CHI PHÍ (KHÔNG GỒM LƯƠNG – xem sheet LƯƠNG NHÂN VIÊN)',[{h:'Ngày',w:11,t:'d',v:r=>r.d},{h:'Nhóm chi phí',w:30,k:'grp',v:r=>r.grp},{h:'Đối tượng / nơi chi',w:34,v:r=>r.who},{h:'Diễn giải / xe',w:56,v:r=>r.note},{h:'Số tiền',w:14,t:'m',k:'amt',v:r=>r.amt}],m.cost,{note:'Không gồm các khoản CRM không tính vào chi phí (mua hàng nhập kho, trả gốc vay…) – giống Báo cáo tài chính B02 trên CRM.'});
    const D5=sheet('LƯƠNG NHÂN VIÊN','BẢNG LƯƠNG NHÂN VIÊN',[{h:'Mã NV',w:8,v:r=>r.code},{h:'Họ tên',w:24,v:r=>r.name},{h:'Chức danh',w:10,v:r=>r.role},{h:'Kỳ lương',w:24,v:r=>r.per},{h:'Ngày công',w:8,t:'n',v:r=>r.days||null},{h:'Tổng lương',w:13,t:'m',v:r=>r.gross},{h:'BHXH',w:10,t:'m',v:r=>r.ins},{h:'Khấu trừ',w:10,t:'m',v:r=>r.ded},{h:'Tạm ứng',w:11,t:'m',k:'adv',v:r=>r.adv},{h:'Thực lĩnh',w:13,t:'m',f:R=>`G${R}-H${R}-I${R}-J${R}`,res:r=>r.net},{h:'Đã trả',w:11,t:'m',v:r=>r.paid},{h:'Còn phải trả',w:13,t:'m',k:'left',f:R=>`K${R}-L${R}`,res:r=>r.left},{h:'Ngày chi',w:11,t:'d',v:r=>r.pay_on},{h:'Lương tính vào kỳ báo cáo',w:14,t:'m',k:'alloc',v:r=>r.alloc}],m.sal,{note:'Cột "Lương tính vào kỳ báo cáo" = phần lương thuộc kỳ đang xem (phân bổ theo ngày như CRM). Xem cả tháng thì bằng Tổng lương.'});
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
    const c7=r;row('7','TIỀN CHỦ CÔNG TY CẦN CHI CHO CEO ĐỂ TRẢ LƯƠNG',`C${c7+4}`,T.owner,'',1,{color:'FFC00000'});
    row('','   – Tiền đã thu (mục 2)',cDA,T.paid,'ĐÃ THU');row('','   – Lương còn phải trả nhân viên (mục 5)',cLeft,T.salLeft,'LƯƠNG NHÂN VIÊN');
    row('','   – Đã thu trừ lương phải trả (âm = thiếu)',`C${c7+1}-C${c7+2}`,T.diff7,'');row('','   → Chủ công ty chi cho CEO để trả lương',`MAX(0,C${c7+2}-C${c7+1})`,T.owner,m.payOn?'Ngày chi lương: '+fD(m.payOn):'',1,{color:'FFC00000'});
    r++;rep.getCell(r,2).value='Đối chiếu – lợi nhuận trước thuế trên CRM (B02):';rep.getCell(r,2).font={...F,italic:true,size:9};rep.getCell(r,3).value=m.crm;rep.getCell(r,3).numFmt=NUM;rep.getCell(r,3).font={...F,size:9,color:{argb:'FF0000FF'}};r++;
    rep.getCell(r,2).value='Chênh lệch so với CRM (0 là khớp):';rep.getCell(r,2).font={...F,italic:true,size:9};rep.getCell(r,3).value={formula:`${cLN}-C${r-1}`,result:T.profit-m.crm};rep.getCell(r,3).numFmt=NUM;
    const buf=await wb.xlsx.writeBuffer();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));a.download=`KHG_Bao_cao_${m.from}_${m.to}.xlsx`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);return buf}
  window.KHGOWN={model,html,bind,excel};
})();
