(function(){
const NS='http://www.w3.org/2000/svg',PAL=['#ff6b6b','#ffa94d','#ffd43b','#69db7c','#38d9a9','#4dabf7','#9775fa','#f783ac','#e599f7','#a9e34b','#74c0fc','#ff8787','#63e6be','#ffc078','#b197fc'];
const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p&&p.appendChild(e);return e};
const h=(t,c,p,html)=>{const e=document.createElement(t);if(c)e.className=c;if(html!=null)e.innerHTML=html;p&&p.appendChild(e);return e};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const isMob=()=>innerWidth<900;
function init(root,D){
 const gcol={};D.groups.forEach((g,i)=>gcol[g]=PAL[i%PAL.length]);
 const items=D.items.concat(D.lines||[]);items.forEach((it,i)=>it.i=i);
 const stage=h('div','stage',root);let sheet,detail,listP,cur=null,tour=false,ti=0,spd=1,tm,svg,vb,vb0,B,lands={},tl,trail,anim=0,labOn=false,sh='peek';
 const mapMode=D.mode!=='table';
 // ---------- sheet
 sheet=h('div','sh',root);
 const hdl=h('div','hdl',sheet,'<i></i>');
 const ctl=h('div','ctl',sheet);
 const bPrev=h('button','',ctl,'⏮'),bPlay=h('button','go',ctl,mapMode?'▶ ટૂર':'▶'),bNext=h('button','',ctl,'⏭'),curE=h('div','cur',ctl,`<b>${esc(D.title)}</b><span>${items.length} આઇટમ · ${mapMode?'પિન/લાઇન પર ટૅપ કરો':'કાર્ડ વાંચો'}</span>`);
 const tabs=h('div','tabs',sheet),t1=h('button','on',tabs,'ℹ️ વિગત'),t2=h('button','',tabs,'📋 યાદી ('+items.length+')');
 detail=h('div','pane dt on',sheet,'<div class="empty">👆 નકશા પરના કોઈ પણ પિન પર ટૅપ કરો,<br>અથવા <b>▶ ટૂર</b> દબાવો — નકશો પોતે દરેક જગ્યા બતાવશે.</div>');
 listP=h('div','pane',sheet);
 const q=h('input','sr',listP);q.placeholder='🔍 શોધો…';
 const chips=h('div','chips',listP);
 if(D.groups.length>1)D.groups.forEach(g=>{const c=h('span','chip',chips,`<i style="background:${gcol[g]}"></i>${esc(g)}`);c.dataset.g=g;c.onclick=()=>{c.classList.toggle('off');filter()}});
 const lst=h('div','',listP);
 const HS={peek:'116px',half:'46%',full:'88%'};
 function setSh(s){sh=s;sheet.style.setProperty('--sh',HS[s]);sheet.style.height='';if(!isMob())return;setTimeout(()=>{if(svg&&!cur&&!tour)setVB(fit())},320)}
 setSh('peek');
 let dg=null;
 hdl.onpointerdown=e=>{dg={y:e.clientY,h:sheet.offsetHeight,m:false};hdl.setPointerCapture(e.pointerId);sheet.classList.add('drag')};
 hdl.onpointermove=e=>{if(!dg)return;const d=dg.y-e.clientY;if(Math.abs(d)>4)dg.m=true;if(dg.m)sheet.style.setProperty('--sh',Math.max(96,Math.min(innerHeight*.9,dg.h+d))+'px')};
 hdl.onpointerup=e=>{if(!dg)return;sheet.classList.remove('drag');const H=sheet.offsetHeight/innerHeight;let s;
  if(!dg.m)s=sh=='peek'?'half':'peek';else s=H<.28?'peek':H<.68?'half':'full';dg=null;setSh(s)};
 t1.onclick=()=>{t1.classList.add('on');t2.classList.remove('on');detail.classList.add('on');listP.classList.remove('on')};
 t2.onclick=()=>{t2.classList.add('on');t1.classList.remove('on');listP.classList.add('on');detail.classList.remove('on');if(sh=='peek')setSh('half')};
 curE.onclick=()=>{if(isMob())setSh(sh=='peek'?'half':'peek')};
 // ---------- list
 items.forEach(it=>{const col=it.g&&gcol[it.g]||PAL[0];const li=h('div','li',lst,`<em>${it.i+1}</em><div><b>${esc(it.n)}</b><small>${esc(it.g||'')}${it.loc&&it.loc!==it.n?' · '+esc(it.loc):''}</small></div>`);li.style.setProperty('--pc',col);it.li=li;li.onclick=()=>select(it,true)});
 function filter(){const off=new Set([...chips.querySelectorAll('.chip.off')].map(c=>c.dataset.g));const s=q.value.trim().toLowerCase();
  items.forEach(it=>{const t=(it.n+' '+(it.loc||'')+' '+(it.g||'')+' '+(it.d||[]).map(x=>x[0]+' '+x[1]).join(' ')).toLowerCase();it.hide=off.has(it.g)||(s&&!t.includes(s));
   it.li.style.display=it.hide?'none':'';it.node&&it.node.classList.toggle('dim',!!it.hide);if(it.hit)it.node.style.display=it.hide?'none':''});
  if(bdg)bdg.textContent='📍 '+items.filter(i=>!i.hide).length+' / '+items.length}
 q.oninput=filter;
 // ---------- detail
 function show(it){
  const col=it.g&&gcol[it.g]||PAL[0];detail.style.setProperty('--pc',col);
  const seen=new Set([it.n.toLowerCase()]);let kv='';
  (it.d||[]).forEach(([k,v])=>{v=String(v||'').trim();if(!v||seen.has(v.toLowerCase()))return;seen.add(v.toLowerCase());kv+=`<div class="kv">${k?`<small>${esc(k)}</small>`:''}${esc(v)}</div>`});
  if(it.loc&&!seen.has(it.loc.toLowerCase()))kv+=`<div class="kv"><small>📍 સ્થાન</small>${esc(it.loc)}</div>`;
  detail.innerHTML=`<span class="gp">${esc(it.g||'')}</span><h3>${esc(it.n)}</h3>${kv||'<div class="empty">વધુ વિગત નથી</div>'}`;
  detail.scrollTop=0;curE.innerHTML=`<b>${it.i+1}. ${esc(it.n)}</b><span>${esc(it.g||'')}</span>`;t1.click();}
 function select(it,fly){
  if(cur){cur.node&&cur.node.classList.remove('sel');cur.li.classList.remove('sel')}cur=it;it.node&&it.node.classList.add('sel');it.li.classList.add('sel');
  show(it);if(isMob()&&sh=='peek'||(fly&&sh=='full'))setSh('half');
  if(mapMode){const x=it.x!=null?it.x:it.mid[0],y=it.y!=null?it.y:it.mid[1];if(fly||tour)flyTo(x,y,D.mode=='india'?.42:.22)}
  else{it.li.scrollIntoView({block:'center'})}
 }
 // ---------- table mode
 let bdg=null;
 if(!mapMode){stage.remove();const tv=h('div','tv',root);root.insertBefore(tv,sheet);
  const ts=h('input','sr',tv);ts.placeholder='🔍 શોધો…';const body=h('div','',tv);
  items.forEach(it=>{const c=h('div','card',body,`<b>${esc(it.n)}</b>`+(it.loc?`<div class="kv"><small>📅</small> ${esc(it.loc)}</div>`:'')+(it.d||[]).map(([k,v])=>`<div class="kv">${k?`<small>${esc(k)}</small> `:''}${esc(v)}</div>`).join(''));c.style.setProperty('--pc',gcol[it.g]||PAL[0]);it.card=c;it.node=null});
  ts.oninput=()=>{const s=ts.value.toLowerCase();items.forEach(it=>it.card.style.display=it.card.textContent.toLowerCase().includes(s)?'':'none')};
  sheet.style.display='none';
  if(D.groups.length>1){const cb=h('div','chips',tv);tv.insertBefore(cb,body);D.groups.forEach(g=>{const c=h('span','chip',cb,`<i style="background:${gcol[g]}"></i>${esc(g)}`);c.onclick=()=>{[...cb.children].forEach(x=>x.classList.add('off'));c.classList.remove('off');items.forEach(it=>it.card.style.display=it.g==g?'':'none')}});const all=h('span','chip',cb,'બધા');cb.insertBefore(all,cb.firstChild);all.onclick=()=>{[...cb.children].forEach(x=>x.classList.remove('off'));items.forEach(it=>it.card.style.display='')}}
  return}
 // ---------- map
 B=GKB[D.mode];vb0=B.vb.slice();vb=vb0.slice();
 svg=el('svg',{viewBox:vb.join(' '),preserveAspectRatio:'xMidYMid slice'},stage);
 const gr=el('g',{},svg),stp=D.mode=='india'?40:80;
 for(let x=vb0[0]-400;x<=vb0[0]+vb0[2]+400;x+=stp)el('line',{x1:x,x2:x,y1:vb0[1]-600,y2:vb0[1]+vb0[3]+600,class:'sea'},gr);
 for(let y=vb0[1]-600;y<=vb0[1]+vb0[3]+600;y+=stp)el('line',{y1:y,y2:y,x1:vb0[0]-600,x2:vb0[0]+vb0[2]+600,class:'sea'},gr);
 const hl={};D.hl.forEach(([k,g])=>hl[k]=g);const lg=el('g',{},svg);let di=0;
 for(const n in B.paths){const p=el('path',{d:B.paths[n],class:'land'+(hl[n]?' hl':'')},lg);lands[n]=p;
  if(hl[n]){p.style.setProperty('--hc',D.mode=='india'?`hsl(${(di*47)%360} 52% 40%)`:(gcol[hl[n]]||'#2aa889')+'99');p.style.setProperty('--d',(di++*.05)+'s')}else p.style.animationDelay=(Math.random()*.6)+'s';
  el('title',{},p).textContent=n}
 for(const n in B.cent){if(D.mode!=='india'&&!hl[n])continue;if(D.mode=='india'&&!hl[n]&&n.length>14)continue;const c=B.cent[n];const t=el('text',{x:c[0],y:c[1]+10,class:'sl'},lg);t.textContent=n.replace('Andaman and Nicobar Islands','A&N').replace('Dadra and Nagar Haveli','DNH').replace('United States of America','USA')}
 trail=el('g',{},svg);const ll=el('g',{},svg),pl=el('g',{},svg);
 (D.lines||[]).forEach((L,i)=>{const d='M'+L.pts.map(p=>p.join(' ')).join('L');let len=10;for(let j=1;j<L.pts.length;j++)len+=Math.hypot(L.pts[j][0]-L.pts[j-1][0],L.pts[j][1]-L.pts[j-1][1]);
  const col=gcol[L.g]||'#ffd43b';const path=el('path',{d,class:'ln',stroke:col,style:`stroke-dasharray:${len};stroke-dashoffset:${len};--d:${i*.12}s;filter:drop-shadow(0 0 3px ${col})`},ll);
  const hit=el('path',{d,fill:'none',stroke:'transparent','stroke-width':14,style:'cursor:pointer'},ll);hit.onclick=e=>{e.stopPropagation();select(L,true)};
  const m=L.pts[Math.floor(L.pts.length/2)];L.mid=m;const tx=el('text',{x:m[0],y:m[1]-5,class:'sl',style:'opacity:.95;font-size:7px;fill:#fff'},ll);tx.textContent=L.n.replace(' Line','');L.node=path;L.hit=hit});
 D.items.forEach((it,i)=>{const col=gcol[it.g]||PAL[0];const g=el('g',{class:'pin',transform:`translate(${it.x} ${it.y})`},pl);const sc=el('g',{},g);
  g.style.setProperty('--pc',col);g.style.setProperty('--d',(.4+i*Math.min(.06,3/D.items.length))+'s');
  el('circle',{class:'rg',r:7},sc);el('circle',{class:'b',r:8.5},sc);
  const t=el('text',{class:'n',y:3},sc);t.textContent=D.items.length<=60&&D.icon?D.icon:(i+1);
  const lb=el('text',{class:'lb',y:-13},sc);lb.textContent=it.n.length>24?it.n.slice(0,23)+'…':it.n;
  el('circle',{r:15,fill:'transparent'},sc);it.node=g;it.sc=sc;g.onclick=e=>{e.stopPropagation();select(it,true)}});
 const fl=h('div','fl',stage),bz=h('button','',fl,'＋'),bm=h('button','',fl,'－'),bRe=h('button','',fl,'⤢'),bLab=h('button','',fl,'🏷');
 bdg=h('div','bdg',stage,'📍 '+items.length);
 function visH(){return isMob()?Math.max(120,stage.clientHeight-sheet.offsetHeight):stage.clientHeight}
 function setVB(v){vb=v;svg.setAttribute('viewBox',v.map(n=>n.toFixed(2)).join(' '));const z=v[2]/vb0[2];
  const s=Math.max(.28,Math.min(1.15,v[2]/(stage.clientWidth||400)*1.7));items.forEach(it=>it.sc&&it.sc.setAttribute('transform',`scale(${s})`));
  svg.style.setProperty('--fs',Math.max(3.2,7*Math.min(1,z*1.3+.2))+'px');stage.classList.toggle('lab',(D.items.length<=40&&z>.6)||z<.4||labOn)}
 function fit(){const W=stage.clientWidth,H=stage.clientHeight,vh=visH();let cx=vb0[0]+vb0[2]/2,cy=vb0[1]+vb0[3]/2,s=Math.min(W/vb0[2],vh/vb0[3])*.97;
  if(D.mode=='world'){const P=items.flatMap(i=>i.pts||[[i.x,i.y]]);if(P.length){const md=a=>{a=a.slice().sort((x,y)=>x-y);return a[a.length>>1]};cx=md(P.map(p=>p[0]));cy=md(P.map(p=>p[1]));
   const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);const bw=Math.max(...xs)-Math.min(...xs)+60,bh=Math.max(...ys)-Math.min(...ys)+60;s=Math.min(W/bw,vh/bh)*.97;if(isMob())s=Math.max(s,W/(vb0[2]*.55));}}
  return[cx-W/s/2,cy-vh/2/s,W/s,H/s]}
 function flyTo(x,y,zf){const W=stage.clientWidth,H=stage.clientHeight,vh=visH();const w=Math.max(60,vb0[2]*(isMob()?zf*1.35:zf));const s=W/w;tween([x-w/2,y-vh/2/s,w,H/s])}
 function tween(to,dur=900){cancelAnimationFrame(anim);const from=vb.slice(),t0=performance.now();
  const f=t=>{let k=Math.min(1,(t-t0)/dur);k=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;setVB(from.map((v,i)=>v+(to[i]-v)*k));if(k<1)anim=requestAnimationFrame(f)};anim=requestAnimationFrame(f)}
 function zoom(f,cx,cy){const r=svg.getBoundingClientRect();const px=cx==null?.5:(cx-r.left)/r.width,py=cy==null?.5:(cy-r.top)/r.height;const nx=vb[0]+px*vb[2],ny=vb[1]+py*vb[3];
  const w=Math.max(30,Math.min(vb0[2]*1.6,vb[2]*f)),k=w/vb[2];setVB([nx-(nx-vb[0])*k,ny-(ny-vb[1])*k,w,vb[3]*k])}
 bz.onclick=()=>zoom(.65);bm.onclick=()=>zoom(1.5);bLab.onclick=()=>{labOn=!labOn;bLab.classList.toggle('on',labOn);setVB(vb)};
 bRe.onclick=()=>{stopTour();tween(fit())};
 stage.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.15:.87,e.clientX,e.clientY)},{passive:false});
 const ptr=new Map();let g0=null;
 stage.addEventListener('pointerdown',e=>{ptr.set(e.pointerId,[e.clientX,e.clientY]);cancelAnimationFrame(anim);g0={v:vb.slice(),p:[...ptr.values()].map(a=>a.slice()),moved:false};if(isMob()&&sh!='peek'&&e.target===svg)setSh('peek')});
 stage.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId)||!g0)return;ptr.set(e.pointerId,[e.clientX,e.clientY]);const cp=[...ptr.values()],r=svg.getBoundingClientRect();
  if(cp.length==1&&g0.p.length==1){const k=g0.v[2]/r.width,dx=cp[0][0]-g0.p[0][0],dy=cp[0][1]-g0.p[0][1];if(Math.abs(dx)+Math.abs(dy)>3)g0.moved=true;setVB([g0.v[0]-dx*k,g0.v[1]-dy*k,g0.v[2],g0.v[3]])}
  else if(cp.length>=2&&g0.p.length>=2){const d0=Math.hypot(g0.p[0][0]-g0.p[1][0],g0.p[0][1]-g0.p[1][1]),d1=Math.hypot(cp[0][0]-cp[1][0],cp[0][1]-cp[1][1]);if(d0>0){const f=d0/d1,mx=(cp[0][0]+cp[1][0])/2,my=(cp[0][1]+cp[1][1])/2,px=(mx-r.left)/r.width,py=(my-r.top)/r.height;
   const w=Math.max(30,Math.min(vb0[2]*1.6,g0.v[2]*f)),k=w/g0.v[2],nx=g0.v[0]+px*g0.v[2],ny=g0.v[1]+py*g0.v[3];setVB([nx-px*w,ny-py*g0.v[3]*k,w,g0.v[3]*k])}}});
 const up=e=>{ptr.delete(e.pointerId);if(ptr.size==0)g0=null;else g0={v:vb.slice(),p:[...ptr.values()].map(a=>a.slice())}};stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
 // tour
 function stopTour(){tour=false;clearTimeout(tm);bPlay.textContent='▶ ટૂર';trail.innerHTML=''}
 function vis(){return items.filter(i=>!i.hide)}
 function step(){if(!tour)return;const v=vis();if(ti>=v.length){stopTour();tween(fit());return}
  const it=v[ti],pr=v[ti-1];trail.innerHTML='';
  if(pr&&pr.x!=null&&it.x!=null){const m=[(pr.x+it.x)/2,(pr.y+it.y)/2-Math.hypot(it.x-pr.x,it.y-pr.y)*.25];el('path',{d:`M${pr.x} ${pr.y}Q${m} ${it.x} ${it.y}`,class:'trail'},trail)}
  select(it,true);ti++;tm=setTimeout(step,3200/spd)}
 bPlay.onclick=()=>{if(tour){stopTour();return}tour=true;ti=cur?Math.max(0,vis().indexOf(cur)+1):0;if(ti>=vis().length)ti=0;bPlay.textContent='⏸ રોકો';if(sh=='peek'&&isMob())setSh('half');setTimeout(step,sh=='peek'?320:0)};
 const go=d=>{stopTour();const v=vis();if(!v.length)return;let i=cur?v.indexOf(cur):-1;i=(i+d+v.length)%v.length;select(v[i],true)};
 bPrev.onclick=()=>go(-1);bNext.onclick=()=>go(1);
 ctl.addEventListener('dblclick',()=>{spd=spd==1?1.8:spd==1.8?.6:1});
 setVB(fit());new ResizeObserver(()=>{if(!cur&&!tour)setVB(fit())}).observe(stage);addEventListener('orientationchange',()=>setTimeout(()=>setVB(fit()),300));
}
function quiz(){const qs=[...document.querySelectorAll('.pq')];if(!qs.length)return;const key='gk:'+(document.body.dataset.k||'');let sc=0,dn=0;const S=document.getElementById('sc'),T=qs.length;
 const upd=()=>{S&&(S.textContent=`✅ ${sc} / ${T}  ·  ${dn} જવાબ`);try{localStorage.setItem(key,sc+'/'+T)}catch(e){}};
 qs.forEach(q=>{const a=+q.dataset.a,bs=[...q.querySelectorAll('button')];bs.forEach((b,i)=>b.onclick=()=>{if(q.dataset.d)return;q.dataset.d=1;dn++;if(i==a){b.classList.add('ok');sc++}else{b.classList.add('no');bs[a]&&bs[a].classList.add('ok')}upd()})});
 const r=document.getElementById('rs');r&&(r.onclick=()=>{sc=dn=0;qs.forEach(q=>{delete q.dataset.d;q.querySelectorAll('button').forEach(b=>b.className='')});upd();scrollTo(0,0)});upd()}
document.addEventListener('DOMContentLoaded',()=>{
 const n=document.getElementById('gkd');const root=document.getElementById('gkm');
 const vt=document.querySelectorAll('.vt button');vt.forEach(b=>b.onclick=()=>{document.body.classList.toggle('vq',b.dataset.v=='q');vt.forEach(x=>x.classList.toggle('on',x==b));scrollTo(0,0)});
 if(location.hash=='#quiz')vt[1]&&vt[1].click();
 if(n&&root)init(root,JSON.parse(n.textContent));quiz()});
})();
