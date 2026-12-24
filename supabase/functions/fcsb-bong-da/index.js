// Nguồn dữ liệu cho trang /fc-song-be/the-gioi.html (tin, tỉ số, bảng xếp hạng, vua phá lưới).
// Đọc nguồn công khai ở phía máy chủ, rút gọn rồi trả JSON. Chỉ nhận các giải trong LEAGUES,
// không nhận địa chỉ tuỳ ý. Tỉ số: dữ liệu mở của ESPN (không chính thức, có thể đổi mà không báo trước).
export const LEAGUES = {
  'eng.1': 'Ngoại hạng Anh', 'esp.1': 'La Liga', 'ita.1': 'Serie A', 'ger.1': 'Bundesliga', 'fra.1': 'Ligue 1',
  'uefa.champions': 'Champions League', 'uefa.europa': 'Europa League', 'ksa.1': 'Saudi Pro League', 'usa.1': 'MLS',
  'afc.champions': 'AFC Champions League',
  'aff.championship': 'ASEAN Cup', 'afc.cup': 'Asian Cup', 'fifa.world': 'World Cup', 'uefa.nations': 'Nations League',
  'uefa.euro': 'Euro', 'conmebol.america': 'Copa América', 'caf.nations': 'Cúp châu Phi', 'fifa.friendly': 'Giao hữu quốc tế',
};
const FEEDS = [
  ['VnExpress', 'https://vnexpress.net/rss/the-thao.rss'],
  ['Tuổi Trẻ', 'https://tuoitre.vn/rss/the-thao.rss'],
  ['Thanh Niên', 'https://thanhnien.vn/rss/the-thao.rss'],
  ['Dân trí', 'https://dantri.com.vn/rss/the-thao.rss'],
];
const A = 'https://site.api.espn.com/apis/site/v2/sports/soccer/', S = 'https://site.api.espn.com/apis/v2/sports/soccer/';
const get = async (u, as = 'json') => {
  const r = await fetch(u, { headers: { 'user-agent': 'FCSongBe/1.0 (+https://lehoaithanh.org/fc-song-be/)' }, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r[as]();
};
const https = u => (typeof u === 'string' && /^https?:\/\//.test(u) ? u.replace(/^http:/, 'https:') : '');
const team = t => ({ id: String(t?.id ?? ''), name: t?.shortDisplayName || t?.displayName || t?.name || '', full: t?.displayName || '', logo: https(t?.logo || t?.logos?.[0]?.href) });
// Ngày theo giờ Việt Nam (UTC+7), dạng YYYY-MM-DD
export const vnDay = d => new Date(new Date(d).getTime() + 7 * 36e5).toISOString().slice(0, 10);

export const parseEvent = (e, league) => {
  const c = e.competitions?.[0] || {}, side = h => c.competitors?.find(x => x.homeAway === h) || {};
  const st = (c.status || e.status || {}), h = side('home'), a = side('away');
  const sc = x => { const v = x.score && typeof x.score === 'object' ? x.score.displayValue ?? x.score.value : x.score; return v == null || v === '' ? null : Number(v); };
  return {
    id: String(e.id), league, date: e.date, state: st.type?.state || 'pre', label: st.type?.shortDetail || '', clock: st.displayClock || '',
    void: /POSTPONED|CANCELED|ABANDONED/.test(st.type?.name || ''),
    home: { ...team(h.team), score: sc(h), pen: h.shootoutScore ?? null }, away: { ...team(a.team), score: sc(a), pen: a.shootoutScore ?? null },
    venue: c.venue?.fullName || '',
    goals: (c.details || []).filter(d => d.scoringPlay && !d.shootout).map(d => ({
      t: d.clock?.displayValue || '', who: d.athletesInvolved?.[0]?.displayName || '', side: String(d.team?.id) === String(h.team?.id) ? 'h' : 'a', og: !!d.ownGoal, pen: !!d.penaltyKick })),
    reds: (c.details || []).filter(d => d.redCard).map(d => ({ t: d.clock?.displayValue || '', who: d.athletesInvolved?.[0]?.displayName || '', side: String(d.team?.id) === String(h.team?.id) ? 'h' : 'a' })),
  };
};
export const parseTable = j => (j.children?.length ? j.children : [j]).filter(g => g.standings?.entries?.length).map(g => ({
  name: g.name || '', rows: g.standings.entries.map(e => {
    const v = (...n) => { const s = e.stats?.find(x => n.includes(x.name) || n.includes(x.type)); return s?.value ?? 0; };
    return { ...team(e.team), rank: v('rank'), p: v('gamesPlayed'), w: v('wins'), d: v('ties'), l: v('losses'), gf: v('pointsFor'), ga: v('pointsAgainst'), gd: v('pointDifferential'), pts: v('points'), note: e.note?.description || '' };
  }).sort((x, y) => x.rank - y.rank || y.pts - x.pts || y.gd - x.gd) }));
export const parseLeaders = j => (j.stats || j.categories || []).map(c => ({
  key: /assist/i.test(c.name) ? 'a' : /goal/i.test(c.name) ? 'g' : c.name,
  rows: (c.leaders || []).slice(0, 25).map(l => ({ name: l.athlete?.displayName || '', team: l.athlete?.team?.displayName || l.team?.displayName || '', logo: https(l.athlete?.team?.logos?.[0]?.href || l.team?.logos?.[0]?.href), v: Number(l.value) || 0, apps: Number((/(?:Matches|M|Apps?)\s*:\s*(\d+)/i.exec(l.displayValue || l.shortDisplayValue || '') || [])[1]) || null })) })).filter(c => 'ag'.includes(c.key) && c.rows.length);

const ent = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const dec = s => s.replace(/&(#x?[\da-f]+|\w+);/gi, (m, k) => { if (k[0] !== '#') return ent[k.toLowerCase()] ?? m; const n = /^#x/i.test(k) ? parseInt(k.slice(2), 16) : +k.slice(1); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ''; });
const NOT = /tennis|quần vợt|golf|marathon|chạy bộ|bóng rổ|bóng chuyền|cầu lông|F1|đua xe|boxing|MMA|UFC|bơi lội|điền kinh|cờ vua|pickleball|billiard|bi-?a\b|NBA|võ sĩ|Grand Slam|SVĐ quần vợt/i;
export const parseRss = (x, src) => [...x.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/g)].map(([, i]) => {
  const tag = n => (new RegExp(`<${n}\\b[^>]*>([\\s\\S]*?)</${n}>`).exec(i)?.[1] || '').replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, '').trim();
  const raw = tag('description'), html = /<img/i.test(raw) ? raw : dec(raw);
  const img = /<(?:enclosure|media:content|media:thumbnail)\b[^>]*url="([^"]+)"/.exec(i)?.[1] || /<img[^>]+src=["']([^"']+)/i.exec(html)?.[1] || '';
  const text = dec(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim(), t = new Date(tag('pubDate').replace(/GMT\+(\d+)$/, (m, h) => '+' + h.padStart(2, '0') + '00'));
  return { src, title: dec(dec(tag('title'))), link: https(dec(tag('link'))), img: https(dec(img)), text: text.length > 130 ? text.slice(0, 127).replace(/\s\S*$/, '') + '…' : text, at: isNaN(t) ? null : t.toISOString() };
}).filter(n => n.title && n.link && !NOT.test(n.title));

const settle = async ps => { const r = await Promise.allSettled(ps); return { ok: r.filter(x => x.status === 'fulfilled').map(x => x.value), bad: r.filter(x => x.status === 'rejected').length }; };
export const handle = async url => {
  const kind = url.pathname.split('/').pop(), q = url.searchParams, lg = q.get('league');
  if (kind === 'tin') {
    const { ok, bad } = await settle(FEEDS.map(async ([n, u]) => parseRss(await get(u, 'text'), n)));
    if (!ok.length) throw new Error('feeds');
    const seen = new Set();
    return [{ items: ok.flat().filter(n => !seen.has(n.link) && seen.add(n.link)).sort((a, b) => (b.at || '').localeCompare(a.at || '')).slice(0, 120), missing: bad }, 300];
  }
  if (kind === 'ti-so') {
    const day = q.get('day') || vnDay(Date.now());
    if (!/^\d{4}-\d\d-\d\d$/.test(day) || isNaN(new Date(day))) return null;
    const c = d => d.toISOString().slice(0, 10).replaceAll('-', ''), d0 = new Date(day + 'T00:00:00Z'), range = c(new Date(d0 - 864e5)) + '-' + c(d0);
    const ids = lg ? [lg] : Object.keys(LEAGUES); if (ids.some(i => !LEAGUES[i])) return null;
    const { ok, bad } = await settle(ids.map(async i => ((await get(`${A}${i}/scoreboard?dates=${range}&limit=200`)).events || []).map(e => parseEvent(e, i))));
    if (!ok.length) throw new Error('scores');
    const ev = ok.flat().filter(e => vnDay(e.date) === day).sort((a, b) => a.date.localeCompare(b.date));
    return [{ day, events: ev, missing: bad }, ev.some(e => e.state === 'in') ? 30 : 120];
  }
  if (!LEAGUES[lg]) return null;
  if (kind === 'bang') return [{ groups: parseTable(await get(`${S}${lg}/standings`)) }, 900];
  if (kind === 'cau-thu') return [{ cats: parseLeaders(await get(`${A}${lg}/statistics`)) }, 1800];
  if (kind === 'doi') {
    const id = q.get('id'); if (!/^\d{1,8}$/.test(id || '')) return null;
    const { ok } = await settle(['', '?fixture=true'].map(async f => ((await get(`${A}${lg}/teams/${id}/schedule${f}`)).events || []).map(e => parseEvent(e, lg))));
    if (!ok.length) throw new Error('team');
    return [{ events: [...new Map(ok.flat().map(e => [e.id, e])).values()].sort((a, b) => a.date.localeCompare(b.date)) }, 900];
  }
  return null;
};
// Nhớ kết quả trong bộ nhớ để nhiều người xem cùng lúc không gọi nguồn nhiều lần; nguồn lỗi thì trả bản gần nhất.
const mem = new Map();
export const serve = async req => {
  const H = { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*' };
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...H, 'access-control-allow-methods': 'GET', 'access-control-allow-headers': 'content-type, apikey, authorization' } });
  if (req.method !== 'GET') return new Response('{"error":"method"}', { status: 405, headers: H });
  const url = new URL(req.url), q = url.searchParams, key = [url.pathname.split('/').pop(), q.get('league'), q.get('day'), q.get('id')].join('|'), hit = mem.get(key);
  const out = (body, age) => new Response(body, { headers: { ...H, 'cache-control': 'public, max-age=' + age } });
  if (hit && hit.exp > Date.now()) return out(hit.body, 20);
  try {
    const r = await handle(url);
    if (!r) return new Response('{"error":"bad_request"}', { status: 400, headers: H });
    const body = JSON.stringify({ ...r[0], at: new Date().toISOString() });
    if (mem.size > 300) mem.clear();
    mem.set(key, { body, exp: Date.now() + r[1] * 1000 });
    return out(body, 20);
  } catch (e) {
    console.error('fcsb-bong-da', e?.message);
    return hit ? out(hit.body, 10) : new Response('{"error":"source"}', { status: 502, headers: { ...H, 'cache-control': 'no-store' } });
  }
};
globalThis.Deno?.serve(serve);
