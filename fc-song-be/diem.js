// Cách tính điểm dùng chung cho app Đội trưởng và trang đội. Mức chấm 1-7 đổi sang thang 10.
window.Diem=(()=>{
const LV=['','Cần xét lại','Yếu','Kém','Trung bình','Khá','Tốt','Chuyên nghiệp'];
const CM=[['dc','Di chuyển','🏃'],['kt','Kỹ thuật','⚽'],['cb','Chuyền bóng','🎯'],['pn','Phòng ngự','🛡️'],['tl','Thể lực','🔋']],TD=[['dd','Vì đồng đội','🤝'],['nl','Nỗ lực','🔥'],['kl','Giờ giấc, kỷ luật','⏰'],['ux','Ứng xử trên sân','🙂']];
const TOT={laplua:'Hay nhất trận',nhiettinh:'Chiến đấu hết mình',dongvien:'Chơi vì anh em',nhuong:'Nhường cơ hội',densom:'Đến sớm',fairplay:'Chơi đẹp'},XAU={caitrongtai:'Cãi trọng tài',caugat:'Cáu gắt anh em',ditre:'Đi trễ',bovitri:'Bỏ vị trí',ruomra:'Ham rê bóng',thieutaptrung:'Thiếu tập trung'};
const W={cm:25,td:20,bh:15,kg:15,dg:15,cc:10},TEN={cm:'Chuyên môn',td:'Thái độ',bh:'Ban huấn luyện, quản trị',kg:'Khán giả',dg:'Đóng góp',cc:'Chuyên cần'},WT={cm:28,td:22,bh:17,kg:17,dg:16},NG=['cm','td','bh','kg','dg'];
const tb=(s,K)=>{const l=K.map(k=>s?.[k[0]]).filter(Boolean);return l.length?l.reduce((a,b)=>a+b,0)/l.length:null},m10=a=>a==null?null:1+(a-1)*1.5,kep=v=>Math.max(1,Math.min(10,v));
const tron=(o,w)=>{let a=0,b=0;for(const k in w)if(o[k]!=null){a+=o[k]*w[k];b+=w[k]}return b?a/b:null};
// Đóng góp: bàn, kiến tạo, kết quả trận, giữ sạch lưới, thẻ. Hậu vệ và thủ môn ghi bàn được cộng nhiều hơn.
const dg=(m,s,pos,mvp)=>{const sau=pos==='Hậu vệ'||pos==='Thủ môn',g=s.g||0,a=s.a||0;return kep(5+g*(pos==='Tiền đạo'?.9:sau?1.5:1.1)+a*.8+(mvp?1:0)+(m.gf>m.ga?.7:m.gf<m.ga?-.4:0)+(sau?(m.ga===0?2:m.ga<=2?1:m.ga>=6?-.5:0):m.ga===0?.5:0)-(s.y||0)*.6-(s.r||0)*2)};
// e: điểm khán giả (kg) và ban huấn luyện, quản trị (bh) của người đó trong trận. Nguồn nào chưa có thì trọng số chia lại cho các nguồn còn lại.
const tran=(m,p,s,r,pos,e)=>{const o={bh:e?.bh??null,kg:e?.kg??null,cm:r?m10(tb(r,CM)):s?.rate??null,td:r?m10(tb(r,TD)):null,dg:dg(m,s||{},pos,m.mvp===p)};o.t=['cm','td','bh','kg'].every(k=>o[k]==null)?null:tron(o,WT);return o};
// matches: [{id,date,gf,ga,mvp,stats}] đã đá, players: {id:{pos,active}}, rates: [{m,p,s,good}], att: {id:{c,v}}
const tinh=(matches,players,rates,att,kg)=>{const R={};for(const r of rates)R[r.m+'|'+r.p]=r;const P={};for(const m of matches)for(const[p,s]of Object.entries(m.stats||{})){if(!players[p]||!players[p].active)continue;const r=R[m.id+'|'+p],o=tran(m,p,s,r?.s,players[p].pos,kg?.[m.id]?.p?.[p]),x=P[p]??={id:p,n:0,tr:[],g:0,a:0,mvp:0,khen:{},lv:{}};x.n++;x.g+=s.g||0;x.a+=s.a||0;if(m.mvp===p)x.mvp++;x.tr.push({m,...o,r});for(const k of r?.good||[])x.khen[k]=(x.khen[k]||0)+1}
const L=Object.values(P).filter(x=>x.tr.some(t=>t.t!=null)),av=(x,k)=>{const l=x.tr.map(t=>t[k]).filter(v=>v!=null);return l.length?[l.reduce((a,b)=>a+b,0)/l.length,l.length]:[null,0]},all={};
for(const k of NG){const v=L.map(x=>av(x,k)[0]).filter(v=>v!=null);all[k]=v.length?v.reduce((a,b)=>a+b,0)/v.length:null}
// Người đá ít trận được kéo nhẹ về mức trung bình của đội để một trận hay không vọt lên đầu
for(const x of L){const o={};for(const k of NG){const[v,n]=av(x,k);o[k]=v==null?null:(v*n+all[k]*1.5)/(n+1.5)}const a=att?.[x.id],n=a?a.c+a.v:0;x.pc=n?Math.round(100*a.c/n):null;o.cc=n?10*a.c/n:null;x.o=o;x.d=10*tron(o,W);const lv={};for(const[k]of[...CM,...TD]){const l=x.tr.map(t=>t.r?.s?.[k]).filter(Boolean);if(l.length)lv[k]=l.reduce((a,b)=>a+b,0)/l.length}x.lv=lv;x.cham=x.tr.filter(t=>t.r).length}
return L.sort((a,b)=>b.d-a.d||b.n-a.n||b.g-a.g)};
const bang=(M,players,rates,att,kg)=>{const ms=[...M].sort((a,b)=>(a.date||'').localeCompare(b.date||'')),L=tinh(ms,players,rates,att,kg),old=ms.length>1?tinh(ms.slice(0,-1),players,rates,att,kg):[];L.forEach((x,i)=>{x.k=i+1;const j=old.findIndex(o=>o.id===x.id);x.up=j<0?null:j-i});return L};
return{LV,CM,TD,TOT,XAU,W,TEN,WT,tran,bang,tb,m10}})();
