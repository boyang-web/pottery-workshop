// Study records are independent of historic grades. Both survive a browser reload.
window.potterySkills=(()=>{
  const regions={
    yixing:{code:'320000',place:'江苏 · 宜兴',tech:'接壶流与端把',parts:['lid','spout','handle'],
      quiz:[['这件素壶的泥色来自哪里？',['覆盖的白釉','紫砂胎本身'],1],['要保留这种素面，选哪条烧成路线？',['无釉烧成','覆白釉烧成'],0]]},
    lotus:{code:'360000',place:'江西 · 景德镇',tech:'青花纹带布局',parts:['lotus','border','footlines','inside'],
      quiz:[['什么胎色能清楚衬托钴蓝？',['紫褐胎','浅色瓷胎'],1],['青花纹饰应该位于哪一层？',['透明釉之下','白釉烧好之后'],0]]},
    dehua:{code:'350000',place:'福建 · 德化',tech:'双兽耳贴塑',parts:['ears'],
      quiz:[['这件瓶的胎釉组合取材于哪一传统？',['宜兴紫砂','德化白瓷'],1],['如何在兽耳上得到连续的白色釉面？',['通体施白釉烧成','只抛光素胎'],0]]}
  };
  for(const item of window.collectionStudies)regions[item.id]={code:item.code,place:item.place,tech:item.parts.map(id=>window.collectionTools[id]?.label).filter(Boolean).join('、'),parts:item.parts,quiz:item.quiz};
  const key=potteryDev.key('folk.pottery.study.v1');
  const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{};}catch{return {};}};
  const studied=(id,unit)=>Boolean(read(key)[id]?.includes(unit));
  const masteryKey=potteryDev.key('folk.pottery.mastery.v1');
  const mastered=id=>Boolean(read(masteryKey)[id]);
  function recordPractice(id,result){
    if(mastered(id)||!studied(id,0)||!studied(id,1))return;
    if(!result.process||!result.details||result.wallsComplete===false)return;
    const progress=read(masteryKey);progress[id]=true;
    try{localStorage.setItem(masteryKey,JSON.stringify(progress));}catch{}
  }
  function available(id,unit,replica){return potteryDev.unlocked || (replica?studied(id,unit):mastered(id));}
  function allowed(type,value,replica){
    if(potteryDev.unlocked)return Object.hasOwn(type==='clay'?craft.clays:craft.routes,value);
    if(value==='basic')return !replica;
    return Object.keys(regions).some(id=>window.craft.notes[id][type]===value && available(id,type==='clay'?0:1,replica));
  }
  function completeUnit(id,unit){
    if(!regions[id] || ![0,1].includes(unit))return false;
    const progress=read(key);progress[id]=[...new Set([...(progress[id]||[]),unit])];
    try{localStorage.setItem(key,JSON.stringify(progress));return true;}catch{return false;}
  }
  function study(id){location.href='study.html?id='+encodeURIComponent(id);}
  const ready=id=>studied(id,0)&&studied(id,1);
  return {regions,studied,ready,mastered,recordPractice,available,allowed,study,completeUnit};
})();
