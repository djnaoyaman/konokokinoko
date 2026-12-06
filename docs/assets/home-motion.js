(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width:680px)');
  const layers = Array.from(document.querySelectorAll('[data-parallax]')).map(frame => ({
    target: frame.querySelector('img'), stage: frame.closest('section'), name:frame.dataset.parallax
  }));
  let pending = 0;
  function paint(){
    pending=0;
    const vh=innerHeight;
    for(const {target,stage,name} of layers){
      const r=stage.getBoundingClientRect();
      const range=small.matches?(name==='hero'?115:82):(name==='hero'?190:142);
      if(reduce.matches){target.style.removeProperty('--bleed'); target.style.removeProperty('--shift');continue;}
      if(r.bottom<0 || r.top>vh) continue;
      const p=name==='hero'?Math.min(1,Math.max(0,-r.top/r.height)):
        Math.min(1,Math.max(0,(vh-r.top)/(vh+r.height)));
      const shift=name==='hero'?p*range:(p-.5)*2*range;
      target.style.setProperty('--bleed',range+'px');
      target.style.setProperty('--shift',shift.toFixed(2)+'px');
    }
  }
  function refresh(){if(!pending)pending=requestAnimationFrame(paint);}
  for(const event of ['scroll','resize','pageshow']) addEventListener(event,refresh,{passive:true});
  reduce.addEventListener('change',refresh); small.addEventListener('change',refresh); refresh();
  const rail=document.querySelector('.entries'), slides=[...rail.querySelectorAll('a')], controls=document.querySelector('.rail-controls'), counter=controls.querySelector('output');
  const prev=controls.querySelector('[data-step="-1"]'),next=controls.querySelector('[data-step="1"]');
  controls.hidden=false;
  const positions=()=> {
    const max=rail.scrollWidth-rail.clientWidth, left=slides[0].offsetLeft;
    return slides.map((s,i)=> i===slides.length-1?max:Math.max(0,Math.min(max,s.offsetLeft-left)));
  };
  function active(){
    const pos=positions(), x=rail.scrollLeft, max=pos.at(-1);
    if(x>=max-3 && max>3)return slides.length-1;
    return pos.reduce((best,v,i)=>Math.abs(v-x)<Math.abs(pos[best]-x)?i:best,0);
  }
  let stateFrame=0;
  function status(){
    stateFrame=0;
    const i=active(), max=rail.scrollWidth-rail.clientWidth, x=rail.scrollLeft;
    counter.value=String(i+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
    prev.setAttribute('aria-disabled',String(x<3));
    next.setAttribute('aria-disabled',String(x>=max-3));
  }
  function statusSoon(){if(!stateFrame)stateFrame=requestAnimationFrame(status);}
  function go(dir){
    const pos=positions(), x=rail.scrollLeft;
    const mark=dir>0?pos.find(v=>v>x+3):[...pos].reverse().find(v=>v<x-3);
    if(mark!==undefined)rail.scrollTo({left:mark,behavior:reduce.matches?'auto':'smooth'});
  }
  prev.addEventListener('click',()=>go(-1)); next.addEventListener('click',()=>go(1));
  rail.addEventListener('scroll',statusSoon,{passive:true}); addEventListener('resize',statusSoon,{passive:true});
  rail.addEventListener('keydown',e=>{if(e.target!==rail)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(e.key==='ArrowRight'?1:-1);}});
  statusSoon();
})();
