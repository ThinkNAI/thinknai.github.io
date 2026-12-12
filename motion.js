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
  const points = Array.from({length:94},(_,i)=>{
    const y=1-2*(i+.5)/94, r=Math.sqrt(1-y*y), a=i*2.399963;
    return [r*Math.cos(a),y,r*Math.sin(a)];
  });
  const links=[];
  points.forEach((p,i)=>points.slice(i+1).forEach((q,j)=>{if(Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])<.46) links.push([i,i+j+1]);}));
  function paint(t){
    const a=reduced ? .4 : t*.00016,c=Math.cos(a),s=Math.sin(a),rad=Math.min(w,h)*.365;
    ctx.clearRect(0,0,w,h);
    const p=points.map(([x,y,z])=>{const X=x*c-z*s,Z=x*s+z*c;const k=1+Z*.18;return [w/2+X*rad*k,h/2+y*rad*k,Z];});
    links.forEach(([i,j])=>{const u=p[i],v=p[j];ctx.strokeStyle='rgba(174,198,178,'+(.07+(u[2]+v[2]+2)*.065)+')';ctx.lineWidth=.85;ctx.beginPath();ctx.moveTo(u[0],u[1]);ctx.lineTo(v[0],v[1]);ctx.stroke();});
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
