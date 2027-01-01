// Nguồn dữ liệu cho trang /fc-song-be/the-gioi.html (tin, tỉ số, bảng xếp hạng, vua phá lưới). Chỉ đọc, không đụng cơ sở dữ liệu.
// Tỉ số: football-data.org khi đã đặt khoá FOOTBALL_DATA_TOKEN trong Supabase (Edge Functions > Secrets);
// chưa có khoá thì dùng OpenLigaDB (mở, không cần khoá) cho Bundesliga và Champions League.
export const FD = { PL: 'Ngoại hạng Anh', PD: 'La Liga', SA: 'Serie A', BL1: 'Bundesliga', FL1: 'Ligue 1', CL: 'Champions League', DED: 'Eredivisie', PPL: 'Primeira Liga', ELC: 'Hạng nhất Anh', BSA: 'Brasileirão', WC: 'World Cup', EC: 'Euro' };
export const OL = { BL1: ['Bundesliga', 'bl1'], CL: ['Champions League', 'ucl'] };
const token = () => globalThis.Deno?.env.get('FOOTBALL_DATA_TOKEN') || globalThis.FD_TOKEN || '';
const FEEDS = [
  ['VnExpress', 'https://vnexpress.net/rss/the-thao.rss'],
  ['Tuổi Trẻ', 'https://tuoitre.vn/rss/the-thao.rss'],
  ['Thanh Niên', 'https://thanhnien.vn/rss/the-thao.rss'],
  ['Dân trí', 'https://dantri.com.vn/rss/the-thao.rss'],
];
const get = async (u, as = 'json', h = {}) => {
  const r = await fetch(u, { headers: { ...h, 'user-agent': 'FCSongBe/1.0 (+https://thanh1990-ceo.github.io/lehoaithanh-website/fc-song-be/)' }, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r[as]();
};
const fd = p => get('https://api.football-data.org/v4/' + p, 'json', { 'X-Auth-Token': token() });
const ol = p => get('https://api.openligadb.de/' + p);
const season = () => { const d = new Date(); return d.getUTCMonth() >= 6 ? d.getUTCFullYear() : d.getUTCFullYear() - 1; };
const https = u => (typeof u === 'string' && /^https?:\/\//.test(u) ? u.replace(/^http:/, 'https:') : '');
// Ngày theo giờ Việt Nam (UTC+7), dạng YYYY-MM-DD
export const vnDay = d => new Date(new Date(d).getTime() + 7 * 36e5).toISOString().slice(0, 10);

const ft = t => ({ id: String(t?.id ?? ''), name: t?.shortName || t?.name || 'Chưa xác định', full: t?.name || '', logo: https(t?.crest) });
export const fdMatch = m => {
  const s = m.score || {}, live = /IN_PLAY|PAUSED/.test(m.status), done = /FINISHED|AWARDED/.test(m.status);
  return { id: 'f' + m.id, league: m.competition?.code || '', date: m.utcDate, state: live ? 'in' : done ? 'post' : 'pre', clock: m.status === 'PAUSED' ? 'Nghỉ' : m.minute ? m.minute + "'" : '',
    void: /POSTPONED|CANCELLED|SUSPENDED/.test(m.status), home: { ...ft(m.homeTeam), score: s.fullTime?.home ?? null, pen: s.penalties?.home ?? null }, away: { ...ft(m.awayTeam), score: s.fullTime?.away ?? null, pen: s.penalties?.away ?? null }, venue: m.venue || '', goals: [] };
};
const ot = t => ({ id: String(t?.teamId ?? t?.teamInfoId ?? ''), name: t?.shortName || t?.teamName || 'Chưa xác định', full: t?.teamName || '', logo: https(t?.teamIconUrl) });
export const olMatch = (m, league) => {
  const r = (m.matchResults || []).find(x => x.resultTypeID === 2) || (m.matchResults || []).at(-1), G = m.goals || [], g = G.at(-1), t0 = new Date(m.matchDateTimeUTC), state = m.matchIsFinished ? 'post' : t0 > Date.now() ? 'pre' : Date.now() - t0 < 18e6 ? 'in' : 'post';
  let h = 0; const goals = G.map(x => { const side = x.scoreTeam1 > h ? 'h' : 'a'; h = x.scoreTeam1; return { t: x.matchMinute ? x.matchMinute + "'" : '', who: x.goalGetterName || '', side, og: !!x.isOwnGoal, pen: !!x.isPenalty }; });
  return { id: 'o' + m.matchID, league, date: t0.toISOString(), state, clock: '', void: state === 'post' && !m.matchIsFinished, home: { ...ot(m.team1), score: state === 'pre' ? null : r?.pointsTeam1 ?? g?.scoreTeam1 ?? 0, pen: null }, away: { ...ot(m.team2), score: state === 'pre' ? null : r?.pointsTeam2 ?? g?.scoreTeam2 ?? 0, pen: null }, venue: m.location?.locationStadium || '', goals };
};
export const fdTable = j => (j.standings || []).filter(s => s.type === 'TOTAL').map(s => ({ name: (s.group || '').replace(/^GROUP_|^Group /, 'Bảng '), rows: s.table.map(r => ({ ...ft(r.team), rank: r.position, p: r.playedGames, w: r.won, d: r.draw, l: r.lost, gd: r.goalDifference, pts: r.points })) }));
export const olTable = a => [{ name: '', rows: a.map((r, i) => ({ ...ot(r), rank: i + 1, p: r.matches, w: r.won, d: r.draw, l: r.lost, gd: r.goalDiff, pts: r.points })) }];
const byV = a => a.filter(r => r.v > 0).sort((x, y) => y.v - x.v).slice(0, 15);
export const fdScorers = j => { const m = k => byV((j.scorers || []).map(s => ({ name: s.player?.name || '', team: s.team?.shortName || s.team?.name || '', v: s[k] || 0, apps: s.playedMatches || null }))); return [{ key: 'g', rows: m('goals') }, { key: 'a', rows: m('assists') }].filter(c => c.rows.length); };
export const olScorers = a => [{ key: 'g', rows: byV(a.map(s => ({ name: s.goalGetterName || '', team: '', v: s.goalCount || 0, apps: null }))) }].filter(c => c.rows.length);

const LAT = 'nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml'.split(' ');
const ent = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', hellip: '…', bull: '•', ...Object.fromEntries(LAT.map((n, i) => [n, String.fromCharCode(160 + i)])), nbsp: ' ' };
const dec = s => s.replace(/&(#x?[\da-f]+|\w+);/gi, (m, k) => { if (k[0] !== '#') return ent[k] ?? m; const n = /^#x/i.test(k) ? parseInt(k.slice(2), 16) : +k.slice(1); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ''; });
const NOT = /tennis|quần vợt|golf|marathon|chạy bộ|bóng rổ|bóng chuyền|cầu lông|\bF1\b|đua xe|boxing|\bMMA\b|\bUFC\b|bơi lội|điền kinh|cờ vua|pickleball|billiard|bi-?a\b|\bNBA\b|võ sĩ|Grand Slam|kình ngư|kiện tướng|môn phái|võ thuật|bóng bàn|vận động viên|cử tạ|cầu thủ bóng chày|thể thao Thái Lan|cường quốc thể thao|wushu|thể dục|cua-?rơ|xe đạp/i;
export const parseRss = (x, src) => {
  const L = [...x.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/g)].map(([, i]) => {
  const tag = n => (new RegExp(`<${n}\\b[^>]*>([\\s\\S]*?)</${n}>`).exec(i)?.[1] || '').replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, '').trim();
  const raw = tag('description'), html = /<img/i.test(raw) ? raw : dec(raw);
  const img = /<(?:enclosure|media:content|media:thumbnail)\b[^>]*url="([^"]+)"/.exec(i)?.[1] || /<img[^>]+src=["']([^"']+)/i.exec(html)?.[1] || '';
  const text = dec(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim(), t = new Date(tag('pubDate').replace(/GMT\+(\d+)$/, (m, h) => '+' + h.padStart(2, '0') + '00'));
  return { src, title: dec(dec(tag('title'))), link: https(dec(tag('link'))), img: https(dec(img)), text: text.length > 130 ? text.slice(0, 127).replace(/\s\S*$/, '') + '…' : text, at: isNaN(t) ? null : t.toISOString() };
}).filter(n => n.title && n.link && !NOT.test(n.title));
  // Có báo ghi giờ Việt Nam nhưng gắn nhãn GMT: nếu có tin ở tương lai thì lùi cả nguồn 7 giờ
  if (L.some(n => n.at && new Date(n.at) - Date.now() > 6e5)) for (const n of L) if (n.at) n.at = new Date(new Date(n.at) - 7 * 36e5).toISOString();
  return L;
};


const settle = async ps => { const r = await Promise.allSettled(ps); return { ok: r.filter(x => x.status === 'fulfilled').map(x => x.value), bad: r.filter(x => x.status === 'rejected').length }; };
// Cả mùa giải của OpenLigaDB, nhớ 2 phút
const olc = new Map();
const olAll = async lg => { const h = olc.get(lg); if (h && h.t > Date.now() - 12e4) return h.v; const v = (await ol(`getmatchdata/${OL[lg][1]}/${season()}`)).map(m => olMatch(m, lg)); olc.set(lg, { v, t: Date.now() }); return v; };
const sortD = a => a.sort((x, y) => x.date.localeCompare(y.date));
export const handle = async url => {
  const kind = url.pathname.split('/').pop(), q = url.searchParams, lg = q.get('league'), full = !!token(), names = full ? FD : Object.fromEntries(Object.entries(OL).map(([k, v]) => [k, v[0]]));
  if (kind === 'giai') return [{ leagues: names, full }, 60];
  if (kind === 'tin') {
    const { ok, bad } = await settle(FEEDS.map(async ([n, u]) => parseRss(await get(u, 'text'), n)));
    if (!ok.length) throw new Error('feeds');
    const seen = new Set();
    return [{ items: ok.flat().filter(n => !seen.has(n.link) && seen.add(n.link)).sort((a, b) => (b.at || '').localeCompare(a.at || '')).slice(0, 120), missing: bad }, 300];
  }
  if (kind === 'ti-so') {
    const day = q.get('day') || vnDay(Date.now());
    if (!/^\d{4}-\d\d-\d\d$/.test(day) || isNaN(new Date(day))) return null;
    const at = o => new Date(+new Date(day + 'T00:00:00Z') + o * 864e5).toISOString().slice(0, 10);
    let ev, bad = 0;
    if (full) ev = ((await fd(`matches?dateFrom=${at(-1)}&dateTo=${at(1)}&competitions=${Object.keys(FD)}`)).matches || []).map(fdMatch);
    else { const r = await settle(Object.keys(OL).map(olAll)); if (!r.ok.length) throw new Error('scores'); ev = r.ok.flat(); bad = r.bad; }
    ev = sortD(ev.filter(e => vnDay(e.date) === day));
    return [{ day, events: ev, missing: bad }, ev.some(e => e.state === 'in') ? 60 : 180];
  }
  if (!lg || !Object.hasOwn(names, lg)) return null;
  if (kind === 'bang') return [{ groups: full ? fdTable(await fd(`competitions/${lg}/standings`)) : olTable(await ol(`getbltable/${OL[lg][1]}/${season()}`)) }, 900];
  if (kind === 'cau-thu') return [{ cats: full ? fdScorers(await fd(`competitions/${lg}/scorers?limit=50`)) : olScorers(await ol(`getgoalgetters/${OL[lg][1]}/${season()}`)) }, 1800];
  if (kind === 'doi') {
    const id = q.get('id'); if (!/^\d{1,8}$/.test(id || '')) return null;
    const ev = full ? ((await fd(`teams/${id}/matches?competitions=${lg}`)).matches || []).map(fdMatch) : (await olAll(lg)).filter(e => e.home.id === id || e.away.id === id);
    return [{ events: sortD(ev) }, 900];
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
