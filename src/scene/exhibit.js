window.potteryExhibit=(()=>{
  function placeBand(model,kind,u,v,count){
    model.marks=model.marks.filter(m=>m.kind!==kind);
    for(let i=0;i<count;i++)model.marks.push({kind,u:(u+i/count)%1,v});
  }
  function studyModel(item){
    const model={artifact:item.id,stage:'material',rotation:0,firing:0,marks:[],parts:{}},recipe=window.craft.notes[item.id];
    Object.assign(model,{profile:window.replication.profile(item,48),height:item.height,clay:recipe.clay,route:recipe.route});
    if(item.id==='yixing')model.parts={lid:true,spout:.55,handle:.52};
    if(item.id==='dehua')model.parts={ears:.66};
    if(item.id==='lotus'){
      model.parts.inside=true;
      for(const [kind,v] of [['border',.84],['lotus',.44],['footlines',.06]]){
        for(let i=0;i<10;i++)model.marks.push({kind,v,u:i/10});
      }
    }
    for(const [part,v] of Object.entries(item.layout||{})){
      const copies=window.collectionTools[part]?.copies;
      if(copies)placeBand(model,part,0,v,copies);else model.parts[part]=v;
    }
    return model;
  }
  return {placeBand,studyModel,bindOrbit};
  function bindOrbit(canvas,current,renderer,changed){
    let drag=null;
    const clamp=pitch=>Math.max(-Math.PI/2+.006,Math.min(Math.PI/2-.006,pitch));
    const angle=(s)=>s.viewPitch??Math.asin(renderer()?.sinElevation??.20);
    canvas.addEventListener('pointerdown',e=>{
      const s=current();if(!s||e.button!==0||drag)return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,rotation:s.rotation||0,pitch:angle(s)};
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const s=current();if(!s)return;
      const scale=Math.PI/Math.max(150,canvas.clientHeight*.68);
      s.rotation=drag.rotation+(e.clientX-drag.x)*scale;
      s.viewPitch=clamp(drag.pitch+(e.clientY-drag.y)*scale);changed();
    });
    const release=e=>{if(drag?.id===e.pointerId)drag=null;};
    for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,release);
    canvas.addEventListener('keydown',e=>{
      const s=current();if(!s||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
      e.preventDefault();const step=e.shiftKey?.03:.11;
      if(e.key==='ArrowRight'||e.key==='ArrowLeft')s.rotation=(s.rotation||0)+(e.key==='ArrowRight'?step:-step);
      else s.viewPitch=clamp(angle(s)+(e.key==='ArrowUp'?step:-step));
      changed();
    });
  }
})();
