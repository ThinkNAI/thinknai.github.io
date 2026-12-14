(() => {
'use strict';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const progress = document.querySelector('.progress'), links = Array.from(document.querySelectorAll('.jump a'));
const targets = links.map(a => document.getElementById(a.hash.slice(1)));
let ticking=false;
function scrollUpdate(){ticking=false;const max=document.documentElement.scrollHeight-innerHeight;if(progress)progress.style.setProperty('--progress',Math.max(0,Math.min(1,scrollY/Math.max(1,max))));let current=-1;targets.forEach((el,i)=>{if(el&&el.getBoundingClientRect().top<190)current=i});links.forEach((a,i)=>{a.classList.toggle('active',i===current);if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(scrollUpdate)}},{passive:true});addEventListener('resize',scrollUpdate);scrollUpdate();
if(!reduced&&'IntersectionObserver'in window){document.documentElement.classList.add('motion-ready');const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');reveal.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('.track,.research-grid article,.metrics article,.card-grid article').forEach(el=>{if(!el.classList.contains('track'))el.classList.add('reveal');reveal.observe(el)})}
const field=document.getElementById('field'),canvas=document.getElementById('atlas');if(!field||!canvas)return;
const ctx=canvas.getContext('2d');if(!ctx)return;
const modes=[['01 / LEARNING','New observations form connections.'],['02 / RETENTION','Useful connections remain stable.'],['03 / CORRECTION','Conflicting signals are checked and revised.']];
let mode=0,visible=true,raf=0,w=0,h=0,px=0,py=0,tx=0,ty=0,last=0;
const buttons=Array.from(field.querySelectorAll('[data-mode]')),title=document.getElementById('field-title'),description=document.getElementById('field-description'),counter=field.querySelector('.field-head>span:last-child');
function select(n){mode=n;field.dataset.state=String(n);buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));title.textContent=modes[n][0];description.textContent=modes[n][1];counter.textContent='0'+(n+1)+' / 03';if(reduced)draw(0)}
buttons.forEach((b,i)=>{b.addEventListener('click',()=>select(i));b.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const n=(i+(e.key==='ArrowRight'?1:2))%3;buttons[n].focus();select(n)}})});
if(!reduced&&matchMedia('(pointer:fine)').matches){field.addEventListener('pointermove',e=>{const r=field.getBoundingClientRect();tx=(e.clientX-r.left)/r.width-.5;ty=(e.clientY-r.top)/r.height-.5},{passive:true});field.addEventListener('pointerleave',()=>{tx=ty=0})}
const N=66,TAU=Math.PI*2;
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.75);w=r.width;h=r.height;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);draw(0)}
function proj(x,y,z,a,b){const cx=Math.cos(a),sx=Math.sin(a),cy=Math.cos(b),sy=Math.sin(b);let X=x*cx-z*sx,Z=x*sx+z*cx,Y=y*cy-Z*sy;Z=y*sy+Z*cy;const k=1+Z*.16,R=Math.min(w,h)*.325;return {x:w*.5+X*R*k,y:h*.43+Y*R*k,z:Z}}
function node(u,j,t){let angle=u*TAU,theta=angle+j*TAU/3,r=.75+(mode===1?.09:.17)*Math.cos(3*angle+j+t*(mode===1?.06:.25));return [r*Math.cos(theta),.36*Math.sin(2*angle+j*TAU/3),r*Math.sin(theta)]}
function draw(time){
 if(!w||!h)return;const t=reduced?0:time*.001;
 px+=(tx-px)*.08;py+=(ty-py)*.08;
 const a=t*(mode===1?.075:.16)+px*.6,b=.56+py*.45;ctx.clearRect(0,0,w,h);
 const cx=w*.5,cy=h*.43,R=Math.min(w,h)*.325;
 const glow=ctx.createRadialGradient(cx,cy,R*.12,cx,cy,R*1.35);glow.addColorStop(0,'rgba(183,225,174,.10)');glow.addColorStop(1,'rgba(183,225,174,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 for(let j=0;j<3;j++){
  ctx.beginPath();ctx.ellipse(cx,cy,R*(1.18+j*.09),R*(.74+j*.055),-.28+j*.28,0,TAU);ctx.strokeStyle='rgba(198,231,193,.13)';ctx.lineWidth=.75;ctx.stroke();
 }
 const strands=Array.from({length:3},(_,j)=>Array.from({length:N},(_,i)=>proj(...node(i/N,j,t),a,b)));
 for(let j=0;j<3;j++){
  const arr=strands[j];
  for(let i=0;i<N;i++){
   const p=arr[i],q=arr[(i+1)%N],z=(p.z+q.z)*.5;
   ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.lineWidth=1.2;ctx.strokeStyle='rgba(211,237,186,'+(.23+(z+1)*.17)+')';ctx.stroke();
   if(i%3===0){const k=strands[(j+1)%3][(i+11)%N];ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(k.x,k.y);ctx.lineWidth=.55;ctx.strokeStyle='rgba(166,216,174,.12)';ctx.stroke()}
   if(i%5===0){const phase=(i/N+j*.21+(mode===1?0:t*.12))%1;const bright=mode===1?.8:.32+.68*Math.pow(Math.sin(phase*Math.PI),6);
    ctx.beginPath();ctx.arc(p.x,p.y,1.25+(p.z+1)*.6,0,TAU);ctx.fillStyle='rgba(223,248,209,'+bright+')';ctx.fill();}
  }
  const travel=((t*(mode===2?.23:.15)+j/3)%1+1)%1;
  for(let k=0;k<4;k++){
   const p=proj(...node((travel-k*.012+1)%1,j,t),a,b),color=mode===2&&j===1?'255,181,126':'219,249,194';
   ctx.beginPath();ctx.arc(p.x,p.y,4-k*.7,0,TAU);ctx.fillStyle='rgba('+color+','+(1-k*.22)+')';ctx.shadowBlur=14;ctx.shadowColor='rgb('+color+')';ctx.fill();ctx.shadowBlur=0;
  }
 }
 ctx.strokeStyle='rgba(206,234,192,.22)';ctx.lineWidth=.8;
 for(let i=0;i<60;i++){const a=i*TAU/60,rr=R*1.34;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);ctx.lineTo(cx+Math.cos(a)*(rr+(i%5===0?5:2)),cy+Math.sin(a)*(rr+(i%5===0?5:2)));ctx.stroke()}
}
function loop(t){raf=0;if(!visible||document.hidden||reduced)return;if(t-last>30){draw(t);last=t}raf=requestAnimationFrame(loop)}
function start(){if(!raf&&visible&&!document.hidden&&!reduced)raf=requestAnimationFrame(loop)}
resize();if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas);else addEventListener('resize',resize);
if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)start();else if(raf){cancelAnimationFrame(raf);raf=0}},{rootMargin:'60px'}).observe(canvas);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0}else start()});start();
})();
