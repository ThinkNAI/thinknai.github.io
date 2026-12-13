(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = document.querySelectorAll('.section-head,.research-grid article,.metrics article,.about > *, .next');
  if (!reduced && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); } });
    }, {threshold: .08});
    items.forEach((el,i) => { el.classList.add('reveal'); el.style.setProperty('--delay', (i%3)*65+'ms'); observer.observe(el); });
  }
  if (!reduced && matchMedia('(pointer:fine)').matches) {
    document.querySelectorAll('.research-grid article').forEach(el => {
      el.addEventListener('pointermove',e => {const r=el.getBoundingClientRect(); el.style.setProperty('--mx',e.clientX-r.left+'px'); el.style.setProperty('--my',e.clientY-r.top+'px');},{passive:true});
    });
  }
  const canvas = document.getElementById('neural-field');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let w=0,h=0, raf=0, active=true;
  let px=0,py=0,tx=0,ty=0;
  const field=canvas.parentElement;
  if(!reduced && matchMedia('(pointer:fine)').matches) {
    field.addEventListener('pointermove',e=>{const r=field.getBoundingClientRect();tx=(e.clientX-r.left)/r.width-.5;ty=(e.clientY-r.top)/r.height-.5;},{passive:true});
    field.addEventListener('pointerleave',()=>{tx=0;ty=0;},{passive:true});
  }
  const points = Array.from({length:130},(_,i)=>{
    const y=1-2*(i+.5)/130, r=Math.sqrt(1-y*y), a=i*2.399963;
    return [r*Math.cos(a),y,r*Math.sin(a)];
  });
  const links=[];
  points.forEach((p,i)=>points.slice(i+1).forEach((q,j)=>{if(Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])<.37) links.push([i,i+j+1]);}));
  function paint(t){
    px+=(tx-px)*.05;py+=(ty-py)*.05;
    const a=reduced ? .4 : t*.00016+px*.65,c=Math.cos(a),s=Math.sin(a),rad=Math.min(w,h)*.365;
    const tilt=.15+py*.5,ct=Math.cos(tilt),st=Math.sin(tilt);
    ctx.clearRect(0,0,w,h);
    const p=points.map(([x,y,z])=>{const X=x*c-z*s,z1=x*s+z*c,Y=y*ct-z1*st,Z=y*st+z1*ct;const k=1+Z*.18;return [w/2+X*rad*k,h/2+Y*rad*k,Z];});
    links.forEach(([i,j])=>{const u=p[i],v=p[j];ctx.strokeStyle='rgba(174,198,178,'+(.07+(u[2]+v[2]+2)*.065)+')';ctx.lineWidth=.85;ctx.beginPath();ctx.moveTo(u[0],u[1]);ctx.lineTo(v[0],v[1]);ctx.stroke();});
    if(!reduced) {
      for(let i=0;i<7;i++){
        const pair=links[(i*23+Math.floor(t/2200))%links.length],u=p[pair[0]],v=p[pair[1]],f=(t/2200+i*.137)%1;
        ctx.fillStyle='rgba(215,233,199,.8)';ctx.beginPath();ctx.arc(u[0]+(v[0]-u[0])*f,u[1]+(v[1]-u[1])*f,1.7,0,Math.PI*2);ctx.fill();
      }
    }
    p.forEach(([x,y,z],i)=>{const pulse=.5+.5*Math.sin(t*.0016+i*1.8);ctx.fillStyle='rgba(221,235,219,'+(.22+(z+1)*.24)+')';ctx.beginPath();ctx.arc(x,y,1.15+(z+1)*.55+pulse*.45,0,Math.PI*2);ctx.fill();});
  }
  function loop(t){if(!active||document.hidden||reduced){raf=0;return;}paint(t);raf=requestAnimationFrame(loop);}
  function resize(){const r=canvas.getBoundingClientRect(), d=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);paint(0);}
  resize(); if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas); else addEventListener('resize',resize);
  if (!reduced) {
    if ('IntersectionObserver' in window) new IntersectionObserver(([e])=>{active=e.isIntersecting;if(active&&!raf&&!document.hidden)raf=requestAnimationFrame(loop);else if(!active&&raf){cancelAnimationFrame(raf);raf=0;}},{rootMargin:'40px'}).observe(canvas);
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0;}else if(active&&!raf)raf=requestAnimationFrame(loop);});
    raf=requestAnimationFrame(loop);
  }
})();

/* Reading position and motion-aware benchmark charts. */
(() => {
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const progress=document.querySelector('.reading-progress');
 const links=[...document.querySelectorAll('.jump-links a')];
 const targets=links.map(a=>document.getElementById(a.hash.slice(1)));
 let scheduled=false;
 const update=()=>{scheduled=false;const max=document.documentElement.scrollHeight-innerHeight;if(progress)progress.style.setProperty('--progress',String(Math.max(0,Math.min(1,scrollY/Math.max(1,max)))));let current=-1;targets.forEach((e,i)=>{if(e&&e.getBoundingClientRect().top<=190)current=i;});links.forEach((a,i)=>{a.classList.toggle('active',i===current);if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});};
 addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update);}},{passive:true});addEventListener('resize',update,{passive:true});update();
 if(!reduce&&'IntersectionObserver' in window){document.documentElement.classList.add('motion-ready');const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('chart-visible');observer.unobserve(e.target);}}),{threshold:.1});document.querySelectorAll('.track').forEach(el=>observer.observe(el));}
})();
