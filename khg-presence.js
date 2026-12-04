/* KHG – ghi nhận trạng thái mở app & vị trí cho mọi tài khoản do CRM KHG cấp (v107).
   KHGP.start(sb, {app:'tai-xe', geo:'ask'|'passive'|false, url, key})
   - Gửi trạng thái: mở app (open), chạy nền (bg), tắt app (off) – 1 phút/lần khi đang mở.
   - Vị trí chỉ gửi khi người dùng cho phép định vị trên điện thoại. geo:'ask' hiện lời xin phép một lần;
     'passive' chỉ dùng khi đã cho phép trước đó (app tự xin quyền ở chỗ khác). */
(function () {
  const P = { on: false, perm: null, pos: null, sentPos: null, sentAt: 0, watch: null };
  window.KHGP = P;
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v) } catch (e) { return null } };
  const km = (a, b) => { const r = x => x * Math.PI / 180, R = 6371, h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)) };
  let SB = null, OPT = {}, TOKEN = null, BAT = null, TIMER = null;

  async function token() { try { const { data } = await SB.auth.getSession(); TOKEN = data && data.session ? data.session.access_token : null } catch (e) { } return TOKEN }
  function args(state, withLoc) {
    const a = { p_app: OPT.app, p_state: state, p_perm: P.perm, p_battery: BAT, p_ua: (navigator.userAgent || '').slice(0, 200) };
    if (withLoc && P.pos) { a.p_lat = P.pos.lat; a.p_lng = P.pos.lng; a.p_acc = P.pos.acc; a.p_speed = P.pos.speed }
    return a;
  }
  async function ping(state, force) {
    if (!P.on) return;
    const vis = document.visibilityState === 'visible';
    state = state || (vis ? 'open' : 'bg');
    const moved = P.pos && (!P.sentPos || km(P.sentPos, P.pos) > 0.15);
    const due = Date.now() - P.sentAt > 55000;
    if (!force && !due && !moved) return;
    const withLoc = !!P.pos;
    P.sentAt = Date.now();
    try { const { error } = await SB.rpc('khg_presence_ping', args(state, withLoc)); if (!error && withLoc) P.sentPos = { ...P.pos } } catch (e) { }
  }
  function beacon(state) {
    if (!P.on || !TOKEN || !OPT.url || !OPT.key) return;
    try {
      fetch(OPT.url + '/rest/v1/rpc/khg_presence_ping', { method: 'POST', keepalive: true,
        headers: { apikey: OPT.key, Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(args(state, false)) });
    } catch (e) { }
  }
  function watch() {
    if (P.watch != null || !navigator.geolocation) return;
    P.watch = navigator.geolocation.watchPosition(p => {
      P.perm = 'granted'; ls('khg_loc_ok', '1');
      P.pos = { lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy || 0), speed: p.coords.speed == null ? null : Math.round(p.coords.speed * 3.6) };
      ping();
    }, e => {
      if (e.code === 1) { P.perm = 'denied'; try { navigator.geolocation.clearWatch(P.watch) } catch (x) { } P.watch = null; ping(null, true); banner('denied') }
    }, { enableHighAccuracy: true, maximumAge: 30000, timeout: 30000 });
  }
  function banner(kind) {
    if (OPT.geo !== 'ask' || document.getElementById('khgpB')) return;
    if (kind === 'ask' && ls('khg_loc_later') && Date.now() - +ls('khg_loc_later') < 6 * 3600e3) return;
    if (kind === 'denied') { if (ls('khg_loc_den') && Date.now() - +ls('khg_loc_den') < 6 * 3600e3) return; ls('khg_loc_den', String(Date.now())) }
    const d = document.createElement('div'); d.id = 'khgpB';
    d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:9999;background:#0B2E28;color:#F4F7F5;border-radius:16px;padding:14px 14px 12px;box-shadow:0 10px 30px rgba(0,0,0,.25);font:14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:520px;margin:0 auto';
    d.innerHTML = kind === 'denied'
      ? '<b>📍 Định vị đang tắt</b><div style="opacity:.85;margin:4px 0 10px">Điều phối KHG không thấy vị trí của bạn nên khó giao đơn gần. Bật lại: Cài đặt điện thoại → Trình duyệt/App → Vị trí → Cho phép.</div><div style="text-align:right"><button data-k="x" style="border:0;border-radius:10px;padding:8px 14px;background:#24534A;color:#fff;font-weight:600">Đã hiểu</button></div>'
      : '<b>📍 Cho phép KHG xem vị trí khi bạn mở app?</b><div style="opacity:.85;margin:4px 0 10px">Dùng để điều phối giao đơn gần bạn và báo khách xe đang ở đâu. Chỉ ghi nhận khi app đang mở; tắt app thì dừng. Bạn có thể tắt trong cài đặt điện thoại bất cứ lúc nào.</div><div style="display:flex;gap:8px;justify-content:flex-end"><button data-k="l" style="border:0;border-radius:10px;padding:8px 14px;background:#24534A;color:#fff">Để sau</button><button data-k="y" style="border:0;border-radius:10px;padding:8px 16px;background:#FFB020;color:#2B1D00;font-weight:700">Cho phép</button></div>';
    document.body.appendChild(d);
    d.addEventListener('click', ev => { const k = ev.target.dataset && ev.target.dataset.k; if (!k) return; d.remove();
      if (k === 'y') { ls('khg_loc_ok', '1'); watch() } else if (k === 'l') { ls('khg_loc_later', String(Date.now())); P.perm = P.perm || 'later'; ping(null, true) } });
  }
  async function geoInit() {
    if (!OPT.geo) { P.perm = 'off'; return }
    if (!navigator.geolocation) { P.perm = 'na'; return }
    let st = null;
    try { if (navigator.permissions) st = (await navigator.permissions.query({ name: 'geolocation' })).state } catch (e) { }
    if (st === 'granted' || (st == null && ls('khg_loc_ok') === '1')) { P.perm = 'granted'; watch(); return }
    if (st === 'denied') { P.perm = 'denied'; banner('denied'); return }
    P.perm = 'prompt';
    if (OPT.geo === 'ask') banner('ask');
  }
  P.start = async function (sb, opt) {
    if (P.on) return; SB = sb; OPT = opt || {}; P.on = true;
    await token(); try { SB.auth.onAuthStateChange((ev, s) => { TOKEN = s ? s.access_token : null; if (ev === 'SIGNED_OUT') P.on = false }) } catch (e) { }
    try { if (navigator.getBattery) { const b = await navigator.getBattery(); BAT = Math.round(b.level * 100) / 100; b.addEventListener('levelchange', () => BAT = Math.round(b.level * 100) / 100) } } catch (e) { }
    await geoInit();
    ping('open', true);
    clearInterval(TIMER); TIMER = setInterval(() => { if (document.visibilityState === 'visible') ping('open') }, 60000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { token(); ping('open', true); if (P.perm === 'granted') watch() } else beacon('bg') });
    addEventListener('pagehide', () => beacon('off'));
  };
  P.stop = function () { beacon('off'); P.on = false; clearInterval(TIMER); try { if (P.watch != null) navigator.geolocation.clearWatch(P.watch) } catch (e) { } P.watch = null };
  P.setPos = function (lat, lng, acc) { if (lat == null || lng == null) return; P.perm = 'granted'; P.pos = { lat, lng, acc: acc == null ? null : Math.round(acc), speed: null }; ping() };
})();
