(() => {
'use strict';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const progress = document.querySelector('.progress'), links = Array.from(document.querySelectorAll('.jump a,.jump-links a'));
const targets = links.map(a => document.getElementById(a.hash.slice(1)));
let ticking=false;
function scrollUpdate(){ticking=false;const max=document.documentElement.scrollHeight-innerHeight;if(progress)progress.style.setProperty('--progress',Math.max(0,Math.min(1,scrollY/Math.max(1,max))));let current=-1;targets.forEach((el,i)=>{if(el&&el.getBoundingClientRect().top<190)current=i});links.forEach((a,i)=>{a.classList.toggle('active',i===current);if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(scrollUpdate)}},{passive:true});addEventListener('resize',scrollUpdate);scrollUpdate();
if(!reduced&&'IntersectionObserver'in window){document.documentElement.classList.add('motion-ready');const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');reveal.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('.track,.research-grid article,.metrics article,.card-grid article,.release-grid a').forEach(el=>{if(!el.classList.contains('track'))el.classList.add('reveal');reveal.observe(el)})}
const field=document.getElementById('field'),canvas=document.getElementById('atlas');if(!field||!canvas)return;
const ctx=canvas.getContext('2d');if(!ctx)return;
let visible=true,raf=0,w=0,h=0,px=0,py=0,tx=0,ty=0,last=0;
if(!reduced&&matchMedia('(pointer:fine)').matches){field.addEventListener('pointermove',e=>{const r=field.getBoundingClientRect();tx=(e.clientX-r.left)/r.width-.5;ty=(e.clientY-r.top)/r.height-.5},{passive:true});field.addEventListener('pointerleave',()=>{tx=ty=0})}
const TAU=Math.PI*2,N=138;
const vertices=Array.from({length:N},(_,i)=>{
 const y=1-2*(i+.5)/N, r=Math.sqrt(1-y*y), a=i*2.39996323;
 return [r*Math.cos(a),y,r*Math.sin(a)];
});
const edges=[];
for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){
 const a=vertices[i],b=vertices[j],d=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
 if(d<.36)edges.push([i,j]);
}
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.75);w=r.width;h=r.height;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);draw(0)}
function draw(time){
 if(!w||!h)return;
 const t=reduced?0:time*.001;px+=(tx-px)*.06;py+=(ty-py)*.06;
 const cx=w*.5,cy=h*.46,R=Math.min(w,h)*.315;
 const a=t*.12+px*.7,b=.32+py*.6,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
 function project(x,y,z){const X=x*ca-z*sa,Z=x*sa+z*ca,Y=y*cb-Z*sb,D=y*sb+Z*cb,k=1+D*.13;return {x:cx+X*R*k,y:cy+Y*R*k,z:D}}
 ctx.clearRect(0,0,w,h);
 const g=ctx.createRadialGradient(cx,cy,0,cx,cy,R*1.45);g.addColorStop(0,'rgba(180,221,180,.10)');g.addColorStop(.65,'rgba(116,185,161,.05)');g.addColorStop(1,'rgba(116,185,161,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 // Soft orbital traces and precision marks.
 for(let j=0;j<3;j++){ctx.beginPath();ctx.ellipse(cx,cy,R*(1.15+j*.09),R*(.73+j*.09),-.72+j*.72,0,TAU);ctx.strokeStyle='rgba(174,205,184,.12)';ctx.lineWidth=.7;ctx.stroke()}
 const points=vertices.map(p=>project(...p));
 for(const [i,j] of edges){const p=points[i],q=points[j],z=(p.z+q.z+2)/4;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle='rgba(175,219,190,'+(.055+.24*z)+')';ctx.lineWidth=.6+.45*z;ctx.stroke()}
 // Three uninterrupted streams curve through the network.
 for(let j=0;j<3;j++){
 const phase=j*TAU/3,ring=[];
 for(let i=0;i<=100;i++){const u=i*TAU/100,rr=.94+.085*Math.sin(3*u+phase);ring.push(project(rr*Math.cos(u+phase),.52*Math.sin(2*u+phase),rr*Math.sin(u+phase)))}
 ctx.beginPath();ring.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle='rgba(203,238,191,.42)';ctx.lineWidth=1.1;ctx.stroke();
 const k=Math.floor(((t*.13+j/3)%1)*100);
 for(let n=0;n<13;n++){const p=ring[(k-n+100)%100];ctx.beginPath();ctx.arc(p.x,p.y,3.4-n*.18,0,TAU);ctx.fillStyle='rgba(222,255,204,'+(1-n/14)+')';ctx.shadowBlur=n===0?16:0;ctx.shadowColor='#c8f9b5';ctx.fill();ctx.shadowBlur=0}
 }
 points.sort((a,b)=>a.z-b.z).forEach((p,i)=>{const z=(p.z+1)/2;ctx.beginPath();ctx.arc(p.x,p.y,.8+z*1.7,0,TAU);ctx.fillStyle='rgba(217,241,210,'+(.2+.7*z)+')';ctx.fill()});
 for(let i=0;i<72;i++){const a=i*TAU/72,r=R*1.42;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);ctx.lineTo(cx+Math.cos(a)*(r+(i%6===0?7:2)),cy+Math.sin(a)*(r+(i%6===0?7:2)));ctx.strokeStyle='rgba(193,223,199,.22)';ctx.lineWidth=.7;ctx.stroke()}
}
function loop(t){raf=0;if(!visible||document.hidden||reduced)return;if(t-last>30){draw(t);last=t}raf=requestAnimationFrame(loop)}
function start(){if(!raf&&visible&&!document.hidden&&!reduced)raf=requestAnimationFrame(loop)}
resize();if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas);else addEventListener('resize',resize);
if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)start();else if(raf){cancelAnimationFrame(raf);raf=0}},{rootMargin:'60px'}).observe(canvas);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0}else start()});start();
})();
