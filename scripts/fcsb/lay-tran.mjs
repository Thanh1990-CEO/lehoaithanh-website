// Gộp lịch thi đấu và kết quả từ OpenLigaDB (ODbL) và Wikipedia (CC BY-SA), kèm số liệu trước trận.
// Ghi ra: t/<ngày>.json (trận theo ngày, giờ Việt Nam), m/<giải>.json (trận theo giải), t/index.json.
import fs from 'node:fs';
import { page, cache, T, nat, cleanTeam, when, score, key, like, best, sleep, grid } from './chung.mjs';
import { GT } from './gia-tri.mjs';
const OUT = process.argv[2], UA = { 'user-agent': 'FCSongBeBot/1.0 (https://github.com/Thanh1990-CEO/lehoaithanh-website; trang tin doi bong phong trao)' };
for (const d of ['t', 'm', 'h', 's']) fs.mkdirSync(`${OUT}/${d}`, { recursive: true });
const rd = (f, o = null) => { try { return JSON.parse(fs.readFileSync(`${OUT}/${f}.json`)); } catch { return o; } }, wr = (f, o) => fs.writeFileSync(`${OUT}/${f}.json`, JSON.stringify(o)), log = [];
const vnDay = d => new Date(+new Date(d) + 7 * 36e5).toISOString().slice(0, 10), now = Date.now(), Y = '2026–27 ', VER = 3;
const NAME = { VL1: 'V.League 1', VL2: 'V.League 2', PL: 'Ngoại hạng Anh', PD: 'La Liga', SA: 'Serie A', BL1: 'Bundesliga', FL1: 'Ligue 1', CL: 'Champions League', EL: 'Europa League', ECL: 'Conference League', ACL: 'AFC Champions League', AC2: 'AFC Champions League Two', ACC: 'Cúp CLB Đông Nam Á', NL1: 'VĐQG Hà Lan', PT1: 'VĐQG Bồ Đào Nha', DE2: 'Hạng nhì Đức', EN2: 'Hạng nhất Anh', TR1: 'VĐQG Thổ Nhĩ Kỳ', SC1: 'VĐQG Scotland', BE1: 'VĐQG Bỉ', KSA: 'VĐQG Ả Rập Xê Út', DFB: 'Cúp quốc gia Đức', CDR: 'Cúp Nhà vua Tây Ban Nha', SCE: 'Siêu cúp Tây Ban Nha', CIT: 'Cúp quốc gia Ý', SCI: 'Siêu cúp Ý', CDF: 'Cúp quốc gia Pháp', TCH: 'Siêu cúp Pháp', TPT: 'Cúp quốc gia Bồ Đào Nha', TLG: 'Cúp Liên đoàn Bồ Đào Nha', FAC: 'Cúp FA', EFL: 'Cúp Liên đoàn Anh', ES2: 'Hạng nhì Tây Ban Nha', IT2: 'Hạng nhì Ý', VN: 'Đội tuyển Việt Nam' };
const HOT = ['VN', 'ASEAN', 'ASIAN', 'WC', 'VL1', 'CL', 'PL', 'PD', 'SA', 'BL1', 'FL1', 'EL'];
const L = rd('index', { leagues: [] }).leagues, ORD = [...new Set([...HOT, 'VL2', 'ECL', 'ACL', 'AC2', 'ACC', 'FAC', 'EFL', 'CDR', 'SCE', 'CIT', 'SCI', 'DFB', 'CDF', 'TCH', 'PT1', 'TPT', 'TLG', 'NL1', ...L.map(x => x.id)])];
for (const x of L) NAME[x.id] ??= ['asia', 'eu', 'am', 'af'].includes(x.g) && !/^(Hạng|Mỹ)/.test(x.name) ? 'VĐQG ' + x.name : x.name;

// ---- đội và hạng
const ST = {}, ALL = [];
for (const x of L) { const s = rd('s/' + x.id); if (!s) continue; ST[x.id] = Object.entries(s.teams).map(([w, t]) => ({ ...t, w, k: key(t.n), lg: x.id })); ALL.push(...ST[x.id]); }
const find = (n, lg) => (ST[lg] && best(n, ST[lg], .5)) || (ST[lg] ? null : best(n, ALL, .84)), val = GT.map(([n, v, s]) => ({ n, v, s, k: key(n) })), logo = {};
const POOL = [], lost = {};
const add = (l, m) => { const H = find(m.h, l), A = find(m.a, l); if (ST[l]) for (const [n, t] of [[m.h, H], [m.a, A]]) if (!t) (lost[l] ??= new Set()).add(n); POOL.push({ l, ...m, h: ST[l] && H ? H.n : m.h, a: ST[l] && A ? A.n : m.a, H, A }); };

// ---- OpenLigaDB
for (const [l, c] of [['PL', 'pl'], ['BL1', 'bl1'], ['DE2', 'bl2'], ['NL1', 'ere'], ['CL', 'ucl'], ['EL', 'uel2026'], ['ECL', 'uecl2026'], ['DFB', 'dfb']]) {
  try {
    const j = await (await fetch(`https://api.openligadb.de/getmatchdata/${c}/2026`, { headers: UA, signal: AbortSignal.timeout(40000) })).json(); await sleep(500);
    let n = 0; for (const m of j) {
      if (/unbekannt|tbd|offen|^n\.?n|sieger|unknown/i.test(m.team1?.teamName + ' ' + m.team2?.teamName)) continue;
      const nm = t => String(t.teamName).replace(/ \([A-Z]{2,3}\)$/, ''), res = k => m.matchResults?.find(r => k.test(r.resultName) ), f = m.matchResults?.find(r => r.resultTypeID === 2) || res(/End/i), ht = res(/Halb/i), at = m.matchDateTimeUTC; let hs = 0;
      for (const t of [m.team1, m.team2]) if (/^https:/.test(t.teamIconUrl || '')) logo[key(nm(t))] ??= t.teamIconUrl;
      add(l, { at, d: vnDay(at), h: nm(m.team1), a: nm(m.team2), s: m.matchIsFinished && f ? [f.pointsTeam1, f.pointsTeam2] : null, ht: m.matchIsFinished && ht ? [ht.pointsTeam1, ht.pointsTeam2] : null, r: String(m.group?.groupName || '').replace(/^(\d+)\. (Spieltag|Speelronde|Runde)$/, 'Vòng $1').replace(/^(?:Matchday|Spieltag|Gameweek) (\d+)$/, 'Vòng $1').replace(/Achtelfinale/, 'Vòng 16 đội').replace(/Viertelfinale/, 'Tứ kết').replace(/Halbfinale/, 'Bán kết').replace(/^Finale$/, 'Chung kết').replace(/Ligaphase.*|League Phase.*/i, ''), v: m.location?.locationStadium || '', g: (m.goals || []).map(g => { const side = g.scoreTeam1 > hs ? 0 : 1; hs = g.scoreTeam1; return [side, g.goalGetterName || '', g.matchMinute ? String(g.matchMinute) : '', g.isOwnGoal ? 'og' : g.isPenalty ? 'p' : '']; }).filter(g => g[1]), q: 3 }); n++;
    } log.push(`OL ${l} ${n}`);
  } catch (e) { log.push(`OL ${l} LOI ${e.message}`); }
}

// ---- Wikipedia: chỉ tải lại trang có bản sửa mới
const C = rd('nguon', {}), api = async (w, q) => { await sleep(300); return (await fetch(`https://${w}.wikipedia.org/w/api.php?` + new URLSearchParams({ format: 'json', formatversion: '2', ...q }), { headers: UA, signal: AbortSignal.timeout(30000) })).json(); };
const revs = async (w, ts) => { const o = {}; for (let i = 0; i < ts.length; i += 50) { const j = await api(w, { action: 'query', prop: 'info', redirects: '1', titles: ts.slice(i, i + 50).join('|') }); const back = {}; for (const r of [...(j.query?.normalized || []), ...(j.query?.redirects || [])]) back[r.to] = back[r.from] || r.from; for (const p of j.query?.pages || []) if (p.lastrevid) { o[p.title] = p.lastrevid; if (back[p.title]) o[back[p.title]] = p.lastrevid; } } return o; };
const cached = async (w, t, rev, f) => { const c = C[w + t]; if (c && c.r === rev && c.v === VER) return c.d; const d = f(await page(t, w)); delete cache[t]; return (C[w + t] = { r: rev, v: VER, d }).d; };
const MON = 'January February March April May June July August September October November December'.split(' ');
const goals = ($, td, side) => { const o = []; let red = 0; $(td).find('li').each((_, li) => { const e = $(li), who = T(e.find('a').not('.mw-file-description').first().text() || e.text().replace(/\d.*/, '')), x = e.html(); if (/Sent off|Red card|Thẻ đỏ|đuổi/i.test(x)) red++; if (!/title="(Goal|Bàn thắng|Penalty|Own goal|Phản lưới)|fb-goal|Bàn thắng/i.test(x)) return; const og = /o\.?g\.?|phản lưới|l\.n\./i.test(T(e.text())), pen = /pen|ph\.?đ/i.test(T(e.text())); const cl = e.clone(); cl.find('[title*="ooked"],[title*="ent off"],[alt*="card"]').parent().next().remove(); for (const m of T(cl.text()).matchAll(/(\d{1,3})(?:\s*\+\s*(\d{1,2}))?\s*['′’]/g)) o.push([side, who, m[1] + (m[2] ? '+' + m[2] : ''), og ? 'og' : pen ? 'p' : '']); }); return [o, red]; };
const half = (s, g) => { if (!s || g.length !== s[0] + s[1]) return null; const n = i => g.filter(x => x[0] === i).length; if (n(0) !== s[0]) return null; const h = i => g.filter(x => x[0] === i && parseInt(x[2]) <= 45).length; return [h(0), h(1)]; };
const RD = s => { s = T(s).replace(/^\(|\)$/g, ''); if (/^\d{1,2}$/.test(s)) return 'Vòng ' + s; return ({ F: 'Chung kết', Final: 'Chung kết', SF: 'Bán kết', QF: 'Tứ kết', R16: 'Vòng 16 đội', R32: 'Vòng 32 đội' })[s] || s.replace(/^Round of (\d+)/, 'Vòng $1 đội').replace(/^Quarter-?finals?/, 'Tứ kết').replace(/^Semi-?finals?/, 'Bán kết').replace(/^(First|Second|Third|Fourth|Fifth) round/, (_, w) => 'Vòng ' + { First: 1, Second: 2, Third: 3, Fourth: 4, Fifth: 5 }[w]).replace(/^Matchday /, 'Vòng '); };
// Trang mùa giải của câu lạc bộ (Wikipedia tiếng Anh)
const club = $ => { const o = [], hd = []; $('h2,h3,h4,h5,table.vevent,.footballbox').each((_, el) => { const e = $(el), n = /^h(\d)$/.exec(el.tagName); if (n) { hd.length = +n[1]; hd[+n[1]] = T(e.text()); return; }
  const P = hd.filter(Boolean).reverse(); let x, h, a, s, tm, g = [], r = '', v = '', red = [0, 0];
  if (e.is('.footballbox')) { x = T(e.find('.fdate').text()); h = cleanTeam($, e.find('.fhome')[0]); a = cleanTeam($, e.find('.faway')[0]); s = score(T(e.find('.fscore').text())); tm = T(e.find('.ftime').text()); const [g0, r0] = goals($, e.find('.fhgoal'), 0), [g1, r1] = goals($, e.find('.fagoal'), 1); g = [...g0, ...g1]; red = [r0, r1]; v = T(e.find('.fright a').first().text()); }
  else { const R = e.find('tr'), c = R.first().children('td,th'), c2 = R.eq(1).children('td,th'); x = T(c.eq(0).text()); r = RD(c.eq(0).find('small').text()); h = cleanTeam($, c[1]); a = cleanTeam($, c[3]); s = score(T(c.eq(2).text())); tm = T(c2.eq(0).text()); const [g0, r0] = goals($, c2[1], 0), [g1, r1] = goals($, c2[3], 1); g = [...g0, ...g1]; red = [r0, r1]; v = T(e.find('.location').first().text()); }
  const m = /(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December) (20\d\d)/.exec(x); if (!m || !h || !a) return; o.push({ P, d: `${m[3]}-${String(MON.indexOf(m[2]) + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`, tm, h, a, s, g, r, v, red }); }); return o; };
const CMP = [[/friendl|pre-?season|overview|overall/i, ''], [/Champions League|Europa|Conference|Club World|Super Cup|Intercontinental/i, ''], [/^Copa del Rey/i, 'CDR'], [/Supercopa de Espa/i, 'SCE'], [/^Coppa Italia/i, 'CIT'], [/Supercoppa/i, 'SCI'], [/^Coupe de France/i, 'CDF'], [/Trophée/i, 'TCH'], [/^Taça de Portugal/i, 'TPT'], [/^Taça da Liga/i, 'TLG'], [/^FA Cup/i, 'FAC'], [/^(EFL|Carabao|League) Cup/i, 'EFL'], [/^La Liga/i, 'PD'], [/^(Segunda División|LaLiga 2)/i, 'ES2'], [/^Serie A/i, 'SA'], [/^Serie B/i, 'IT2'], [/^Ligue 1/i, 'FL1'], [/^Primeira Liga/i, 'PT1'], [/^Premier League/i, 'PL'], [/^(EFL )?Championship/i, 'EN2'], [/^Süper Lig/i, 'TR1'], [/^Scottish Premiership/i, 'SC1'], [/^Belgian Pro League/i, 'BE1'], [/^Saudi Pro League/i, 'KSA']];
for (const [ct, tz, skip] of [['Spanish', 'Europe/Madrid'], ['Italian', 'Europe/Rome'], ['French', 'Europe/Paris'], ['Portuguese', 'Europe/Lisbon'], ['English', 'Europe/London', ['PL']], ['Turkish', 'Europe/Istanbul'], ['Scottish', 'Europe/London'], ['Belgian', 'Europe/Brussels'], ['Saudi Arabian', 'Asia/Riyadh']]) {
  try {
    const j = await api('en', { action: 'query', list: 'categorymembers', cmlimit: '200', cmtype: 'page', cmtitle: `Category:${ct} football clubs 2026–27 season` }), ts = (j.query?.categorymembers || []).map(x => x.title).filter(t => /^2026–27 /.test(t) && !/women|femen|\(women\)|Lyonnes|Under-|Femminile|Ladies|Academy| B season| II /i.test(t)), rv = await revs('en', ts); let n = 0, bad = 0;
    for (const t of ts) { try { for (const m of await cached('en', t, rv[t], club)) { let l = null; for (const h of m.P) { const f = CMP.find(([k]) => k.test(h)); if (f) { l = f[1]; break; } } if (!l || skip?.includes(l)) continue; const [, at] = when(m.d, m.tm, tz); add(l, { at, d: at ? vnDay(at) : m.d, h: m.h, a: m.a, s: m.s, ht: half(m.s, m.g), r: m.r, v: m.v, g: m.g, red: m.red, q: 1 }); n++; } } catch (e) { bad++; } }
    log.push(`${ct}: ${ts.length} trang, ${n} tran${bad ? ', loi ' + bad : ''}`);
  } catch (e) { log.push(`${ct} LOI ${e.message}`); }
}
// V.League: Wikipedia tiếng Việt có đủ lịch từng vòng
const vl = $ => { const o = []; let r = ''; $('h2,h3,h4,h5,.vevent').each((_, el) => { const e = $(el); if (/^h\d$/.test(el.tagName)) { r = T(e.text()).replace(/\[.*/, ''); return; } const R = e.find('table tr'), c = R.first().children('td,th'), c2 = R.eq(1).children('td,th'), x = T(c.eq(0).text()), m = /(\d{1,2}) tháng (\d{1,2}) năm (20\d\d)/.exec(x); if (!m) return; const [g0, r0] = goals($, c2[1], 0), [g1, r1] = goals($, c2[3], 1); o.push({ d: `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`, tm: T(c2.eq(0).text()), h: T(c.eq(1).text()), a: T(c.eq(3).text()), s: score(T(c.eq(2).text())), g: [...g0, ...g1], red: [r0, r1], r: /^Vòng/.test(r) ? r : '', v: T(e.find('.location').first().text()) }); }); return o; };
for (const [l, t] of [['VL1', 'Giải bóng đá Vô địch Quốc gia 2026–27'], ['VL2', 'Giải bóng đá Hạng Nhất Quốc gia 2026–27']]) try { const rv = await revs('vi', [t]), M = await cached('vi', t, rv[t], vl); for (const m of M) { const [, at] = when(m.d, m.tm + ' UTC+7', null); add(l, { ...m, tm: undefined, at, ht: half(m.s, m.g), q: 3 }); } log.push(`${l} ${M.length} tran`); } catch (e) { log.push(`${l} LOI ${e.message}`); }
// Các giải có lịch sẵn từ bước trước và đội tuyển Việt Nam
for (const x of L) for (const m of rd('l/' + x.id, { matches: [] }).matches) add(x.id, { at: m.at, d: m.at ? vnDay(m.at) : m.d, h: m.h, a: m.a, hf: m.hf, af: m.af, s: m.s, r: m.r, q: 0 });
for (const m of rd('index', {}).vn || []) if (m.d) add('VN', { at: m.at, d: m.at ? vnDay(m.at) : m.d, h: m.h, a: m.a, hf: m.hf, af: m.af, s: m.s, r: m.c, v: m.v, q: 2 });

// ---- bỏ trùng: cùng giải, cùng cặp đội, lệch không quá 4 ngày
const seen = new Map(), M = [];
for (const m of POOL.sort((a, b) => (b.q + (b.s ? 2 : 0)) - (a.q + (a.s ? 2 : 0)))) { const id = m.l + '|' + key(m.h) + '|' + key(m.a), o = (seen.get(id) || []).find(x => Math.abs(new Date(x.d) - new Date(m.d)) <= 4 * 864e5); if (o) { o.at ??= m.at; o.s ??= m.s; o.ht ??= m.ht; o.r ||= m.r; o.v ||= m.v; if (!o.g?.length) o.g = m.g; if (!o.red?.some(Boolean)) o.red = m.red; continue; } seen.set(id, [...(seen.get(id) || []), m]); M.push(m); }
// Trận tuyển Việt Nam đã nằm trong giải khác thì chỉ giữ ở mục đội tuyển
const vk = new Set(M.filter(m => m.l === 'VN').map(m => m.d + m.h + m.a)), MM = M.filter(m => m.l === 'VN' || !vk.has(m.d + m.h + m.a));

// ---- lịch sử đối đầu: 5 mùa trước lấy một lần rồi giữ lại, mùa này lấy từ lịch
const PS = { VL1: ['2025–26 V.League 1', '2024–25 V.League 1', '2023–24 V.League 1', '2023 V.League 1', '2022 V.League 1'], VL2: ['2025–26 V.League 2', '2024–25 V.League 2', '2023–24 V.League 2', '2023 V.League 2', '2022 V.League 2'] };
for (const [l, n] of [['PL', 'Premier League'], ['PD', 'La Liga'], ['SA', 'Serie A'], ['BL1', 'Bundesliga'], ['FL1', 'Ligue 1'], ['PT1', 'Primeira Liga'], ['NL1', 'Eredivisie'], ['DE2', '2. Bundesliga'], ['EN2', 'EFL Championship'], ['TR1', 'Süper Lig'], ['SC1', 'Scottish Premiership'], ['KSA', 'Saudi Pro League']]) PS[l] = ['2025–26', '2024–25', '2023–24', '2022–23', '2021–22'].map(y => y + ' ' + n);
const mat = $ => { const o = []; $('table.wikitable').each((_, t) => { const g = grid($, t); if (g.length < 6 || !/Home/.test($(g[0]?.[0]).text())) return; const id = e => $(e).find('a').attr('title') || T($(e).text()), H = g[0].map(id); for (const r of g.slice(1)) for (let i = 1; i < r.length; i++) { const s = score(T($(r[i]).text())); if (s && H[i]) o.push([id(r[0]), H[i], ...s]); } }); return o; };
const HH = {};
for (const [l, ts] of Object.entries(PS)) { const o = rd('h/' + l, {}); let ch = false; for (const t of ts) if (!o[t]) try { const d = mat(await page(t)); delete cache[t]; if (d.length < 20) throw new Error('khong co bang'); const ids = [...new Set(d.flatMap(x => [x[0], x[1]]))], rn = {}; for (let i = 0; i < ids.length; i += 50) { const j = await api('en', { action: 'query', redirects: '1', titles: ids.slice(i, i + 50).join('|') }); for (const r of j.query?.redirects || []) rn[r.from] = r.to; } o[t] = d.map(x => [rn[x[0]] || x[0], rn[x[1]] || x[1], x[2], x[3]]); ch = true; } catch (e) { log.push(`h2h ${t}: ${e.message}`); } if (ch) wr('h/' + l, o); HH[l] = o; }
const curW = {}; { const all = [...new Set(ALL.map(t => t.w))]; for (let i = 0; i < all.length; i += 50) { const j = await api('en', { action: 'query', redirects: '1', titles: all.slice(i, i + 50).join('|') }); for (const r of j.query?.redirects || []) curW[r.from] = r.to; } }
const W = t => curW[t.w] || t.w;
const h2h = m => { const o = []; for (const x of MM) if (x !== m && x.s && ((x.h === m.h && x.a === m.a) || (x.h === m.a && x.a === m.h)) && x.d < m.d) o.push([x.d, x.h === m.h ? 0 : 1, ...x.s, x.l === m.l ? '' : NAME[x.l]]); o.sort((a, b) => b[0].localeCompare(a[0])); if (m.H && m.A && m.H.lg === m.A.lg && HH[m.H.lg]) for (const [t, R] of Object.entries(HH[m.H.lg])) for (const r of R) { const k = r[0] === W(m.H) && r[1] === W(m.A) ? 0 : r[0] === W(m.A) && r[1] === W(m.H) ? 1 : -1; if (k >= 0) o.push(['Mùa ' + t.split(' ')[0], k, r[2], r[3], '']); } return o.slice(0, 10); };
// Thành tích sân nhà, sân khách lấy từ lịch nếu đủ trận, không thì từ bảng kết quả chéo
const rec = (t, i) => t && t[i ? 'a' : 'h'].slice(0, 3), side = (t, i, n) => { const v = best(n, val, .95) || (t && best(t.n, val, .95)); return { ...(t ? { lg: t.lg, r: t.r, p: t.p, pts: t.pts, w: rec(t, i) } : {}), ...(v ? { v: v.v, vs: v.s } : {}) }; };
const out = m => { const lh = logo[key(m.h)], la = logo[key(m.a)], o = { l: m.l, at: m.at || undefined, d: m.d, h: m.h, a: m.a, lh, la, hf: m.hf || undefined, af: m.af || undefined, s: m.s || undefined, ht: m.ht || undefined, r: m.r || undefined, v: m.v || undefined, g: m.g?.length ? m.g : undefined, red: m.red?.some(Boolean) ? m.red : undefined }; if (!m.s) { o.x = { h: side(m.H, 0, m.h), a: side(m.A, 1, m.a), hh: h2h(m) }; } return o; };
const ds = o => new Date(now + 7 * 36e5 + o * 864e5).toISOString().slice(0, 10), lo = ds(-14), hi = ds(45), srt = (a, b) => (a.at || a.d + 'T23').localeCompare(b.at || b.d + 'T23'), rk = l => { const i = ORD.indexOf(l); return i < 0 ? 999 : i; };
const days = {}; for (const m of MM.sort(srt)) if (m.d >= lo && m.d <= hi) (days[m.d] ??= []).push(out(m));
for (const f of fs.readdirSync(OUT + '/t')) fs.unlinkSync(`${OUT}/t/${f}`);
for (const [d, a] of Object.entries(days)) wr('t/' + d, a.sort((x, y) => rk(x.l) - rk(y.l) || srt(x, y)));
const lgs = [], td = ds(0); for (const l of [...new Set(MM.map(m => m.l))].sort((a, b) => rk(a) - rk(b))) { const a = MM.filter(m => m.l === l).sort(srt), up = a.filter(m => !m.s && m.d >= td).slice(0, 45), dn = a.filter(m => m.s).slice(-60); if (!up.length && !dn.length) continue; wr('m/' + l, { id: l, name: NAME[l] || l, up: up.map(out), dn: dn.map(out).reverse() }); lgs.push([l, NAME[l] || l, up.length, dn.length]); }
wr('t/index', { at: new Date().toISOString(), days: Object.fromEntries(Object.entries(days).map(([d, a]) => [d, [a.filter(m => m.s).length, a.filter(m => !m.s).length]])), leagues: lgs, hot: HOT.filter(h => lgs.some(x => x[0] === h)) });
wr('nguon', C);
for (const [l, s] of Object.entries(lost)) log.push(`khong ghep ${l}: ${[...s].join(' | ')}`);
log.push(`tong ${MM.length} tran, ${Object.keys(days).length} ngay, giai: ${lgs.map(x => x.join(':')).join(', ')}`);
fs.writeFileSync(OUT + '/nhat-ky-tran.txt', log.join('\n')); console.log(log.join('\n'));
if (MM.length < 300) process.exit(1);
