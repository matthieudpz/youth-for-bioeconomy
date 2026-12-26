const get=q=>document.querySelector(q);
const doc=document.documentElement;
const en=()=>doc.lang==='en';
const change=get('#language'),nav=get('#nav'),menu=get('#menu'),video=get('#field'),hero=get('.hero'),cover=get('.cover'),bar=get('#bar');
const calm=matchMedia('(prefers-reduced-motion: reduce)');
let visible=true;

/* Menu */
function toggleNav(show){menu.setAttribute('aria-expanded',String(show));nav.classList.toggle('open',show);bar.classList.toggle('menu-open',show);if(show)bar.classList.remove('away')}
menu.onclick=()=>toggleNav(!nav.classList.contains('open'));
nav.addEventListener('click',e=>{if(e.target.closest('a'))toggleNav(false)});
document.addEventListener('click',e=>{if(!bar.contains(e.target))toggleNav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggleNav(false);menu.focus()}});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggleNav(false)});

/* Films du champ : celui de l'ouverture et celui du crépuscule, en pied de page ; seul celui qui est à l'écran joue */
const dusk=get('#dusk'),footer=get('footer');
video.querySelectorAll('source').forEach(src=>dusk.append(src.cloneNode()));
const films=[{v:video,box:hero,vis:true},{v:dusk,box:footer,vis:false}];
function sync(){
 films.forEach(f=>{
  if(calm.matches||!f.vis||document.hidden){f.v.pause();if(calm.matches)f.v.classList.remove('on');return}
  f.v.muted=true;
  f.v.play().catch(err=>{if(err.name!=='AbortError')f.v.classList.remove('on')});
 });
}
films.forEach(f=>{
 f.v.onplaying=()=>{if(!calm.matches)f.v.classList.add('on')};
 f.v.onerror=()=>f.v.classList.remove('on');
 new IntersectionObserver(e=>{f.vis=e[0].isIntersecting;if(f.v===video)visible=f.vis;sync()}).observe(f.box);
});
document.addEventListener('visibilitychange',sync);
const portrait=matchMedia('(max-width: 640px) and (orientation: portrait)');
portrait.addEventListener('change',()=>{films.forEach(f=>{f.v.classList.remove('on');f.v.load()});sync()});
const pan=(x,y)=>{cover.style.setProperty('--mx',x+'%');cover.style.setProperty('--my',y+'%')};
hero.addEventListener('pointermove',e=>{
 if(calm.matches||portrait.matches||e.pointerType==='touch')return;
 const r=hero.getBoundingClientRect();
 const dx=Math.max(0,r.height*16/9-r.width),dy=Math.max(0,r.width*9/16-r.height);
 pan(((e.clientX-r.left)/r.width-.5)*Math.min(40,3900/Math.max(1,dx)),((e.clientY-r.top)/r.height-.5)*Math.min(40,3200/Math.max(1,dy)))
},{passive:true});
hero.onpointerleave=()=>pan(0,0);
calm.addEventListener('change',()=>{pan(0,0);sync();drawSillon()});

/* Projets : un seul ouvert, flèches pour passer de l'un à l'autre */
const entries=[...document.querySelectorAll('.cases details')];
entries.forEach((entry,index)=>{
 entry.addEventListener('toggle',()=>{if(entry.open)entries.forEach(other=>{if(other!==entry)other.open=false})});
 entry.querySelector('summary').onkeydown=e=>{
  if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();const other=entries[(index+(e.key==='ArrowDown'?1:entries.length-1))%entries.length];other.open=true;other.querySelector('summary').focus()
  }
 }
});

/* Schémas des projets : boucles fermées et chaînes ouvertes, tracés à partir de la liste des étapes */
const ICONS={
 wheat:'<path d="M12 21V4"/><path d="M12 8.6c-2.3 0-3.8-1.3-3.8-3.2 2.3 0 3.8 1.3 3.8 3.2zm0 0c2.3 0 3.8-1.3 3.8-3.2-2.3 0-3.8 1.3-3.8 3.2zm0 4.4c-2.3 0-3.8-1.3-3.8-3.2 2.3 0 3.8 1.3 3.8 3.2zm0 0c2.3 0 3.8-1.3 3.8-3.2-2.3 0-3.8 1.3-3.8 3.2zm0 4.4c-2.3 0-3.8-1.3-3.8-3.2 2.3 0 3.8 1.3 3.8 3.2zm0 0c2.3 0 3.8-1.3 3.8-3.2-2.3 0-3.8 1.3-3.8 3.2z"/>',
 bale:'<ellipse cx="7.5" cy="12" rx="3.6" ry="6.6"/><ellipse cx="7.5" cy="12" rx="1.5" ry="3"/><path d="M7.5 5.4h9c2 0 3.6 3 3.6 6.6s-1.6 6.6-3.6 6.6h-9M12 5.5v13M16 5.5v13"/>',
 larva:'<circle cx="5.6" cy="15.2" r="1.9"/><circle cx="9" cy="12.9" r="2.4"/><circle cx="13.2" cy="12" r="2.6"/><circle cx="17.3" cy="13.2" r="2.3"/><path d="M19.6 14.8c1 .6 1.4 1.6 1 2.6"/>',
 hen:'<path d="M5 12.5c0-2.6 2.2-4.2 5-4.2h3.4c.1-2.1 1.3-3.4 3-3.4 1.6 0 2.8 1.2 2.9 2.9l1.7.9-1.7.9c-.1 4.7-3.6 8.2-8 8.2-3.7 0-6.3-2.1-6.3-5.3z"/><path d="M5 12.5 3 8.5l3.6 1.3M10.5 17.8v3M14 17.6v3.2M15.6 4.6c.3-1.1 1.4-1.6 2.3-1"/><circle cx="17" cy="7.4" r=".5"/>',
 sprout:'<path d="M5 19.5c1.6-3.1 4-4.7 7-4.7s5.4 1.6 7 4.7z"/><path d="M12 14.4V8.5m0 2.3c-2.6 0-4.3-1.6-4.3-4.3 2.6 0 4.3 1.6 4.3 4.3zm0-1c2.2 0 3.7-1.4 3.7-3.7-2.2 0-3.7 1.4-3.7 3.7z"/>',
 cheese:'<path d="M3 11.5 16.5 5.5l4.5 4v8.5H3z"/><path d="M3 11.5h18"/><circle cx="8" cy="14.8" r="1.3"/><circle cx="14" cy="15.2" r="1.7"/><circle cx="18.3" cy="13.5" r=".8"/>',
 drop:'<path d="M12 3.2c3.4 4.4 5.9 7.6 5.9 10.9a5.9 5.9 0 0 1-11.8 0c0-3.3 2.5-6.5 5.9-10.9z"/><path d="M9.3 14.6a2.7 2.7 0 0 0 2.7 2.7"/>',
 plant:'<path d="M4.5 20V9.2a2.5 1.2 0 0 1 5 0V20m1.5 0V6.8a2.5 1.2 0 0 1 5 0V20m1.5 0v-7.5l3.5-2.3V20M2.5 20h19"/>',
 tap:'<path d="M3 7.5h10.5a4 4 0 0 1 4 4v1.5M3 5.3v4.4M8 7.5V5"/><path d="M17.5 15.8c1.3 1.7 2.1 2.8 2.1 3.8a2.1 2.1 0 0 1-4.2 0c0-1 .8-2.1 2.1-3.8z"/>',
 tree:'<path d="M8.5 3 4 10.5h2.8L3.5 16.5h10L10.2 10.5H13z"/><path d="M8.5 16.5V20M14.5 15.8h5a1.9 1.9 0 0 1 0 3.8h-5"/><ellipse cx="14.5" cy="17.7" rx="1.9" ry="1.9"/>',
 ring:'<path d="M12 4.2l6.2 3.6v7.2L12 18.6l-6.2-3.6V7.8z"/><circle cx="12" cy="11.4" r="3"/><path d="M18.2 7.8l2.6-1.5M12 18.6v2.6M5.8 7.8 3.2 6.3"/>',
 bottle:'<path d="M8.5 10h7v9.8a1.2 1.2 0 0 1-1.2 1.2H9.7a1.2 1.2 0 0 1-1.2-1.2zM10 10V7.4h4V10M9.5 4h5v3.4h-5z"/><path d="M8.5 14.5h7"/>',
 leaf:'<path d="M4.5 19.5C4.5 10.6 9.6 5 20 4c-.9 10.3-6.4 15.5-15.5 15.5z"/><path d="M4.5 19.5 14.5 9.5M9 15h4.2M11.5 12.5V9"/>',
 flame:'<path d="M12 21c-3.8 0-6-2.6-6-5.6 0-3.5 3-5.5 3.6-9.2 2.4 1.4 3.2 3.6 3 5.3 1-.6 1.8-1.8 2-3 1.9 1.8 3.4 4 3.4 6.9 0 3-2.2 5.6-6 5.6z"/><path d="M12 21c-1.5 0-2.4-1-2.4-2.3 0-1.4 1.2-2.3 2.4-3.7 1.2 1.4 2.4 2.3 2.4 3.7 0 1.3-.9 2.3-2.4 2.3z"/>',
 char:'<path d="M4.5 9.5 9.8 5l8.2 2 2.2 7-4.3 5.8-9-1.2L3.6 14z"/><circle cx="9.6" cy="11" r="1.2"/><circle cx="14.4" cy="12.8" r="1.5"/><circle cx="9.4" cy="15.6" r=".8"/><circle cx="15" cy="8.9" r=".8"/>',
 cube:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
 network:'<circle cx="12" cy="12" r="2.4"/><circle cx="4.8" cy="5.6" r="1.8"/><circle cx="19.2" cy="5.6" r="1.8"/><circle cx="4.8" cy="18.4" r="1.8"/><circle cx="19.2" cy="18.4" r="1.8"/><path d="M10.2 10.4 6.2 6.9m7.6 3.5 4-3.5m-7.6 7.2-4 3.5m7.6-3.5 4 3.5"/>'
};
const SVGNS='http://www.w3.org/2000/svg';
const measure=document.createElement('canvas').getContext('2d');
function wrapText(text,max,font){
 measure.font=font;
 const words=text.split(/\s+/),lines=[];let line='';
 for(const w of words){const t=line?line+' '+w:w;if(line&&measure.measureText(t).width>max){lines.push(line);line=w}else line=t}
 if(line)lines.push(line);return lines;
}
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function offsetLine(pts,off,closed){
 return pts.map((p,i)=>{
  const n=pts.length,q=pts[closed?(i+1)%n:Math.min(n-1,i+1)],o=pts[closed?(i-1+n)%n:Math.max(0,i-1)];
  const dx=q[0]-o[0],dy=q[1]-o[1],l=Math.hypot(dx,dy)||1;return [p[0]-dy/l*off,p[1]+dx/l*off];
 });
}
const toPath=(pts,closed)=>'M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+(closed?'Z':'');
const lengthOf=pts=>pts.reduce((s,p,i)=>i?s+Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]):0,0);
function chevron(x,y,ang,size){
 const P=(d,t)=>[(x+Math.cos(ang+t)*d).toFixed(1),(y+Math.sin(ang+t)*d).toFixed(1)].join(' ');
 return {x,y,d:`M${P(size,0)}L${P(size*.95,Math.PI*.72)}L${P(size*.35,Math.PI)}L${P(size*.95,-Math.PI*.72)}Z`};
}
function buildScheme(fig){
 const W=Math.round(fig.clientWidth);if(!W)return;
 const items=[...fig.querySelectorAll('li')],n=items.length,loop=fig.classList.contains('loop'),wide=W>=460;
 const f=wide?15:13,lh=Math.round(f*1.3),font=`500 ${f}px Text`,r=wide?25:20,gap=wide?4:3.2;
 const nodes=[];let centre=[],closed=false,hub=null;
 if(loop){
  const ry=wide?Math.min(128,W*.23):Math.min(118,W*.36),rx=wide?ry:Math.min(ry*.62,W*.2);
  closed=true;
  for(let k=0;k<120;k++){const a=-Math.PI/2+k/120*Math.PI*2;centre.push([Math.cos(a)*rx,Math.sin(a)*ry])}
  items.forEach((li,i)=>{
   const a=-Math.PI/2+(n%2?0:-Math.PI/n)+i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a),x=c*rx,y=s*ry,d=r+10;
   const lx=x+c*d,ly=y+s*d,align=c>.3?'start':c<-.3?'end':'middle';
   const max=align==='start'?W/2-lx-2:align==='end'?W/2+lx-2:Math.min(170,2*(W/2-Math.abs(lx))-8);
   nodes.push({x,y,a,lx,ly,align,v:s<-.3?'up':s>.3?'down':'mid',lines:wrapText(li.textContent.trim(),Math.max(60,max),font),icon:li.dataset.icon});
  });
  hub=(fig.querySelector('.hub')||{}).textContent;
 }else{
  const A=wide?30:24,m=r+6,end=wide?46:36,step=(W-2*m-end)/(n-1);
  items.forEach((li,i)=>{
   const x=-W/2+m+i*step,y=(i%2?1:-1)*A,up=y<0;
   nodes.push({x,y,lx:x,ly:up?y-r-10:y+r+10,align:'middle',v:up?'up':'down',lines:wrapText(li.textContent.trim(),Math.min(2*step-16,190),font),icon:li.dataset.icon,end:i===n-1});
  });
  const pts=[...nodes.map(p=>[p.x,p.y]),[W/2-12,nodes[n-1].y*.5]];
  centre=catmull(pts,4);
 }
 // étendue verticale du dessin
 let top=Infinity,bottom=-Infinity;
 centre.forEach(p=>{top=Math.min(top,p[1]-12);bottom=Math.max(bottom,p[1]+12)});
 nodes.forEach(p=>{
  top=Math.min(top,p.y-r-6);bottom=Math.max(bottom,p.y+r+6);
  const h=p.lines.length*lh;
  const t=p.v==='up'?p.ly-h:p.v==='down'?p.ly:p.ly-h/2;
  p.ty=t;top=Math.min(top,t);bottom=Math.max(bottom,t+h);
 });
 const H=Math.ceil(bottom-top+8),oy=-top+4,ox=W/2;
 const T=(x,y)=>[x+ox,y+oy];
 const c=centre.map(p=>T(p[0],p[1]));
 let svg='';
 [-gap,gap].forEach(off=>{const l=offsetLine(c,off,closed);svg+=`<path class="track" style="--len:${Math.ceil(lengthOf(l)+20)}" d="${toPath(l,closed)}"/>`});
 // sens de circulation : une flèche entre chaque étape
 const arrows=[];
 const along=(fx,fy,tx,ty)=>{let best=0,bd=Infinity;c.forEach((p,k)=>{const d=Math.hypot(p[0]-fx,p[1]-fy);if(d<bd){bd=d;best=k}});return best};
 for(let i=0;i<(loop?n:wide?n-1:0);i++){
  const a=nodes[i],b=nodes[(i+1)%n];
  const ka=along(...T(a.x,a.y)),kb=along(...T(b.x,b.y));
  let k=loop?Math.round((ka+((kb-ka+c.length)%c.length)/2))%c.length:Math.round((ka+kb)/2);
  const p=c[k],q=c[(k+1)%c.length];arrows.push(chevron(p[0],p[1],Math.atan2(q[1]-p[1],q[0]-p[0]),wide?6.5:5.5));
 }
 if(!loop){const p=c[c.length-1],q=c[c.length-3];arrows.push(chevron(p[0],p[1],Math.atan2(p[1]-q[1],p[0]-q[0]),wide?7.5:6.5))}
 svg+=arrows.map((h,i)=>`<g class="flow" style="--i:${i+.5}"><circle class="halo" cx="${h.x.toFixed(1)}" cy="${h.y.toFixed(1)}" r="${wide?8:7}"/><path d="${h.d}"/></g>`).join('');
 if(hub&&!calm.matches)svg+=`<circle class="spark" r="${wide?3.4:3}"><animateMotion dur="9s" repeatCount="indefinite" path="${toPath(c,true)}"/></circle>`;
 if(!loop&&!calm.matches)svg+=`<circle class="spark" r="${wide?3.4:3}"><animateMotion dur="6s" repeatCount="indefinite" path="${toPath(c,false)}" keyPoints="0;1" keyTimes="0;1" calcMode="linear"/></circle>`;
 if(hub){
  const [hx,hy]=T(0,0),hf=f+3,hfont=`italic 400 ${hf}px Title`,room=2*Math.min(...nodes.filter(p=>Math.abs(p.y)<hf*2).map(p=>Math.abs(p.x)-r-8),W);
  const hl=wrapText(hub,Math.max(40,room),hfont);
  svg+=`<text class="hubtext" style="--i:${n}" text-anchor="middle" font-size="${hf}">${hl.map((l,k)=>`<tspan x="${hx}" y="${(hy+hf*(.35+(k-(hl.length-1)/2)*1.15)).toFixed(1)}">${esc(l)}</tspan>`).join('')}</text>`;
 }
 nodes.forEach((p,i)=>{
  const [x,y]=T(p.x,p.y),s=r*1.42/24;
  svg+=`<circle class="halo" cx="${x}" cy="${y}" r="${r+gap+4}"/>`;
  svg+=`<g class="node${p.end?' end':''}" style="--i:${i}"><circle class="disc" cx="${x}" cy="${y}" r="${r}"/><g class="icon" transform="translate(${(x-12*s).toFixed(1)} ${(y-12*s).toFixed(1)}) scale(${s.toFixed(3)})" style="stroke-width:${(1.5/s).toFixed(2)}">${ICONS[p.icon]||''}</g></g>`;
  let [lx]=T(p.lx,0);const ty=p.ty+oy;
  measure.font=font;const lw=Math.max(...p.lines.map(l=>measure.measureText(l).width));
  if(p.align==='middle')lx=Math.min(W-lw/2-2,Math.max(lw/2+2,lx));
  else if(p.align==='start')lx=Math.min(lx,W-lw-2);else lx=Math.max(lx,lw+2);
  svg+=`<text class="label" style="--i:${i}" font-size="${f}" text-anchor="${p.align}">${p.lines.map((l,k)=>`<tspan x="${lx.toFixed(1)}" y="${(ty+lh*(k+.78)).toFixed(1)}">${esc(l)}</tspan>`).join('')}</text>`;
 });
 let el=fig.querySelector('svg');
 if(!el){el=document.createElementNS(SVGNS,'svg');el.setAttribute('aria-hidden','true');el.setAttribute('focusable','false');fig.prepend(el)}
 el.setAttribute('viewBox',`0 0 ${W} ${H}`);el.setAttribute('width',W);el.setAttribute('height',H);
 el.innerHTML=svg;
 const det=fig.closest('details');
 if(det&&det.open&&!fig.dataset.played&&!calm.matches){fig.dataset.played='1';fig.classList.remove('done');fig.classList.add('play');setTimeout(()=>fig.classList.add('done'),2600)}
}
document.querySelectorAll('.scheme').forEach(fig=>{
 let q=false,lastW=0;
 const run=()=>{if(!q){q=true;requestAnimationFrame(()=>{q=false;buildScheme(fig)})}};
 new ResizeObserver(()=>{const w=Math.round(fig.clientWidth);if(w!==lastW){lastW=w;run()}}).observe(fig);
 new MutationObserver(run).observe(fig.querySelector('ol'),{subtree:true,characterData:true,childList:true});
 const det=fig.closest('details');
 det&&det.addEventListener('toggle',()=>{if(!det.open){delete fig.dataset.played;fig.classList.remove('play','done')}else run()});
});
document.fonts&&document.fonts.ready.then(()=>document.querySelectorAll('.scheme').forEach(buildScheme));

/* Le sillon : deux traces de roues qui prolongent celles du champ et descendent jusqu'aux inscriptions */
const course=get('.course'),sillon=get('.sillon'),tracks=[...sillon.querySelectorAll('path')];
let centre=[],lengths=[[],[]],courseTop=0;
function catmull(points,step){
 const out=[];
 for(let i=0;i<points.length-1;i++){
  const p0=points[Math.max(0,i-1)],p1=points[i],p2=points[i+1],p3=points[Math.min(points.length-1,i+2)];
  const n=Math.max(2,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/step));
  for(let k=0;k<n;k++){
   const t=k/n,t2=t*t,t3=t2*t;
   const f=(a,b,c,d)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);
   out.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])]);
  }
 }
 out.push(points[points.length-1]);
 return out;
}
function buildSillon(){
 const box=course.getBoundingClientRect();
 courseTop=box.top+scrollY;
 const left=get('#edition>div').getBoundingClientRect(),right=get('#edition .explain').getBoundingClientRect();
 const stacked=right.top>=left.bottom-1;
 const a=stacked?0:left.right,b=stacked?left.left:right.left;
 const lane=(a+b)/2-box.left,amp=Math.min(46,(b-a)*.3),gap=stacked?7:12;
 const target=get('#inscription dt').getBoundingClientRect();
 const endY=target.top+target.height/2-box.top,endX=target.left-box.left-(stacked?10:22);
 sillon.setAttribute('viewBox',`0 0 ${box.width} ${box.height}`);
 const pts=[[lane+amp*.5,0]];
 const span=stacked?240:300,count=Math.max(1,Math.floor((endY-180)/span));
 for(let i=1;i<=count;i++)pts.push([lane+amp*Math.sin(i*1.9+.7),i*(endY-180)/count]);
 pts.push([lane,endY-70],[endX,endY]);
 centre=catmull(pts,5);
 const sides=[-gap/2,gap/2].map(off=>centre.map((p,i)=>{
  const q=centre[Math.min(centre.length-1,i+1)],o=centre[Math.max(0,i-1)];
  const dx=q[0]-o[0],dy=q[1]-o[1],len=Math.hypot(dx,dy)||1;
  return [p[0]-dy/len*off,p[1]+dx/len*off];
 }));
 sides.forEach((line,t)=>{
  let total=0;lengths[t]=line.map((p,i)=>i?(total+=Math.hypot(p[0]-line[i-1][0],p[1]-line[i-1][1])):0);
  tracks[t].setAttribute('d','M'+line.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L'));
  tracks[t].style.strokeDasharray=total+' '+total;
 });
 drawSillon();
}
let reach=-Infinity;
function drawSillon(){
 reach=Math.max(reach,scrollY+innerHeight*.9-(courseTop||course.getBoundingClientRect().top+scrollY));
 unveil(calm.matches?Infinity:reach+courseTop);
 if(!centre.length)return;
 const y=calm.matches?Infinity:reach;
 let i=0,lo=0,hi=centre.length-1;
 if(y>=centre[hi][1])i=hi;else{while(lo<hi){const m=(lo+hi)>>1;if(centre[m][1]<y)lo=m+1;else hi=m}i=lo}
 if(y<=0)i=0;
 tracks.forEach((t,k)=>{const total=lengths[k][lengths[k].length-1];t.style.strokeDashoffset=total-lengths[k][i]});
}
let queued=false;
new ResizeObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;buildSillon()})}}).observe(course);
document.fonts&&document.fonts.ready.then(buildSillon);

/* En-tête : transparent sur le champ, se retire quand on descend, revient quand on remonte */
let lastY=scrollY,ticking=false;
function onScroll(){
 const y=scrollY,solid=y>hero.offsetHeight-bar.offsetHeight-8;
 bar.classList.toggle('solid',solid);bar.classList.toggle('over',!solid);
 if(!nav.classList.contains('open')&&Math.abs(y-lastY)>6){bar.classList.toggle('away',y>lastY&&y>innerHeight*.6);lastY=y}
 drawSillon();ticking=false;
}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
bar.addEventListener('focusin',()=>bar.classList.remove('away'));

/* Le sillon dévoile le texte : chaque bloc apparaît quand la pointe du sillon passe à sa hauteur */
const veiled=calm.matches?[]:[...document.querySelectorAll('.course h2,.course .hours,.course .lead,.course .explain>p:not(.lead),.course .when,.course figure,.cases>details,.course .source,.course dl>div')];
veiled.forEach(el=>el.classList.add('veil'));
function unveil(tip){
 for(let i=veiled.length-1;i>=0;i--){
  const el=veiled[i],box=el.getBoundingClientRect(),r=tip-(box.top+scrollY);
  if(r>box.height+90||tip===Infinity){el.classList.remove('veil');el.style.removeProperty('--r');veiled.splice(i,1)}
  else el.style.setProperty('--r',Math.round(r)+'px');
 }
}

/* 24 devient 48 */
const hours=get('.hours');
{const rows=[...hours.querySelectorAll('.row')].map(r=>({r,max:+r.dataset.max,t:r.querySelector('.track'),n:r.querySelector('.n'),done:false}));
 const set=H=>rows.forEach(o=>{const h=Math.min(H,o.max);o.t.style.setProperty('--p',h/o.max);o.n.textContent=Math.floor(h);
  if(h>=o.max&&!o.done){o.done=true;o.r.classList.add('fin');setTimeout(()=>o.r.classList.remove('fin'),520)}});
 const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
 const run=()=>{rows.forEach(o=>o.done=false);hours.classList.add('run');const t0=performance.now(),D=5200;
  const step=now=>{const x=Math.min(1,(now-t0)/D);set(48*ease(x));if(x<1)requestAnimationFrame(step);else{hours.classList.replace('run','end')}};requestAnimationFrame(step)};
 if(!calm.matches){set(0);new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();setTimeout(run,350)}},{rootMargin:'0px 0px -25% 0px'}).observe(hours)}}

/* Le vent dans le titre : une rafale passe sur les lettres, comme sur le blé */
function splitWind(target){
 if(!target||target.querySelector('.ch'))return;
 const text=target.textContent,node=target.firstChild;
 const fs=parseFloat(getComputedStyle(target).fontSize);
 let before=[];
 if(node&&node.nodeType===3&&node.length===text.length){
  const r=document.createRange();
  for(let i=0;i<text.length;i++){r.setStart(node,i);r.setEnd(node,i+1);before.push(r.getBoundingClientRect().left)}
 }
 target.textContent='';
 let k=0;const chars=[];
 text.split(/(\s+)/).forEach(part=>{
  if(!part)return;
  if(/^\s+$/.test(part)){target.append(part);k+=part.length;chars.push(...Array(part.length).fill(null));return}
  const w=document.createElement('span');w.className='w';
  for(const c of part){const s=document.createElement('span');s.className='ch';s.textContent=c;s.style.setProperty('--k',k++);w.append(s);chars.push(s)}
  target.append(w);
 });
 // rendre l'approche d'origine perdue en découpant les lettres
 if(before.length===chars.length){
  const after=chars.map(c=>c&&c.getBoundingClientRect().left);
  for(let i=1;i<chars.length;i++)if(chars[i]&&chars[i-1]){
   const adj=(before[i]-before[i-1])-(after[i]-after[i-1]);
   if(Math.abs(adj)>.2&&Math.abs(adj)<fs*.3)chars[i].style.marginLeft=(adj/fs).toFixed(3)+'em';
  }
 }
}
const title=get('h1.windy'),closing=get('.see');
const windTargets=()=>[...title.querySelectorAll(':scope>span>span'),closing.querySelector('[data-t]')||closing.firstElementChild];
function gust(el){
 if(calm.matches||!el)return;
 el.classList.remove('gust');void el.offsetWidth;el.classList.add('gust');
 clearTimeout(el._gust);el._gust=setTimeout(()=>el.classList.remove('gust'),2600);
}
let lastGust=0;
function gustTitle(){if(visible&&!document.hidden){gust(title);lastGust=Date.now()}}
(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{
 windTargets().forEach(splitWind);
 new MutationObserver(()=>splitWind(closing.querySelector('[data-t]')||closing.firstElementChild)).observe(closing,{subtree:true,childList:true,characterData:true});
 setTimeout(()=>{title.classList.add('risen');gustTitle()},calm.matches?0:2300);
 (function loop(){setTimeout(()=>{gustTitle();loop()},7000+Math.random()*4000)})();
});
let px=0,pt=0;
hero.addEventListener('pointermove',e=>{
 const now=performance.now(),speed=Math.abs(e.clientX-px)/Math.max(1,now-pt);px=e.clientX;pt=now;
 if(speed>1.6&&Date.now()-lastGust>3200&&e.pointerType!=='touch')gustTitle();
},{passive:true});
let closingSeen=false;
new IntersectionObserver(e=>{
 if(e[0].isIntersecting&&!closingSeen){closingSeen=true;setTimeout(()=>gust(closing),500)}
 if(!e[0].isIntersecting)closingSeen=false;
},{threshold:.6}).observe(closing);

/* Défilement fluide à la souris ; le téléphone garde son défilement natif */
if(window.Lenis&&matchMedia('(pointer: fine)').matches&&!calm.matches){
 window.lenis=new Lenis({autoRaf:true,lerp:.085,anchors:{offset:-(bar.offsetHeight+12)}});
}
onScroll();
/*language*/
sync();
