(()=>{
  const $=id=>document.getElementById(id);
  const preferred=['jun','dehua','yixing','flat','longquan','leafcup'];
  const standards=[...preferred.map(id=>replication.get(id)).filter(Boolean),...replication.lessons.filter(item=>!preferred.includes(item.id))];
  const shelfKey=potteryDev.key('folk.pottery.shelf.v1');
  let items;
  function exhibits(){
    let own=[];
    try{own=JSON.parse(localStorage.getItem(shelfKey)||'[]').filter(w=>w.state?.stage==='finished');}catch{}
    const lineup=[];
    standards.forEach((item,i)=>{lineup.push(item);if(own[i])lineup.push(own[i]);});
    return lineup.concat(own.slice(standards.length));
  }
  items=exhibits();
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const canvas=$('standard');
  let playing=!motion.matches,index=0,timer,model,renderer,interacting=false;
  try{renderer=new PotteryRenderer(canvas);}catch{canvas.hidden=true;}
  $('still').hidden=Boolean(renderer);
  function schedule(){
    clearTimeout(timer);
    if(playing&&!document.hidden&&!interacting)timer=setTimeout(()=>select(index+1),6000);
    $('play').textContent=playing?'暂停轮播':'开始轮播';
  }
  function select(value){
    const stage=canvas.parentElement;
    stage.querySelector('.outgoing')?.remove();
    canvas.getAnimations().forEach(a=>a.cancel());$('still').getAnimations().forEach(a=>a.cancel());
    let cover;
    if(model&&!motion.matches){
      cover=document.createElement('canvas');cover.className='outgoing';
      cover.width=canvas.width;cover.height=canvas.height;
      if(renderer)cover.getContext('2d').drawImage(canvas,0,0);
      else {cover=$('still').cloneNode();cover.removeAttribute('id');cover.className='outgoing';cover.alt='';}
      stage.append(cover);
    }
    const direction=value>=index?1:-1;
    index=(value+items.length)%items.length;
    const item=items[index],own=Boolean(item.state);
    model=own?structuredClone(item.state):potteryExhibit.studyModel(item);
    model.stage='finished';model.galleryBackdrop=true;if(!own)model.rotation=item.viewTurn||0;
    const name=own?model.name:item.object;
    $('origin').textContent=own?'我的陶架　/　'+craft.clays[craft.combination(model).clay][0]:potterySkills.regions[item.id].place+'　/　'+item.period;
    $('objectName').textContent=name;$('still').src=own?item.thumbnail:'assets/standards/'+item.id+'.webp';$('still').alt=name;
    if(renderer)renderer.draw(model);
    if(cover){
      const timing={duration:450,easing:'cubic-bezier(.25,.75,.25,1)'};
      const incoming=renderer?canvas:$('still');
      incoming.animate([{transform:'translateX('+direction*100+'%)'},{transform:'translateX(0)'}],timing);
      const leaving=cover.animate([{transform:'translateX(0)'},{transform:'translateX('+(-direction*100)+'%)'}],timing);
      leaving.onfinish=()=>cover.remove();
    }
    schedule();
  }
  $('prev').onclick=()=>select(index-1);$('next').onclick=()=>select(index+1);
  $('play').onclick=()=>{playing=!playing;schedule();};
  potteryExhibit.bindOrbit(canvas,()=>model,()=>renderer,()=>renderer.draw(model));
  canvas.addEventListener('pointerdown',()=>{interacting=true;schedule();});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{interacting=false;schedule();});
  canvas.addEventListener('keydown',schedule);
  document.addEventListener('visibilitychange',schedule);
  motion.addEventListener('change',()=>{playing=!motion.matches;schedule();});
  new ResizeObserver(()=>{if(renderer && model)renderer.draw(model);}).observe(canvas);
  function refresh(){items=exhibits();select(0);}
  addEventListener('pageshow',e=>{if(e.persisted)refresh();});
  addEventListener('storage',e=>{if(e.key===shelfKey)refresh();});
  select(0);
})();
