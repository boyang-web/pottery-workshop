// Mode belongs to this tab; the testing shelf and progress have their own persistent keys.
window.potteryDev=(()=>{
  const setting='folk.pottery.developer',mode=sessionStorage.getItem(setting)||'player';
  const active=mode!=='player',unlocked=mode==='open';
  const key=name=>active?'dev.'+name:name;
  const revision=()=>sessionStorage.getItem(setting+'.revision')||'0';
  const loadedRevision=revision();
  function change(next){sessionStorage.setItem(setting,next);location.reload();}
  function reset(id,part){
    if(!active)return;
    const base='folk.pottery.replications.v1';
    const study=['folk.pottery.study.v1'],practice=[base+'.best',base+'.coins',base];
    const records=part==='study'?study:part==='practice'?practice:[...study,...practice];
    for(const name of [...records,'folk.pottery.mastery.v1']){
      const k=key(name),raw=localStorage.getItem(k);if(!raw)continue;
      let data=JSON.parse(raw);if(Array.isArray(data))data=data.filter(v=>v!==id);else delete data[id];
      localStorage.setItem(k,JSON.stringify(data));
    }
    if(part!=='practice')sessionStorage.removeItem(key('folk.pottery.reading.'+id));
    sessionStorage.setItem(setting+'.revision',String(Number(revision())+1));
    if(part==='study')location.href='study.html?id='+encodeURIComponent(id)+'#body';
    else if(part==='practice')location.href='workbench.html#replica/'+encodeURIComponent(id);
    else location.reload();
  }
  addEventListener('pageshow',e=>{if(e.persisted && ((sessionStorage.getItem(setting)||'player')!==mode || loadedRevision!==revision()))location.reload();});
  if(active){
    const title=document.querySelector('header strong');
    if(title)title.append(document.createTextNode(unlocked?' · 全解锁测试':' · 研习解锁测试'));
  }
  function passButton(run){
    if(!active)return null;
    const button=document.createElement('button');button.type='button';button.className='devPass';button.textContent='通过当前关卡';
    button.onclick=()=>{if(active)run();};return button;
  }
  function consumePass(){
    const url=new URL(location.href);
    if(!active||url.searchParams.get('pass')!=='1')return false;
    url.searchParams.delete('pass');history.replaceState(history.state,'',url.href);return true;
  }
  return {passButton,consumePass,active,unlocked,mode,key,change,reset,draftScope:mode+'/'+loadedRevision};
})();
