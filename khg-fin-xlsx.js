/* KHG – Báo cáo HĐKD Excel dùng chung (CRM, link Chủ tịch, app CEO).
   Số liệu = đúng cách tính của Báo cáo tài chính B02-DNN / Tổng quan điều hành CEO trên CRM.
   Trang BÁO CÁO: mọi số là CÔNG THỨC lấy từ trang DATA KQKD, SỔ QUỸ, PHẢI THU, PHẢI TRẢ, VAY; cột "Số trên CRM" để đối chiếu.
   KHGFIN.export({sb, token|null, from, to, label, user}) */
(function(){
  const N=x=>Number(x)||0;
  const fD=d=>{const m=String(d||'').match(/(\d{4})-(\d{2})-(\d{2})/);return m?`${m[3]}/${m[2]}/${m[1]}`:''};
  const dt=s=>{const m=String(s||'').match(/(\d{4})-(\d{2})-(\d{2})/);return m?new Date(Date.UTC(+m[1],+m[2]-1,+m[3])):null};
  const days=(a,b)=>Math.round((dt(b)-dt(a))/864e5);
  const colL=n=>{let s='';while(n>0){const r=(n-1)%26;s=String.fromCharCode(65+r)+s;n=Math.floor((n-1)/26)}return s};
  const q=s=>'"'+String(s).replace(/"/g,'""')+'"';
  const CC={thu_cuoc:'Thu cước vận chuyển',thu_thue_kho:'Thu thuê kho, bãi',thu_phan_phoi:'Thu bán hàng phân phối',thu_khac:'Thu khác',chi_xe_lien_ket:'Chi xe liên kết',chi_nhien_lieu:'Chi nhiên liệu',chi_luong:'Chi lương, ứng lương',chi_bao_hiem:'Chi bảo hiểm',chi_thue_kho:'Chi thuê kho',chi_mua_hang:'Chi mua hàng',chi_thue:'Chi thuế',chi_vay:'Trả nợ vay, trả góp',chi_khac:'Chi khác',khac:'Số dư / điều chỉnh'};
  const PK={xe_lien_ket:'Xe liên kết',nha_cung_cap:'Nhà cung cấp',thue_kho:'Thuê kho',luong:'Lương',bao_hiem:'Bảo hiểm',thue:'Thuế',khac:'Khác'};
  const RED='FFC8102E',DARK='FF7A0C1F',INK='FF1B1616',GRAY='FF6B7280',SOFT='FFFBF1EF',LINE='FFE7DCDA',GREEN='FF15803D';
  async function lib(){if(window.ExcelJS)return window.ExcelJS;await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});return window.ExcelJS}
  async function exp(o){const {data:d,error}=await o.sb.rpc('khg_fin_rows',{p_token:o.token||null,p_from:o.from,p_to:o.to});if(error)throw error;
    const EX=await lib(),wb=new EX.Workbook();wb.creator='CRM KHG';wb.calcProperties.fullCalcOnLoad=true;
    const F={name:'Arial',size:10},FB={...F,bold:true},NUM='#,##0;[Red]-#,##0;"-"',DF='dd/mm/yyyy',bd={top:{style:'thin',color:{argb:LINE}},left:{style:'thin',color:{argb:LINE}},bottom:{style:'thin',color:{argb:LINE}},right:{style:'thin',color:{argb:LINE}}};
    const fill=a=>({type:'pattern',pattern:'solid',fgColor:{argb:a}});
    const sub=`Kỳ báo cáo: ${o.label?o.label+' ':''}(từ ${fD(d.from)} đến ${fD(d.to)}) · Đơn vị tính: đồng`;
    const stamp=`Xuất từ CRM KHG lúc ${new Date().toLocaleString('vi-VN')}${o.user?' · Người xuất: '+o.user:''}`;
    const rep=wb.addWorksheet('BÁO CÁO',{views:[{showGridLines:false}],pageSetup:{paperSize:9,orientation:'portrait',fitToPage:true,fitToWidth:1,fitToHeight:0}});
    const RG={};
    const mk=(name,title,cols,rows,note)=>{const ws=wb.addWorksheet(name,{views:[{state:'frozen',ySplit:5}],pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0}});const nc=cols.length;
      ws.mergeCells(1,1,1,nc);ws.getCell(1,1).value='CÔNG TY TNHH KIM HOÀNG GIA – '+title;ws.getCell(1,1).font={...FB,size:13,color:{argb:RED}};
      ws.mergeCells(2,1,2,nc);ws.getCell(2,1).value=sub;ws.getCell(2,1).font={...F,italic:true};ws.mergeCells(3,1,3,nc);ws.getCell(3,1).value=note||'';ws.getCell(3,1).font={...F,size:9,color:{argb:GRAY}};
      cols.forEach((c,i)=>{const x=ws.getCell(5,i+1);x.value=c.h;x.font={...FB,size:9.5,color:{argb:'FFFFFFFF'}};x.fill=fill(DARK);x.alignment={horizontal:'center',vertical:'middle',wrapText:true};x.border=bd;ws.getColumn(i+1).width=c.w||14});ws.getRow(5).height=34;
      rows.forEach((r,ri)=>{const R=6+ri;cols.forEach((c,ci)=>{const x=ws.getCell(R,ci+1);let v=c.f(r,R);if(c.t==='d'){v=dt(v);x.numFmt=DF}else if(c.t==='m'||c.t==='n'){if(v!=null&&typeof v!=='object')v=v===''?null:Number(v);x.numFmt=c.t==='m'?NUM:'#,##0.##'}x.value=v==null||v===''?null:v;x.font=F;x.border=bd;if(c.wrap)x.alignment={wrapText:true,vertical:'top'}})});
      const last=Math.max(6,5+rows.length);if(rows.length)ws.autoFilter={from:{row:5,column:1},to:{row:last,column:nc}};const tr=last+1;ws.getCell(tr,1).value='TỔNG (theo dòng đang lọc)';ws.getCell(tr,1).font=FB;
      cols.forEach((c,ci)=>{const x=ws.getCell(tr,ci+1);x.fill=fill(SOFT);x.border=bd;if(c.t==='m'&&rows.length){x.value={formula:`SUBTOTAL(9,${colL(ci+1)}6:${colL(ci+1)}${last})`};x.numFmt=NUM;x.font=FB}});
      RG[name]={};cols.forEach((c,ci)=>{if(c.k)RG[name][c.k]=`'${name}'!$${colL(ci+1)}$6:$${colL(ci+1)}$${last}`});return ws};
    const rows=d.rows||[];
    mk('DATA KQKD','DATA KẾT QUẢ KINH DOANH',[{h:'Mã dòng B02',w:8,f:r=>r.ma,k:'ma'},{h:'Phần',w:16,f:r=>r.sec,k:'sec'},{h:'Khoản',w:30,f:r=>r.grp,k:'grp'},{h:'Ngày',t:'d',w:11,f:r=>r.d},{h:'Mã đơn / chứng từ',w:14,f:r=>r.ref||''},
      {h:'Đối tượng',w:28,f:r=>r.who||'',k:'who'},{h:'Diễn giải',w:34,f:r=>r.note||'',wrap:1},{h:'Số tiền',t:'m',w:14,f:r=>r.amt,k:'amt'},{h:'Đã thu (đơn)',t:'m',w:13,f:r=>r.paid==null?null:r.paid,k:'paid'},
      {h:'Tính vào KQKD',w:9,f:r=>r.ma==='X'?'Không':'Có',k:'in'},{h:'Cách tính',w:30,f:r=>r.how||'',wrap:1}],rows,
      'Mỗi dòng là một khoản cấu thành Báo cáo kết quả kinh doanh (B02-DNN). Mã dòng: 01 doanh thu · 02 giảm trừ · 11 giá vốn · 22 chi phí tài chính · 24 chi phí quản lý · 32 chi phí khác · X không tính (đã tính ở dòng khác hoặc không phải chi phí).');
    const cash=d.cash||[];
    mk('SỔ QUỸ','SỔ QUỸ TRONG KỲ',[{h:'Ngày',t:'d',w:11,f:k=>k.d},{h:'Vào / Ra',w:8,f:k=>k.dir==='thu'?'Vào':'Ra',k:'io'},{h:'Tài khoản',w:11,f:k=>k.acc==='tien_mat'?'Tiền mặt':'Ngân hàng'},{h:'Khoản',w:22,f:k=>CC[k.cat]||k.cat||'',k:'cat'},{h:'Số tiền',t:'m',w:14,f:k=>k.amount,k:'amt'},{h:'Đối tượng',w:24,f:k=>k.party||''},{h:'Nội dung',w:36,f:k=>k.note||'',wrap:1},{h:'Chứng từ',w:12,f:k=>k.doc||''}],cash,'Tiền thực thu – thực chi. Tồn quỹ cuối kỳ = tồn đầu kỳ (trang BÁO CÁO) + Vào − Ra.');
    const st=r=>!r.due?'Chưa hẹn ngày':r.due<d.today?'Quá hạn':'Trong hạn';
    mk('PHẢI THU','CÔNG NỢ KHÁCH HÀNG ĐANG MỞ',[{h:'Khách hàng',w:28,f:r=>r.customer},{h:'Mã đơn',w:13,f:r=>r.order||''},{h:'Ngày ghi nợ',t:'d',w:11,f:r=>r.issued},{h:'Hạn trả',t:'d',w:11,f:r=>r.due},{h:'Số tiền',t:'m',w:14,f:r=>r.amount},{h:'Đã trả',t:'m',w:13,f:r=>r.paid},
      {h:'Còn nợ',t:'m',w:14,f:(r,R)=>({formula:`E${R}-F${R}`}),k:'open'},{h:'Tình trạng',w:13,f:st,k:'st'},{h:'Số ngày đến hạn (− là quá hạn)',t:'n',w:11,f:r=>r.due?days(d.today,r.due):null}],d.ar||[],'Tính đến ngày '+fD(d.today)+'.');
    mk('PHẢI TRẢ','CÔNG NỢ PHẢI TRẢ ĐANG MỞ',[{h:'Nhóm',w:16,f:y=>PK[y.kind]||y.kind,k:'kind'},{h:'Đối tượng',w:28,f:y=>y.party||''},{h:'Mã đơn',w:13,f:y=>y.order||''},{h:'Ngày phát sinh',t:'d',w:11,f:y=>y.issued},{h:'Hạn trả',t:'d',w:11,f:y=>y.due},{h:'Số tiền',t:'m',w:14,f:y=>y.amount},{h:'Đã trả',t:'m',w:13,f:y=>y.paid},
      {h:'Còn phải trả',t:'m',w:14,f:(y,R)=>({formula:`F${R}-G${R}`}),k:'open'},{h:'Tình trạng',w:13,f:st,k:'st'}],d.ap||[],'Tính đến ngày '+fD(d.today)+'.');
    mk('VAY','CÁC KHOẢN VAY ĐANG NỢ',[{h:'Người cho vay',w:26,f:l=>l.lender},{h:'Ngày vay',t:'d',w:11,f:l=>l.borrowed},{h:'Hạn trả',t:'d',w:11,f:l=>l.due},{h:'Số vay',t:'m',w:14,f:l=>l.amount},{h:'Đã trả',t:'m',w:13,f:l=>l.repaid},{h:'Còn nợ',t:'m',w:14,f:(l,R)=>({formula:`D${R}-E${R}`}),k:'open'},{h:'Lãi %/tháng',t:'n',w:9,f:l=>l.rate}],d.loans||[]);
    // ===== BÁO CÁO =====
    const fs=d.fs||{},LN=m=>N(((fs.lines||[]).find(x=>x.ma===m)||{}).v);const D_=RG['DATA KQKD'],S_=RG['SỔ QUỸ'],A_=RG['PHẢI THU'],P_=RG['PHẢI TRẢ'],V_=RG['VAY'];
    [3,52,18,18,14].forEach((w,i)=>rep.getColumn(i+1).width=w);
    rep.mergeCells('B1:E1');rep.getCell('B1').value='CÔNG TY TNHH KIM HOÀNG GIA';rep.getCell('B1').font={...FB,color:{argb:RED}};
    rep.mergeCells('B2:E2');rep.getCell('B2').value='BÁO CÁO HOẠT ĐỘNG KINH DOANH – KHG LOGISTICS';rep.getCell('B2').font={...FB,size:15};
    rep.mergeCells('B3:E3');rep.getCell('B3').value=sub;rep.getCell('B3').font=F;rep.mergeCells('B4:E4');rep.getCell('B4').value=stamp;rep.getCell('B4').font={...F,italic:true,size:9,color:{argb:GRAY}};
    rep.mergeCells('B5:E5');rep.getCell('B5').value='Cột C là CÔNG THỨC lấy từ các trang data trong file (bấm vào ô để xem). Cột D là số đang hiện trên CRM (Báo cáo tài chính B02-DNN / Tổng quan điều hành) để đối chiếu; cột E báo khớp hay lệch.';
    rep.getCell('B5').font={...F,size:9,color:{argb:GRAY}};rep.getCell('B5').alignment={wrapText:true};rep.getRow(5).height=26;
    let R=7;const hdr=t=>{rep.mergeCells(R,2,R,5);const x=rep.getCell(R,2);x.value=t;x.font={...FB,color:{argb:'FFFFFFFF'}};x.fill=fill(DARK);rep.getRow(R).height=20;R++;['Chỉ tiêu','Số trong file (công thức)','Số trên CRM','Đối chiếu'].forEach((h,i)=>{const c=rep.getCell(R,2+i);c.value=h;c.font={...FB,size:9,color:{argb:GRAY}};c.border={bottom:{style:'thin',color:{argb:LINE}}}});R++};
    const ln=(l,fm,crm,o={})=>{const a=rep.getCell(R,2),c=rep.getCell(R,3),k=rep.getCell(R,4),e=rep.getCell(R,5);a.value=(o.i?'    ':'')+l;c.value={formula:fm};c.numFmt=o.fmt||NUM;
      if(crm!=null){k.value=crm;k.numFmt=o.fmt||NUM;e.value={formula:o.fmt?`IF(ABS(C${R}-D${R})<0.001,"✓ khớp","lệch")`:`IF(ROUND(C${R}-D${R},0)=0,"✓ khớp","lệch "&TEXT(C${R}-D${R},"#,##0"))`}}
      [a,c,k,e].forEach(x=>{x.font=o.b?FB:F;x.border={bottom:{style:'hair',color:{argb:LINE}}}});k.font={...F,color:{argb:GRAY}};e.font={...F,size:9,color:{argb:GREEN}};if(o.b)[a,c].forEach(x=>x.fill=fill(SOFT));if(o.col)c.font={...(o.b?FB:F),color:{argb:o.col}};return 'C'+(R++)};
    const sI=(...p)=>`SUMIFS(${p.join(',')})`;const inK=`${D_.in},"Có"`;
    // 1. Chỉ số chính
    hdr('1. CHỈ SỐ CHÍNH');
    const c01=`(${sI(D_.amt,D_.ma,'"01"')})`,c02=`(${sI(D_.amt,D_.ma,'"02"')})`;
    const cNet=ln('Doanh thu thuần',`${c01}-${c02}`,LN('10'),{b:1,col:RED});
    ln('Số đơn đã hoàn thành',`COUNTIFS(${D_.ma},"01",${D_.grp},"Vận tải, dịch vụ theo đơn")`,N((fs.rev||{}).n_orders),{i:1,fmt:'#,##0'});
    const cCost=ln('Tổng chi phí',`${sI(D_.amt,D_.ma,'"11"')}+${sI(D_.amt,D_.ma,'"22"')}+${sI(D_.amt,D_.ma,'"24"')}+${sI(D_.amt,D_.ma,'"32"')}`,LN('10')-LN('50'),{b:1});
    const parts=[['Nhiên liệu',['Nhiên liệu']],['Thuê xác xe',['Thuê xác xe']],['Thuê xe đối tác (xe liên kết)',['Thuê xe đối tác (xe liên kết)']],['Lương nhân viên, tài xế, BHXH',['Lương tài xế','Lương nhân viên','BHXH, BHYT, BHTN công ty đóng']]];
    const pc=parts.map(([l,gs])=>ln(l,gs.map(g=>sI(D_.amt,D_.grp,q(g),inK)).join('+'),null,{i:1}));
    ln('Khác (phí, sửa xe, thuê xe ngoài, khấu hao, lãi vay…)',`${cCost}-${pc.join('-')}`,null,{i:1});
    const cGP=ln('Lợi nhuận gộp',`${cNet}-${sI(D_.amt,D_.ma,'"11"')}`,LN('20'),{b:1});
    const cPBT=ln('Lợi nhuận trước thuế',`${cNet}-${cCost}`,LN('50'),{b:1,col:GREEN});
    ln('Biên lợi nhuận trước thuế',`IF(${cNet}=0,0,${cPBT}/${cNet})`,LN('10')?LN('50')/LN('10'):0,{i:1,fmt:'0.0%'});
    R++;hdr('2. TIỀN & CÔNG NỢ');
    ln('Doanh thu kỳ này khách đã trả',`SUM(${D_.paid})`,null,{});
    const cIn=ln('Tiền vào trong kỳ',sI(S_.amt,S_.io,'"Vào"'),null,{});const cOut=ln('Tiền ra trong kỳ',sI(S_.amt,S_.io,'"Ra"'),null,{});
    rep.getCell(R,2).value='Tồn quỹ đầu kỳ (số dư sổ quỹ trước '+fD(d.from)+')';rep.getCell(R,3).value=N(d.cash_open);rep.getCell(R,3).numFmt=NUM;rep.getCell(R,3).font={...F,color:{argb:'FF1D4ED8'}};rep.getCell(R,4).value='số nhập sẵn từ sổ quỹ';rep.getCell(R,4).font={...F,size:9,color:{argb:GRAY}};const cOpen='C'+R;R++;
    ln('Tồn quỹ cuối kỳ',`${cOpen}+${cIn}-${cOut}`,N((fs.b01||{}).cash),{b:1});
    ln('Khách đang nợ (tất cả các kỳ)',`SUM(${A_.open})`,null,{b:1});ln('trong đó quá hạn',sI(A_.open,A_.st,'"Quá hạn"'),null,{i:1,col:RED});ln('trong đó chưa hẹn ngày trả',sI(A_.open,A_.st,'"Chưa hẹn ngày"'),null,{i:1});
    rep.getCell(R,2).value='Lương còn phải trả (các kỳ đã kết thúc)';rep.getCell(R,3).value=N(d.sal_open);rep.getCell(R,3).numFmt=NUM;rep.getCell(R,3).font={...F,color:{argb:'FF1D4ED8'}};rep.getCell(R,4).value='số nhập sẵn từ bảng lương';rep.getCell(R,4).font={...F,size:9,color:{argb:GRAY}};const cSal='C'+R;R++;
    ln('Tổng phải trả (NCC, xe liên kết, khác + vay + lương)',`SUM(${P_.open})+SUM(${V_.open})+${cSal}`,null,{b:1});
    // 3. B02-DNN
    R++;hdr('3. BÁO CÁO KẾT QUẢ HOẠT ĐỘNG KINH DOANH (MẪU B02-DNN)');const M={};
    const b=(ma,l,fm,o={})=>{M[ma]=ln(`${ma}. ${l}`,fm,LN(ma),o)};
    b('01','Doanh thu bán hàng và cung cấp dịch vụ',c01);b('02','Các khoản giảm trừ doanh thu',c02);b('10','Doanh thu thuần (10 = 01 − 02)',`${M['01']}-${M['02']}`,{b:1});
    b('11','Giá vốn hàng bán',sI(D_.amt,D_.ma,'"11"'));b('20','Lợi nhuận gộp (20 = 10 − 11)',`${M['10']}-${M['11']}`,{b:1});b('21','Doanh thu hoạt động tài chính','0');
    b('22','Chi phí tài chính (lãi vay)',sI(D_.amt,D_.ma,'"22"'));b('24','Chi phí quản lý kinh doanh',sI(D_.amt,D_.ma,'"24"'));b('30','Lợi nhuận thuần từ HĐKD (30 = 20 + 21 − 22 − 24)',`${M['20']}+${M['21']}-${M['22']}-${M['24']}`,{b:1});
    b('31','Thu nhập khác','0');b('32','Chi phí khác',sI(D_.amt,D_.ma,'"32"'));b('40','Lợi nhuận khác (40 = 31 − 32)',`${M['31']}-${M['32']}`,{b:1});
    b('50','Tổng lợi nhuận kế toán trước thuế (50 = 30 + 40)',`${M['30']}+${M['40']}`,{b:1});b('51','Chi phí thuế TNDN (tạm tính 20%)',`MAX(0,ROUND(${M['50']}*0.2,0))`);b('60','Lợi nhuận sau thuế (60 = 50 − 51)',`${M['50']}-${M['51']}`,{b:1,col:GREEN});
    // 4. Chi phí theo khoản
    R++;hdr('4. DOANH THU & CHI PHÍ THEO KHOẢN');
    const G=[];rows.filter(r=>r.ma!=='X').forEach(r=>{const k=r.sec+'|'+r.grp;if(!G.find(x=>x.k===k))G.push({k,sec:r.sec,grp:r.grp,ma:r.ma,v:0});G.find(x=>x.k===k).v+=N(r.amt)});
    ['Doanh thu','Giá vốn','Chi phí tài chính','Chi phí quản lý','Chi phí khác'].forEach(s=>{const g=G.filter(x=>x.sec===s).sort((a,b)=>b.v-a.v);if(!g.length)return;rep.getCell(R,2).value=s;rep.getCell(R,2).font=FB;R++;
      g.forEach(x=>ln(x.grp,sI(D_.amt,D_.sec,q(s),D_.grp,q(x.grp)),null,{i:1}))});
    const XR=rows.filter(r=>r.ma==='X');if(XR.length){ln('Khoản chi không tính vào chi phí (mua hàng, trả góp gốc, lương đã tính…)',sI(D_.amt,D_.ma,'"X"'),null,{i:1,col:GRAY})}
    // 5. Doanh thu theo khách
    R++;hdr('5. DOANH THU THEO KHÁCH HÀNG');const C={};rows.filter(r=>r.ma==='01').forEach(r=>{const k=r.who||'(không ghi khách)';C[k]=(C[k]||0)+N(r.amt)});
    const top=Object.entries(C).sort((a,b)=>b[1]-a[1]);const shown=top.slice(0,15).map(([k])=>ln(String(k).slice(0,70),sI(D_.amt,D_.ma,'"01"',D_.who,q(k)),null,{i:1}));
    if(top.length>15)ln(`Khách khác (${top.length-15} khách)`,`${c01}-${shown.join('-')}`,null,{i:1});
    R++;rep.mergeCells(R,2,R,5);rep.getCell(R,2).value='Cách tính giống CRM: doanh thu ghi nhận khi đơn đã giao (theo ngày giao); giá vốn gồm trả đối tác, thuê xác theo ngày chạy, chi phí xe, lương tài xế, khấu hao; chi phí quản lý gồm lương nhân viên văn phòng, BHXH công ty đóng, chi phí văn phòng. Phiếu chi chờ duyệt chưa tính.';
    rep.getCell(R,2).font={...F,italic:true,size:9,color:{argb:GRAY}};rep.getCell(R,2).alignment={wrapText:true};rep.getRow(R).height=40;
    const buf=await wb.xlsx.writeBuffer();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
    a.download=`Bao_cao_HDKD_KHG_${d.from}_${d.to}.xlsx`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);return d}
  window.KHGFIN={export:exp};
})();
