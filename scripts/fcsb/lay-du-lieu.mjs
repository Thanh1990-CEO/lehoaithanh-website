// Lấy bảng xếp hạng, vua phá lưới, lịch đấu từ Wikipedia tiếng Anh (CC BY-SA 4.0) cho trang /fc-song-be/the-gioi.html.
// Chạy tự động bằng GitHub Actions. Mỗi giải ghi ra một tệp nhỏ để điện thoại tải nhanh.
import * as cheerio from 'cheerio';
import fs from 'node:fs';
const OUT = process.argv[2]; fs.mkdirSync(OUT + '/l', { recursive: true });
const Y = '2026–27 ', X = 'Europe/Paris';
// [mã, tên, nhóm, trang chính, trang lịch đấu, múi giờ mặc định]
const L = [
  ['VL1', 'V.League 1', 'vn', Y + 'V.League 1'], ['VL2', 'V.League 2', 'vn', Y + 'V.League 2'],
  ['PL', 'Ngoại hạng Anh', 'eu5', Y + 'Premier League'], ['PD', 'La Liga', 'eu5', Y + 'La Liga'], ['SA', 'Serie A', 'eu5', Y + 'Serie A'], ['BL1', 'Bundesliga', 'eu5', Y + 'Bundesliga'], ['FL1', 'Ligue 1', 'eu5', Y + 'Ligue 1'],
  ['CL', 'Champions League', 'cup', Y + 'UEFA Champions League', Y + 'UEFA Champions League league phase', X], ['EL', 'Europa League', 'cup', Y + 'UEFA Europa League', Y + 'UEFA Europa League league phase', X],
  ['ACL', 'AFC Champions League', 'cup', Y + 'AFC Champions League Elite'], ['AC2', 'AFC Champions League Two', 'cup', Y + 'AFC Champions League Two'], ['ACC', 'Cúp CLB Đông Nam Á', 'cup', Y + 'ASEAN Club Championship'],
  ['ASEAN', 'ASEAN Cup 2026', 'nt', '2026 ASEAN Championship', '2026 ASEAN Championship'], ['ASIAN', 'Asian Cup 2027', 'nt', '2027 AFC Asian Cup', '2027 AFC Asian Cup'], ['WC', 'World Cup 2026', 'nt', '2026 FIFA World Cup', '2026 FIFA World Cup'], ['UNL', 'UEFA Nations League A', 'nt', Y + 'UEFA Nations League A', Y + 'UEFA Nations League A', X],
  ['TH1', 'Thái Lan', 'asia', Y + 'Thai League 1'], ['ID1', 'Indonesia', 'asia', Y + 'Super League (Indonesia)'], ['MY1', 'Malaysia', 'asia', Y + 'Malaysia Super League'], ['SG1', 'Singapore', 'asia', Y + 'Singapore Premier League'], ['JP1', 'Nhật Bản', 'asia', Y + 'J1 League'], ['KR1', 'Hàn Quốc', 'asia', '2026 K League 1'], ['CN1', 'Trung Quốc', 'asia', '2026 Chinese Super League'], ['KSA', 'Ả Rập Xê Út', 'asia', Y + 'Saudi Pro League'], ['QA1', 'Qatar', 'asia', Y + 'Qatar Stars League'], ['AE1', 'UAE', 'asia', Y + 'UAE Pro League'], ['IR1', 'Iran', 'asia', Y + 'Persian Gulf Pro League'], ['IN1', 'Ấn Độ', 'asia', Y + 'Indian Super League'], ['AU1', 'Úc', 'asia', Y + 'A-League Men'],
  ['PT1', 'Bồ Đào Nha', 'eu', Y + 'Primeira Liga'], ['NL1', 'Hà Lan', 'eu', Y + 'Eredivisie'], ['BE1', 'Bỉ', 'eu', Y + 'Belgian Pro League'], ['TR1', 'Thổ Nhĩ Kỳ', 'eu', Y + 'Süper Lig'], ['SC1', 'Scotland', 'eu', Y + 'Scottish Premiership'], ['EN2', 'Hạng nhất Anh', 'eu', Y + 'EFL Championship'], ['ES2', 'Hạng nhì Tây Ban Nha', 'eu', Y + 'Segunda División'], ['DE2', 'Hạng nhì Đức', 'eu', Y + '2. Bundesliga'], ['IT2', 'Hạng nhì Ý', 'eu', Y + 'Serie B'], ['GR1', 'Hy Lạp', 'eu', Y + 'Super League Greece'], ['CH1', 'Thuỵ Sĩ', 'eu', Y + 'Swiss Super League'], ['AT1', 'Áo', 'eu', Y + 'Austrian Football Bundesliga'], ['DK1', 'Đan Mạch', 'eu', Y + 'Danish Superliga'], ['PL1', 'Ba Lan', 'eu', Y + 'Ekstraklasa'], ['CZ1', 'Séc', 'eu', Y + 'Czech First League'], ['HR1', 'Croatia', 'eu', Y + 'Croatian Football League'], ['SE1', 'Thuỵ Điển', 'eu', '2026 Allsvenskan'], ['NO1', 'Na Uy', 'eu', '2026 Eliteserien'], ['UA1', 'Ukraina', 'eu', Y + 'Ukrainian Premier League'], ['RU1', 'Nga', 'eu', Y + 'Russian Premier League'], ['IL1', 'Israel', 'eu', Y + 'Israeli Premier League'],
  ['MLS', 'Mỹ (MLS)', 'am', '2026 Major League Soccer season'], ['MX1', 'Mexico', 'am', Y + 'Liga MX season'], ['BR1', 'Brazil', 'am', '2026 Campeonato Brasileiro Série A'], ['AR1', 'Argentina', 'am', '2026 Argentine Primera División'], ['CO1', 'Colombia', 'am', '2026 Categoría Primera A season'],
  ['EG1', 'Ai Cập', 'af', Y + 'Egyptian Premier League'], ['ZA1', 'Nam Phi', 'af', Y + 'South African Premiership'], ['MA1', 'Maroc', 'af', Y + 'Botola Pro'],
];
const sleep = t => new Promise(r => setTimeout(r, t)), cache = {};
const page = async t => {
  if (cache[t]) return cache[t];
  for (let k = 0; ; k++) {
    await sleep(800);
    const r = await fetch('https://en.wikipedia.org/w/api.php?' + new URLSearchParams({ action: 'parse', prop: 'text', format: 'json', formatversion: '2', redirects: '1', maxlag: '5', page: t }), { headers: { 'user-agent': 'FCSongBeBot/1.0 (https://github.com/Thanh1990-CEO/lehoaithanh-website; trang tin doi bong phong trao)' }, signal: AbortSignal.timeout(40000) });
    if (r.status === 429 || r.status >= 500) { if (k > 2) throw new Error('HTTP ' + r.status); await sleep(1000 * Math.min(60, Number(r.headers.get('retry-after')) || 8 * (k + 1))); continue; }
    const j = await r.json();
    if (j.error?.code === 'maxlag' && k < 4) { await sleep(8000); continue; }
    if (!j.parse) throw new Error(j.error?.code || 'khong co trang');
    const $ = cheerio.load(j.parse.text); $('style,script,sup.reference,.mw-editsection,.navbar,.sortkey,link').remove(); return cache[t] = $;
  }
};
const T = s => s.replace(/\u00ad/g, '').replace(/[\s\u00a0]+/g, ' ').replace(/\[[^\]]{1,6}\]/g, '').trim();
const N = s => { const m = /[−–-]?\d[\d,]*/.exec(T(s)); return m ? Number(m[0].replace(/[−–]/, '-').replace(/,/g, '')) : 0; };
// Tên nước sang tiếng Việt
const en = new Intl.DisplayNames(['en'], { type: 'region' }), vi = new Intl.DisplayNames(['vi'], { type: 'region' }), ISO = {};
for (let a = 65; a < 91; a++) for (let b = 65; b < 91; b++) { const c = String.fromCharCode(a, b), n = en.of(c); if (n && n !== c && !/Pseudo|Unknown|Outlying/.test(n)) ISO[n.toLowerCase()] ??= c; }
Object.assign(ISO, { 'ivory coast': 'CI', 'turkey': 'TR', 'dr congo': 'CD', 'congo': 'CG', 'republic of the congo': 'CG', 'czech republic': 'CZ', 'bosnia and herzegovina': 'BA', 'cape verde': 'CV', 'myanmar': 'MM', 'republic of ireland': 'IE', 'usa': 'US', 'hong kong': 'HK', 'macau': 'MO', 'timor-leste': 'TL', 'palestine': 'PS', 'trinidad and tobago': 'TT', 'kosovo': 'XK' });
const RI = { england: ['Anh', '🏴󠁧󠁢󠁥󠁮󠁧󠁿'], scotland: ['Scotland', '🏴󠁧󠁢󠁳󠁣󠁴󠁿'], wales: ['Xứ Wales', '🏴󠁧󠁢󠁷󠁬󠁳󠁿'], 'northern ireland': ['Bắc Ireland', ''], 'west germany': ['Tây Đức', ''], 'soviet union': ['Liên Xô', ''], czechoslovakia: ['Tiệp Khắc', ''], yugoslavia: ['Nam Tư', ''] };
const nat = s => { const k = T(s || '').toLowerCase().replace(/ (men's )?national.*$| at the .*$/, ''); if (RI[k]) return RI[k]; const c = ISO[k]; return c ? [vi.of(c), String.fromCodePoint(...[...c].map(x => 127397 + x.charCodeAt(0)))] : [T(s || ''), '']; };
// Trải bảng có ô gộp thành lưới đều
const grid = ($, t) => { const g = []; $(t).find('tr').filter((i, r) => $(r).closest('table')[0] === t).each((i, r) => { g[i] ??= []; let c = 0; $(r).children('th,td').each((_, e) => { while (g[i][c]) c++; const rs = Math.min(200, +$(e).attr('rowspan') || 1), cs = Math.min(30, +$(e).attr('colspan') || 1); for (let y = 0; y < rs; y++) for (let x = 0; x < cs; x++) (g[i + y] ??= [])[c + x] = e; c += cs; }); }); return g; };
const head = ($, t) => { let e = $(t); for (let k = 0; k < 6 && e.length; k++) { const p = e.prevAll('h2,h3,h4,h5,.mw-heading').first(); if (p.length) return T(p.text()); e = e.parent(); } return ''; };
const VI = s => s.replace(/^League table$|^Standings$|^Table$|^League phase$|^Regular season$/i, '').replace(/^Group\b/, 'Bảng').replace(/Eastern Conference/, 'Miền Đông').replace(/Western Conference/, 'Miền Tây').replace(/^West Region.*/, 'Khu vực Tây Á').replace(/^East Region.*/, 'Khu vực Đông Á').replace(/Overall (table|standings)|Supporters' Shield.*/i, 'Tổng sắp').replace(/Ranking of (third|3rd)-placed teams/i, 'Các đội hạng ba').replace(/Relegation/, 'Trụ hạng').replace(/Championship (round|group)/, 'Nhóm vô địch').replace(/Final ranking|Statistics/i, 'Xếp hạng chung cuộc');
const cleanTeam = ($, e) => { const c = $(e).clone(); c.find('.flagicon,small').remove(); return T(c.text()).replace(/ \((?:[A-Z]{1,2}(?:, )?)+\)$/, '').replace(/^\((?:[A-Z]{1,2})\) /, ''); };
const tables = ($, nt) => { const out = []; $('table.wikitable').each((_, t) => { const g = grid($, t); if (g.length < 3) return; const h = g[0].map(e => T($(e).text())), i = k => h.findIndex(x => k.test(x)), c = { p: i(/^Pld$/), w: i(/^W$/), d: i(/^[DT]$/), l: i(/^L$/), gf: i(/^GF$/), ga: i(/^GA$/), pts: i(/^Pts$/), team: i(/^Team/) };
  if (Object.values(c).some(x => x < 0)) return;
  const rows = g.slice(1).filter(r => r[c.team] && r[c.pts] && r[c.team] !== r[c.pts]).map((r, k) => { const v = q => N($(r[c[q]]).text()), n = cleanTeam($, r[c.team]); return { name: nt ? nat(n)[0] : n, flag: nt ? nat(n)[1] : '', rank: N($(r[0]).text()) || k + 1, p: v('p'), w: v('w'), d: v('d'), l: v('l'), gf: v('gf'), ga: v('ga'), gd: v('gf') - v('ga'), pts: v('pts') }; }).filter(r => r.name);
  if (rows.length > 2) out.push({ name: VI(head($, t)), rows }); }); return out.slice(0, 16); };
const scorers = ($, max = 30) => { let res = []; $('table.wikitable').each((_, t) => { if (res.length) return; const g = grid($, t); if (g.length < 4) return; const h = g[0].map(e => T($(e).text())), p = h.findIndex(x => /^(Player|Name|Scorer)/.test(x)), c = h.findIndex(x => /^(Club|Team)/.test(x)), q = h.findIndex(x => /^(Goals|Total)/.test(x)); if (p < 0 || c < 0 || q < 0 || /own|assist|clean|hat/i.test(head($, t)) || h.some(x => /Against|Result/.test(x))) return;
  res = g.slice(1).filter(r => r[p] && r[q] && r[p] !== r[q]).map(r => { const e = $(r[p]), f = e.find('.flagicon a').attr('title') || e.find('.flagicon img').attr('alt') || ''; const [n, fl] = nat(f); return { name: cleanTeam($, r[p]), nat: n, flag: fl, club: cleanTeam($, r[c]), g: N($(r[q]).text()) }; }).filter(r => r.name && r.g > 0 && r.g < 90 && !/^\d+$/.test(r.name)); }); return res.slice(0, max); };
const off = (d, tz) => { const s = new Date(d).toLocaleString('en-US', { timeZone: tz, timeZoneName: 'longOffset' }).split('GMT')[1] || '+00:00'; return s; };
const when = (day, txt, tz) => { const m = /(\d{1,2})[:.](\d\d)(?:\s*([ap])\.?m)?/i.exec(txt); if (!m) return [day, null]; let h = +m[1]; if (m[3]) h = h % 12 + (/p/i.test(m[3]) ? 12 : 0); const u = /UTC\s*([+−-])\s*(\d{1,2})(?::(\d\d))?/.exec(txt), o = u ? (u[1] === '+' ? '+' : '-') + u[2].padStart(2, '0') + ':' + (u[3] || '00') : tz ? off(day + 'T12:00:00Z', tz) : null; if (!o) return [day, null]; const d = new Date(`${day}T${String(h).padStart(2, '0')}:${m[2]}:00${o}`); return isNaN(d) ? [day, null] : [day, d.toISOString()]; };
const score = s => { const m = /(\d+)\s*[–-]\s*(\d+)/.exec(s); return m ? [+m[1], +m[2]] : null; };
const boxes = ($, nt, tz) => $('.footballbox').toArray().map(b => { const e = $(b), day = T(e.find('.bday').first().text()); if (!/^\d{4}-\d\d-\d\d$/.test(day)) return null; const s = score(T(e.find('.fscore').text())), nm = q => { const n = cleanTeam($, e.find(q)[0]); return nt ? nat(n) : [n, '']; }, [d, at] = when(day, T(e.find('.ftime').text()), tz), pen = /\((\d+)[–-](\d+) p\)|(\d+)[–-](\d+)\s*$/.exec(''); void pen; const [h, hf] = nm('.fhome'), [a, af] = nm('.faway'); return h && a ? { d, at, h, hf, a, af, s, r: VI(head($, b)) } : null; }).filter(Boolean);
const M = 'January February March April May June July August September October November December'.split(' ');
const vnMatches = $ => $('table.vevent').toArray().map(t => { let y = ''; let e = $(t); for (let k = 0; k < 6 && !y && e.length; k++) { e.prevAll('h2,h3,.mw-heading').each((_, q) => { const m = /^20\d\d$/.exec(T($(q).text())); if (m && !y) y = m[0]; }); e = e.parent(); } const r = $(t).find('tr'), c = r.first().children('td'), x = T(c.eq(0).text()), md = /(?:(\d{1,2}) )?(January|February|March|April|May|June|July|August|September|October|November|December)(?: (\d{1,2})(?!\d))?/.exec(x); if (!y || !md) return null; const dd = md[1] || md[3], mo = String(M.indexOf(md[2]) + 1).padStart(2, '0'), day = dd ? `${y}-${mo}-${dd.padStart(2, '0')}` : null; const [, at] = day ? when(day, T(r.eq(1).children('td').eq(0).text()), null) : [0, null]; const nm = i => nat(cleanTeam($, c[i])); const [h, hf] = nm(1), [a, af] = nm(3); return { d: day, m: `${y}-${mo}`, at, h, hf, a, af, s: score(T(c.eq(2).text())), c: T(c.eq(0).find('small').text()).replace(/Friendly/, 'Giao hữu').replace(/ GS$/, ', vòng bảng').replace(/ Qualification| qualification/, ', vòng loại').replace(/AFC Asian Cup/, 'Asian Cup').replace(/ASEAN Championship/, 'ASEAN Cup'), v: T(c.eq(4).text()) }; }).filter(Boolean);

const write = (f, o) => fs.writeFileSync(`${OUT}/${f}.json`, JSON.stringify(o)), old = f => { try { return JSON.parse(fs.readFileSync(`${OUT}/${f}.json`)); } catch { return null; } };
const at = new Date().toISOString(), idx = [], all = [], fx = [], log = [];
for (const [id, name, g, p1, p2, tz] of L) {
  let r = null;
  try {
    const $ = await page(p1), nt = g === 'nt'; r = { id, name, g, at, src: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(p1.replaceAll(' ', '_')), tables: tables($, nt), scorers: scorers($), matches: p2 ? boxes(await page(p2), nt, tz) : boxes($, nt, tz) };
    if (!r.tables.length && !r.scorers.length && !r.matches.length) throw new Error('trong');
    write('l/' + id, r); log.push(`${id} bang=${r.tables.map(t => t.name + ':' + t.rows.length)} ghiban=${r.scorers.length} tran=${r.matches.length}`);
  } catch (e) { r = old('l/' + id); log.push(`${id} LOI ${e.message}${r ? ', giu ban cu' : ''}`); }
  if (!r) continue;
  idx.push({ id, name, g, t: r.tables.length, s: r.scorers.length, m: r.matches.length });
  if (!['nt', 'cup'].includes(g)) for (const s of r.scorers) all.push({ ...s, lg: name });
  for (const m of r.matches) { const k = (new Date(m.at || m.d) - Date.now()) / 864e5; if (k > -8 && k < 45) fx.push({ ...m, l: id }); }
  for (const k in cache) if (k !== p1) delete cache[k];
}
// Một cầu thủ đá hai giải trong mùa thì cộng dồn
const by = new Map(); for (const s of all) { const k = s.name + '|' + s.nat, o = by.get(k); if (!o) by.set(k, { ...s }); else if (o.lg !== s.lg) { o.g += s.g; o.club += ' / ' + s.club; o.lg += ' / ' + s.lg; } }
const top = { at, season: [...by.values()].sort((a, b) => b.g - a.g || a.name.localeCompare(b.name)).slice(0, 100), leagues: idx.filter(x => !['nt', 'cup'].includes(x.g) && x.s).length };
const list = async (t, f) => { const $ = await page(t); let best = []; $('table.wikitable').each((_, e) => { const r = f($, grid($, e)); if (r && r.length > best.length) best = r; }); if (best.length < 20) throw new Error('danh sach ngan'); return best; };
const prev = old('top') || {};
try { top.career = await list("List of men's footballers with 500 or more goals", ($, g) => { const h = g[0].map(e => T($(e).text())), q = h.indexOf('Goals'), p = h.indexOf('Player'), m = h.indexOf('Matches'), s = h.findIndex(x => /span/.test(x)); return q > 0 && p > 0 && g.slice(1).map(r => ({ name: cleanTeam($, r[p]).replace(/\*$/, ''), nat: nat($(r[p]).find('.flagicon a').attr('title') || $(r[p]).find('.flagicon img').attr('alt'))[0], g: N($(r[q]).text()), m: m > 0 ? N($(r[m]).text()) : null, y: s > 0 ? T($(r[s]).text()) : '' })).filter(r => r.g > 400); }); } catch (e) { top.career = prev.career; log.push('career ' + e.message); }
try { top.intl = await list("List of men's footballers with 50 or more international goals", ($, g) => { const h = g[0].map(e => T($(e).text())), q = h.indexOf('Goals'), p = h.indexOf('Player'), n = h.findIndex(x => /Nation|Country/.test(x)), m = h.indexOf('Caps'), s = h.findIndex(x => /span/.test(x)); return q > 0 && n > 0 && g.slice(1).map(r => ({ name: cleanTeam($, r[p]).replace(/\*$/, ''), nat: nat(cleanTeam($, r[n]))[0], flag: nat(cleanTeam($, r[n]))[1], g: N($(r[q]).text()), m: N($(r[m]).text()), y: T($(r[s]).text()) })).filter(r => r.g >= 50); }); } catch (e) { top.intl = prev.intl; log.push('intl ' + e.message); }
write('top', top);
const home = old('index') || {}; let fifa = home.fifa, vn = home.vn;
try { const $ = await page("FIFA Men's World Ranking"), t = $('table.wikitable')[0], d = /as of (.+?\d{4})/.exec(T($(t).text())); fifa = { at: d?.[1] || '', rows: grid($, t).map(r => r.map(e => T($(e).text()))).filter(r => /^\d+$/.test(r[0]) && /\d{3}/.test(r.at(-1))).map(r => ({ rank: +r[0], ch: r[1], team: nat(r[2])[0], flag: nat(r[2])[1], pts: r.at(-1) })) }; } catch (e) { log.push('fifa ' + e.message); }
try { const m = vnMatches(await page('Vietnam national football team results (2020–present)')); if (m.length < 5) throw new Error('it tran'); vn = m.slice(-40); } catch (e) { log.push('vn ' + e.message); }
write('index', { at, leagues: idx, fifa, vn, fx: fx.sort((a, b) => (a.at || a.d).localeCompare(b.at || b.d)) });
fs.writeFileSync(OUT + '/nhat-ky.txt', [at, ...log, `top mua: ${top.season.length}, su nghiep: ${top.career?.length}, tuyen: ${top.intl?.length}, fifa: ${fifa?.rows?.length}, vn: ${vn?.length}, lich: ${fx.length}`].join('\n'));
console.log(log.join('\n')); if (idx.length < 15) process.exit(1);
