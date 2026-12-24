// Hình phân tích dùng chung: sân bóng, bản đồ dứt điểm, sơ đồ đội hình, biểu đồ năng lực
{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),vi=(n,d=1)=>n==null?'–':n.toFixed(d).replace('.',',');
const LV=['','Cần xét lại','Yếu','Kém','Trung bình','Khá','Tốt','Chuyên nghiệp'];
// Điểm trận 1-10 sang 7 mức
const rl=r=>r==null?0:1+[4,5,5.5,6.5,7.5,8.5].filter(t=>r>=t).length;
const badge=r=>r==null?'<span class="rt">–</span>':`<span class="rt l${rl(r)}" title="${LV[rl(r)]}">${vi(r)}</span>`,lvl=n=>n?`<span class="lv l${n}">${LV[n]}</span>`:'<span class="lv">Chưa đánh giá</span>';
// Nửa sân: x 0-100 ngang, y 0-100 từ khung thành ra giữa sân
const HALF='<g fill="none" stroke="#8FB3B6" stroke-width="2.5"><path d="M20 20h680v525H20zM158 20v165h403V20M268 20v55h183V20M286 185a92 92 0 0 0 147 0M268 545a92 92 0 0 1 184 0"/><path stroke-width="4" d="M323 20V6h73v14"/></g><circle cx="360" cy="130" r="3.5" fill="#8FB3B6"/>';
const sx=x=>20+x*6.8,sy=y=>20+y*5.25;
const dot=(s,i)=>{const x=sx(s.x),y=sy(s.y);return s.r==='g'?`<path d="M${x} ${y}L360 20" stroke="#FF6A00" stroke-width="2" opacity=".5"/><circle cx="${x}" cy="${y}" r="13" fill="#FF6A00" stroke="#8A3900" stroke-width="2"/>`:s.r==='t'?`<circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="#006D77" stroke-width="4"/>`:`<circle cx="${x}" cy="${y}" r="9" fill="#fff" fill-opacity=".7" stroke="#7A8F92" stroke-width="2.5"/>`};
const order={m:0,t:1,g:2};
const shots=(S,id='')=>`<svg class="pitch" ${id&&`id="${id}"`} viewBox="0 0 720 560" role="img" aria-label="Bản đồ dứt điểm: ${S.length} lần, ${S.filter(s=>s.r==='g').length} bàn"><rect width="720" height="560" fill="#F3F8F8"/>${HALF}${S.slice().sort((a,b)=>order[a.r]-order[b.r]).map(dot).join('')}</svg>`;
const shotBox=S=>{const c=f=>S.filter(f).length,g=c(s=>s.r==='g'),t=c(s=>s.r!=='m');return`<div class="sbx"><div>${shots(S)}<div class="key"><span><i style="background:#FF6A00"></i>Bàn thắng</span><span><i style="border:3px solid #006D77"></i>Trúng đích</span><span><i style="border:2px solid #7A8F92"></i>Không trúng</span></div></div><dl class="nums">${[[S.length,'lần dứt điểm'],[g,'bàn thắng'],[S.length?Math.round(100*t/S.length)+'%':'–','trúng đích'],[c(s=>s.b==='p'),'chân phải'],[c(s=>s.b==='t'),'chân trái'],[c(s=>s.b==='d'),'đánh đầu']].map(([a,b])=>`<div><dd class="big">${a}</dd><dt>${b}</dt></div>`).join('')}</dl></div>`};
// Sơ đồ "3-2-3": các tuyến từ hậu vệ lên tiền đạo, thủ môn luôn đứng dưới cùng
const lines=f=>{const l=(String(f||'').match(/\d+/g)||[]).map(Number).filter(n=>n>0&&n<7);return l.length&&l.reduce((a,b)=>a+b,0)<=10?l:[]};
const spots=f=>{const l=lines(f),P=[[50,91]];l.forEach((n,i)=>{const y=l.length>1?67-i*(54/(l.length-1)):45;for(let k=0;k<n;k++)P.push([n===1?50:14+72*k/(n-1),y+(n>2&&(k===0||k===n-1)?-2:0)])});return P};
const field=(f,cell)=>`<div class="fld"><svg viewBox="0 0 680 900" preserveAspectRatio="none" aria-hidden="true"><rect width="680" height="900" fill="#0B6B4F"/>${[0,2,4,6,8].map(i=>`<path fill="#0D7557" d="M0 ${i*100}h680v100H0z"/>`).join('')}<g fill="none" stroke="#ffffff8c" stroke-width="3"><path d="M16 16h648v868H16zM16 450h648M160 16v130h360V16M160 884V754h360v130M255 16v48h170V16M255 884v-48h170v48"/><circle cx="340" cy="450" r="86"/></g></svg>${spots(f).map((p,i)=>`<div class="spot" style="left:${p[0]}%;top:${p[1]}%">${cell(i)}</div>`).join('')}</div>`;
// Biểu đồ mạng nhện, mỗi trục 7 mức
const radar=A=>{if(A.length<3)return'';const n=A.length,cx=210,cy=170,R=108,pt=(i,v)=>{const a=-Math.PI/2+2*Math.PI*i/n;return[cx+Math.cos(a)*R*v/7,cy+Math.sin(a)*R*v/7]},poly=v=>A.map((_,i)=>pt(i,v).map(q=>q.toFixed(1)).join()).join(' ');
return`<svg class="radar" viewBox="-24 0 468 340" role="img" aria-label="${esc(A.map(a=>a[0]+': '+LV[a[1]]).join(', '))}"><polygon points="${poly(7)}" fill="#E8F3F3"/>${[2,4,6].map(v=>`<polygon points="${poly(v)}" fill="none" stroke="#B5CFD1" ${v===4?'stroke-dasharray="5 4"':''}/>`).join('')}${A.map((_,i)=>`<path d="M${cx} ${cy}L${pt(i,7)}" stroke="#CFE0E1"/>`).join('')}<polygon points="${A.map((a,i)=>pt(i,a[1]).map(q=>q.toFixed(1)).join()).join(' ')}" fill="#006D7755" stroke="#006D77" stroke-width="3" stroke-linejoin="round"/>${A.map((a,i)=>{const[x,y]=pt(i,a[1]),[u,w]=pt(i,8.3);return`<circle cx="${x}" cy="${y}" r="4.5" fill="#FF6A00"/><text x="${u}" y="${w}" text-anchor="${Math.abs(u-cx)<20?'middle':u>cx?'start':'end'}" dominant-baseline="middle" font-size="14" font-weight="600" fill="#0B2A30">${esc(a[0])}</text>`}).join('')}</svg>`};
// Cột điểm từng trận, màu theo mức
const cols=R=>`<div class="rcol">${R.map(([t,v])=>`<div title="${esc(t)}"><b>${vi(v)}</b><i class="l${rl(v)}" style="height:${Math.max(8,v*11)}px"></i><small>${esc(t)}</small></div>`).join('')}</div>`;
window.Viz={LV,rl,badge,lvl,shots,shotBox,lines,spots,field,radar,cols,sx,sy};
}
