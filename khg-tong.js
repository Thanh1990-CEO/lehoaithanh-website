// Khách chung mọi app: một mục trong CRM KHG (crm-khg.html). Dữ liệu: bảng crm_khach, hàm crm_*.
(() => {
const KHUNG = `<style>
:host{display:block;--red:#C8102E;--ink:#2C2C2C;--mut:#5F5F5F;--line:#E3DFDB;--soft:#F6F4F2;--blue:#0058D6;--ok:#0A7A4E;color-scheme:light}
*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}
html{-webkit-text-size-adjust:100%}
.goc{background:#fff;border:1px solid var(--line);border-radius:14px;max-width:760px;overflow:clip;color:var(--ink);font:16px/1.5 Inter,system-ui,sans-serif;padding-bottom:20px}
main,.bar{max-width:720px;margin:auto;padding-inline:16px}
header{background:var(--ink);color:#fff;position:sticky;top:0;z-index:5;padding-top:env(safe-area-inset-top)}
.bar{display:flex;align-items:center;gap:12px;min-height:60px}.bar img{border-radius:9px;flex:none}h1{font-size:19px;line-height:1.2;margin:0;font-weight:800}
h2{font-size:19px;margin:22px 0 8px;font-weight:800;line-height:1.25}h3{font-size:16px;margin:0;font-weight:600}p{margin:0 0 10px}
small,.m{color:var(--mut);font-size:14px;overflow-wrap:anywhere}small{display:block}
button,input,select,textarea{font:inherit;color:inherit;min-height:48px;border-radius:10px;border:1px solid var(--line);background:#fff;padding:8px 14px}
textarea{width:100%;line-height:1.5}button{cursor:pointer;touch-action:manipulation}:focus-visible{outline:3px solid #F2A33A;outline-offset:2px}
.p{background:var(--red);border-color:var(--red);color:#fff;font-weight:600}.b{background:var(--blue);border-color:var(--blue);color:#fff;font-weight:600}.w{width:100%}
.r{display:flex;flex-wrap:wrap;gap:8px}.r>*{flex:1 1 130px}.sc{display:flex;gap:8px;overflow-x:auto;margin-inline:-16px;padding:4px 16px 8px;scrollbar-width:none}.sc>*{flex:none}
[aria-pressed=true]{background:var(--ink);border-color:var(--ink);color:#fff;font-weight:600}
svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
nav{display:flex;border-bottom:1px solid var(--line);background:var(--soft)}
nav button{flex:1;max-width:144px;border:0;border-radius:0;background:none;display:grid;justify-items:center;gap:2px;font-size:13px;padding:10px 2px;color:var(--mut)}nav [aria-current]{color:var(--red);font-weight:600}
nav #them{color:var(--red)}
.go{background:var(--soft);border-radius:14px;padding:16px;margin-top:16px}.pg{height:12px;border-radius:6px;background:#DDD8D3;overflow:hidden;margin:8px 0}.pg i{display:block;height:100%;background:var(--ok)}
.big{font-size:34px;font-weight:800;line-height:1.1}.note{background:#FFF3DC;border-radius:10px;padding:12px 14px;margin-top:12px;font-size:15px}
.kg{display:grid;grid-template-columns:70px minmax(0,1fr) auto;gap:10px;align-items:center;width:100%;text-align:left;margin-top:8px;padding:8px 12px;font-size:15px}.kg small{line-height:1.3}.kg.nay{border:2px solid var(--red)}.kg:disabled{opacity:.6;cursor:default}
.bao{background:#8E1B16;color:#fff;border-radius:10px;padding:14px 16px;margin-top:12px;font-weight:600}.nv{border:1px solid var(--line);border-radius:12px;padding:14px;margin-top:10px}.nv.tre{border:2px solid var(--red);background:#FDF1F0}.nv.tre small{color:#8E1B16;font-weight:600}
.k{display:grid;grid-template-columns:minmax(0,1fr) 50px 50px;gap:8px;align-items:center;border-top:1px solid var(--line);padding:10px 0}.k .o{border:0;padding:4px 0;text-align:left;border-radius:6px}
.ic{display:grid;place-items:center;padding:0;width:50px;height:50px;border-radius:50%}.k .z{background:var(--blue);border-color:var(--blue);color:#fff;font-size:13px;font-weight:600}.k .g{background:var(--ok);border-color:var(--ok);color:#fff}
.tt{display:inline-block;font-size:13px;font-weight:600;border-radius:6px;padding:1px 8px;background:var(--soft)}.tt.q{background:#DDF3E8;color:#07603D}.tt.x{background:#F6DEDC;color:#8E1B16}
dialog{border:0;padding:0;width:100%;max-width:720px;margin:auto auto 0;max-height:94dvh;border-radius:18px 18px 0 0;color:var(--ink)}dialog::backdrop{background:#0009}
.d{padding:18px 16px calc(20px + env(safe-area-inset-bottom));display:grid;gap:12px}.d h2{margin:0}.top{display:flex;gap:10px;justify-content:space-between;align-items:start}.top button{flex:none}
.act{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.act button{display:grid;justify-items:center;gap:4px;padding:12px 4px;font-size:15px;font-weight:600;min-height:78px}.act .g{background:var(--ok);border-color:var(--ok);color:#fff}
label{display:grid;gap:4px;font-size:14px;font-weight:600}label>*{font-size:16px;font-weight:400;width:100%}.err{color:var(--red);margin:0}
.kq{display:grid;gap:8px}.kq button{text-align:left;font-weight:600}.hs{border-left:3px solid var(--line);padding-left:12px;margin:0}.bx{display:grid;grid-template-columns:110px minmax(0,1fr) 40px;gap:8px;align-items:center;font-size:15px}.bx .pg{margin:0}.bx .pg i{background:var(--red)}
#login{max-width:380px;margin:40px auto;display:grid;gap:12px}
#toast{position:fixed;inset:auto auto calc(96px + env(safe-area-inset-bottom)) 50%;transform:translateX(-50%);background:var(--ink);color:#fff;padding:12px 18px;border-radius:10px;width:max-content;max-width:90vw;z-index:9;margin:0;border:0}
nav [aria-current]{color:var(--red)}
.so{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:16px}.so button{background:var(--soft);border:0;text-align:left;padding:12px;font-size:14px;line-height:1.3}.so b{display:block;font-size:28px;line-height:1.1}
.ng{display:inline-block;font-size:13px;border:1px solid var(--line);border-radius:6px;padding:1px 7px;margin:2px 4px 0 0}.app{border-top:1px solid var(--line);padding:14px 0;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;align-items:center}
.app a,a.nut{display:grid;place-items:center;min-height:48px;border-radius:10px;border:1px solid var(--line);padding:8px 16px;color:var(--ink);text-decoration:none;font-weight:600}.act a{display:grid;justify-items:center;align-content:center;gap:4px;border-radius:10px;border:1px solid var(--line);min-height:78px;color:#fff;font-weight:600;font-size:15px;text-decoration:none;background:var(--ok)}.act a.zl{background:var(--blue)}.k a.ic{text-decoration:none;border-radius:50%}
.w{margin:0}nav button{max-width:none}@media(max-width:560px){.goc{margin-inline:-8px}}</style><svg hidden><defs>
<symbol id="i-goi" viewBox="0 0 24 24"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></symbol>
<symbol id="i-zalo" viewBox="0 0 24 24"><path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 10h8M8 13h5"/></symbol>
<symbol id="i-sms" viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5zM9 12h.01M13 12h.01M17 12h.01"/></symbol>
<symbol id="i-email" viewBox="0 0 24 24"><path d="M3 6h18v12H3zM3 7l9 7 9-7"/></symbol>
<symbol id="i-thu" viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"/></symbol>
<symbol id="i-gap" viewBox="0 0 24 24"><path d="M12 21s7-6 7-12a7 7 0 1 0-14 0c0 6 7 12 7 12zM12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z"/></symbol>
<symbol id="i-nay" viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></symbol><symbol id="i-khach" viewBox="0 0 24 24"><path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-7 7-7s7 3 7 7M17 4a4 4 0 0 1 0 7M19 14c2 1 3 4 3 7"/></symbol>
<symbol id="i-them" viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v8M8 12h8"/></symbol><symbol id="i-toi" viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></symbol><symbol id="i-app" viewBox="0 0 24 24"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/></symbol></defs></svg>
<div class="goc"><nav hidden><button data-v="nay"><svg><use href="#i-nay"/></svg>Hôm nay</button><button data-v="khach"><svg><use href="#i-khach"/></svg>Khách</button><button id="them"><svg><use href="#i-them"/></svg>Thêm</button><button data-v="app"><svg><use href="#i-app"/></svg>Các app</button></nav><main><p id="cho">Đang mở danh sách khách...</p><section id="v-nay" hidden></section>
<section id="v-khach" hidden><div style="padding-top:14px"><input id="q" class="w" type="search" placeholder="Tìm tên, số, khu vực (gõ không dấu cũng được)" aria-label="Tìm khách"></div><div class="sc" id="lng" role="group" aria-label="App"></div><select id="lgd" class="w" aria-label="Giai đoạn"></select><p class="m" id="dem" aria-live="polite" style="margin:10px 0"></p><div id="ds"></div><button class="w" id="xem" hidden>Xem thêm</button></section>
<section id="v-app" hidden></section></main><dialog id="ct" aria-label="Hồ sơ khách"></dialog><dialog id="sua" aria-label="Sửa thông tin"></dialog></div>`;
const dung = (goc, { sb, go, toast }) => {
const $ = i => goc.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const kd = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const GD = { moi: 'Mới', da_lien_he: 'Đã liên hệ', trao_doi: 'Đang trao đổi', quan_tam: 'Quan tâm', bao_gia: 'Đã báo giá', da_chot: 'Đã chốt', khong_hop: 'Không hợp', dung: 'Đừng liên hệ' };
const NG = { data: 'Data Khách Hàng', web: 'Khách từ web', trung_ga: 'Trứng gà', kenh: 'Quản Lý Kênh', bds: 'Bất động sản', khg: 'Vận tải KHG', khg_lead: 'Vận tải KHG', crm: 'Nhập tại CRM' };
const KENH = { goi: 'Gọi điện', zalo: 'Zalo', gap: 'Gặp trực tiếp', email: 'Email', mess: 'Messenger', sms: 'SMS', thu: 'Thư', ghi_chu: 'Ghi chú', web: 'Gửi yêu cầu', don: 'Đơn hàng', tien: 'Giao dịch' };
const DKH = 'https://thanh1990-ceo.github.io/lehoaithanh-website/khach-hang/', W = 'https://lehoaithanh.org/';
let K = [], L = {}, T = {}, cur = null, n = 40, loc = { ng: '', gd: '', q: '' };
const ngay = (d = 0) => { const x = new Date(); x.setDate(x.getDate() + d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}` };
const vn = s => s ? s.slice(0, 10).split('-').reverse().join('/') : '', luc = t => new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });
const tien = x => Number(x || 0).toLocaleString('vi-VN') + 'đ', mob = p => /^0[35789]\d{8}$/.test(p), dep = p => p.length === 10 ? p.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3') : p;
const lk = k => L[k.id] || [], co = (k, g) => lk(k).some(x => x.nguon === g || (g === 'khg' && x.nguon === 'khg_lead')), nghi = k => k.giai_doan === 'dung' || k.giai_doan === 'khong_hop';
const nguonTen = k => [...new Set(lk(k).map(x => NG[x.nguon]))];
const mau = g => ['quan_tam', 'bao_gia', 'da_chot'].includes(g) ? 'q' : ['khong_hop', 'dung'].includes(g) ? 'x' : '';
const goi = k => k.sdt[0], zalo = k => k.sdt.find(mob);
const dong = k => `<div class="k" data-id="${k.id}"><button class="o" data-mo><h3>${esc(k.ten)}</h3><small>${esc([nguonTen(k).join(', '), k.khu_vuc].filter(Boolean).join(' · '))}</small><span class="tt ${mau(k.giai_doan)}">${GD[k.giai_doan]}</span>${k.hen_lai && !nghi(k) ? ` <span class="m">Hẹn ${vn(k.hen_lai)}</span>` : ''}${k.viec_tiep ? `<small>Việc tiếp: ${esc(k.viec_tiep)}</small>` : ''}</button>${k.giai_doan !== 'dung' && goi(k) ? `<a class="ic g" data-bam="goi" href="tel:${goi(k)}" aria-label="Gọi ${esc(k.ten)}"><svg><use href="#i-goi"/></svg></a>${zalo(k) ? `<a class="ic z" data-bam="zalo" href="https://zalo.me/${zalo(k)}" target="_blank" rel="noopener" aria-label="Zalo ${esc(k.ten)}">Zalo</a>` : '<span></span>'}` : '<span></span><span></span>'}</div>`;

const webMoi = () => K.filter(k => lk(k).some(x => (x.nguon === 'web' || x.nguon === 'khg_lead') && x.gd === 'moi'));
const den = () => K.filter(k => k.hen_lai && k.hen_lai <= ngay() && !nghi(k)).sort((a, b) => a.hen_lai < b.hen_lai ? -1 : 1);
const nong = () => K.filter(k => ['trao_doi', 'quan_tam', 'bao_gia'].includes(k.giai_doan) && !k.hen_lai).sort((a, b) => (b.giai_doan === 'bao_gia') - (a.giai_doan === 'bao_gia') || (b.giai_doan === 'quan_tam') - (a.giai_doan === 'quan_tam'));
const khoi = (t, A, trong) => `<h2>${t} (${A.length})</h2>${A.slice(0, 20).map(dong).join('') || `<p class="m">${trong}</p>`}${A.length > 20 ? `<p class="m">Còn ${A.length - 20} khách nữa, xem ở mục Khách.</p>` : ''}`;
const veNay = () => {
  const v = T.viec || { x: 0, t: 0 }, w = webMoi(), d = den(), h = nong();
  $('v-nay').innerHTML = `${T.loi ? `<div class="bao">Có ${T.loi} lần nối dữ liệu bị lỗi trong 7 ngày qua. Bấm Nối lại dữ liệu ở mục Các app.</div>` : ''}
<div class="so"><button data-loc="gd"><b>${T.lien_he || 0}</b>lượt liên hệ hôm nay</button><button data-loc="quan_tam"><b>${K.filter(k => ['quan_tam', 'bao_gia'].includes(k.giai_doan)).length}</b>khách quan tâm, đã báo giá</button><button data-loc="da_chot"><b>${K.filter(k => k.giai_doan === 'da_chot').length}</b>khách đã chốt</button></div>
${khoi('Khách tự tìm đến, gọi trước', w, 'Chưa có khách nào mới gửi yêu cầu trên web.')}
${khoi('Đến hẹn', d, 'Hôm nay không có khách nào đến hẹn.')}
<div class="go"><b>Tìm khách mới hôm nay: ${v.x} / ${v.t}</b><div class="pg"><i style="width:${v.t ? v.x / v.t * 100 : 0}%"></i></div><a class="nut" href="${DKH}" target="_blank" rel="noopener">Làm tiếp trong Data Khách Hàng</a></div>
${khoi('Đang trao đổi mà chưa hẹn ngày', h, 'Khách nào đang trao đổi cũng đã có ngày hẹn.')}`;
};
const locDS = () => { const q = kd(loc.q).trim(), so = q.replace(/[\s.]/g, ''); return K.filter(k => (!loc.ng || co(k, loc.ng)) && (!loc.gd || k.giai_doan === loc.gd) && (!q || kd([k.ten, k.nguoi, k.khu_vuc, k.dia_chi, k.email, k.viec_tiep, ...lk(k).flatMap(x => [x.ten, x.nhan, x.ghi_chu])].join(' ')).includes(q) || (/^\d{3,}$/.test(so) && k.sdt.some(p => p.includes(so))))) };
const veLoc = () => {
  const A = ['data', 'web', 'trung_ga', 'kenh', 'bds', 'khg', 'crm'].map(g => [g, K.filter(k => co(k, g)).length]).filter(x => x[1]);
  $('lng').innerHTML = [['', K.length], ...A].map(([g, c]) => `<button data-ng="${g}" aria-pressed="${loc.ng === g}">${g ? NG[g] : 'Tất cả'} (${c})</button>`).join('');
  $('lgd').innerHTML = '<option value="">Mọi giai đoạn</option>' + Object.entries(GD).map(([g, t]) => `<option value="${g}"${loc.gd === g ? ' selected' : ''}>${t} (${K.filter(k => k.giai_doan === g && (!loc.ng || co(k, loc.ng))).length})</option>`).join('');
};
const veDS = () => { const A = locDS(); $('dem').textContent = `${A.length} khách`; $('ds').innerHTML = A.slice(0, n).map(dong).join('') || '<p>Không có khách nào khớp. Thử bỏ bớt bộ lọc.</p>'; $('xem').hidden = A.length <= n };
const veApp = () => {
  const c = g => K.filter(k => co(k, g)).length, a = (t, m, h, s) => `<div class="app"><div><h3>${t}</h3><small>${m}</small>${s ? `<small><b>${s}</b></small>` : ''}</div><a href="${h}"${h.startsWith('http') ? ' target="_blank" rel="noopener"' : ''} aria-label="Mở ${t}">Mở</a></div>`, x = T.trung || {}, y = T.kenh || {}, z = T.bds || {};
  $('v-app').innerHTML = `<h2>Bán hàng</h2>${a('Data Khách Hàng', `${c('data')} khách. Gọi, nhắn khách mới mỗi ngày.`, DKH)}${a('Trang bán trứng gà', `${c('trung_ga')} khách trứng gà. Khách gửi form trên trang sẽ vào CRM.`, W + 'trung-ga/', `Tháng này: ${x.don || 0} đơn, bán ${tien(x.ban)}, đã thu ${tien(x.thu)}`)}${a('Quản Lý Kênh', `${c('kenh')} khách xây kênh.`, 'https://quan-ly-kenh-lht.netlify.app', `Đang chạy ${y.kh || 0} khách, phí ${tien(y.phi)} mỗi tháng`)}${a('CRM bất động sản', `${c('bds')} khách. Tin đăng, tài sản, tài chính.`, W + 'crm.html', `Tháng này: ${z.gd || 0} giao dịch, thu ${tien(z.thu)}`)}
<h2>Vận tải KHG</h2><div class="app"><div><h3>Khách hàng vận tải</h3><small>${c('khg')} khách, nằm ngay trong CRM này.</small></div><button data-khg>Mở</button></div>
<h2>Dữ liệu</h2><p class="m">App nào có khách mới hoặc đổi trạng thái, CRM tự cập nhật. Chỉ cần nối lại khi thấy báo lỗi.</p><div class="r"><button data-nl>Nối lại dữ liệu</button></div>`;
};

const moCT = async (k, giu) => {
  cur = k; const d = $('ct'), coApp = g => co(k, g), them = k.giai_doan === 'dung' ? [] : [['data', 'Data Khách Hàng'], ['trung_ga', 'Trứng gà'], ['kenh', 'Quản Lý Kênh']].filter(x => !coApp(x[0]));
  d.innerHTML = `<div class="d"><div class="top"><div><h2 tabindex="-1" autofocus style="outline:0">${esc(k.ten)}</h2><small>${esc([k.nguoi, k.sdt.map(dep).join(', '), k.khu_vuc].filter(Boolean).join(' · '))}</small>${k.dia_chi ? `<small>${esc(k.dia_chi)}</small>` : ''}</div><button data-dong>Đóng</button></div>
${k.giai_doan === 'dung' ? '<div class="note" style="margin:0">Khách đã yêu cầu đừng liên hệ. CRM ẩn nút gọi và nhắn.</div>' : goi(k) ? `<div class="act"><a href="tel:${goi(k)}"><svg><use href="#i-goi"/></svg>Gọi</a>${zalo(k) ? `<a class="zl" href="https://zalo.me/${zalo(k)}" target="_blank" rel="noopener"><svg><use href="#i-zalo"/></svg>Zalo</a>` : ''}<button data-sua><svg><use href="#i-thu"/></svg>Sửa</button></div>` : '<button data-sua>Thêm số điện thoại, sửa thông tin</button>'}
<form id="fg" class="go" style="margin:0;display:grid;gap:10px"><b>Ghi lần liên hệ</b><div class="r"><label>Cách liên hệ<select id="g-k"><option value="">Chưa chọn</option>${['goi', 'zalo', 'gap', 'email', 'ghi_chu'].map(x => `<option value="${x}">${KENH[x]}</option>`).join('')}</select></label><label>Giai đoạn<select id="g-g">${Object.entries(GD).map(([g, t]) => `<option value="${g}"${g === k.giai_doan ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div><label>Khách nói gì<textarea id="g-n" rows="2" maxlength="1000"></textarea></label><div class="r"><label>Hẹn lại ngày<input id="g-h" type="date" value="${k.hen_lai || ''}"></label><label>Việc tiếp theo<input id="g-v" maxlength="200" value="${esc(k.viec_tiep)}" placeholder="Ví dụ: gửi báo giá"></label></div><p class="err" role="alert"></p><button class="p">Lưu</button></form>
<div><h3>Đang có trong</h3>${lk(k).map(x => `<span class="ng">${esc(NG[x.nguon])}${x.nhan && x.nhan !== NG[x.nguon] ? ': ' + esc(x.nhan) : ''}${x.ten !== k.ten ? ` (${esc(x.ten)})` : ''}</span>`).join('')}</div>
${them.length ? `<label>Đưa khách sang app<select id="c-a"><option value="">Chọn app</option>${them.map(x => x[0] === 'data' ? (T.nhom || []).map(m => `<option value="data|${esc(m)}">Data Khách Hàng: ${esc(m)}</option>`).join('') : `<option value="${x[0]}|">${x[1]}</option>`).join('')}</select></label>` : ''}
<div><h3>Lịch sử</h3><div id="ls" class="kq" style="margin-top:8px"><p class="m">Đang tải...</p></div></div></div>`;
  if (!d.open) d.showModal(); if (!giu) d.scrollTop = 0;
  $('fg').onsubmit = async e => { e.preventDefault(); const p = { kenh: $('g-k').value, noi_dung: $('g-n').value.trim(), hen: $('g-h').value || null, viec: $('g-v').value.trim() }, er = $('fg').querySelector('.err'); if ($('g-g').value !== k.giai_doan) p.gd = $('g-g').value; if (p.noi_dung && !p.kenh) p.kenh = 'ghi_chu'; const { error } = await sb.rpc('crm_ghi', { p_id: k.id, p }); if (error) return er.textContent = 'Chưa lưu được: ' + error.message; await tai1(k.id); toast('Đã lưu') };
  if ($('c-a')) $('c-a').onchange = async e => { const [a, m] = e.target.value.split('|'); if (!a) return; e.target.disabled = true; const { error } = await sb.rpc('crm_chuyen', { p_id: k.id, p_app: a, p_nhom: m || null }); if (error) { e.target.disabled = false; e.target.value = ''; return toast(error.message) } await tai1(k.id); toast('Đã đưa sang ' + NG[a]) };
  const { data } = await sb.rpc('crm_ho_so', { p_id: k.id }); if (cur !== k || !$('ls')) return;
  $('ls').innerHTML = (data || []).map(x => `<p class="hs"><b>${KENH[x.k] || esc(x.k)}</b> <span class="m">${luc(x.at)} · ${esc(NG[x.ng])}</span><br>${esc(x.nd)}</p>`).join('') || '<p class="m">Chưa có lần liên hệ nào.</p>';
};
const moSua = k => {
  const d = $('sua'), F = [['ten', 'Tên khách hoặc công ty'], ['sdt', 'Số điện thoại', 'tel'], ['nguoi', 'Người liên hệ'], ['khu_vuc', 'Khu vực'], ['dia_chi', 'Địa chỉ'], ['email', 'Email', 'email']], g = f => k ? f === 'sdt' ? k.sdt.join(', ') : k[f] : '';
  d.innerHTML = `<form class="d"><div class="top"><h2>${k ? 'Sửa thông tin' : 'Thêm khách'}</h2><button type="button" data-dong>Đóng</button></div>${F.map(([f, t, y]) => `<label>${t}<input id="s-${f}" type="${y || 'text'}" value="${esc(g(f))}"${f === 'ten' ? ' required' : ''}></label>`).join('')}<p class="err" role="alert"></p><button class="p">Lưu khách</button></form>`;
  d.onclick = e => { if (e.target.closest('[data-dong]')) d.close() };
  d.querySelector('form').onsubmit = async e => { e.preventDefault(); const p = {}; F.forEach(([f]) => p[f] = $('s-' + f).value.trim()); const { data, error } = await sb.rpc('crm_luu', { p_id: k?.id ?? null, p }); if (error) return d.querySelector('.err').textContent = 'Chưa lưu được: ' + error.message; d.close(); await tai1(data.id); toast(data.trung ? 'Số này đã có trong CRM, mở hồ sơ cũ' : 'Đã lưu khách') };
  d.showModal(); d.scrollTop = 0;
};

const het = async (t, o) => { const A = []; for (let i = 0; ; i += 1000) { let q = sb.from(t).select('*'); if (t === 'crm_khach') q = q.is('archived_at', null); o.forEach(c => q = q.order(c)); const { data, error } = await q.range(i, i + 999); if (error) throw error; A.push(...data); if (data.length < 1000) return A } };
const ve = () => { veNay(); veLoc(); veDS(); veApp() };
const nhom = A => { L = {}; A.forEach(x => (L[x.khach_id] = L[x.khach_id] || []).push(x)) };
const tai = async () => {
  try { const [a, b, c] = await Promise.all([het('crm_khach', ['id']), het('crm_lien_ket', ['nguon', 'ref']), sb.rpc('crm_tong_quan')]); if (c.error) throw c.error; K = a; nhom(b); T = c.data }
  catch (e) { $('cho').hidden = false; $('cho').innerHTML = `${esc(/quyền/.test(e.message) ? e.message : 'Không tải được dữ liệu. Kiểm tra mạng rồi mở lại app.')}`; return false }
  const lan1 = $('cho').hidden === false; $('cho').hidden = true; goc.querySelector('nav').hidden = false; ve(); if (lan1) di('nay'); return true;
};
const tai1 = async id => {
  const [a, b, c] = await Promise.all([sb.from('crm_khach').select('*').eq('id', id), sb.from('crm_lien_ket').select('*').eq('khach_id', id), sb.rpc('crm_tong_quan')]); const k = a.data?.[0]; if (!k) return tai();
  const i = K.findIndex(x => x.id === id); i < 0 ? K.push(k) : K[i] = k; L[id] = b.data || []; if (c.data) T = c.data; ve(); await moCT(k, true);
};
const di = v => { ['nay', 'khach', 'app'].forEach(x => $('v-' + x).hidden = x !== v); goc.querySelectorAll('nav [data-v]').forEach(b => b.dataset.v === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')) };
goc.querySelector('nav').onclick = e => { const b = e.target.closest('button'); if (b) b.id === 'them' ? moSua(null) : di(b.dataset.v) };
goc.querySelector('main').addEventListener('click', async e => {
  const h = e.target.closest('[data-bam]'); if (h) { const k = K.find(x => x.id == h.closest('.k').dataset.id); setTimeout(() => { moCT(k); $('g-k').value = h.dataset.bam }, 400); return }
  const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
  if ('mo' in s) return moCT(K.find(x => x.id == b.closest('.k').dataset.id));
  if (s.loc && s.loc !== 'gd') { loc = { ng: '', gd: s.loc, q: '' }; $('q').value = ''; n = 40; veLoc(); veDS(); return di('khach') }
  if ('ng' in s) { loc.ng = s.ng; n = 40; veLoc(); return veDS() }
  if ('nl' in s) { b.disabled = true; const { error } = await sb.rpc('crm_nap_lai'); toast(error ? 'Chưa nối lại được, thử lại nhé.' : 'Đã nối lại dữ liệu'); return tai() }
  if ('khg' in s) return go('customers');
});
$('ct').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('dong' in b.dataset) $('ct').close(); if ('sua' in b.dataset) moSua(cur) });
$('ct').addEventListener('click', e => { const a = e.target.closest('.act a'); if (a) $('g-k').value = a.classList.contains('zl') ? 'zalo' : 'goi' });
$('q').oninput = e => { loc.q = e.target.value; n = 40; veDS() }; $('lgd').onchange = e => { loc.gd = e.target.value; n = 40; veDS() }; $('xem').onclick = () => { n += 60; veDS() };
tai();
return { lamMoi: () => { if (!goc.querySelector('dialog[open]')) tai() } };
};
let nay = null, hop = null;
window.KHGTong = { ve(m, x) { m.innerHTML = '<h2>Khách chung mọi app</h2><p class="sub">Mỗi khách một hồ sơ, gộp theo số điện thoại từ các app bán hàng.</p>'; hop = document.createElement('div'); m.append(hop); const goc = hop.attachShadow({ mode: 'open' }); goc.innerHTML = KHUNG; nay = dung(goc, x) } };
document.addEventListener('visibilitychange', () => { if (!document.hidden && nay && hop.isConnected) nay.lamMoi() });
})();
