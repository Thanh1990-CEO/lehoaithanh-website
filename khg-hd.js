/* KHG – Đơn hợp đồng (bảng giá cố định khách hàng, VD YCH) cho app Đặt Xe Nhanh. v131 */
(function(){
'use strict';
const HD={card:null,cart:[],tab:'new',imp:null,busy:false};window.KHGHD=HD;
const f0=n=>Math.round(+n||0).toLocaleString('vi-VN');
const nz=v=>v===''||v==null?null:v;
const num=v=>{if(v==null||v==='')return null;if(typeof v==='number')return v;const s=String(v).trim().replace(/\s/g,'');const t=/,\d{1,3}$/.test(s)&&!/\.\d{3},/.test(s)?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');const n=parseFloat(t);return isNaN(n)?null:n};
const norm=s=>String(s??'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const has=(h,p)=>(' '+h+' ').includes(' '+p+' ');
const CH={sieu_thi:'Siêu thị (MT)',npp:'Nhà phân phối (NPP)',cua_hang:'Cửa hàng, tạp hóa (GT)',dai_ly:'Đại lý',horeca:'Nhà hàng, quán',kho:'Kho / DC',khac:'Khác'};
const DM={duoi_xe:'Giao tại đuôi xe',tan_noi:'Mang vào tận nơi / vào kho',len_ke:'Đưa vào kệ / khu vực siêu thị',pallet:'Giao nguyên pallet (xe nâng)'};
const KIND={giao:'Giao hàng',thu_hoi_kem:'Thu hồi / trả về – kết hợp chuyến giao',thu_hoi_rieng:'Thu hồi / trả về – chuyến riêng'};
const VEH=['Xe 1,25 tấn','Xe 2 tấn','Xe 2,5 tấn','Xe 3,5 tấn','Xe 5 tấn','Xe 8 tấn','Xe 10 tấn','Xe 15 tấn',"Container 20'","Container 40'"];
const dstr=d=>{const z=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())};
const tmr=()=>dstr(new Date(Date.now()+864e5));
const G=()=>HD.card.data.groups;
const css=`.hd-h{background:linear-gradient(150deg,#0A6E5C,#064E43);color:#fff;border-radius:18px;padding:16px 18px;margin-bottom:12px}.hd-h h1{font-size:20px;margin:0 0 4px}.hd-h p{margin:0;color:#CFEDE5;font-size:13.5px}
.hd-tabs{display:flex;gap:6px;margin:0 0 12px;overflow:auto}.hd-tabs button{flex:1;min-width:110px;border:1.5px solid var(--line);background:#fff;border-radius:12px;padding:10px 8px;font-weight:700;color:var(--ink2);cursor:pointer;font-size:14px}.hd-tabs button.on{background:var(--red);border-color:var(--red);color:#fff}
.hd-ch{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}.hd-ch button{border:1.5px solid var(--line);background:#fff;border-radius:999px;padding:7px 12px;font-size:13.5px;cursor:pointer;color:var(--ink2);font-weight:600}.hd-ch button.on{border-color:var(--red);background:var(--soft);color:var(--red)}
.hd-g2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.hd-g3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}@media(max-width:560px){.hd-g3{grid-template-columns:1fr 1fr}}
.hd-lay{display:grid;gap:12px}.hd-lay>div:first-child{display:grid;gap:12px;align-content:start}.hd-lay>div:first-child>.card{margin:0}@media(min-width:960px){.hd-lay{grid-template-columns:minmax(0,1.6fr) minmax(300px,1fr);align-items:start}.hd-side{position:sticky;top:80px}}
.hd-pr{background:#fff;border-radius:16px;padding:14px;box-shadow:0 1px 3px rgba(0,0,0,.06)}.hd-pr .tt{font-size:28px;font-weight:800;color:var(--red);letter-spacing:-.5px}.hd-pr .ln{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;padding:5px 0;border-bottom:1px dashed var(--line)}.hd-pr .ln small{display:block;color:var(--muted);font-size:12px}
.hd-w{background:#FFF7E6;color:#8A5300;border-radius:10px;padding:6px 10px;font-size:12.5px;margin-top:6px}.hd-e{background:#FEECEB;color:#B42318;border-radius:10px;padding:8px 10px;font-size:13px;margin-top:6px}
.hd-dr{border:1px solid var(--line);border-radius:12px;padding:8px;margin-bottom:8px;position:relative}.hd-dr .x{position:absolute;top:4px;right:6px;border:0;background:none;color:var(--danger);font-size:18px;cursor:pointer}
.hd-t{width:100%;border-collapse:collapse;font-size:12.5px}.hd-t th,.hd-t td{border-bottom:1px solid var(--line);padding:5px 6px;text-align:left;vertical-align:top}.hd-t th{background:#F5F8F7;font-weight:700;position:sticky;top:0}.hd-t td.n,.hd-t th.n{text-align:right;white-space:nowrap}
.hd-sc{overflow:auto;max-height:60vh;border:1px solid var(--line);border-radius:12px}.hd-ok{color:var(--green);font-weight:700}.hd-bad{color:var(--danger);font-weight:700}
.hd-cart{margin-top:12px}.hd-ci{display:flex;gap:8px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--line);font-size:13.5px}.hd-ci b{white-space:nowrap}.hd-ci button{border:0;background:none;color:var(--danger);cursor:pointer;font-size:16px}
.hd-map{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;font-size:12.5px}.hd-map label{display:flex;flex-direction:column;gap:2px;color:var(--muted)}.hd-map select{padding:5px;border:1px solid var(--line);border-radius:8px;font-size:12.5px}
#v-hd .i{margin-bottom:0}#v-hd label.f{margin-top:8px}`;

// ---------- form state
function newF(){return {group:Object.keys(G())[0]||'nut',wh:'ych',route:'BD79T1',kind:'giao',cbch:'MT',km:'',vehicle_t:'2',tons:'',m3:'',packages:'',goods:'',cust_code:'',vehicle:'Xe 2 tấn',loading:true,
  date:tmr(),time:'04:00',window:'',pickup_contact:'',pickup_phone:'',channel:'sieu_thi',deliver:'tan_noi',requirements:'',note:'',nd:'',drops:[{name:'',address:'',tons:'',phone:'',time:''}],pallet_trips:'',count_tons:'',transload_tons:''}}
let F=null,Q=null,qT=null,qN=0;
const filled=F=>F.drops.filter(d=>(d.name||'').trim()||(d.address||'').trim());
function calcIn(F){const g=F.group,dl=filled(F);const nd=Math.max(+F.nd||0,dl.length,1);
  const o={group:g,tons:num(F.tons),m3:num(F.m3),drops:nd,loading:!!F.loading,kind:F.kind};
  if(g==='nut'){o.wh=F.wh;o.route=F.route;if(+num(F.pallet_trips))o.pallet_trips=num(F.pallet_trips);if(+num(F.count_tons))o.count_tons=num(F.count_tons);if(+num(F.transload_tons))o.transload_tons=num(F.transload_tons)}
  if(g==='cb'){o.channel=F.cbch;o.km=num(F.km);if(dl.length&&dl.every(d=>num(d.tons)!=null))o.drop_tons=dl.map(d=>num(d.tons))}
  if(g==='pep'){o.km=num(F.km);o.vehicle_t=num(F.vehicle_t);o.kind='giao'}
  return o}
function toRow(F,i){const dl=filled(F);return {row_no:String(i||1),calc:calcIn(F),pickup_at:F.date&&F.time?`${F.date}T${F.time.length===5?F.time:'04:00'}:00+07:00`:'',pickup_window:F.window,pickup_contact:F.pickup_contact,pickup_phone:F.pickup_phone,
  cust_code:F.cust_code,goods:F.goods,packages:num(F.packages)!=null?String(Math.round(num(F.packages))):'',vehicle:F.vehicle,channel:F.channel,deliver:F.deliver,requirements:F.requirements,note:F.note,
  drops:dl.map(d=>({name:d.name,address:d.address,tons:num(d.tons)!=null?String(num(d.tons)):'',phone:d.phone,time:d.time}))}}
async function calc(inp){const {data,error}=await sb.rpc('khg_rc_calc',{p:inp});if(error)return {ok:false,error:error.message};return data}

// ---------- render shell
function shell(){const c=HD.card;return `<div class="hd-h"><h1>📑 Đơn hợp đồng ${esc(c.customer||c.code)}</h1><p>${esc(c.name)} · giá tự tính theo bảng giá đã ký (chưa VAT). Tạo từng đơn hoặc nhập file Excel – KHG xác nhận và điều xe.</p></div>
  <div class="hd-tabs" id="hdTabs"><button data-t="new">＋ Tạo đơn</button><button data-t="xls">📥 Nhập Excel hàng loạt</button><button data-t="bg">💲 Bảng giá</button></div><div id="hdBody"></div>`}
HD.render=function(){const box=$('#v-hd');if(!box||!HD.card)return;if(!box.dataset.ok){box.innerHTML=shell();box.dataset.ok=1;$$('#hdTabs button').forEach(b=>b.onclick=()=>{HD.tab=b.dataset.t;HD.render()})}
  $$('#hdTabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===HD.tab));
  if(HD.tab==='new')viewNew();else if(HD.tab==='xls')viewXls();else viewBg()};

// ---------- TẠO ĐƠN
const chips=(k,opts,val)=>`<div class="hd-ch" data-ck="${k}">${Object.entries(opts).map(([v,l])=>`<button type="button" data-v="${esc(v)}" class="${String(val)===String(v)?'on':''}">${esc(l)}</button>`).join('')}</div>`;
const inp=(k,l,ph,o={})=>`<div><label class="f">${l}</label><input class="i" data-k="${k}" value="${esc(F[k]??'')}" placeholder="${esc(ph||'')}" ${o.t?`type="${o.t}"`:''} ${o.im?`inputmode="${o.im}"`:''}></div>`;
function goodsBlock(){const g=G()[F.group];let h='';
  if(F.group==='nut'){const W=g.wh;h+=`<label class="f">Kho xuất hàng</label>${chips('wh',Object.fromEntries(Object.entries(W).map(([k,v])=>[k,v.label])),F.wh)}
    <label class="f">Tuyến giao (theo bảng giá)</label><select class="i" data-k="route">${(W[F.wh]||W.ych).routes.map(r=>`<option value="${r.code}" ${r.code===F.route?'selected':''}>${r.code} – ${esc(r.area)} (${r.km} km)</option>`).join('')}</select>
    <label class="f">Loại chuyến</label>${chips('kind',KIND,F.kind)}`}
  if(F.group==='cb'){h+=`<label class="f">Kênh Carlsberg (cột bảng giá)</label>${chips('cbch',g.channels,F.cbch)}<div class="hd-g2">${inp('km','Số km tính cước *','VD: 45',{im:'decimal'})}<div><label class="f">Loại chuyến</label><select class="i" data-k="kind">${Object.entries({giao:'Giao hàng',thu_hoi_kem:'Hàng trả về – kết hợp (50%)',thu_hoi_rieng:'Hàng trả về – riêng (100%)'}).map(([v,l])=>`<option value="${v}" ${v===F.kind?'selected':''}>${l}</option>`).join('')}</select></div></div>
    <div class="note">Tối thiểu 0,5 tấn/điểm giao · khung 0–30 km tính tối thiểu 10 km · POSM: 1 m³ = 350 kg.</div>`}
  if(F.group==='pep'){h+=`<div class="hd-g2">${inp('km','Số km (kho → điểm xa nhất) *','VD: 18',{im:'decimal'})}<div><label class="f">Tải trọng xe chạy</label><select class="i" data-k="vehicle_t"><option value="2" ${+F.vehicle_t<=2.49?'selected':''}>Xe 1,1 – 2,49 tấn</option><option value="5" ${+F.vehicle_t>2.49?'selected':''}>Xe từ 2,6 tấn</option></select></div></div><div class="note">${esc(g.note||'')}</div>`}
  return h}
function dropsBlock(){return F.drops.map((d,i)=>`<div class="hd-dr" data-di="${i}">${F.drops.length>1?`<button type="button" class="x" data-dx="${i}" title="Xóa điểm">✕</button>`:''}<b style="font-size:13px">Điểm giao ${i+1}</b>
   <div class="hd-g2"><div><input class="i" data-d="name" value="${esc(d.name)}" placeholder="Tên điểm (VD: Coopmart Cống Quỳnh)"></div><div><input class="i" data-d="address" value="${esc(d.address)}" placeholder="Địa chỉ giao"></div>
   <div><input class="i" data-d="tons" value="${esc(d.tons)}" inputmode="decimal" placeholder="Số tấn điểm này"></div><div><input class="i" data-d="phone" value="${esc(d.phone)}" inputmode="tel" placeholder="SĐT người nhận"></div></div>
   <input class="i" style="margin-top:6px" data-d="time" value="${esc(d.time)}" placeholder="Giờ nhận hàng / ghi chú điểm (VD: nhận 6h–8h, cổng sau)"></div>`).join('')}
function viewNew(){if(!F)F=newF();const g=G();
  $('#hdBody').innerHTML=`<div class="hd-lay"><div>
   <div class="card"><h2><span class="n">1</span>Loại hàng & tuyến</h2>${chips('group',Object.fromEntries(Object.entries(g).map(([k,v])=>[k,v.label])),F.group)}<div id="hdGoods">${goodsBlock()}</div></div>
   <div class="card"><h2><span class="n">2</span>Giờ lấy hàng (pickup) *</h2><div class="hd-g3">${inp('date','Ngày lấy hàng *','',{t:'date'})}${inp('time','Giờ có mặt lấy hàng *','',{t:'time'})}${inp('window','Khung giờ kho xuất','VD: 04:00–05:30')}</div>
    <div class="hd-g2">${inp('pickup_contact','Người liên hệ tại kho','Tên thủ kho / điều phối')}${inp('pickup_phone','SĐT tại kho','',{im:'tel'})}</div></div>
   <div class="card"><h2><span class="n">3</span>Hàng hóa</h2><div class="hd-g3">${inp('tons','Tổng số tấn *','VD: 1,8',{im:'decimal'})}${inp('packages','Số thùng / kiện','VD: 120',{im:'numeric'})}${inp('m3','Thể tích m³ (hàng nhẹ)','',{im:'decimal'})}</div>
    <div class="hd-g2">${inp('cust_code','Số DO / mã đơn YCH','VD: DO123, DO124')}<div><label class="f">Xe yêu cầu</label><select class="i" data-k="vehicle">${VEH.map(v=>`<option ${v===F.vehicle?'selected':''}>${v}</option>`).join('')}</select></div></div>
    <label class="f">Mã hàng / tên hàng (nhiều mã ghi cách nhau dấu phẩy)</label><textarea class="i" data-k="goods" rows="2" placeholder="VD: Sữa bột Nuti IQ 900g x60, Sữa nước 180ml x40">${esc(F.goods)}</textarea>
    <label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-weight:600"><input type="checkbox" data-k="loading" ${F.loading?'checked':''}> Tài xế / phụ xe bốc xếp 2 đầu (tính phí bốc xếp)</label>
    ${F.group==='nut'?`<details style="margin-top:8px"><summary class="note" style="cursor:pointer">Phụ phí khác (pallet rỗng, kiểm đếm thu hồi, chuyển tải)</summary><div class="hd-g3">${inp('pallet_trips','Chuyến chở pallet rỗng','0',{im:'numeric'})}${inp('count_tons','Tấn kiểm đếm thu hồi','0',{im:'decimal'})}${inp('transload_tons','Tấn chuyển tải (đường cấm)','0',{im:'decimal'})}</div></details>`:''}</div>
   <div class="card"><h2><span class="n">4</span>Giao cho kênh nào – yêu cầu gì</h2><label class="f">Kênh giao</label>${chips('channel',CH,F.channel)}<label class="f">Cách giao</label>${chips('deliver',DM,F.deliver)}
    <label class="f">Yêu cầu riêng cho tài xế</label><textarea class="i" data-k="requirements" rows="2" placeholder="VD: siêu thị nhận 22h–5h, mang theo phiếu xuất, xếp hàng theo FIFO, chụp biên bản giao nhận…">${esc(F.requirements)}</textarea></div>
   <div class="card"><h2><span class="n">5</span>Điểm giao (<span id="hdNd">${Math.max(filled(F).length,1)}</span> điểm)</h2><div id="hdDrops">${dropsBlock()}</div>
    <button type="button" class="add" id="hdAddD">+ Thêm điểm giao</button>
    <div class="hd-g2" style="margin-top:6px">${inp('nd','Hoặc chỉ ghi số điểm giao','VD: 6 (khi chưa có danh sách)',{im:'numeric'})}${inp('note','Ghi chú cho KHG','')}</div></div>
  </div><div class="hd-side"><div class="hd-pr" id="hdPr"><div class="empty">Nhập loại hàng, số tấn để xem giá</div></div>
   <div class="hd-cart card" id="hdCart"></div></div></div>`;
  bindNew();drawCart();recalc()}
function bindNew(){const b=$('#hdBody');
  b.querySelectorAll('[data-ck]').forEach(c=>c.querySelectorAll('button').forEach(x=>x.onclick=()=>{const k=c.dataset.ck;F[k]=x.dataset.v;
    if(k==='group'){F.kind='giao';if(F.group==='cb')F.loading=F.cbch==='MT';}if(k==='cbch'&&F.group==='cb')F.loading=['MT','POSM'].includes(F.cbch);
    if(k==='wh'||k==='group'||k==='cbch'){viewNew();return}c.querySelectorAll('button').forEach(y=>y.classList.toggle('on',y===x));recalc()}));
  b.querySelectorAll('[data-k]').forEach(e=>{const ev=e.tagName==='SELECT'||e.type==='checkbox'?'change':'input';e.addEventListener(ev,()=>{F[e.dataset.k]=e.type==='checkbox'?e.checked:e.value;recalc()})});
  b.querySelectorAll('[data-di]').forEach(r=>{const i=+r.dataset.di;r.querySelectorAll('[data-d]').forEach(e=>e.oninput=()=>{F.drops[i][e.dataset.d]=e.value;$('#hdNd').textContent=Math.max(filled(F).length,1);recalc()})});
  b.querySelectorAll('[data-dx]').forEach(x=>x.onclick=()=>{F.drops.splice(+x.dataset.dx,1);viewNew()});
  $('#hdAddD').onclick=()=>{F.drops.push({name:'',address:'',tons:'',phone:'',time:''});viewNew();const L=$$('#hdDrops [data-d="name"]');if(L.length)L[L.length-1].focus()}}
function recalc(){clearTimeout(qT);qT=setTimeout(async()=>{const n=++qN;const r=await calc(calcIn(F));if(n!==qN)return;Q=r;drawPrice()},250)}
const fc=s=>String(s).replace(/\d+(\.\d+)?/g,m=>+m>=1000?f0(m):m.replace('.',','));
function priceHtml(r,head){if(!r)return '';if(!r.ok)return `<div class="hd-e">${esc(r.error||'Chưa tính được giá')}</div>`;
  return `${head||''}<div class="tt">${f0(r.total)} đ</div><div class="note" style="margin-top:0">${esc(r.group_label)} · ${esc(r.band||'')} · ${f0(r.rate)} ${esc(r.unit)}</div>
   ${(r.lines||[]).map(l=>`<div class="ln"><span>${esc(l.label)}<small>${esc(fc(l.calc))}</small></span><b>${f0(l.amount)}</b></div>`).join('')}
   ${(r.warn||[]).map(w=>`<div class="hd-w">⚠️ ${esc(w)}</div>`).join('')}`}
function drawPrice(){const box=$('#hdPr');if(!box)return;const r=Q;const ok=r&&r.ok;
  box.innerHTML=priceHtml(r,'<div style="font-weight:700;color:var(--muted);font-size:13px">Giá đơn này (chưa VAT)</div>')+`<div style="display:grid;gap:8px;margin-top:12px"><button class="btn p w" id="hdSend" ${ok?'':'disabled'}>🚚 Gửi đơn này cho KHG</button><button class="btn g w" id="hdAdd" ${ok?'':'disabled'}>＋ Thêm vào danh sách, tạo tiếp đơn khác</button></div>
   <div class="note">Giờ lấy hàng, kênh giao, cách giao và yêu cầu được gửi kèm cho xe nhận đơn. Giá theo bảng giá hợp đồng, nhiên liệu tham chiếu DO ${f0(r&&r.fuel_base)} đ/lít.</div>`;
  const chk=()=>{if(!F.date||!F.time){toast('Nhập ngày và giờ lấy hàng');return false}return true};
  const s=$('#hdSend');if(s)s.onclick=async()=>{if(!chk())return;await submit([toRow(F,1)],null,s)};
  const a=$('#hdAdd');if(a)a.onclick=()=>{if(!chk())return;HD.cart.push({row:toRow(F,HD.cart.length+1),q:Q,lbl:summ(F)});const keep={group:F.group,wh:F.wh,route:F.route,cbch:F.cbch,km:F.km,date:F.date,time:F.time,window:F.window,pickup_contact:F.pickup_contact,pickup_phone:F.pickup_phone,channel:F.channel,deliver:F.deliver,vehicle:F.vehicle,loading:F.loading,vehicle_t:F.vehicle_t};F=Object.assign(newF(),keep);viewNew();toast('Đã thêm vào danh sách – nhập đơn tiếp theo')}}
const summ=F=>[F.cust_code&&'DO '+F.cust_code,G()[F.group].label,F.group==='nut'?F.route:F.km&&F.km+' km',(F.tons||'?')+' tấn',Math.max(filled(F).length,+F.nd||0,1)+' điểm',F.time+' '+(F.date||'').split('-').reverse().slice(0,2).join('/')].filter(Boolean).join(' · ');
function drawCart(){const c=$('#hdCart');if(!c)return;if(!HD.cart.length){c.innerHTML='<div class="note" style="margin:0">Danh sách chờ gửi trống. Bấm “Thêm vào danh sách” để gom nhiều đơn rồi gửi một lần.</div>';return}
  const tot=HD.cart.reduce((a,x)=>a+(+x.q?.total||0),0);
  c.innerHTML=`<h2 style="margin-bottom:4px">Danh sách chờ gửi (${HD.cart.length})</h2>${HD.cart.map((x,i)=>`<div class="hd-ci"><span style="flex:1">${esc(x.lbl)}</span><b>${f0(x.q?.total)}</b><button data-cx="${i}" title="Bỏ">✕</button></div>`).join('')}
   <div class="hd-ci" style="font-weight:800"><span style="flex:1">Tổng</span><b>${f0(tot)} đ</b><span style="width:22px"></span></div><button class="btn p w" style="margin-top:10px" id="hdSendAll">🚚 Gửi tất cả ${HD.cart.length} đơn cho KHG</button>`;
  c.querySelectorAll('[data-cx]').forEach(b=>b.onclick=()=>{HD.cart.splice(+b.dataset.cx,1);drawCart()});
  $('#hdSendAll').onclick=e=>submit(HD.cart.map((x,i)=>({...x.row,row_no:String(i+1)})),null,e.target).then(r=>{if(r&&r.done){const okRows=new Set(r.items.filter(x=>x.ok).map(x=>x.row));HD.cart=HD.cart.filter((x,i)=>!okRows.has(String(i+1)));drawCart()}})}
async function submit(rows,file,btn){if(HD.busy)return;HD.busy=true;if(btn){btn.disabled=true;btn.dataset.t=btn.textContent;btn.textContent='Đang gửi…'}
  try{const {data,error}=await sb.rpc('khg_rc_create_orders',{p_rows:rows,p_file:file,p_card:null});if(error)throw error;showResult(data);if(rows.length===1&&data.done&&!file){F=null;Q=null}return data}
  catch(e){toast(e.message||'Lỗi gửi đơn');return null}finally{HD.busy=false;if(btn){btn.disabled=false;btn.textContent=btn.dataset.t||'Gửi'}}}
function showResult(r){const ok=(r.items||[]).filter(x=>x.ok),bad=(r.items||[]).filter(x=>!x.ok);const tot=ok.reduce((a,x)=>a+(+x.total||0),0);
  const m=document.createElement('div');m.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:200;display:flex;align-items:center;justify-content:center;padding:16px';
  m.innerHTML=`<div class="card" style="max-width:560px;width:100%;max-height:85vh;overflow:auto"><h2>${ok.length?'✅ Đã gửi '+ok.length+'/'+r.total+' đơn cho KHG':'⚠️ Chưa tạo được đơn'}</h2>
   ${ok.length?`<p style="margin:0 0 8px">Tổng giá trị ${f0(tot)} đ (chưa VAT). Điều phối KHG đã nhận thông báo, sẽ xác nhận và điều xe. Theo dõi ở mục <b>Đơn hàng</b>.</p>`:''}
   <div class="hd-sc" style="max-height:45vh"><table class="hd-t"><tr><th>#</th><th>Số DO</th><th>Kết quả</th><th class="n">Giá</th></tr>${(r.items||[]).map(x=>`<tr><td>${esc(x.row)}</td><td>${esc(x.cust_code||'')}</td><td>${x.ok?`<span class="hd-ok">${esc(x.code)}</span>`:`<span class="hd-bad">${esc(x.err)}</span>`}</td><td class="n">${x.ok?f0(x.total):''}</td></tr>`).join('')}</table></div>
   <div style="display:flex;gap:8px;margin-top:12px"><button class="btn g" style="flex:1" id="hdRx">Đóng</button><button class="btn p" style="flex:1" id="hdRo">Xem đơn hàng</button></div></div>`;
  document.body.appendChild(m);m.querySelector('#hdRx').onclick=()=>{m.remove();HD.render()};m.querySelector('#hdRo').onclick=()=>{m.remove();go('orders')};
  if(bad.length&&ok.length)toast(bad.length+' đơn lỗi – xem chi tiết')}

// ---------- NHẬP EXCEL
const FLD=[['cust_code','Số DO / mã đơn',['so do','ma do','do','ma don','so don','so don hang','delivery','delivery no','so phieu','ma phieu','so chung tu','order','order no','shipment','dn']],
 ['trip','Mã chuyến (gộp dòng)',['ma chuyen','chuyen','so chuyen','trip','load','load no','xe so']],
 ['date','Ngày lấy hàng',['ngay lay hang','ngay lay','ngay xuat','ngay xuat hang','ngay giao','ngay van chuyen','ngay','date','delivery date']],
 ['time','Giờ lấy hàng',['gio lay hang','gio lay','gio xuat','gio co mat','gio','time','pickup time']],
 ['window','Khung giờ lấy',['khung gio lay','khung gio','khung']],
 ['group','Loại hàng',['loai hang','nhan hang','brand','principal','chu hang','nganh hang','khach hang chu hang']],
 ['wh','Kho xuất',['kho xuat','kho lay','kho','warehouse']],
 ['route','Tuyến',['tuyen','ma tuyen','route']],
 ['cbch','Kênh Carlsberg',['kenh carlsberg','kenh cb','kenh bang gia']],
 ['km','Km',['km','so km','quang duong','khoang cach','cu ly']],
 ['goods','Mã / tên hàng',['ma hang','ten hang','ma hang ten hang','sku','san pham','hang hoa','mat hang','mo ta','material']],
 ['packages','Số thùng',['so thung','thung','carton','so luong','sl','qty','quantity','so kien']],
 ['tons','Trọng lượng',['trong luong','trong luong tan','trong luong kg','khoi luong','khoi luong tan','khoi luong kg','so tan','tan','weight','tl','kg','gross weight']],
 ['m3','Thể tích m³',['the tich','m3','cbm','volume']],
 ['dname','Tên điểm giao',['ten diem giao','diem giao','ten cua hang','cua hang','ten khach hang','khach hang','ten kh','noi giao','ship to','ship to name','nguoi nhan','customer','customer name','sieu thi']],
 ['daddr','Địa chỉ giao',['dia chi giao','dia chi','dia chi giao hang','address','ship to address','noi nhan']],
 ['dphone','SĐT nhận',['sdt nhan','sdt','so dien thoai','dien thoai','phone','so dt']],
 ['channel','Kênh giao',['kenh giao','kenh','channel','loai khach hang','loai kh']],
 ['deliver','Cách giao',['cach giao','yeu cau giao','giao tai','hinh thuc giao']],
 ['loading','Bốc xếp',['boc xep','boc xep 2 dau','boc do']],
 ['vehicle','Xe yêu cầu',['xe yeu cau','loai xe','tai trong xe']],
 ['note','Ghi chú / yêu cầu',['ghi chu','yeu cau rieng','yeu cau rieng ghi chu','note','luu y','remark','remarks']]];
function autoMap(H){const hn=H.map(norm),map={},used=new Set();
  for(const [k,,syn] of FLD){let best=-1,bs=0;hn.forEach((h,i)=>{if(used.has(i)||!h)return;let sc=0;for(const s of syn){if(h===s)sc=Math.max(sc,3+s.length/100);else if(h.startsWith(s+' '))sc=Math.max(sc,2+s.length/100);else if(has(h,s))sc=Math.max(sc,1+s.length/100)}if(sc>bs){bs=sc;best=i}});
    if(best>=0){map[k]=best;used.add(best)}}return map}
function loadXlsx(){return window.XLSX?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=ok;s.onerror=()=>no(new Error('Không tải được thư viện Excel'));document.head.appendChild(s)})}
const XD={group:'nut',wh:'ych',route:'',cbch:'',km:'',date:tmr(),time:'04:00',channel:'sieu_thi',deliver:'tan_noi',loading:true,vehicle:'Xe 2 tấn',merge:false};
function viewXls(){const g=G();const I=HD.imp;
  $('#hdBody').innerHTML=`<div class="card"><h2><span class="n">1</span>Chọn file Excel YCH gửi</h2>
   <p class="note" style="margin-top:0">Nhận file .xlsx, .xls, .csv. Hệ thống tự đọc tiêu đề cột (Số DO, ngày/giờ lấy, tên – địa chỉ điểm giao, số tấn, số thùng, kênh…). Dòng có cùng <b>Mã chuyến</b> được gộp thành 1 chuyến xe nhiều điểm giao.</p>
   <div style="display:flex;gap:8px;flex-wrap:wrap"><label class="btn p" style="cursor:pointer">📂 Chọn file Excel<input type="file" id="hdFile" accept=".xlsx,.xls,.csv" hidden></label><button class="btn g" id="hdTpl">⬇ Tải file mẫu đặt xe</button></div>
   ${I?`<div class="note">File: <b>${esc(I.name)}</b> · sheet “${esc(I.sheet)}” · ${I.rows.length} dòng dữ liệu → <b>${I.orders.length} chuyến</b></div>`:''}</div>
  <div class="card"><h2><span class="n">2</span>Giá trị mặc định (dùng khi file không có cột tương ứng)</h2>
   <label class="f">Loại hàng</label>${chips('group',Object.fromEntries(Object.entries(g).map(([k,v])=>[k,v.label])),XD.group)}
   ${XD.group==='nut'?`<div class="hd-g2"><div><label class="f">Kho xuất</label><select class="i" data-x="wh">${Object.entries(g.nut.wh).map(([k,v])=>`<option value="${k}" ${k===XD.wh?'selected':''}>${esc(v.label)}</option>`).join('')}</select></div><div><label class="f">Tuyến (để trống: tự nhận từ địa chỉ)</label><select class="i" data-x="route"><option value="">Tự nhận theo địa chỉ</option>${g.nut.wh.ych.routes.map(r=>`<option value="${r.code}" ${r.code===XD.route?'selected':''}>${r.code} – ${esc(r.area.slice(0,40))}</option>`).join('')}</select></div></div>`:''}
   ${XD.group==='cb'?`<div class="hd-g2"><div><label class="f">Kênh Carlsberg</label><select class="i" data-x="cbch"><option value="">Theo kênh giao (siêu thị → MT, còn lại → GT)</option>${Object.entries(g.cb.channels).map(([k,v])=>`<option value="${k}" ${k===XD.cbch?'selected':''}>${esc(v)}</option>`).join('')}</select></div><div><label class="f">Km mặc định</label><input class="i" data-x="km" value="${esc(XD.km)}" inputmode="decimal" placeholder="VD: 45"></div></div>`:''}
   ${XD.group==='pep'?`<div class="hd-g2"><div><label class="f">Km mặc định</label><input class="i" data-x="km" value="${esc(XD.km)}" inputmode="decimal" placeholder="VD: 18"></div><div></div></div>`:''}
   <div class="hd-g3"><div><label class="f">Ngày lấy hàng</label><input class="i" type="date" data-x="date" value="${XD.date}"></div><div><label class="f">Giờ lấy hàng</label><input class="i" type="time" data-x="time" value="${XD.time}"></div><div><label class="f">Xe yêu cầu</label><select class="i" data-x="vehicle">${VEH.map(v=>`<option ${v===XD.vehicle?'selected':''}>${v}</option>`).join('')}</select></div></div>
   <div class="hd-g2"><div><label class="f">Kênh giao</label><select class="i" data-x="channel">${Object.entries(CH).map(([k,v])=>`<option value="${k}" ${k===XD.channel?'selected':''}>${v}</option>`).join('')}</select></div><div><label class="f">Cách giao</label><select class="i" data-x="deliver">${Object.entries(DM).map(([k,v])=>`<option value="${k}" ${k===XD.deliver?'selected':''}>${v}</option>`).join('')}</select></div></div>
   <label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" data-x="loading" ${XD.loading?'checked':''}> Tài xế bốc xếp 2 đầu</label>
   <label style="display:flex;gap:8px;align-items:center;margin-top:6px"><input type="checkbox" data-x="merge" ${XD.merge?'checked':''}> Không có cột Mã chuyến: gộp các dòng cùng ngày, giờ, tuyến/khu vực thành 1 chuyến</label></div>
  ${I?`<div class="card"><h2><span class="n">3</span>Cột trong file ↔ thông tin đơn</h2><div class="hd-map">${FLD.map(([k,l])=>`<label>${l}<select data-m="${k}"><option value="">— không có —</option>${I.head.map((h,i)=>`<option value="${i}" ${I.map[k]===i?'selected':''}>${esc(h||'Cột '+(i+1))}</option>`).join('')}</select></label>`).join('')}</div></div>
   <div class="card"><h2><span class="n">4</span>Kiểm tra & tạo đơn</h2><div id="hdImpSum" class="note" style="margin-top:0"></div><div class="hd-sc"><table class="hd-t" id="hdImpT"></table></div>
    <button class="btn p w" style="margin-top:12px" id="hdImpGo" disabled>Tạo đơn</button></div>`:''}`;
  const b=$('#hdBody');
  b.querySelectorAll('[data-ck="group"] button').forEach(x=>x.onclick=()=>{XD.group=x.dataset.v;rebuild();viewXls()});
  b.querySelectorAll('[data-x]').forEach(e=>e.addEventListener(e.tagName==='SELECT'||e.type==='checkbox'?'change':'input',()=>{XD[e.dataset.x]=e.type==='checkbox'?e.checked:e.value;clearTimeout(qT);qT=setTimeout(()=>{rebuild();if(e.dataset.x==='merge')viewXls();else drawImp()},400)}));
  b.querySelectorAll('[data-m]').forEach(e=>e.onchange=()=>{I.map[e.dataset.m]=e.value===''?undefined:+e.value;rebuild();viewXls()});
  $('#hdFile').onchange=e=>{const f=e.target.files[0];if(f)readFile(f)};$('#hdTpl').onclick=template;
  if(I)drawImp()}
async function readFile(f){try{await loadXlsx();const buf=await f.arrayBuffer();const wb=XLSX.read(buf,{type:'array',cellDates:false});
    let best=null;for(const sn of wb.SheetNames){const A=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,raw:true,defval:''});for(let r=0;r<Math.min(25,A.length);r++){const m=autoMap(A[r].map(String));const n=Object.keys(m).length;if(!best||n>best.n)best={n,sn,r,A,m}}}
    if(!best||best.n<2)throw new Error('Không nhận ra dòng tiêu đề – dùng file mẫu hoặc kiểm tra file');
    const head=best.A[best.r].map(x=>String(x).trim());const rows=best.A.slice(best.r+1).filter(r=>r.some(v=>String(v).trim()!==''));
    HD.imp={name:f.name,sheet:best.sn,head,rows,map:best.m,orders:[],res:{}};
    const gi=best.m.group;if(gi==null){const t=norm(f.name+' '+best.sn);if(/nuti/.test(t))XD.group='nut';else if(/carl|bia/.test(t))XD.group='cb';else if(/pepsi|spvb|suntory/.test(t))XD.group='pep'}
    rebuild();viewXls();toast('Đã đọc '+rows.length+' dòng')}catch(e){toast(e.message||'Không đọc được file')}}
function xDate(v){if(v==null||v==='')return null;if(typeof v==='number'&&window.XLSX){const p=XLSX.SSF.parse_date_code(v);if(p&&p.y>1900)return `${p.y}-${String(p.m).padStart(2,'0')}-${String(p.d).padStart(2,'0')}`;return null}
  const s=String(v).trim();let m=s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/);if(m){const y=m[3].length===2?'20'+m[3]:m[3];return `${y}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`}
  m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(m)return `${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`;return null}
function xTime(v){if(v==null||v==='')return null;if(typeof v==='number'){const fr=v%1;if(fr===0&&v>=0&&v<24)return String(v).padStart(2,'0')+':00';const mins=Math.round(fr*1440);return String(Math.floor(mins/60)%24).padStart(2,'0')+':'+String(mins%60).padStart(2,'0')}
  const m=String(v).match(/(\d{1,2})\s*[:hg]\s*(\d{0,2})/i);return m?m[1].padStart(2,'0')+':'+(m[2]||'00').padStart(2,'0'):null}
const mGroup=v=>{const t=norm(v);if(!t)return null;if(/nuti/.test(t))return 'nut';if(/carl|bia|\bcb\b|tuborg|huda/.test(t))return 'cb';if(/pepsi|spvb|suntory|7up|sting|aquafina/.test(t))return 'pep';return null};
const mCh=v=>{const t=norm(v);if(!t)return null;if(/sieu thi|\bmt\b|coop|bach hoa|lotte|aeon|go |mega|vinmart|winmart/.test(t))return 'sieu_thi';if(/npp|phan phoi/.test(t))return 'npp';if(/dai ly/.test(t))return 'dai_ly';if(/tap hoa|cua hang|\bgt\b|shop/.test(t))return 'cua_hang';if(/nha hang|quan|horeca|khach san/.test(t))return 'horeca';if(/kho|\bdc\b/.test(t))return 'kho';return 'khac'};
const mDel=v=>{const t=norm(v);if(!t)return null;if(/duoi/.test(t))return 'duoi_xe';if(/pallet|xe nang/.test(t))return 'pallet';if(/\bke\b|len ke|quay/.test(t))return 'len_ke';if(/tan|vao kho|vao trong/.test(t))return 'tan_noi';return null};
const mCb=v=>{const t=norm(v);if(!t)return null;if(/posm/.test(t))return /gt/.test(t)?'POSM_GT':'POSM';if(/empty|vo|ket|rong/.test(t))return 'EMPTY';if(/\bmt\b|sieu thi/.test(t))return 'MT';if(/\bgt\b|dai ly|tap hoa/.test(t))return 'GT';return null};
const yes=v=>{const t=norm(v);return t?/^(co|x|yes|y|1|true|boc|tai xe)/.test(t):null};
function routeOf(addr){const t=' '+norm(addr).replace(/\bquan\b/g,'q').replace(/\bq (\d+)/g,'q$1')+' ';const R=G().nut.wh.ych.routes;
  for(const r of R){for(const part of r.area.replace(/\(.*?\)/g,m=>','+m.replace(/[()]/g,'').replace(/bao gồm/i,'')).split(/[,+]/)){let p=norm(part).replace(/^(q|h|tp|tx)\s+/,'').trim();if(!p)continue;
      if(/^\d+$/.test(p)){if(t.includes(' q'+p+' '))return r.code;if(/^(2|9)$/.test(p)&&t.includes(' q'+p+' '))return r.code}else if(t.includes(' '+p+' '))return r.code}}
  const q=t.match(/ q(\d{1,2}) /);if(q){if(['2','9'].includes(q[1]))return 'BD79T4'}return null}
function rebuild(){const I=HD.imp;if(!I)return;const M=I.map,cell=(r,k)=>M[k]==null?'':r[M[k]];
  let kgCol=M.tons!=null&&/kg/.test(norm(I.head[M.tons]));const tv=I.rows.map(r=>num(cell(r,'tons'))).filter(x=>x!=null);if(!kgCol&&tv.length&&Math.max(...tv)>60)kgCol=true;
  const recs=I.rows.map((r,i)=>{const t=num(cell(r,'tons'));const ch=mCh(cell(r,'channel'))||XD.channel;
    return {i:i+1,cust_code:String(cell(r,'cust_code')||'').trim(),trip:String(cell(r,'trip')||'').trim(),date:xDate(cell(r,'date'))||XD.date,time:xTime(cell(r,'time'))||XD.time,window:String(cell(r,'window')||'').trim(),
      group:mGroup(cell(r,'group'))||XD.group,wh:/nha may|my phuoc|ben cat/.test(norm(cell(r,'wh')))?'nm':(XD.group==='nut'?XD.wh:null),route:(String(cell(r,'route')).match(/BD79T\d/i)||[''])[0].toUpperCase()||XD.route||'',
      cbch:mCb(cell(r,'cbch'))||XD.cbch||(ch==='sieu_thi'?'MT':'GT'),km:num(cell(r,'km'))??num(XD.km),goods:String(cell(r,'goods')||'').trim(),packages:num(cell(r,'packages')),
      tons:t==null?null:(kgCol?t/1000:t),m3:num(cell(r,'m3')),name:String(cell(r,'dname')||'').trim(),address:String(cell(r,'daddr')||'').trim(),phone:String(cell(r,'dphone')||'').trim(),
      channel:ch,deliver:mDel(cell(r,'deliver'))||XD.deliver,loading:yes(cell(r,'loading'))??XD.loading,vehicle:String(cell(r,'vehicle')||'').trim()||XD.vehicle,note:String(cell(r,'note')||'').trim()}});
  const groups=new Map();recs.forEach(x=>{const k=x.trip?'T|'+x.trip:XD.merge?['M',x.date,x.time,x.group,x.route||routeOf(x.address+' '+x.name)||x.km].join('|'):'R|'+x.i;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(x)});
  I.orders=[...groups.values()].map((L,j)=>{const a=L[0];const uniq=k=>[...new Set(L.map(x=>x[k]).filter(Boolean))];const sum=k=>L.some(x=>x[k]!=null)?Math.round(L.reduce((s,x)=>s+(+x[k]||0),0)*1000)/1000:null;
    let route=a.route;if(a.group==='nut'&&!route)route=L.map(x=>routeOf(x.address+' '+x.name)).find(Boolean)||'';
    const drops=L.filter(x=>x.name||x.address).map(x=>({name:x.name,address:x.address,tons:x.tons!=null?String(Math.round(x.tons*1000)/1000):'',phone:x.phone,goods:x.goods,channel:x.channel,deliver:x.deliver,note:[x.cust_code&&'DO '+x.cust_code,x.note].filter(Boolean).join(' · ')}));
    const calcIn={group:a.group,tons:sum('tons'),m3:sum('m3'),drops:Math.max(drops.length,1),loading:a.loading,kind:'giao'};
    if(a.group==='nut'){calcIn.wh=a.wh||'ych';calcIn.route=route}if(a.group==='cb'){calcIn.channel=a.cbch;calcIn.km=a.km;if(drops.length&&drops.every(d=>d.tons!==''))calcIn.drop_tons=drops.map(d=>+d.tons)}if(a.group==='pep'){calcIn.km=a.km}
    return {key:j,sel:true,rowsN:L.map(x=>x.i),row:{row_no:String(L.map(x=>x.i).join(',')),calc:calcIn,pickup_at:`${a.date}T${a.time}:00+07:00`,pickup_window:a.window,cust_code:uniq('cust_code').join(', '),
      goods:uniq('goods').join(', ').slice(0,280),packages:sum('packages')!=null?String(Math.round(sum('packages'))):'',vehicle:a.vehicle,channel:a.channel,deliver:a.deliver,requirements:uniq('note').join(' · ').slice(0,400),note:'',drops}}});
  I.res={}}
async function drawImp(){const I=HD.imp;if(!I)return;const T=$('#hdImpT');if(!T)return;
  const lbl=o=>{const c=o.row.calc;return [G()[c.group]?.label,c.route,c.channel,c.km&&c.km+' km'].filter(Boolean).join(' · ')};
  const draw=()=>{const sel=I.orders.filter(o=>o.sel),okN=sel.filter(o=>I.res[o.key]&&I.res[o.key].ok).length,tot=sel.reduce((a,o)=>a+(+I.res[o.key]?.total||0),0),pend=sel.some(o=>!I.res[o.key]);
    T.innerHTML=`<tr><th><input type="checkbox" id="hdAll" ${sel.length===I.orders.length?'checked':''}></th><th>Dòng</th><th>Số DO</th><th>Lấy hàng</th><th>Hàng · tuyến</th><th class="n">Tấn</th><th class="n">Điểm</th><th class="n">Giá</th><th>Kiểm tra</th></tr>`+I.orders.map(o=>{const r=I.res[o.key];const c=o.row.calc;
      return `<tr><td><input type="checkbox" data-sel="${o.key}" ${o.sel?'checked':''}></td><td>${esc(o.row.row_no)}</td><td>${esc(o.row.cust_code||'')}</td><td style="white-space:nowrap">${esc(o.row.pickup_at.slice(11,16))} ${esc(o.row.pickup_at.slice(8,10)+'/'+o.row.pickup_at.slice(5,7))}</td>
       <td>${esc(lbl(o))}<div class="note" style="margin:0">${esc((CH[o.row.channel]||'')+' · '+(DM[o.row.deliver]||''))}</div></td><td class="n">${c.tons!=null?String(c.tons).replace('.',','):'–'}</td><td class="n">${c.drops}</td><td class="n">${r&&r.ok?f0(r.total):''}</td>
       <td>${!r?'…':r.ok?'<span class="hd-ok">OK</span>'+((r.warn||[]).length?`<div class="note" style="margin:0">${esc(r.warn.join('; '))}</div>`:''):`<span class="hd-bad">${esc(r.error)}</span>`}</td></tr>`}).join('');
    $('#hdImpSum').innerHTML=`Đã chọn <b>${sel.length}</b>/${I.orders.length} chuyến · hợp lệ <b>${okN}</b> · tổng giá <b>${f0(tot)} đ</b>${pend?' · đang tính giá…':''}`;
    const go=$('#hdImpGo');go.disabled=!okN||pend;go.textContent=`🚚 Tạo ${okN} đơn hợp lệ & gửi KHG`;
    $('#hdAll').onchange=e=>{I.orders.forEach(o=>o.sel=e.target.checked);draw()};T.querySelectorAll('[data-sel]').forEach(c=>c.onchange=()=>{I.orders.find(o=>o.key==+c.dataset.sel).sel=c.checked;draw()});
    go.onclick=()=>{const rows=I.orders.filter(o=>o.sel&&I.res[o.key]&&I.res[o.key].ok).map(o=>o.row);if(!rows.length)return;
      if(!confirm(`Tạo ${rows.length} đơn từ file ${I.name}?`))return;submit(rows,I.name,go).then(r=>{if(r&&r.done){HD.imp=null}})}};
  draw();const todo=I.orders.filter(o=>!I.res[o.key]);let k=0;const work=async()=>{while(k<todo.length){const o=todo[k++];I.res[o.key]=await calc(o.row.calc);if(HD.imp===I&&$('#hdImpT'))draw()}};await Promise.all([work(),work(),work(),work()])}
async function template(){try{await loadXlsx()}catch(e){return toast(e.message)}
  const H=['Số DO / Mã đơn','Mã chuyến (gộp nhiều dòng = 1 xe)','Ngày lấy hàng','Giờ lấy hàng','Khung giờ lấy','Loại hàng (Nutifood/Carlsberg/Pepsi)','Kho xuất','Tuyến (Nutifood BD79T1–T6)','Kênh Carlsberg (GT/MT/POSM/EMPTY)','Km (Carlsberg, Pepsi)','Mã hàng / tên hàng','Số thùng','Trọng lượng (tấn)','Thể tích (m3)','Tên điểm giao','Địa chỉ giao','SĐT nhận','Kênh giao (Siêu thị/NPP/Cửa hàng/Đại lý)','Cách giao (Đuôi xe/Tận nơi/Lên kệ/Pallet)','Bốc xếp 2 đầu (Có/Không)','Xe yêu cầu','Ghi chú / yêu cầu riêng'];
  const d=tmr().split('-').reverse().join('/');
  const R=[['DO1001','C01',d,'04:00','04:00-05:30','Nutifood','Kho YCH Bình Dương','BD79T1','','','Sữa bột Nuti IQ 900g',60,1,'','Co.opmart Cống Quỳnh','189C Cống Quỳnh, Quận 1','0900000001','Siêu thị','Tận nơi','Có','Xe 2 tấn','Nhận hàng trước 6h'],
    ['DO1002','C01',d,'04:00','04:00-05:30','Nutifood','Kho YCH Bình Dương','BD79T1','','','Sữa nước 180ml',40,0.8,'','NPP Minh Phát','12 Lê Văn Sỹ, Quận 3','0900000002','NPP','Đuôi xe','Có','Xe 2 tấn',''],
    ['DO2001','C02',d,'19:00','19:00-21:00','Carlsberg','Bình Dương DC','','MT','45','Bia Carlsberg lon 330ml',300,4.5,'','Big C Tân Hiệp','KCN Tân Đông Hiệp B','0900000003','Siêu thị','Lên kệ','Có','Xe 5 tấn','Giao 22h–5h']];
  const ws=XLSX.utils.aoa_to_sheet([H,...R]);ws['!cols']=H.map(h=>({wch:Math.max(12,Math.min(34,h.length+2))}));const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Dat xe');
  const G2=[['HƯỚNG DẪN'],['• Mỗi dòng = 1 điểm giao (1 DO). Các dòng cùng “Mã chuyến” gộp thành 1 chuyến xe nhiều điểm.'],['• Bắt buộc: Ngày + Giờ lấy hàng, Loại hàng, Trọng lượng; Nutifood cần Tuyến (hoặc địa chỉ để tự nhận tuyến); Carlsberg, Pepsi cần Km.'],['• Trọng lượng ghi theo tấn (hoặc đặt tên cột “Trọng lượng (kg)” nếu ghi kg).'],['• Giá tự tính theo bảng giá hợp đồng – xem tab “Bảng giá” trên app.']];
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(G2),'Huong dan');XLSX.writeFile(wb,'Mau_dat_xe_'+(HD.card.code||'HD')+'.xlsx')}

// ---------- BẢNG GIÁ
function viewBg(){const g=G();const t=(h,rows)=>`<div class="hd-sc" style="max-height:none;margin:6px 0 12px"><table class="hd-t"><tr>${h.map((x,i)=>`<th class="${i>1?'n':''}">${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map((x,i)=>`<td class="${i>1?'n':''}">${typeof x==='number'?f0(x):esc(x)}</td>`).join('')}</tr>`).join('')}</table></div>`;
  let h=`<div class="card"><h2>Bảng giá hợp đồng ${esc(HD.card.customer||'')}</h2><p class="note" style="margin-top:0">${esc(HD.card.note||'')} · Giá chưa VAT.</p>`;
  if(g.nut){const N=g.nut;h+=`<h3 style="margin:10px 0 0">${esc(N.label)} – đ/tấn (rớt điểm ${f0(N.drop_fee)} đ/điểm từ điểm 2 · bốc xếp ${f0(N.loading)} đ/tấn)</h3>`;
    for(const w of Object.values(N.wh))h+=`<div class="note"><b>${esc(w.label)}</b></div>`+t(['Tuyến','Khu vực','Km',...N.bands.map(b=>b[2])],w.routes.map(r=>[r.code,r.area,r.km,...r.p]))}
  if(g.cb){const C=g.cb;h+=`<h3 style="margin:10px 0 0">${esc(C.label)} – đ/tấn/km (tối thiểu 0,5 tấn/điểm · khung 0–30 km tối thiểu 10 km · bốc xếp MT ${f0(C.loading_mt)} đ/tấn)</h3>`;
    for(const [k,lb] of Object.entries(C.channels))h+=`<div class="note"><b>${esc(lb)}</b></div>`+t(['Khung km','',...C.tcols.map(c=>c[2])],C.tables[k].map((r,i)=>[C.kmbands[i][0]+'–<'+C.kmbands[i][1]+' km','',...r]))}
  if(g.pep){const P=g.pep;h+=`<h3 style="margin:10px 0 0">${esc(P.label)} – đ/tấn (rớt điểm ${f0(P.drop_fee)} đ/điểm từ điểm 2 · bốc xếp ${f0(P.loading)} đ/tấn)</h3>`+t(['Khung km','','Xe 1,1–2,49 tấn','Xe từ 2,6 tấn'],P.kmbands.map(b=>[b[2],'',b[3],b[4]]))+`<p class="note">${esc(P.note||'')}</p>`}
  $('#hdBody').innerHTML=h+'</div>'}

// ---------- khởi tạo theo tài khoản
async function init(){try{const {data:{session}}=await sb.auth.getSession();let card=null;if(session){const {data}=await sb.rpc('khg_rc_my_card');card=data||null}
    const had=!!HD.card;HD.card=card;const i=NAV.findIndex(x=>x[0]==='hd');
    if(card&&i<0){if(!document.getElementById('hdCss')){const s=document.createElement('style');s.id='hdCss';s.textContent=css;document.head.appendChild(s)}
      if(!$('#v-hd')){const sec=document.createElement('section');sec.id='v-hd';sec.className='hidden';$('#v-book').after(sec)}
      NAV.splice(1,0,['hd','Đơn '+(card.code||'HĐ'),'<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/>']);redraw()}
    else if(!card&&i>=0){NAV.splice(i,1);redraw();if(!$('#v-hd').classList.contains('hidden'))go('book')}
    if(card&&!had&&/[?&#]hd\b/.test(location.search+location.hash))go('hd')}catch(e){console.warn('hd',e)}}
function redraw(){$('#nav').innerHTML=NAV.map(([k,l,ic])=>`<button data-nav="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ic}</svg>${l}</button>`).join('');
  $('#tabsTop').innerHTML=NAV.map(([k,l])=>`<button data-nav="${k}">${l}</button>`).join('');$$('[data-nav]').forEach(b=>b.onclick=()=>go(b.dataset.nav));
  const cur=NAV.find(([k])=>{const e=$('#v-'+k);return e&&!e.classList.contains('hidden')});if(cur)$$('[data-nav]').forEach(b=>b.classList.toggle('on',b.dataset.nav===cur[0]))}
HD._t={autoMap,rebuild,routeOf,xDate,xTime,XD,viewXls};
const _go=window.go;window.go=function(v){_go(v);if(v==='hd')HD.render()};
sb.auth.onAuthStateChange(()=>setTimeout(init,50));init();
})();
