{
const sb = supabase.createClient('https://kbpcmifwplbtggfcnfrx.supabase.co', 'sb_publishable_buS_4Iky59zQlMME9dn2NQ_1FqIwlVt');
const T = 'lht_suat_an', $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const kd = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const ic = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const TT = ['Chưa liên hệ', 'Đã liên hệ', 'Đã kết bạn', 'Đang trao đổi', 'Quan tâm', 'Đã chốt', 'Bỏ qua', 'Không phù hợp', 'Đừng liên hệ'];
const KENH = { goi: 'Gọi điện', zalo: 'Zalo', mess: 'Messenger', sms: 'Tin nhắn SMS', email: 'Email', thu: 'Gửi thư', gap: 'Gặp trực tiếp', ghi_chu: 'Ghi chú', khac: 'Đã liên hệ' };
const BD = ['Thủ Dầu Một', 'Thuận An', 'Dĩ An', 'Tân Uyên', 'Bến Cát', 'Bàu Bàng'];
const LOAI = { tin: 'Tin Zalo, SMS', goi: 'Câu nói khi gọi', email: 'Email', thu: 'Thư giấy' };
const ZALO_NGAY = 30;
const THU_TU = ['Trứng Gà', 'Xây Dựng Kênh Online', 'Mua Bán Cho Thuê Xe Ô Tô', 'Nông Hải Sản Quê', 'Kho Xưởng', 'Vận Chuyển'];
const BUOC = { '': 'Bất kỳ lúc nào', dau: 'Lần đầu', khong_nghe: 'Khách không nghe máy', nhac: 'Hỏi lại', chot: 'Sau khi chốt' };
let D = [], L = [], M = [], H = {}, KH = [], V = [], YC = [], NV = [], NL = [], WL = [], viecNay = false, uid = null, cur = null, loc = { dv: '', pl: '', kv: '', tt: '#moi', q: '' }, n = 40, phien = null, tm;

const toast = (m, lui) => { const t = $('toast'); t.textContent = m; if (lui) { const b = document.createElement('button'); b.textContent = 'Hoàn tác'; b.onclick = () => { b.disabled = true; lui() }; t.append(b) } try { t.hidePopover(); t.showPopover() } catch (e) {} clearTimeout(tm); tm = setTimeout(() => { try { t.hidePopover() } catch (e) {} }, lui ? 6000 : 2600) };
const mob = p => /^0[35789]\d{8}$/.test(p), norm = p => p.replace(/\D/g, '').replace(/^84(?=\d{9,10}$)/, '0');
const dep = p => p.length === 10 ? p.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3') : p.length === 11 ? p.replace(/(\d{4})(\d{3})(\d{4})/, '$1 $2 $3') : p;
const phones = t => [...new Set(t.split(/[\n,;\/]+/).map(norm).filter(p => p.length >= 8 && p.length <= 11))];
const sv = r => r.nhom.split(',').map(x => x.trim()).filter(Boolean);
const ngay = (d = 0) => { const x = new Date(); x.setDate(x.getDate() + d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}` };
const vn = s => s ? s.slice(0, 10).split('-').reverse().join('/') : '';
const homNay = t => new Date(t).toDateString() === new Date().toDateString();
const luc = t => new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });
const dc = r => [/^(Không ghi|Chi nhánh)/.test(r.dia_chi) ? '' : r.dia_chi, r.khu_vuc === 'Chưa rõ' ? '' : r.khu_vuc, BD.includes(r.khu_vuc) ? 'Bình Dương' : ''].filter(Boolean).join(', ');
const coDC = r => r.dia_chi && !/^(Không ghi|Chi nhánh)/.test(r.dia_chi);
const web = r => { const w = r.website.replace(/^https?:\/\//, ''); return /^[\w.-]+\.[a-z]{2,}(\/\S*)?$/i.test(w) ? w : '' };
const copy = async (t, m) => { try { await navigator.clipboard.writeText(t); toast(m); return true } catch (e) { toast('Máy chặn copy. Hãy giữ vào chữ để copy.'); return false } };
const dong = r => r.trang_thai === 'Đừng liên hệ';
const fb = r => (r.website.match(/facebook\.com\/(?!people\/|profile\.php)([\w.-]+)/i) || [])[1] || '';
const loaiKH = r => r.phan_loai || sv(r).join(', ');
const dsLoai = () => [...new Set([...demDV().map(x => x[0]), ...D.map(r => r.phan_loai).filter(Boolean)])];
const mauCho = (loai, r) => { const h = m => !m.nhom ? 2 : m.nhom === r.phan_loai ? 0 : sv(r).includes(m.nhom) ? 1 : 9; return M.filter(m => m.loai === loai && h(m) < 9).sort((a, b) => h(a) - h(b) || a.id - b.id) };
const mauTT = t => ['Quan tâm', 'Đã chốt'].includes(t) ? 'q' : ['Bỏ qua', 'Không phù hợp', 'Đừng liên hệ'].includes(t) ? 'x' : '';
// Pháp nhân: mỗi dịch vụ nhân danh một công ty hoặc cá nhân. Lưu ở lht_ho_so.phap_nhan = { ds: [...], gan: { 'Nhóm': id, 'Nhóm › Loại': id } }.
const PN = () => H.phap_nhan?.ds || [], GAN = () => H.phap_nhan?.gan || {}, tenPN = p => p.goi || p.ten;
const pnCua = r => { const g = GAN(), n = sv(r), id = [...n.map(x => g[x + ' › ' + r.phan_loai]), ...n.map(x => g[x])].find(x => x && PN().some(p => p.id === x)); return PN().find(p => p.id === id) || null };
const PN_O = { mst: 'mã số thuế', dia_chi: 'địa chỉ', sdt: 'số điện thoại', email: 'email' };
const thieuPN = p => Object.keys(PN_O).filter(k => !p[k] && !(p.loai === 'ca_nhan' && k === 'mst')).map(k => PN_O[k]);
const toiLa = p => p ? { ten: p.nguoi || H.ten, cong_ty: p.loai === 'ca_nhan' ? '' : p.ten, goi: tenPN(p), sdt: p.sdt || H.sdt, email: p.email || H.email, dia_chi: p.dia_chi, mst: p.mst, ca: p.loai === 'ca_nhan' } : PN().length ? { ten: H.ten, sdt: H.sdt, email: H.email } : { ten: H.ten, cong_ty: H.cong_ty, goi: H.cong_ty, sdt: H.sdt, email: H.email, dia_chi: H.dia_chi };
const chuaDien = { toi: 'tên của bạn', cong_ty: 'tên công ty bạn', cung_cap: 'dịch vụ của bạn', sdt_toi: 'số của bạn', email_toi: 'email của bạn', dia_chi_toi: 'địa chỉ của bạn', mst: 'mã số thuế của bạn' };
// p: pháp nhân đang nhân danh. du: dùng tên đầy đủ (email, thư). Nhân danh cá nhân thì bỏ cụm "bên {cong_ty}".
const dien = (s, r, p = pnCua(r), du = false) => {
  const t = toiLa(p); s = String(s ?? ''); if (t.ca) s = s.replace(/,?\s*(?:bên|ở|đến từ|từ|tại|thuộc|đại diện)\s+\{cong_ty\}/gi, '').replace(/^[ \t]*\{cong_ty\}[ \t]*(?:\n|$)/gm, '').trimEnd();
  const m = { khach: r.ten.replace(/\s*\(.*\)$/, ''), nguoi: r.nguoi_lien_he || 'anh/chị', dich_vu: loaiKH(r).toLowerCase(), khu_vuc: r.khu_vuc === 'Chưa rõ' ? 'khu vực mình' : r.khu_vuc, toi: t.ten, cong_ty: t.ca ? t.ten : du ? t.cong_ty : t.goi, cung_cap: KH.find(k => k.chao && sv(r).includes(goc(k)) && (!k.pl?.length || k.pl.includes(r.phan_loai)))?.chao || H.cung_cap, sdt_toi: t.sdt, email_toi: t.email, dia_chi_toi: t.dia_chi, mst: t.mst };
  return s.replace(/\{(\w+)\}/g, (a, k) => k in m ? (m[k] || `[${chuaDien[k] || k}]`) : a);
};
const luuPN = async (ds, gan) => { const { data, error } = await sb.from('lht_ho_so').upsert({ user_id: uid, ten: H.ten, phap_nhan: { ds, gan } }).select(); if (error || !data?.length) { toast('Chưa lưu được, thử lại nhé.'); return false } H = data[0]; return true };
// Nhập trước hoặc bổ sung sau: chỉ tên là bắt buộc.
const moPN = (p, xong) => {
  const d = hop(p ? 'Sửa pháp nhân' : 'Thêm pháp nhân', `<p class="m" style="margin:0">Chỉ cần tên là lưu được. Phần còn thiếu bổ sung sau.</p><label>Loại<select id="pn-loai"><option value="cong_ty">Công ty</option><option value="ca_nhan"${p?.loai === 'ca_nhan' ? ' selected' : ''}>Cá nhân</option></select></label>${[['ten', 'Tên đầy đủ (dùng trong email, thư)'], ['goi', 'Tên gọi ngắn (dùng trong tin nhắn, cuộc gọi)'], ['nguoi', 'Người đứng tên liên hệ'], ['sdt', 'Số điện thoại'], ['email', 'Email'], ['dia_chi', 'Địa chỉ'], ['mst', 'Mã số thuế']].map(([f, t]) => `<label>${t}<input id="pn-${f}" value="${esc(p ? p[f] : f === 'nguoi' ? H.ten : '')}"${f === 'ten' ? ' required' : ''} maxlength="200"></label>`).join('')}<button class="p">Lưu pháp nhân</button>${p ? '<button type="button" data-xoapn>Xóa pháp nhân này</button>' : ''}`);
  const dong2 = async (ds, gan, m) => { if (!await luuPN(ds, gan)) return; d.close(); ve(); toast(m); xong?.() };
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('dong' in b.dataset) return d.close(); if ('xoapn' in b.dataset && confirm(`Xóa "${tenPN(p)}"? Các dịch vụ đang gắn sẽ chưa có pháp nhân.`)) dong2(PN().filter(x => x.id !== p.id), Object.fromEntries(Object.entries(GAN()).filter(x => x[1] !== p.id)), 'Đã xóa pháp nhân') };
  d.querySelector('form').onsubmit = e => { e.preventDefault(); const v = { id: p?.id || 'pn' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), loai: $('pn-loai').value }; ['ten', 'goi', 'nguoi', 'sdt', 'email', 'dia_chi', 'mst'].forEach(f => v[f] = $('pn-' + f).value.trim()); if (!v.ten) return toast('Nhập tên pháp nhân trước nhé.'); dong2(p ? PN().map(x => x.id === p.id ? v : x) : [...PN(), v], GAN(), 'Đã lưu pháp nhân') };
};
const chonPN = (id, trong) => `<option value="">${trong}</option>` + PN().map(p => `<option value="${esc(p.id)}"${p.id === id ? ' selected' : ''}>${esc(tenPN(p))}</option>`).join('');
const vePN = () => {
  const G = GAN(), P = {}; D.forEach(r => { if (r.phan_loai) sv(r).forEach(n => (P[n] ||= new Set()).add(r.phan_loai)) });
  return `<h2 id="pn" style="scroll-margin-top:76px">Pháp nhân theo dịch vụ</h2><p class="m">Mỗi dịch vụ dùng tên công ty hoặc cá nhân riêng. App tự điền đúng thông tin khi nhắn, gọi, email và gửi thư.</p>${PN().map(p => { const t = thieuPN(p), dv = Object.keys(G).filter(k => G[k] === p.id); return `<div class="nv"><p><b>${esc(tenPN(p))}</b><small>${p.loai === 'ca_nhan' ? 'Cá nhân' : esc(p.ten)}</small><small>${dv.length ? 'Dùng cho: ' + esc(dv.join('; ')) : 'Chưa gắn dịch vụ nào'}</small>${t.length ? `<small><b>Còn thiếu: ${t.join(', ')}</b></small>` : ''}</p><button class="w" data-pn="${esc(p.id)}">${t.length ? 'Bổ sung thông tin' : 'Sửa'}</button></div>` }).join('')}<button class="w${PN().length ? '' : ' p'}" data-pn="" style="margin-top:10px">Thêm pháp nhân</button>
${PN().length ? `<h3 style="margin-top:20px">Dịch vụ nào dùng pháp nhân nào</h3>${demDV().map(([n]) => { const L2 = [...(P[n] || [])]; return `<div class="nv"><label>${esc(n)}<select data-gan="${esc(n)}">${chonPN(G[n], 'Chưa chọn')}</select></label>${L2.length > 1 ? `<details${L2.some(l => G[n + ' › ' + l]) ? ' open' : ''}><summary style="min-height:44px;cursor:pointer;padding-top:10px">Chọn riêng từng loại khách</summary>${L2.map(l => `<label style="margin-top:8px">${esc(l)}<select data-gan="${esc(n + ' › ' + l)}">${chonPN(G[n + ' › ' + l], 'Theo nhóm')}</select></label>`).join('')}</details>` : ''}</div>` }).join('')}` : ''}`;
};
const save = async (r, v) => { v.updated_at = new Date().toISOString(); const { data, error } = await sb.from(T).update(v).eq('id', r.id).select(); if (error || !data?.length) { toast('Chưa lưu được. Kiểm tra mạng rồi thử lại.'); return false } Object.assign(r, data[0]); return true };
const demHN = k => L.filter(x => homNay(x.created_at) && (k ? x.kenh === k : x.kenh !== 'ghi_chu')).length;
const daBam = r => !!(r.da_bam_at || r.so_lan);
const danhDau = async (r, k) => {
  const moi = { da_bam_at: new Date().toISOString(), kenh_bam: k }; Object.assign(r, moi); V.forEach(v => { if (v.khach_id === r.id && v.trang_thai === 'cho') { v.trang_thai = 'xong'; v.vua = true } });
  await Promise.all([sb.from(T).update(moi).eq('id', r.id).select('id').then(x => x), sb.from('lht_viec').update({ trang_thai: 'xong' }).eq('khach_id', r.id).eq('ngay', ngay()).eq('trang_thai', 'cho').select('id').then(x => x)]);
};
const boDau = async r => {
  if (!await save(r, r.so_lan ? { kenh_bam: '' } : { kenh_bam: '', da_bam_at: null })) return;
  const v = V.find(x => x.khach_id === r.id && x.vua); if (v) { v.trang_thai = 'cho'; v.vua = false; await sb.from('lht_viec').update({ trang_thai: 'cho' }).eq('id', v.id).select('id') }
};
const den = () => D.filter(r => r.hen_lai && r.hen_lai <= ngay() && !dong(r) && r.trang_thai !== 'Không phù hợp').sort((a, b) => a.hen_lai < b.hen_lai ? -1 : 1);

// ---- nút nhanh V, X, C ----
const NUT = { V: ['Đã liên hệ', 'v'], X: ['Bỏ qua', 'x'], C: ['Chưa liên hệ', 'c'] };
const nutNao = r => r.trang_thai === 'Bỏ qua' ? 'X' : r.trang_thai === 'Chưa liên hệ' && !daBam(r) ? 'C' : ['Chưa liên hệ', 'Đã liên hệ', 'Đã kết bạn'].includes(r.trang_thai) ? 'V' : '';
const nutNhanh = r => dong(r) ? '' : `<div class="vxc">${Object.entries(NUT).map(([k, [t, c]]) => `<button class="${c}" data-nut="${k}" aria-pressed="${nutNao(r) === k}"><b>${k}</b>${t}</button>`).join('')}</div>`;
const dat = async (r, nut, kenh = 'khac', so = '') => {
  const { data, error } = await sb.rpc('lht_dat', { p_id: r.id, p_nut: nut, p_kenh: kenh, p_so: so || '' }); if (error || !data) { toast('Chưa lưu được. Kiểm tra mạng rồi bấm lại.'); return false }
  Object.assign(r, data.r); if (data.l) L.unshift(data.l); if (nut === 'C') L = L.filter(x => !(x.khach_id === r.id && homNay(x.created_at) && ['Đã liên hệ (bấm V)', 'Đã nhắn, app tự ghi'].includes(x.ket_qua)));
  V.forEach(v => { if (v.khach_id === r.id) { if (nut === 'C') v.trang_thai = 'cho'; else if (v.trang_thai === 'cho') v.trang_thai = nut === 'V' ? 'xong' : 'bo' } }); return true;
};
const bamNut = async (r, nut) => { const cu = nutNao(r); if (cu === nut) return toast('Khách đang ở trạng thái này rồi.'); if (nut === 'C' && ['Quan tâm', 'Đã chốt', 'Đang trao đổi'].includes(r.trang_thai) && !confirm(`Khách đang là "${r.trang_thai}". Chuyển về Chưa liên hệ?`)) return false; if (!await dat(r, nut)) return false; ve(); toast(`${r.ten}: ${nut === 'V' ? 'đã liên hệ, nhắc lại ngày ' + vn(r.hen_lai) : nut === 'X' ? 'bỏ qua' : 'chưa liên hệ'}`, cu ? async () => { if (await dat(r, cu)) { ve(); toast('Đã hoàn tác') } } : null); return true };

// ---- danh sách ----
const dongKhach = r => `<div class="k" data-id="${r.id}"><button class="o"><h3>${esc(r.ten)}</h3><small>${esc([loaiKH(r), r.khu_vuc].join(' · '))}</small><span class="tt ${mauTT(r.trang_thai)}">${esc(r.trang_thai)}</span>${r.hen_lai && !dong(r) ? ` <span class="m">Hẹn ${vn(r.hen_lai)}</span>` : ''}</button>${r.sdt.length && !dong(r) ? `<button class="ic g" data-k="goi" aria-label="Gọi ${esc(r.ten)}">${ic('goi')}</button>${r.sdt.some(mob) ? `<button class="ic z" data-k="zalo" aria-label="Nhắn Zalo ${esc(r.ten)}">Zalo</button>` : '<span></span>'}` : '<span></span><span></span>'}${nutNhanh(r)}</div>`;
const locDS = (f = loc) => { const q = kd(f.q).trim(), d = q.replace(/[\s.]/g, ''); return D.filter(r => (!f.dv || sv(r).includes(f.dv)) && (!f.pl || r.phan_loai === f.pl) && (!f.kv || r.khu_vuc === f.kv) && (!f.tt || (f.tt === '#chuaso' ? !r.sdt.length : f.tt === '#email' ? r.email : f.tt === '#moi' ? q || (!daBam(r) && r.trang_thai === 'Chưa liên hệ') : f.tt === '#dabam' ? daBam(r) : r.trang_thai === f.tt)) && (!q || kd([r.ten, r.nhom, r.phan_loai, r.khu_vuc, r.dia_chi, r.ghi_chu, r.nguoi_lien_he, r.email].join(' ')).includes(q) || (/^\d{3,}$/.test(d) && r.sdt.some(p => p.includes(d))))) };
const demDV = () => { const c = {}; D.forEach(r => sv(r).forEach(x => c[x] = (c[x] || 0) + 1)); const u = x => { const i = THU_TU.indexOf(x); return i < 0 ? 99 : i }; return Object.entries(c).sort((a, b) => u(a[0]) - u(b[0]) || a[0].localeCompare(b[0], 'vi')) };
const dsKV = () => [...new Set([...BD, ...D.map(r => r.khu_vuc)])];
const veLoc = () => {
  $('dv').innerHTML = [['', D.length], ...demDV()].map(([x, c]) => `<button data-dv="${esc(x)}" aria-pressed="${loc.dv === x}">${esc(x || 'Tất cả')} (${c})</button>`).join('');
  const P = {}; if (loc.dv) D.forEach(r => { if (r.phan_loai && sv(r).includes(loc.dv)) P[r.phan_loai] = (P[r.phan_loai] || 0) + 1 }); const K = Object.entries(P);
  $('pl').hidden = K.length < 2; $('pl').innerHTML = K.length < 2 ? '' : `<option value="">Mọi phân loại</option>` + K.map(([x, c]) => `<option value="${esc(x)}"${x === loc.pl ? ' selected' : ''}>${esc(x)} (${c})</option>`).join('');
  $('kv').innerHTML = '<option value="">Mọi khu vực</option>' + dsKV().map(x => `<option${x === loc.kv ? ' selected' : ''}>${esc(x)}</option>`).join('');
  $('ttl').innerHTML = `<option value="#moi"${loc.tt === '#moi' ? ' selected' : ''}>Chưa liên hệ</option><option value="#dabam"${loc.tt === '#dabam' ? ' selected' : ''}>Đã từng liên hệ</option><option value=""${loc.tt === '' ? ' selected' : ''}>Mọi trạng thái</option>` + TT.slice(1).map(x => `<option${x === loc.tt ? ' selected' : ''}>${x}</option>`).join('') + `<option value="#email"${loc.tt === '#email' ? ' selected' : ''}>Có email</option><option value="#chuaso"${loc.tt === '#chuaso' ? ' selected' : ''}>Chưa có số</option>`;
};
const veDS = () => { const R = locDS(); $('dem').textContent = `${R.length} khách`; $('ds').innerHTML = R.slice(0, n).map(dongKhach).join('') || '<p>Không có khách nào khớp. Thử bỏ bớt bộ lọc.</p>'; $('xem').hidden = R.length <= n };

// ---- giục chào khách ----
const VAPID = 'BJwkjUre0aD3d2-z5MU_GQjm1kS-TlU6EuuZwI6ok04sR3wrAb3M5aTchz7zaDSFY7-nCAjtoknO1BgTPuvSozc';
const cai = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, iph = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
const coPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
let mayBat = false, hoan = 0;
const dangKy = async () => { const g = await navigator.serviceWorker.ready; let s = await g.pushManager.getSubscription(); if (!s) { const p = VAPID.replace(/-/g, '+').replace(/_/g, '/') + '='; s = await g.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(atob(p), c => c.charCodeAt(0)) }) } const { error } = await sb.rpc('lht_push_luu', { p: s.toJSON() }); if (error) throw error; mayBat = true };
const batNhac = async () => {
  if (!coPush()) return toast(iph() && !cai() ? 'iPhone: mở bằng Safari, bấm Chia sẻ, chọn Thêm vào MH chính, rồi mở app từ màn hình chính và bật lại.' : 'Trình duyệt này không nhận được thông báo. Hãy mở bằng Chrome.');
  const q = await Notification.requestPermission(); if (q !== 'granted') return toast('Máy đang chặn thông báo. Vào Cài đặt của máy, mục Thông báo, cho phép app này.');
  try { await dangKy(); await sb.rpc('lht_push_thu'); toast('Đã bật. Máy sẽ hiện một thông báo thử.') } catch (e) { toast('Chưa bật được, thử lại nhé.') } veNay();
};
// Chuông và giọng nói "Làm việc đi". Chỉ phát được khi app đang mở; app đóng thì máy dùng tiếng thông báo của máy.
let ac = null, keuLuc = 0;
const coKeu = () => { try { return localStorage.getItem('dk_chuong') !== '0' } catch (e) { return true } };
const moTieng = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume() } catch (e) {} };
const moGiong = () => { try { if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u) } } catch (e) {} };
addEventListener('pointerup', moTieng); addEventListener('pointerup', moGiong, { once: true });
const gioChuong = t => [[1, .5, 1.8], [2, .28, 1.3], [3, .16, .8], [4.2, .1, .5]].forEach(([k, v, dai]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880 * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .6, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + dai); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dai) });
const noi = cau => { try { const S = window.speechSynthesis; if (!S) return; S.cancel(); const u = new SpeechSynthesisUtterance(cau), g = S.getVoices().find(v => /^vi/i.test(v.lang)); u.lang = 'vi-VN'; if (g) u.voice = g; u.rate = .95; S.speak(u) } catch (e) {} };
const keu = thu => {
  if (!thu && (!coKeu() || Date.now() - keuLuc < 9e4)) return; keuLuc = Date.now(); moTieng();
  try { [0, .55, 1.1].forEach(x => gioChuong(ac.currentTime + .05 + x)) } catch (e) {}
  setTimeout(() => noi('Làm việc đi! Đến giờ chào khách rồi. Làm việc đi!'), 1900);
};
let gioKeu = new Date().getHours();
setInterval(() => { const h = new Date().getHours(); if (h === gioKeu) return; gioKeu = h; if (uid && h >= 7 && h <= 21) keu() }, 15e3);
const theChuong = () => `<div class="go"><b>Chuông và giọng nói "Làm việc đi"</b><p class="m" style="margin:4px 0 10px">Kêu mỗi giờ khi app đang mở. App đã đóng thì máy báo bằng tiếng thông báo của máy.</p><div class="r"><button data-nghe>Nghe thử</button><button data-chuong aria-pressed="${coKeu()}">${coKeu() ? 'Đang bật' : 'Đang tắt'}</button></div></div>`;
const theNhac = () => theNhac0() + theChuong();
const theNhac0 = () => mayBat ? '<p class="m" style="margin-top:20px"><b>Đang bật nhắc mỗi giờ,</b> từ 7h đến 21h hằng ngày.</p>' : `<div class="go" style="border:2px solid var(--red)"><b>Nhắc tìm khách mới mỗi giờ</b><p class="m" style="margin:4px 0 10px">Từ 7h đến 21h hằng ngày. Bật một lần là chạy mãi.</p><button class="p w" data-bn>Bật nhắc mỗi giờ</button></div>`;
const moiBat = () => {
  if (mayBat || document.querySelector('dialog[open]')) return false; const c = iph() && !cai();
  const d = hop('Bật nhắc tìm khách mỗi giờ', c ? '<p style="margin:0">iPhone chỉ cho nhắc khi app nằm trên màn hình chính:</p><ol style="margin:0;padding-left:22px"><li>Mở link này bằng Safari</li><li>Bấm nút Chia sẻ, chọn Thêm vào MH chính</li><li>Mở app từ biểu tượng mới, bấm Bật nhắc</li></ol><button type="button" class="p" data-dong>Tôi hiểu</button>' : '<p style="margin:0">Từ 7h đến 21h hằng ngày, mỗi giờ máy báo một lần để bạn tập trung tìm khách mới. Bấm nút dưới rồi chọn Cho phép.</p><button type="button" class="p" data-bat>Bật nhắc mỗi giờ</button>');
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return; d.close(); if ('bat' in b.dataset) batNhac() }; return true;
};
const veWeb = () => WL.length ? `<h2>Khách tự tìm đến, gọi trước (${WL.length})</h2>${WL.map(w => { const p = norm(w.phone || ''); return `<div class="nv tre" data-wl="${esc(w.id)}"><p><b>${esc(w.name)}</b><small>${dep(esc(p))} · ${luc(w.created_at)}</small></p><p class="m">${esc([w.listing_title, w.message].filter(Boolean).join('. '))}</p><div class="r"><button class="p" data-wg>Gọi</button>${mob(p) ? '<button class="b" data-wz>Zalo</button>' : ''}<button data-wx>Đã liên hệ, lưu khách</button></div></div>` }).join('')}` : '';
const xuWeb = async (w, s) => {
  const p = norm(w.phone || ''); if ('wg' in s) return location.href = 'tel:' + p; if ('wz' in s) return window.open('https://zalo.me/' + p, '_blank');
  const cu = D.find(r => r.sdt.includes(p));
  if (cu) { if (!dong(cu) && !await save(cu, { trang_thai: cu.trang_thai === 'Đã chốt' ? 'Đã chốt' : 'Quan tâm', hen_lai: ngay(1) })) return }
  else { const { data, error } = await sb.from(T).insert({ ten: w.name, sdt: p ? [p] : [], nhom: w.collection === 'trung-ga' ? 'Trứng Gà' : 'Xây Dựng Kênh Online', nguon: 'Khách để lại số trên web', ghi_chu: [w.listing_title, w.message].filter(Boolean).join('. '), trang_thai: 'Quan tâm', hen_lai: ngay(1), da_bam_at: new Date().toISOString() }).select(); if (error) return toast('Chưa lưu được, thử lại nhé.'); D.push(data[0]) }
  await sb.from('web_leads').update({ status: 'added' }).eq('id', w.id).select('id'); WL = WL.filter(x => x !== w); ve(); toast('Đã lưu khách. Mai app nhắc hỏi lại.');
};
const viecTiep = () => { const h = new Date().getHours(), N = nhanhNay().filter(o => o.x < o.t && (o.kenh !== 'goi' || (h >= 8 && h < 17))); return chonNhanh(N, h) };
const giuc = () => {
  const h = new Date().getHours(), o = viecTiep(), dn = den(); if (h < 7 || h >= 21 || Date.now() < hoan || document.querySelector('dialog[open]') || (!o && !dn.length)) return false;
  const r = o ? D.find(x => x.id === V.find(v => v.nhom === o.nhom && v.trang_thai === 'cho')?.khach_id) : dn[0]; if (!r) return false; const tr = nhacMo().filter(v => tre(v) > 0).length;
  const d = hop(o ? 'Chào khách tiếp theo ngay' : 'Đến lúc hỏi thăm khách cũ', `<div><h3 style="font-size:20px">${esc(r.ten)}</h3><small>${esc([loaiKH(r), r.khu_vuc].join(' · '))}</small></div><p style="margin:0">Hôm nay đã chào <b>${demHN()}</b> khách, còn <b>${o ? o.t - o.x : dn.length}</b> khách ${o ? 'nhánh ' + esc(o.nhanh) : 'đến hẹn'}.${tr ? ` Bạn cũng đang trễ ${tr} việc khác.` : ''}</p><button type="button" class="p" data-lam>Chào ngay</button><button type="button" data-hoan>Tôi bận, 15 phút nữa</button>`);
  keu(); d.querySelector('.top [data-dong]').remove(); d.oncancel = e => { hoan = Date.now() + 9e5 };
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return; d.close(); if ('lam' in b.dataset) { hoan = Date.now() + 3e5; lamNgay(o) } else { hoan = Date.now() + 9e5; toast('Được. 15 phút nữa app hỏi lại.') } }; return true;
};
const lamNgay = o => { if (o) return lamViec(o.nhom); phien = den().map(r => r.id); viecNay = false; if (phien.length) tiep(); else { phien = null; toast('Hôm nay không còn khách nào chờ.') } };
const moLink = u => { const k = new URL(u, location.href).searchParams.get('lam'); if (!k) return false; history.replaceState(null, '', location.pathname); if (document.querySelector('dialog[open]')) return true; if (k === 'tim') { di('khach'); return true } di('nay'); if (k === 'web' && WL.length) return true; lamNgay(k === 'hen' ? null : viecTiep()); return true };
const kiemPush = async () => { try { if (coPush() && Notification.permission === 'granted') { const g = await navigator.serviceWorker.ready; if (await g.pushManager.getSubscription()) { mayBat = true; veNay(); dangKy().catch(() => {}) } } } catch (e) {} };
setInterval(() => { if (!document.hidden && uid && D.length && !$('v-nay').hidden) giuc() }, 6e4);
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', async e => { if (e.data?.type === 'chuong') return uid && keu(); if (e.data?.type === 'mo' && D.length) { await taiWeb(); veNay(); moLink(e.data.url) } });
const taiWeb = async () => { const { data } = await sb.from('web_leads').select('*').eq('status', 'new').order('created_at', { ascending: false }).limit(20); WL = data || [] };

// ---- hôm nay ----
const veNay = () => {
  const x = demHN(), g = H.muc_tieu || 20, d = den(), h = new Date().getHours(), moi = D.filter(r => r.trang_thai === 'Chưa liên hệ' && !daBam(r) && r.sdt.length), cho = D.filter(r => r.kenh_bam && !dong(r)), zl = demHN('zalo');
  $('v-nay').innerHTML = `${!PN().length ? `<div class="note"><b>Làm một lần trước khi bắt đầu:</b> nhập công ty hoặc cá nhân đại diện cho từng dịch vụ để app tự điền vào tin nhắn, email và thư.<button class="p w" data-hs style="margin-top:10px">Nhập pháp nhân</button></div>` : ''}
${veWeb()}
${mayBat ? '' : theNhac()}
${veViec()}
${veNhac()}
${mayBat ? theNhac() : ''}
<div class="go"><span class="m">Đã tiếp cận hôm nay</span><div class="big">${x} / ${g}</div><div class="pg"><i style="width:${Math.min(100, x / g * 100)}%"></i></div>
<div class="r"><select id="p-dv" aria-label="Dịch vụ cần tiếp cận"><option value="">Mọi dịch vụ</option>${demDV().map(([a]) => `<option${loc.dv === a ? ' selected' : ''}>${esc(a)}</option>`).join('')}</select><select id="p-kv" aria-label="Khu vực cần tiếp cận"><option value="">Mọi khu vực</option>${dsKV().map(a => `<option${loc.kv === a ? ' selected' : ''}>${esc(a)}</option>`).join('')}</select></div>
<button class="w" data-bd style="margin-top:10px">Tự chọn, lần lượt từng khách</button><small style="margin-top:8px">Còn ${moi.length} khách chưa bấm lần nào. App đưa từng người, xong tự chuyển người tiếp theo.</small></div>
${h < 8 || h >= 17 ? '<div class="note">Ngoài giờ 8h đến 17h: không gọi điện quảng cáo. Lúc này nên soạn email, thư hoặc xem lại khách đã hẹn.</div>' : ''}
${zl >= ZALO_NGAY ? `<div class="note">Hôm nay đã mở Zalo ${zl} lượt. Nên dừng Zalo, chuyển sang gọi hoặc email để tránh bị Zalo khóa tạm.</div>` : ''}
${cho.length ? `<h2>Đã bấm, chưa ghi kết quả (${cho.length})</h2>${cho.slice(0, 20).map(r => `<div class="nv" data-cho="${r.id}"><p><b>${esc(r.ten)}</b><small>${KENH[r.kenh_bam] || ''} · ${luc(r.da_bam_at)}</small></p><button class="w" data-gk>Ghi kết quả</button></div>`).join('')}` : ''}
<h2>Cần chăm lại (${d.length})</h2>${d.slice(0, 30).map(dongKhach).join('') || '<p class="m">Chưa có khách nào đến hẹn. Sau mỗi lần liên hệ, app tự đặt ngày nhắc lại ở đây.</p>'}
<h2>Giao việc cho Claude</h2><p class="m">Mỗi sáng Claude tự tìm thêm khách cho nhóm sắp hết. Cần nhóm khác thì ghi ở đây. Ví dụ: tìm 20 trường mầm non tư thục ở Dĩ An, thêm vào nhóm Khách đặt quà Tết.</p><label>Yêu cầu<textarea id="yc" rows="3" maxlength="2000"></textarea></label><button class="w" data-yc style="margin-top:8px">Gửi yêu cầu</button>
${YC.map(y => `<p class="hs" style="margin-top:12px"><b>${{ cho: 'Đang chờ', xong: 'Đã làm', khong_lam_duoc: 'Chưa làm được' }[y.trang_thai]}</b> ${luc(y.created_at)}<br>${esc(y.noi_dung)}${y.ket_qua ? `<br><span class="m">${esc(y.ket_qua)}</span>` : ''}</p>`).join('')}`;
};
const goc = k => k.nhom_goc || k.nhom, laTrung = o => o.nhom.startsWith('Trứng Gà'), THU = ['', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
// Trứng gà đến giờ hoặc còn sót luôn làm trước, rồi tới nhánh đúng giờ, rồi nhánh trễ.
const chonNhanh = (A, h) => { const b = o => laTrung(o) && (o.gio ?? 0) <= h ? 0 : o.gio === h ? 1 : o.gio != null && o.gio < h ? 2 : laTrung(o) ? 3 : 4; return [...A].sort((x, y) => b(x) - b(y) || (x.gio ?? 99) - (y.gio ?? 99))[0] };
const lichNgay = w => KH.filter(k => k.so_luong > 0 && k.gio != null && (k.thu || [1, 2, 3, 4, 5, 6]).includes(w)).sort((a, b) => a.gio - b.gio);
const veMai = () => { let i = 1; while (new Date(Date.now() + i * 864e5).getDay() === 0) i++; const w = new Date(Date.now() + i * 864e5).getDay(), A = lichNgay(w); return A.length ? `<div class="go"><b>Lịch ${i === 1 ? 'ngày mai' : 'thứ Hai'}: ${A.reduce((a, k) => a + k.so_luong, 0)} khách</b>${A.map(k => `<div class="kg" style="background:#fff;border:1px solid var(--line);border-radius:10px"><b>${khung(k.gio)}</b><span><b>${esc(k.nhanh || k.nhom)}</b><small>${KENH[k.kenh]}</small></span><b>${k.so_luong}</b></div>`).join('')}<button class="w" data-kh style="margin-top:12px">Sửa khung giờ và nhánh</button></div>` : '' };
const khung = h => h == null ? 'Chưa đặt giờ' : `${h}h-${h + 1}h`;
const nhanhNay = () => { const N = {}; V.filter(v => v.trang_thai !== 'bo').forEach(v => { const k = KH.find(x => x.nhom === v.nhom) || {}; const o = N[v.nhom] = N[v.nhom] || { nhom: v.nhom, kenh: v.kenh, nhanh: k.nhanh || v.nhom, gio: k.gio ?? null, x: 0, t: 0 }; o.t++; if (v.trang_thai === 'xong') o.x++ }); return Object.values(N).sort((a, b) => (a.gio ?? 99) - (b.gio ?? 99)) };
const pnNhom = n => [...new Set(V.filter(v => v.nhom === n && v.trang_thai !== 'bo').map(v => D.find(r => r.id === v.khach_id)).filter(Boolean).map(r => { const p = pnCua(r); return p ? tenPN(p) : 'chưa chọn' }))].join(', ');
const veViec = () => {
  const N = nhanhNay(), h = new Date().getHours(), x = N.reduce((a, o) => a + o.x, 0), t = N.reduce((a, o) => a + o.t, 0), dn = den().length;
  if (h >= 18 && x >= t) return `${t ? `<div class="go"><span class="m">Hôm nay đã xong</span><div class="big">${x} khách</div></div>` : ''}${veMai()}`;
  if (!t) return `<div class="go"><b>Kế hoạch hôm nay</b><p class="m">${new Date().getDay() === 0 ? 'Chủ nhật nghỉ, app không giao khách.' : 'Chưa có khách nào được giao. Bấm Sửa khung giờ để đặt nhánh và số khách.'}</p><button class="w" data-kh>Sửa khung giờ và nhánh</button></div>`;
  const con = N.filter(o => o.x < o.t), nay = chonNhanh(con, h);
  return `<div class="go"><span class="m">Kế hoạch hôm nay</span><div class="big">${x} / ${t} khách</div><div class="pg"><i style="width:${x / t * 100}%"></i></div>
${nay ? `<button class="p w" data-gv="${esc(nay.nhom)}" style="margin-top:4px">${nay.gio === h ? 'Giờ này' : 'Làm tiếp'}: ${esc(nay.nhanh)}, còn ${nay.t - nay.x} khách</button>` : '<p style="margin:8px 0 0"><b>Xong hết các nhánh hôm nay.</b></p>'}
${N.map(o => `<button class="kg${o.gio === h ? ' nay' : ''}" data-gv="${esc(o.nhom)}"${o.x >= o.t ? ' disabled' : ''}><b>${khung(o.gio)}</b><span><b>${esc(o.nhanh)}</b><small>${esc(o.nhom)} · ${KENH[o.kenh]}</small>${PN().length ? `<small>Nhân danh: ${esc(pnNhom(o.nhom))}</small>` : ''}</span><b>${o.x >= o.t ? 'Xong' : `${o.x}/${o.t}`}</b></button>`).join('')}
${dn ? `<button class="kg${h === 16 ? ' nay' : ''}" data-cl><b>16h-17h</b><span><b>Chăm lại</b><small>Khách đến hẹn</small></span><b>${dn}</b></button>` : ''}
<button class="w" data-kh style="margin-top:12px">Sửa khung giờ và nhánh</button></div>`;
};
const taiViec = async () => { await sb.rpc('lht_tao_viec'); const { data } = await sb.from('lht_viec').select('*').eq('ngay', ngay()).order('id'); V = data || [] };
const lamViec = nh => { phien = V.filter(v => v.trang_thai === 'cho' && v.nhom === nh).map(v => v.khach_id); viecNay = true; tiep() };
const boViec = async r => { const v = V.find(x => x.khach_id === r.id && x.trang_thai === 'cho'); if (v) { const { error } = await sb.from('lht_viec').update({ trang_thai: 'bo' }).eq('id', v.id).select(); if (!error) v.trang_thai = 'bo' } };
const moKH = () => {
  const N = [...new Set([...KH.filter(k => D.some(r => sv(r).includes(goc(k)))), ...demDV().map(x => x[0]).filter(x => !KH.some(k => k.nhom === x)).map(x => ({ nhom: x, kenh: 'zalo', so_luong: 0, nhanh: '', chao: '', gio: null }))])].sort((a, b) => (a.gio ?? 99) - (b.gio ?? 99)), d = $('sua');
  d.innerHTML = `<form class="d"><div class="top"><h2 tabindex="-1" autofocus style="outline:0">Khung giờ và nhánh</h2><button type="button" data-dong>Đóng</button></div><p class="m" style="margin:0">Mỗi giờ một nhánh. App chỉ giao khách bạn chưa bấm lần nào, từ thứ Hai đến thứ Bảy. Đặt số khách bằng 0 để tắt.</p>${N.map((k, i) => `<div class="nv" style="margin:0"><p><b>Khách: ${esc(k.nhom)}</b>${k.thu && k.thu.length < 6 ? `<small>Chỉ làm ${k.thu.map(x => THU[x]).join(', ')}</small>` : ''}</p><label>Tên nhánh<input id="kn-${i}" value="${esc(k.nhanh)}" placeholder="Ví dụ: Trứng gà"></label><label style="margin-top:8px">Mình chào gì (tự điền vào tin)<input id="kc-${i}" value="${esc(k.chao)}" placeholder="Ví dụ: cung cấp trứng gà cho bếp ăn"></label><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:8px"><label>Giờ<select id="kg-${i}" style="padding-inline:8px"><option value="">Chưa đặt</option>${[7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map(h => `<option value="${h}"${k.gio === h ? ' selected' : ''}>${khung(h)}</option>`).join('')}</select></label><label>Kênh<select id="kk-${i}" style="padding-inline:8px">${['zalo', 'goi', 'email'].map(a => `<option value="${a}"${a === k.kenh ? ' selected' : ''}>${KENH[a]}</option>`).join('')}</select></label><label>Số khách<input id="ks-${i}" type="number" inputmode="numeric" min="0" max="30" value="${k.so_luong}"></label></div></div>`).join('')}<p class="err" role="alert"></p><button class="p">Lưu khung giờ</button></form>`;
  d.onclick = e => { if (e.target.closest('[data-dong]')) d.close() };
  d.querySelector('form').onsubmit = async e => {
    e.preventDefault(); const R = N.map((k, i) => ({ nhom: k.nhom, nhanh: $('kn-' + i).value.trim(), chao: $('kc-' + i).value.trim(), gio: $('kg-' + i).value === '' ? null : +$('kg-' + i).value, kenh: $('kk-' + i).value, so_luong: Math.min(30, Math.max(0, Math.round(+$('ks-' + i).value || 0))), updated_at: new Date().toISOString() })), er = d.querySelector('.err'), C = R.filter(x => x.so_luong);
    if (C.filter(x => x.kenh === 'zalo').reduce((a, x) => a + x.so_luong, 0) > ZALO_NGAY) return er.textContent = `Tổng Zalo tối đa ${ZALO_NGAY} khách mỗi ngày để tránh bị khóa tài khoản. Hãy chuyển bớt sang gọi hoặc email.`;
    const ng = x => KH.find(k => k.nhom === x.nhom)?.thu || [1, 2, 3, 4, 5, 6], tr = C.find((x, i) => x.gio != null && C.some((y, j) => j < i && y.gio === x.gio && ng(x).some(w => ng(y).includes(w)))); if (tr) return er.textContent = `Khung ${khung(tr.gio)} đang có hai nhánh. Mỗi giờ chỉ nên một nhánh.`;
    if (C.some(x => x.kenh === 'goi' && x.gio != null && (x.gio < 8 || x.gio > 16))) return er.textContent = 'Nhánh gọi điện chỉ đặt từ 8h đến 17h.';
    const { data, error } = await sb.from('lht_ke_hoach').upsert(R).select(); if (error) return er.textContent = 'Chưa lưu được, thử lại nhé.'; KH = data;
    const doi = V.filter(v => v.trang_thai === 'cho' && !KH.some(k => k.nhom === v.nhom && k.kenh === v.kenh && V.filter(y => y.nhom === v.nhom && y.trang_thai !== 'bo').length <= k.so_luong)).map(v => v.id);
    if (doi.length) await sb.from('lht_viec').delete().in('id', doi); await taiViec(); d.close(); veNay(); toast('Đã lưu khung giờ');
  };
  d.showModal(); d.scrollTop = 0;
};
// ---- nhắc việc, không cho trì hoãn ----
const LUA = 3, thu = s => new Date(s + 'T12:00:00').getDay();
const tre = v => Math.round((new Date(ngay() + 'T12:00:00') - new Date(v.han + 'T12:00:00')) / 864e5);
const nhacMo = () => NV.filter(v => v.trang_thai === 'cho').sort((a, b) => a.han < b.han ? -1 : a.han > b.han ? 1 : a.id - b.id);
const soNgay = d => d === ngay() ? demHN() : NL.find(x => x.ngay === d)?.so || 0;
const lamTruoc = () => { let i = -1; while (thu(ngay(i)) === 0) i--; return ngay(i) };
const chuoi = () => { let c = 0; for (let i = 0; i > -90; i--) { const d = ngay(i); if (thu(d) === 0) continue; if (soNgay(d) >= LUA) c++; else if (i !== 0) break } return c };
const canhBao = () => {
  if (new Date().getDay() === 0) return []; const h = new Date().getHours(), x = demHN(), con = V.filter(v => v.trang_thai === 'cho').length, A = [];
  if (NL.length && !soNgay(lamTruoc()) && !x) A.push('Ngày làm việc trước chưa liên hệ khách nào. Làm 3 khách ngay bây giờ để lấy lại nhịp.');
  else if (h >= 10 && !x) A.push(`Đã ${h} giờ mà chưa liên hệ khách nào. Làm khách đầu tiên ngay.`);
  const lo = nhanhNay().find(o => o.gio != null && o.gio < h && o.x < o.t); if (x && lo && h < 17) A.push(`Nhánh ${lo.nhanh} (${khung(lo.gio)}) còn ${lo.t - lo.x} khách chưa làm.`);
  else if (x && con) { if (h >= 17) A.push(`Còn ${con} khách của hôm nay chưa làm. Hết giờ gọi, nhưng vẫn nhắn Zalo và gửi email được.`); else if (h >= 14) A.push(`Còn ${con} khách, chỉ còn ${17 - h} giờ nữa là hết giờ gọi.`) }
  return A;
};
const dongNhac = v => { const t = tre(v); return `<div class="nv${t > 0 ? ' tre' : ''}" data-nv="${v.id}"><p><b>${esc(v.noi_dung)}</b><small>${t > 0 ? `Trễ ${t} ngày` : t === 0 ? 'Hạn hôm nay' : 'Hạn ' + vn(v.han)}${v.lap ? ' · lặp mỗi ngày' : ''}${v.so_lan_doi ? ` · đã dời ${v.so_lan_doi} lần` : ''}</small></p><div class="r"><button class="${t > 0 ? 'p' : ''}" data-nx>Đã làm xong</button>${t >= 0 ? '<button data-nd>Chưa làm được</button>' : ''}</div></div>` };
const veNhac = () => {
  const A = nhacMo(), gap = A.filter(v => tre(v) >= 0), sau = A.filter(v => tre(v) < 0), c = chuoi(), x = demHN();
  return `${canhBao().map(t => `<div class="bao" role="alert">${esc(t)}</div>`).join('')}
<h2>Việc phải làm hôm nay (${gap.length})</h2>${gap.map(dongNhac).join('') || '<p class="m">Không còn việc nào đến hạn.</p>'}
${sau.length ? `<details style="margin-top:10px"><summary style="min-height:44px;font-weight:600;cursor:pointer">Sắp tới (${sau.length})</summary>${sau.map(dongNhac).join('')}</details>` : ''}
<div class="r" style="margin-top:8px"><button data-nm>Thêm việc phải làm</button><button data-nan>Tôi đang nản</button></div>
<p class="m" style="margin-top:12px"><b>${c ? `Giữ nhịp ${c} ngày liền.` : 'Chưa có chuỗi ngày nào.'}</b> ${x >= LUA ? 'Hôm nay đã đạt.' : `Hôm nay cần thêm ${LUA - x} khách để ${c ? 'không đứt chuỗi' : 'bắt đầu chuỗi mới'}.`}</p>`;
};
const suaNhac = async (v, d) => { const { data, error } = await sb.from('lht_nhac').update(d).eq('id', v.id).select(); if (error || !data?.length) { toast('Chưa lưu được. Kiểm tra mạng rồi thử lại.'); return false } Object.assign(v, data[0]); return true };
const themNhac = async d => { const { data, error } = await sb.from('lht_nhac').insert(d).select(); if (error) { toast('Chưa lưu được, thử lại nhé.'); return false } NV.push(data[0]); return true };
const keTiep = () => { let i = 1; while (thu(ngay(i)) === 0) i++; return ngay(i) };
const xongNhac = async v => { const d = v.lap ? { han: keTiep(), lan_xong: v.lan_xong + 1, so_lan_doi: 0, xong_at: new Date().toISOString() } : { trang_thai: 'xong', lan_xong: 1, xong_at: new Date().toISOString() }; if (await suaNhac(v, d)) { veNay(); toast('Tốt. Đã xong một việc.') } };
const hop = (t, th) => { const d = $('sua'); d.innerHTML = `<form class="d"><div class="top"><h2 tabindex="-1" autofocus style="outline:0">${t}</h2><button type="button" data-dong>Đóng</button></div>${th}</form>`; d.onclick = e => { if (e.target.closest('[data-dong]')) d.close() }; if (!d.open) d.showModal(); d.scrollTop = 0; return d };
const themViec = () => {
  const d = hop('Thêm việc phải làm', `<label>Việc gì, ghi thật cụ thể<textarea id="nv-t" rows="2" maxlength="500" required placeholder="Gọi anh Minh công ty bao bì, xin số lượng"></textarea></label><label>Hạn<input id="nv-h" type="date" required min="${ngay()}" value="${ngay()}"></label><label>Lặp lại<select id="nv-l"><option value="">Một lần</option><option value="ngay">Mỗi ngày, trừ Chủ nhật</option></select></label><button class="p">Lưu việc</button>`);
  d.querySelector('form').onsubmit = async e => { e.preventDefault(); const t = $('nv-t').value.trim(); if (t && await themNhac({ noi_dung: t, han: $('nv-h').value, lap: $('nv-l').value })) { d.close(); veNay(); toast('Đã thêm việc') } };
};
const chuaLam = v => {
  const het = v.so_lan_doi >= 2;
  const d = hop('Vướng ở đâu?', `<p style="margin:0"><b>${esc(v.noi_dung)}</b></p>
<label>Bước nhỏ nhất làm được trong 10 phút<input id="nv-b" maxlength="500" placeholder="Ví dụ: gọi 1 nhà cung cấp"></label><button class="p" data-nho>Làm bước nhỏ này hôm nay</button>
${het ? '<div class="note" style="margin:0">Việc này đã dời 2 lần nên không dời thêm được. Hãy làm một bước nhỏ ở trên.</div>' : `<label>Lý do dời, ghi thật lòng<textarea id="nv-l" rows="2"></textarea></label><button data-doi>Dời sang ${vn(keTiep())} (còn ${2 - v.so_lan_doi} lần dời)</button>`}
<details><summary style="min-height:44px;cursor:pointer">Việc này không còn đúng nữa</summary><label>Vì sao bỏ (ít nhất 20 chữ cái)<textarea id="nv-x" rows="2"></textarea></label><button data-bo style="margin-top:8px">Bỏ việc này</button></details><p class="err" role="alert"></p>`);
  const er = t => d.querySelector('.err').textContent = t; d.querySelector('form').onsubmit = e => e.preventDefault();
  d.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return; const s = b.dataset; if ('dong' in s) return d.close();
    if ('nho' in s) { const t = $('nv-b').value.trim(); if (!t) return er('Ghi một bước nhỏ trước đã.'); if (await themNhac({ noi_dung: t, han: ngay() })) { d.close(); veNay(); toast('Làm ngay bước này nhé') } }
    if ('doi' in s) { const t = $('nv-l').value.trim(); if (t.length < 10) return er('Ghi rõ lý do hơn một chút.'); if (await suaNhac(v, { han: keTiep(), so_lan_doi: v.so_lan_doi + 1, ly_do: [v.ly_do, vn(ngay()) + ': ' + t].filter(Boolean).join('\n') })) { d.close(); veNay(); toast('Đã dời sang ' + vn(v.han)) } }
    if ('bo' in s) { const t = $('nv-x').value.trim(); if (t.length < 20) return er('Ghi rõ vì sao bỏ, ít nhất 20 chữ cái.'); if (await suaNhac(v, { trang_thai: 'bo', ly_do: [v.ly_do, 'Bỏ: ' + t].filter(Boolean).join('\n') })) { d.close(); veNay() } }
  };
};
const dangNan = () => {
  const x = NL.filter(n => n.ngay !== ngay()).reduce((a, n) => a + n.so, 0) + demHN(), q = D.filter(r => ['Quan tâm', 'Đã chốt'].includes(r.trang_thai)).length, xg = NV.filter(v => v.trang_thai === 'xong').length, c = V.filter(v => v.trang_thai === 'cho').length;
  const d = hop('Nản là chuyện bình thường', `<p style="margin:0">${x || xg ? `Bạn đã liên hệ <b>${x} lượt</b>, có <b>${q} khách quan tâm</b> và xong <b>${xg} việc</b>. Những việc đó không mất đi.` : 'Bạn chưa cần làm nhiều. Bắt đầu bằng một khách là đủ.'}</p><p style="margin:0">Khách từ chối món quà, không phải từ chối bạn. Hôm nay hạ mục tiêu xuống 3 khách. Xong 3 khách là được nghỉ mà vẫn giữ nhịp.</p><button type="button" class="p" data-ba>${c ? 'Làm 3 khách rồi nghỉ' : 'Quay lại làm tiếp'}</button><p class="m" style="margin:0">Nếu áp lực kéo dài nhiều ngày, hãy gọi cho một người bạn tin tưởng và kể thật.</p>`);
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return; d.close(); if ('ba' in b.dataset && c) { phien = V.filter(v => v.trang_thai === 'cho').slice(0, 3).map(v => v.khach_id); viecNay = true; tiep() } };
};
const chanCua = () => {
  const A = nhacMo().filter(v => tre(v) > 0); if (!A.length) return;
  const d = hop(`Bạn đang trễ ${A.length} việc`, `${A.slice(0, 3).map(v => `<p style="margin:0"><b>${esc(v.noi_dung)}</b><small>Trễ ${tre(v)} ngày</small></p>`).join('')}<p style="margin:0">Làm việc đầu tiên trước khi làm việc khác.</p><button type="button" class="p" data-dong>Xem và làm ngay</button>`);
  d.querySelector('.top [data-dong]').remove();
};
const batDau = () => { viecNay = false; const dv = $('p-dv').value, kv = $('p-kv').value, hop = r => (!dv || sv(r).includes(dv)) && (!kv || r.khu_vuc === kv); phien = D.filter(r => r.trang_thai === 'Chưa liên hệ' && !daBam(r) && r.sdt.length && hop(r)).map(r => r.id); if (!phien.length) { phien = null; return toast('Không còn khách nào cần liên hệ với lựa chọn này.') } tiep() };
const tiep = () => { while (phien?.length) { const id = phien.shift(), r = D.find(x => x.id === id); if (!r || dong(r)) continue; if (!viecNay) return moCT(r);
    const v = V.find(x => x.khach_id === id && x.trang_thai === 'cho'); if (!v) continue; const p = r.sdt.find(mob); $('ct').close(); cur = r;
    if (v.kenh === 'email' ? r.email : v.kenh === 'zalo' && p && demHN('zalo') < ZALO_NGAY) return moSo(r, v.kenh, p, v); return moCT(r) } phien = null; $('ct').close(); toast('Xong danh sách này.'); ve() };

// ---- chi tiết ----
const moCT = async r => {
  cur = r; const w = web(r), g = mauCho('goi', r), k = dong(r);
  $('ct').innerHTML = `<div class="d"><div class="top"><div><h2>${esc(r.ten)}</h2><small>${esc([sv(r).join(', '), r.phan_loai, dc(r) || r.dia_chi].filter(Boolean).join(' · '))}</small>${r.nguoi_lien_he ? `<small>Người liên hệ: <b>${esc(r.nguoi_lien_he)}</b></small>` : ''}${PN().length ? `<small>Mình nhân danh: <b>${esc(pnCua(r) ? tenPN(pnCua(r)) : 'chưa chọn, vào Kết quả để chọn')}</b></small>` : ''}</div><button data-dong>Đóng</button></div>
${r.sdt.length > 1 ? `<label>Số dùng để liên hệ<select id="so-dt">${r.sdt.map(p => `<option value="${esc(p)}">${dep(esc(p))}${mob(p) ? '' : ' (số bàn, tổng đài)'}</option>`).join('')}</select></label>` : r.sdt[0] ? `<b style="font-size:20px">${dep(esc(r.sdt[0]))}</b>` : '<div class="note">Chưa có số điện thoại. Bấm Sửa để thêm.</div>'}
${k ? '<div class="note">Khách đã yêu cầu dừng. App khóa các nút liên hệ. Muốn mở lại, đổi trạng thái bên dưới.</div>' : `<div class="act"><button class="g" data-k="goi">${ic('goi')}Gọi</button><button class="b" data-k="zalo">${ic('zalo')}Zalo</button><button data-k="sms">${ic('sms')}SMS</button><button data-k="email">${ic('email')}Email</button><button data-k="thu">${ic('thu')}Gửi thư</button><button data-k="gap">${ic('gap')}Chỉ đường</button>${fb(r) ? `<button data-k="mess">${ic('sms')}Messenger</button>` : ''}</div>`}
${phien ? `<button class="w" data-tiep>Bỏ qua, khách tiếp theo (còn ${phien.length})</button>` : ''}
${g.length && !k ? `<details><summary style="min-height:44px;font-weight:600;cursor:pointer">Câu nói gợi ý khi gọi</summary>${g.map(m => `<p><b>${esc(m.ten)}</b><br>${esc(dien(m.noi_dung, r)).replace(/\n/g, '<br>')}</p>`).join('')}</details>` : ''}
${r.ghi_chu ? `<p style="margin:0"><b>Ghi chú:</b> ${esc(r.ghi_chu)}</p>` : ''}
<b>Trạng thái</b><div class="sc" style="margin-block:-8px">${TT.map(t => `<button data-tt="${t}" aria-pressed="${t === r.trang_thai}">${t}</button>`).join('')}</div>
<b>Nhắc tôi chăm lại${r.hen_lai ? ': ' + vn(r.hen_lai) : ''}</b><div class="sc" style="margin-block:-8px">${[['Ngày mai', 1], ['3 ngày', 3], ['1 tuần', 7], ['1 tháng', 30]].map(([a, b]) => `<button data-hen="${b}">${a}</button>`).join('')}<input type="date" id="henngay" aria-label="Chọn ngày" min="${ngay()}" value="${r.hen_lai || ''}">${r.hen_lai ? '<button data-hen="x">Bỏ nhắc</button>' : ''}</div>
<label>Ghi nhanh (bấm micro trên bàn phím để nói)<textarea id="gn" rows="2"></textarea></label><button data-gn>Lưu ghi chú</button>
<label style="display:flex;align-items:center;gap:10px;min-height:44px"><input type="checkbox" id="dy" style="width:22px;min-height:22px;flex:none"${r.dong_y_at ? ' checked' : ''}><span>Khách đã đồng ý nhận thông tin${r.dong_y_at ? ' (' + vn(r.dong_y_at) + ')' : ''}</span></label>
<b>Đã liên hệ ${r.so_lan} lần</b><div id="ls" class="m">Đang tải...</div>
<div class="r"><button data-sua>Sửa thông tin</button><button data-vcf>Lưu danh bạ</button>${w ? `<button data-web>Mở website</button>` : ''}</div><small>Nguồn: ${esc(r.nguon || 'không ghi')}</small></div>`;
  if (!$('ct').open) $('ct').showModal(); $('ct').scrollTop = 0;
  const { data, error } = await sb.from('lht_lien_he').select('*').eq('khach_id', r.id).order('created_at', { ascending: false }).limit(20);
  if (cur === r && $('ls')) $('ls').innerHTML = error ? 'Chưa tải được lịch sử.' : data.map(x => `<p class="hs"><b>${KENH[x.kenh]}</b> ${luc(x.created_at)}<br>${esc([x.ket_qua, x.ghi_chu].filter(Boolean).join('. '))}</p>`).join('') || 'Chưa có lần nào.';
};
const soDT = r => ($('ct').open && cur === r && $('so-dt')?.value) || r.sdt.find(mob) || r.sdt[0];

// ---- hành động ----
const lam = (r, k) => {
  cur = r; if (dong(r)) return toast('Khách đã yêu cầu đừng liên hệ.');
  let p = soDT(r);
  if (['goi', 'zalo', 'sms'].includes(k)) { if (!p) return toast('Khách này chưa có số. Bấm Sửa để thêm.'); if (k !== 'goi' && !mob(p)) { p = r.sdt.find(mob); if (!p) return toast('Số bàn không dùng Zalo, SMS được. Hãy gọi.') } }
  if (k === 'goi') {
    const h = new Date().getHours(), l = L.find(x => x.khach_id === r.id && x.kenh === 'goi' && Date.now() - new Date(x.created_at) < 864e5);
    if ((h < 8 || h >= 17) && !confirm('Ngoài giờ gọi quảng cáo cho phép (8h đến 17h). Chỉ gọi nếu khách đã hẹn giờ này. Vẫn gọi?')) return;
    if (l && !confirm('Đã gọi khách này trong 24 giờ qua. Quy định chỉ cho gọi quảng cáo 1 cuộc mỗi 24 giờ. Vẫn gọi?')) return;
    danhDau(r, 'goi'); location.href = 'tel:' + p; return setTimeout(() => moKQ(r, 'goi', p), 600);
  }
  if (k === 'gap') { if (!coDC(r)) return toast('Khách này chưa có địa chỉ cụ thể.'); danhDau(r, 'gap'); window.open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(r.ten.replace(/\s*\(.*\)$/, '') + ', ' + dc(r)), '_blank'); return setTimeout(() => moKQ(r, 'gap', ''), 600) }
  if (k === 'zalo' && demHN('zalo') >= ZALO_NGAY && !confirm(`Hôm nay đã mở Zalo ${demHN('zalo')} lượt. Làm tiếp dễ bị Zalo khóa tạm. Vẫn mở?`)) return;
  moSo(r, k, p);
};
const CON_TRONG = /\[(tên|dịch vụ|số|email|địa chỉ|mã số thuế)[^\]]*bạn\]/;
const moSo = (r, k, p, v) => {
  const lo = k === 'email' ? 'email' : k === 'thu' ? 'thu' : 'tin', A = mauCho(lo, r), d = $('so');
  if (k === 'thu' && !coDC(r)) return toast('Khách này chưa có địa chỉ cụ thể. Bấm Sửa để thêm.');
  const bc = !r.so_lan ? 'dau' : r.trang_thai === 'Đã chốt' ? 'chot' : L.find(x => x.khach_id === r.id && x.kenh !== 'ghi_chu')?.ket_qua === 'Không nghe máy' ? 'khong_nghe' : 'nhac';
  v = v || V.find(x => x.khach_id === r.id && x.kenh === k && x.trang_thai === 'cho'); if (v?.noi_dung) A.unshift({ ten: 'Claude soạn riêng', noi_dung: v.noi_dung, tieu_de: v.tieu_de, buoc: bc });
  const i = Math.max(0, A.findIndex(m => m.buoc === bc));
  d.innerHTML = `<div class="d"><div class="top"><h2 tabindex="-1" autofocus style="outline:0">${KENH[k]}: ${esc(r.ten)}</h2><button data-dong>Đóng</button></div>
${k === 'email' ? `<label>Gửi tới<input id="s-em" type="email" inputmode="email" value="${esc(r.email)}" placeholder="Nhập email của khách"></label>` : k === 'thu' ? `<p style="margin:0"><b>Người nhận:</b> ${esc(r.nguoi_lien_he || r.ten)}, ${esc(dc(r))}</p>` : `<b>${k === 'mess' ? esc(fb(r)) : dep(p)}</b><small>${esc([loaiKH(r), r.khu_vuc, r.ghi_chu].filter(Boolean).join(' · '))}</small>`}
<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end"><label>Nhân danh<select id="s-pn"></select></label><button type="button" data-bs></button></div>
${A.length ? `<div class="sc" style="margin-block:-6px">${A.map((m, j) => `<button data-m="${j}" aria-pressed="${i === j}">${esc(m.ten)}</button>`).join('')}</div>` : '<p class="m">Chưa có mẫu. Vào mục Mẫu câu để tạo.</p>'}
${k === 'email' ? '<label>Tiêu đề<input id="s-td"></label>' : ''}<label>Nội dung, sửa thoải mái<textarea id="s-nd" rows="${k === 'zalo' || k === 'sms' ? 7 : 11}"></textarea></label>
<div class="note" id="s-thieu" style="margin:0" hidden>Chỗ trong ngoặc vuông là thông tin chưa nhập. Chọn pháp nhân hoặc bấm Bổ sung ở trên.</div>
${{ zalo: '<button class="b w" data-gui>Copy tin và mở Zalo</button><small>Zalo mở ra, bạn giữ vào ô nhập rồi bấm Dán.</small><button data-mo>Chỉ mở Zalo, không copy tin</button>', mess: '<button class="b w" data-gui>Copy tin và mở Messenger</button><small>Messenger mở ra, bạn giữ vào ô nhập rồi bấm Dán.</small>', sms: '<button class="p w" data-gui>Mở tin nhắn SMS</button><small>Nội dung đã điền sẵn, bạn chỉ bấm gửi.</small>', email: '<button class="p w" data-gui>Mở ứng dụng email</button><small>Người nhận, tiêu đề, nội dung đã điền sẵn.</small>', thu: '<button class="p w" data-gui>In thư và nhãn phong bì</button><div class="r"><button data-nn>Copy người nhận</button><button data-cs>Chia sẻ nội dung</button></div><small>Chưa có máy in: chia sẻ nội dung cho tiệm in, hoặc copy người nhận để tạo đơn trên app bưu điện.</small>' }[k]}${phien && viecNay ? `<button data-boqua>Bỏ qua khách này (còn ${phien.length})</button>` : ''}</div>`;
  let ph = pnCua(r), mj = i, da = ''; const du = k === 'email' || k === 'thu';
  const vePh = () => { $('s-pn').innerHTML = chonPN(ph?.id, 'Chưa chọn'); d.querySelector('[data-bs]').textContent = !ph ? 'Thêm mới' : thieuPN(ph).length ? 'Bổ sung' : 'Sửa' };
  const nap = j => { const m = A[j]; mj = j; if (m) { $('s-nd').value = da = dien(m.noi_dung, r, ph, du); if ($('s-td')) $('s-td').value = dien(m.tieu_de, r, ph, du); d.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === j)); tdThu = m.tieu_de } $('s-thieu').hidden = !CON_TRONG.test($('s-nd').value + ($('s-td')?.value || '')) };
  const doiPh = p => { if ($('s-nd').value !== da && !confirm('Đổi pháp nhân sẽ điền lại nội dung, phần bạn vừa sửa sẽ mất. Vẫn đổi?')) return vePh(); ph = p; vePh(); nap(mj) };
  vePh(); $('s-pn').onchange = e => doiPh(PN().find(p => p.id === e.target.value) || null);
  let tdThu = ''; nap(i);
  const xong = () => { d.close(); if (H.tu_ghi === false || !['zalo', 'mess', 'sms', 'email'].includes(k)) return setTimeout(() => moKQ(r, k, p || ''), 500); setTimeout(async () => { if (!await dat(r, 'V', k, p)) return moKQ(r, k, p || ''); ve(); if (phien) tiep(); else if ($('ct').open) moCT(r); toast(`${r.ten}: đã liên hệ`, async () => { if (await dat(r, 'C')) { ve(); toast('Đã chuyển về Chưa liên hệ') } }) }, 500) };
  d.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return; const nd = $('s-nd').value;
    if ('dong' in b.dataset) { if (viecNay) { phien = null; veNay() } return d.close() } if ('boqua' in b.dataset) { d.close(); await boViec(r); return tiep() } if (b.dataset.m) return nap(+b.dataset.m);
    if ('bs' in b.dataset) { const cu = PN().map(x => x.id); return moPN(ph, () => doiPh(ph ? PN().find(x => x.id === ph.id) || null : PN().find(x => !cu.includes(x.id)) || null)) }
    const nn = [r.nguoi_lien_he, r.ten, r.sdt[0], dc(r)].filter(Boolean).join('\n');
    if ('nn' in b.dataset) return copy(nn, 'Đã copy người nhận');
    if ('cs' in b.dataset) { if (navigator.share) { try { await navigator.share({ text: nd + '\n\nNgười nhận:\n' + nn }) } catch (x) { return } } else await copy(nd + '\n\nNgười nhận:\n' + nn, 'Đã copy nội dung và người nhận'); return xong() }
    if ('mo' in b.dataset) { danhDau(r, k); window.open('https://zalo.me/' + p, '_blank'); return xong() }
    if (!('gui' in b.dataset)) return;
    if (CON_TRONG.test(nd) && !confirm('Nội dung còn chỗ trong ngoặc vuông chưa điền. Vẫn gửi?')) return;
    if (k === 'zalo') { danhDau(r, k); const c = navigator.clipboard?.writeText(nd).then(() => toast('Đã copy tin. Sang Zalo bấm Dán.')).catch(() => toast('Máy chặn copy. Hãy tự copy nội dung.')); window.open('https://zalo.me/' + p, '_blank'); await c }
    if (k === 'mess') { danhDau(r, k); const c = navigator.clipboard?.writeText(nd).then(() => toast('Đã copy tin. Sang Messenger bấm Dán.')).catch(() => toast('Máy chặn copy. Hãy tự copy nội dung.')); window.open('https://m.me/' + fb(r), '_blank'); await c }
    if (k === 'sms') { const h = new Date().getHours(); if ((h < 7 || h >= 22) && !confirm('Ngoài giờ nhắn tin quảng cáo cho phép (7h đến 22h). Vẫn nhắn?')) return; danhDau(r, k); location.href = `sms:${p}?&body=${encodeURIComponent(nd)}` }
    if (k === 'email') { const em = $('s-em').value.trim(); if (!/^\S+@\S+\.\S+$/.test(em)) return toast('Nhập email của khách trước nhé.'); danhDau(r, k); location.href = `mailto:${encodeURIComponent(em).replace('%40', '@')}?subject=${encodeURIComponent($('s-td').value)}&body=${encodeURIComponent(nd.replace(/\n/g, '\r\n'))}`; if (em !== r.email) await save(r, { email: em }) }
    if (k === 'thu') { danhDau(r, k); $('in').innerHTML = `<p style="text-align:right">Ngày ${new Date().getDate()} tháng ${new Date().getMonth() + 1} năm ${new Date().getFullYear()}</p><h2 style="text-align:center;text-transform:uppercase">${esc(dien(tdThu, r, ph, true))}</h2><pre>${esc(nd)}</pre><p style="margin-top:14mm;text-align:right"><b>${esc(toiLa(ph).ten)}</b><br>${esc(toiLa(ph).cong_ty)}</p><div class="nh"><p>Người gửi: ${esc([toiLa(ph).ten, toiLa(ph).cong_ty, toiLa(ph).mst && 'MST ' + toiLa(ph).mst, toiLa(ph).sdt, toiLa(ph).dia_chi].filter(Boolean).join(', '))}</p><p><b>Người nhận:</b><br><pre>${esc(nn)}</pre></p></div>`; window.print() }
    xong();
  };
  d.showModal(); d.scrollTop = 0;
};

// ---- ghi kết quả ----
const KQ = {
  goi: [['Nghe máy, có quan tâm', 'Quan tâm', 2], ['Nghe máy, đang bận', null, 1], ['Không nghe máy', null, 2], ['Đang dùng bên khác', 'Đang trao đổi', 30], ['Không có nhu cầu', 'Không phù hợp', 0], ['Yêu cầu đừng gọi nữa', 'Đừng liên hệ', 0], ['Sai số, số không dùng', null, 0, 1]],
  zalo: [['Đã nhắn, đã gửi kết bạn', 'Đã kết bạn', 3], ['Khách trả lời, có quan tâm', 'Quan tâm', 2], ['Số không có Zalo', null, 1], ['Yêu cầu đừng nhắn nữa', 'Đừng liên hệ', 0]],
  mess: [['Đã nhắn', 'Đang trao đổi', 3], ['Khách trả lời, có quan tâm', 'Quan tâm', 2], ['Không nhắn được', null, 1], ['Yêu cầu đừng nhắn nữa', 'Đừng liên hệ', 0]], sms: [['Đã gửi', 'Đang trao đổi', 3]], email: [['Đã gửi', 'Đang trao đổi', 4]], thu: [['Đã gửi, đã in', 'Đang trao đổi', 7]],
  gap: [['Đã gặp, có quan tâm', 'Quan tâm', 2], ['Đã gặp, cần suy nghĩ', 'Đang trao đổi', 7], ['Đã chốt', 'Đã chốt', 30], ['Chưa gặp được', null, 2]]
};
const moKQ = (r, k, p) => {
  const d = $('kq'); d.innerHTML = `<div class="d"><h2 tabindex="-1" autofocus style="outline:0">${KENH[k]} ${esc(r.ten)}: kết quả thế nào?</h2><label>Ghi thêm nếu cần<textarea id="k-gc" rows="2"></textarea></label><div class="kq">${KQ[k].map((x, i) => `<button data-i="${i}">${x[0]}${x[2] ? ` <span class="m">nhắc lại sau ${x[2]} ngày</span>` : ''}</button>`).join('')}</div><button data-huy>Chưa liên hệ được, để lại danh sách</button></div>`;
  let ban = false;
  d.onclick = async e => {
    const b = e.target.closest('button'); if (!b || ban) return; if ('huy' in b.dataset) { d.close(); await boDau(r); veNay(); if (viecNay && phien && !$('ct').open) { phien = null; veNay() } return } const x = KQ[k][b.dataset.i]; if (!x) return; ban = true;
    const { data, error } = await sb.from('lht_lien_he').insert({ khach_id: r.id, kenh: k, ket_qua: x[0], ghi_chu: $('k-gc').value.trim(), so: p }).select();
    if (error) { ban = false; return toast('Chưa lưu được. Kiểm tra mạng rồi bấm lại.') }
    L.unshift(data[0]); V.forEach(y => { if (y.khach_id === r.id && y.trang_thai === 'cho') y.trang_thai = 'xong' }); const v = { hen_lai: x[2] ? ngay(x[2]) : null, kenh_bam: '' }; const giu = ['Đã chốt', 'Quan tâm'].includes(r.trang_thai) && ['Đang trao đổi', 'Đã kết bạn'].includes(x[1]);
    if (x[1] && !giu) v.trang_thai = x[1]; else if (!x[1] && r.trang_thai === 'Chưa liên hệ' && !x[3]) v.trang_thai = 'Đang trao đổi';
    if (k === 'zalo' && p && !r.da_tim.includes(p)) v.da_tim = [...r.da_tim, p];
    if (x[3]) { v.ghi_chu = [r.ghi_chu, 'Số sai: ' + p].filter(Boolean).join('. '); v.sdt = r.sdt.filter(y => y !== p); if (v.sdt.length) v.hen_lai = ngay() }
    const ok = await save(r, v); if (!ok) { ban = false; return } r.so_lan = Math.max(r.so_lan, 1);
    d.close(); ve(); toast(v.hen_lai ? 'Đã lưu. Nhắc lại ngày ' + vn(v.hen_lai) : 'Đã lưu'); if (phien) tiep(); else if ($('ct').open) moCT(r);
  };
  if (!d.open) d.showModal(); d.scrollTop = 0;
};

// ---- thêm, sửa ----
const F = [['ten', 'Tên khách hoặc công ty'], ['sdt', 'Số điện thoại (mỗi số một dòng)'], ['nguoi_lien_he', 'Người liên hệ, ví dụ: anh Minh'], ['nhom', 'Loại dịch vụ (gõ tên mới để tạo loại mới, nhiều loại cách nhau bằng dấu phẩy)'], ['phan_loai', 'Phân loại nhỏ, ví dụ: Trường dạy lái xe (bỏ trống cũng được)'], ['khu_vuc', 'Khu vực'], ['dia_chi', 'Địa chỉ'], ['email', 'Email'], ['website', 'Website'], ['nguon', 'Nguồn'], ['ghi_chu', 'Ghi chú']];
const moSua = r => {
  const d = $('sua'); d.innerHTML = `<form class="d"><div class="top"><h2>${r ? 'Sửa thông tin' : 'Thêm khách'}</h2><button type="button" data-dong>Đóng</button></div>
${F.map(([f, t]) => `<label>${t}${f === 'sdt' || f === 'ghi_chu' ? `<textarea id="e-${f}" rows="2"${f === 'sdt' ? ' inputmode="tel"' : ''}>${esc(r ? (f === 'sdt' ? r.sdt.join('\n') : r[f]) : '')}</textarea>` : `<input id="e-${f}" value="${esc(r ? r[f] : f === 'nhom' ? loc.dv : f === 'khu_vuc' ? loc.kv : '')}"${f === 'ten' ? ' required' : ''}${f === 'email' ? ' type="email"' : ''}${f === 'nhom' ? ' list="l-dv"' : f === 'khu_vuc' ? ' list="l-kv"' : ''}>`}</label>`).join('')}
<datalist id="l-dv">${demDV().map(([a]) => `<option value="${esc(a)}">`).join('')}</datalist><datalist id="l-kv">${dsKV().map(a => `<option value="${esc(a)}">`).join('')}</datalist>
<p class="err" role="alert"></p><button class="p">Lưu</button>${r ? '<button type="button" data-an>Ẩn khỏi danh sách</button>' : '<button type="button" data-nhieu>Dán nhiều khách từ Excel</button>'}</form>`;
  const er = m => d.querySelector('.err').textContent = m;
  d.onclick = async e => { const b = e.target.closest('button'); if (!b) return; if ('dong' in b.dataset) d.close(); if ('nhieu' in b.dataset) moNhieu(); if ('an' in b.dataset && confirm('Ẩn "' + r.ten + '" khỏi danh sách?') && await save(r, { archived_at: new Date().toISOString() })) { D = D.filter(x => x !== r); d.close(); $('ct').close(); ve() } };
  d.querySelector('form').onsubmit = async e => {
    e.preventDefault(); const v = {}; F.forEach(([f]) => v[f] = $('e-' + f).value.trim()); const raw = v.sdt; v.sdt = phones(raw); v.khu_vuc ||= 'Chưa rõ'; v.nhom ||= 'Chưa phân nhóm';
    if (raw && !v.sdt.length) return er('Số điện thoại chưa đúng, cần 8 đến 11 chữ số.');
    const tr = D.find(x => x !== r && x.sdt.some(p => v.sdt.includes(p) && !(r?.sdt || []).includes(p))); if (tr && !confirm(`Số này đã có ở "${tr.ten}". Vẫn lưu?`)) return;
    if (r) { if (!await save(r, v)) return er('Chưa lưu được, thử lại nhé.') } else { const { data, error } = await sb.from(T).insert(v).select(); if (error) return er('Chưa lưu được, thử lại nhé.'); D.unshift(data[0]) }
    d.close(); ve(); toast('Đã lưu'); if (r && $('ct').open) moCT(r);
  };
  if (!d.open) d.showModal(); d.scrollTop = 0;
};
const moNhieu = () => {
  const d = $('sua'); d.innerHTML = `<form class="d"><div class="top"><h2>Dán nhiều khách</h2><button type="button" data-dong>Đóng</button></div><label>Loại dịch vụ<input id="n-dv" required value="${esc(loc.dv)}"></label><label>Mỗi dòng: tên, số, khu vực, địa chỉ, email. Copy thẳng từ Excel hoặc ngăn cách bằng dấu |<textarea id="n-t" rows="9"></textarea></label><small>Số đã có trong danh bạ sẽ được bỏ qua.</small><p class="err" role="alert"></p><button class="p">Nhập vào danh bạ</button></form>`;
  d.onclick = e => { if (e.target.closest('[data-dong]')) d.close() };
  d.querySelector('form').onsubmit = async e => {
    e.preventDefault(); const have = new Set(D.flatMap(r => r.sdt)), R = []; let bo = 0;
    for (const l of $('n-t').value.split('\n')) { if (!l.trim()) continue; const [a, b = '', c = '', x = '', m = ''] = l.split(/[|\t]/).map(z => z.trim()), s = phones(b).filter(p => !have.has(p)); if (!a || !s.length) { bo++; continue } s.forEach(p => have.add(p)); R.push({ ten: a, sdt: s, khu_vuc: c || 'Chưa rõ', dia_chi: x, email: m, nguon: 'Tự nhập', nhom: $('n-dv').value.trim() }) }
    const er = d.querySelector('.err'); if (!R.length) return er.textContent = 'Không có dòng mới hợp lệ. Mỗi dòng cần tên và số chưa có trong danh bạ.';
    const { data, error } = await sb.from(T).insert(R).select(); if (error) return er.textContent = 'Chưa nhập được, thử lại nhé.';
    D.unshift(...data); d.close(); ve(); toast(`Đã thêm ${data.length} khách` + (bo ? `, bỏ qua ${bo} dòng` : ''));
  };
};
const luuVcf = async R => {
  const e = s => String(s).replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n'), A = R.filter(r => r.sdt.length && !dong(r)); if (!A.length) return toast('Không có số nào để lưu.');
  const t = A.map(r => `BEGIN:VCARD\r\nVERSION:3.0\r\nFN:${e('KH ' + r.ten)}\r\nN:${e('KH ' + r.ten)};;;;\r\nORG:${e(sv(r).join(' '))}\r\n${r.sdt.map(p => `TEL;TYPE=${mob(p) ? 'CELL' : 'WORK'}:${p}`).join('\r\n')}${r.email ? `\r\nEMAIL:${e(r.email)}` : ''}\r\nADR;TYPE=WORK:;;${e(dc(r))};;;;\r\nEND:VCARD`).join('\r\n');
  const f = new File([t], A.length > 1 ? 'khach-hang.vcf' : 'khach.vcf', { type: 'text/vcard' });
  if (navigator.canShare?.({ files: [f] }) && /iPhone|iPad/.test(navigator.userAgent)) { try { return await navigator.share({ files: [f] }) } catch (x) { return } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3); toast(`Đã tạo ${A.length} liên hệ. Mở tệp vừa tải để lưu vào danh bạ.`);
};

// ---- mẫu câu ----
const veMau = () => { $('v-mau').innerHTML = `<h2>Mẫu câu</h2><p class="m">App tự thay chữ trong ngoặc nhọn bằng tên khách, dịch vụ và thông tin của bạn.</p><button class="p w" data-mm>Tạo mẫu mới</button>${Object.entries(LOAI).map(([k, t]) => `<h2>${t}</h2>${M.filter(m => m.loai === k).map(m => `<div class="go" style="margin-top:8px"><h3>${esc(m.ten)}</h3><small>${esc(m.nhom || 'Mọi loại khách')} · ${BUOC[m.buoc]}</small><p class="m" style="white-space:pre-line">${esc(m.noi_dung)}</p><button data-ms="${m.id}">Sửa mẫu</button></div>`).join('') || '<p class="m">Chưa có mẫu.</p>'}`).join('')}` };
const moMau = m => {
  const d = $('sua'); d.innerHTML = `<form class="d"><div class="top"><h2>${m ? 'Sửa mẫu' : 'Tạo mẫu'}</h2><button type="button" data-dong>Đóng</button></div><label>Tên mẫu<input id="m-ten" required value="${esc(m?.ten)}"></label><label>Dùng cho<select id="m-loai">${Object.entries(LOAI).map(([k, t]) => `<option value="${k}"${m?.loai === k ? ' selected' : ''}>${t}</option>`).join('')}</select></label><label>Loại khách<select id="m-nhom"><option value="">Mọi loại khách</option>${[...new Set([...dsLoai(), ...(m?.nhom ? [m.nhom] : [])])].map(x => `<option${m?.nhom === x ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label><label>Dùng khi<select id="m-buoc">${Object.entries(BUOC).map(([k, t]) => `<option value="${k}"${(m?.buoc || '') === k ? ' selected' : ''}>${t}</option>`).join('')}</select></label><label>Tiêu đề (email, thư)<input id="m-td" value="${esc(m?.tieu_de)}"></label><label>Nội dung<textarea id="m-nd" rows="9" required>${esc(m?.noi_dung)}</textarea></label><b>Bấm để chèn</b><div class="r">${[['khach', 'Tên khách'], ['nguoi', 'Người liên hệ'], ['dich_vu', 'Dịch vụ của khách'], ['khu_vuc', 'Khu vực'], ['toi', 'Tên tôi'], ['cong_ty', 'Công ty tôi'], ['cung_cap', 'Tôi cung cấp'], ['email_toi', 'Email của tôi'], ['dia_chi_toi', 'Địa chỉ của tôi'], ['mst', 'Mã số thuế'], ['sdt_toi', 'Số của tôi']].map(([a, b]) => `<button type="button" data-ch="{${a}}">${b}</button>`).join('')}</div><p class="err" role="alert"></p><button class="p">Lưu mẫu</button>${m ? '<button type="button" data-xm>Bỏ mẫu này</button>' : ''}</form>`;
  const ghi = async v => { v.updated_at = new Date().toISOString(); const q = m ? sb.from('lht_mau_tin').update(v).eq('id', m.id) : sb.from('lht_mau_tin').insert(v); const { data, error } = await q.select(); if (error || !data?.length) { d.querySelector('.err').textContent = 'Chưa lưu được, thử lại nhé.'; return } if (v.archived_at) M = M.filter(x => x !== m); else if (m) Object.assign(m, data[0]); else M.push(data[0]); d.close(); veMau(); toast('Đã lưu') };
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('dong' in b.dataset) d.close(); if (b.dataset.ch) { const t = $('m-nd'); t.setRangeText(b.dataset.ch, t.selectionStart, t.selectionEnd, 'end'); t.focus() } if ('xm' in b.dataset && confirm('Bỏ mẫu "' + m.ten + '"?')) ghi({ archived_at: new Date().toISOString() }) };
  d.querySelector('form').onsubmit = e => { e.preventDefault(); ghi({ ten: $('m-ten').value.trim(), loai: $('m-loai').value, nhom: $('m-nhom').value, buoc: $('m-buoc').value, tieu_de: $('m-td').value.trim(), noi_dung: $('m-nd').value.trim() }) };
  d.showModal(); d.scrollTop = 0;
};

// ---- kết quả, hồ sơ ----
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), laApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone; let ip = null;
const veToi = () => {
  const W = L.filter(x => x.kenh !== 'ghi_chu' && Date.now() - new Date(x.created_at) < 7 * 864e5), mx = Math.max(1, ...Object.keys(KENH).map(k => W.filter(x => x.kenh === k).length)), tm2 = Math.max(1, ...TT.map(t => D.filter(r => r.trang_thai === t).length)), o = (a, c, m) => `<div class="bx"><span>${a}</span><div class="pg"><i style="width:${c / m * 100}%"></i></div><b>${c}</b></div>`;
  $('v-toi').innerHTML = `<h2>7 ngày qua: ${W.length} lượt tiếp cận</h2>${['goi', 'zalo', 'mess', 'sms', 'email', 'thu', 'gap'].map(k => o(KENH[k], W.filter(x => x.kenh === k).length, mx)).join('')}
<h2>Khách theo trạng thái</h2>${TT.map(t => o(t, D.filter(r => r.trang_thai === t).length, tm2)).join('')}
${vePN()}
<h2 id="hs">Thông tin chung của tôi</h2><p class="m">Dùng khi pháp nhân chưa có người liên hệ, số điện thoại hoặc email riêng.</p><form id="f-hs" style="display:grid;gap:12px">${[['ten', 'Tên của tôi'], ['cung_cap', 'Tôi cung cấp gì, ví dụ: hộp quà Tết đặc sản miền Nam'], ['sdt', 'Số điện thoại của tôi'], ['email', 'Email của tôi']].map(([f, t]) => `<label>${t}<input id="h-${f}" value="${esc(H[f])}"></label>`).join('')}<label>Mục tiêu mỗi ngày (lượt)<input id="h-muc_tieu" type="number" inputmode="numeric" min="1" max="200" value="${H.muc_tieu || 20}"></label><button class="p">Lưu thông tin</button></form>
<h2>Cài đặt</h2><label style="display:flex;align-items:center;gap:12px;min-height:48px"><input type="checkbox" id="tughi" style="width:24px;min-height:24px;flex:none"${H.tu_ghi === false ? '' : ' checked'}><span>Bấm mở Zalo, nhắn tin hoặc email là tự ghi Đã liên hệ</span></label><p class="m">Tắt đi thì app hỏi kết quả sau mỗi lần nhắn.</p><h2>Ứng dụng</h2><div class="r">${laApp ? '' : '<button data-cai>Cài app vào máy</button>'}<button data-ra>Đăng xuất</button></div><p class="m" id="hd" style="margin-top:10px"></p>
<h2>Quy định cần nhớ</h2><p class="m">Gọi, nhắn quảng cáo cần khách đồng ý trước. Chỉ gọi từ 8h đến 17h, tối đa 1 cuộc mỗi số trong 24 giờ. SMS từ 7h đến 22h. Gọi, nhắn quảng cáo hàng loạt phải dùng tên định danh đã đăng ký, không dùng số thường. Khách từ chối thì dừng hẳn. App nhắc theo Nghị định 91/2020, nhưng không thay cho tư vấn pháp lý.</p>`;
  $('v-toi').querySelectorAll('[data-gan]').forEach(c => c.onchange = async () => { const g = { ...GAN() }; if (c.value) g[c.dataset.gan] = c.value; else delete g[c.dataset.gan]; const y = scrollY; if (await luuPN(PN(), g)) toast('Đã lưu'); ve(); scrollTo(0, y) });
  $('tughi').onchange = async e => { const c = e.target, { data, error } = await sb.from('lht_ho_so').upsert({ user_id: uid, ten: H.ten, tu_ghi: c.checked }).select(); if (error || !data?.length) { c.checked = !c.checked; return toast('Chưa lưu được, thử lại nhé.') } H = data[0]; toast(H.tu_ghi ? 'Đã bật tự ghi' : 'Đã tắt tự ghi') };
  $('f-hs').onsubmit = async e => { e.preventDefault(); const v = { user_id: uid, muc_tieu: Math.min(200, Math.max(1, +$('h-muc_tieu').value || 20)), updated_at: new Date().toISOString() }; ['ten', 'cung_cap', 'sdt', 'email'].forEach(f => v[f] = $('h-' + f).value.trim()); const { data, error } = await sb.from('lht_ho_so').upsert(v).select(); if (error) return toast('Chưa lưu được, thử lại nhé.'); H = data[0]; toast('Đã lưu thông tin'); veNay() };
};

// ---- điều hướng ----
const ve = () => { veNay(); veLoc(); veDS(); veToi() };
const di = v => { ['nay', 'khach', 'mau', 'toi'].forEach(x => $('v-' + x).hidden = x !== v); document.querySelectorAll('nav [data-v]').forEach(b => b.dataset.v === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); if (v === 'nay') veNay(); if (v === 'toi') veToi(); if (v === 'mau') veMau(); scrollTo(0, 0) };
document.querySelector('nav').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'them') moSua(null); else di(b.dataset.v) };
document.querySelector('main').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const k = b.closest('.k'), s = b.dataset;
  if (k) { const r = D.find(x => x.id == k.dataset.id); phien = null; if (s.nut) return bamNut(r, s.nut); return s.k ? lam(r, s.k) : moCT(r) }
  if ('lai' in s) return tai(); if ('bn' in s) return batNhac(); if ('pn' in s) return moPN(PN().find(p => p.id === s.pn)); if ('nghe' in s) return keu(true); if ('chuong' in s) { try { localStorage.setItem('dk_chuong', coKeu() ? '0' : '1') } catch (e) {} veNay(); return toast(coKeu() ? 'Đã bật chuông và giọng nói' : 'Đã tắt chuông và giọng nói') } if (b.closest('[data-wl]')) return xuWeb(WL.find(x => x.id === b.closest('[data-wl]').dataset.wl), s);
  if ('hs' in s) { di('toi'); return $('pn').scrollIntoView() } if ('bd' in s) return batDau(); if ('gv' in s) return lamViec(s.gv); if ('cl' in s) { phien = den().map(r => r.id); viecNay = false; return tiep() } if ('gk' in s) { const r = D.find(x => x.id == b.closest('[data-cho]').dataset.cho); phien = null; cur = r; return moKQ(r, r.kenh_bam, r.sdt.find(mob) || r.sdt[0] || '') } if ('nm' in s) return themViec(); if ('nan' in s) return dangNan();
  if ('nx' in s || 'nd' in s) { const v = NV.find(x => x.id == b.closest('[data-nv]').dataset.nv); return 'nx' in s ? xongNhac(v) : chuaLam(v) } if ('kh' in s) return moKH();
  if ('yc' in s) { const t = $('yc').value.trim(); if (!t) return toast('Bạn chưa ghi yêu cầu.'); const { data, error } = await sb.from('lht_yeu_cau').insert({ noi_dung: t }).select(); if (error) return toast('Chưa gửi được, thử lại nhé.'); YC.unshift(data[0]); veNay(); return toast('Đã ghi nhận. Claude làm vào sáng mai.') }
  if ('dv' in s) { loc.dv = s.dv; loc.pl = ''; n = 40; veLoc(); return veDS() } if ('mm' in s) return moMau(null); if (s.ms) return moMau(M.find(m => m.id == s.ms));
  if ('ra' in s) { await sb.auth.signOut({ scope: 'local' }); return location.reload() }
  if ('cai' in s) { if (ip) { ip.prompt(); await ip.userChoice; ip = null; return } $('hd').textContent = /Zalo|FBAN|FBAV/.test(navigator.userAgent) ? 'Bạn đang mở trong Zalo hoặc Facebook. Bấm dấu ba chấm, chọn mở bằng trình duyệt, rồi cài.' : ios ? 'Trên iPhone: mở bằng Safari, bấm nút Chia sẻ, chọn Thêm vào MH chính, rồi bấm Thêm.' : 'Mở bằng Chrome, bấm dấu ba chấm ở góc trên, chọn Cài đặt ứng dụng hoặc Thêm vào màn hình chính.' }
});
$('ct').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || !cur) return; const s = b.dataset, r = cur;
  if ('dong' in s) { phien = null; $('ct').close(); return ve() } if (s.k) return lam(r, s.k); if ('tiep' in s) { if (viecNay) await boViec(r); return tiep() } if ('sua' in s) return moSua(r); if ('vcf' in s) return luuVcf([r]); if ('web' in s) return window.open('https://' + web(r), '_blank', 'noopener');
  const n3 = { 'Đã liên hệ': 'V', 'Bỏ qua': 'X', 'Chưa liên hệ': 'C' }[s.tt]; if (n3 && !dong(r)) { if (await dat(r, n3)) { ve(); moCT(r); toast('Đã đổi trạng thái') } return }
  if (s.tt) { const v = { trang_thai: s.tt }; if (s.tt === 'Đừng liên hệ' || s.tt === 'Không phù hợp') v.hen_lai = null; if (await save(r, v)) { ve(); moCT(r); toast('Đã đổi trạng thái') } }
  if (s.hen) { if (await save(r, { hen_lai: s.hen === 'x' ? null : ngay(+s.hen) })) { ve(); moCT(r); toast(r.hen_lai ? 'Sẽ nhắc ngày ' + vn(r.hen_lai) : 'Đã bỏ nhắc') } }
  if ('gn' in s) { const t = $('gn').value.trim(); if (!t) return toast('Bạn chưa ghi gì.'); const { data, error } = await sb.from('lht_lien_he').insert({ khach_id: r.id, kenh: 'ghi_chu', ghi_chu: t }).select(); if (error) return toast('Chưa lưu được, thử lại nhé.'); L.unshift(data[0]); moCT(r); toast('Đã lưu ghi chú') }
});
$('ct').addEventListener('change', async e => { const r = cur; if (e.target.id === 'henngay' && e.target.value && await save(r, { hen_lai: e.target.value })) { ve(); toast('Sẽ nhắc ngày ' + vn(r.hen_lai)) } if (e.target.id === 'dy' && await save(r, { dong_y_at: e.target.checked ? new Date().toISOString() : null })) toast(e.target.checked ? 'Đã ghi nhận khách đồng ý' : 'Đã bỏ ghi nhận') });
$('ct').addEventListener('cancel', () => { phien = null; ve() });
$('q').oninput = e => { loc.q = e.target.value; n = 40; veDS() }; $('pl').onchange = e => { loc.pl = e.target.value; n = 40; veDS() }; $('kv').onchange = e => { loc.kv = e.target.value; n = 40; veDS() }; $('ttl').onchange = e => { loc.tt = e.target.value; n = 40; veDS() };
$('xem').onclick = () => { n += 60; veDS() }; $('vcf').onclick = () => luuVcf(locDS());
const cacSo = () => locDS().filter(r => !dong(r)).flatMap(r => r.sdt.filter(mob).map(p => [r.ten, p]));
$('cps').onclick = () => { const A = [...new Set(cacSo().map(x => x[1]))]; copy(A.join('\n'), `Đã copy ${A.length} số`) }; $('cpt').onclick = () => { const A = cacSo(); copy(A.map(x => x.join('\t')).join('\n'), `Đã copy ${A.length} dòng`) };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ip = e });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

// ---- đăng nhập, tải dữ liệu ----
const tai = async () => {
  const { data: x, error } = await sb.rpc('lht_mo');
  if (error) { if (!D.length) $('cho').innerHTML = 'Không tải được dữ liệu. Kiểm tra mạng rồi <button data-lai>thử lại</button>'; return }
  if (!x) { $('cho').textContent = 'Tài khoản này chưa được cấp quyền quản trị, quản lý hoặc kinh doanh.'; return }
  ({ D, L, M, KH, YC, V, NV, NL, WL } = x); H = x.H || { ten: 'Lê Hoài Thanh', sdt: '0399 831 228', cong_ty: '', cung_cap: '', email: '', dia_chi: '', muc_tieu: 20 };
  const dau = !$('cho').hidden; $('cho').hidden = true; document.querySelector('nav').hidden = false; ve(); if (!dau) return; di('nay');
  await kiemPush(); if (!moLink(location.href) && !moiBat() && !giuc()) chanCua();
};
const vao = s => { $('login').hidden = !!s; $('cho').hidden = !s; if (s) { uid = s.user.id; tai() } };
$('login').onsubmit = async e => { e.preventDefault(); $('le').textContent = ''; const g = $('em').value.trim(), email = g.includes('@') ? g : norm(g) + '@taixe.kimhoanggia.vn'; const { data, error } = await sb.auth.signInWithPassword({ email, password: $('pw').value }); if (error) { $('le').textContent = 'Sai tên đăng nhập hoặc mật khẩu.'; return } $('pw').value = ''; vao(data.session) };
sb.auth.getSession().then(({ data }) => vao(data.session));
let moLuc = ngay(); document.addEventListener('visibilitychange', () => { if (!document.hidden && uid && moLuc !== ngay()) { moLuc = ngay(); tai() } else if (!document.hidden && uid && D.length && !$('v-nay').hidden && !document.querySelector('dialog[open]') && !$('yc')?.value) taiWeb().then(() => { veNay(); giuc() }) });
}
