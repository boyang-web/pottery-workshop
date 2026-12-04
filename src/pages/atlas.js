// 地图页入口。器物与省域数据来自 src/data，窑口地图以独立 SVG 载入后注入。
(async()=>{
  const $=id=>document.getElementById(id),skills=window.potterySkills;
  const host=$('atlasHost');
  // 地图 SVG 体积较大，外置为独立文件；注入同一文档后才能绑定点击与焦点事件。
  const svg=await fetch('assets/atlas/china-kilns.svg').then(r=>{
    if(!r.ok)throw Error('窑口地图载入失败：'+r.status);
    return r.text();
  }).catch(err=>{
    host.textContent='窑口地图未能载入，请通过 HTTP 服务打开本页。';
    throw err;
  });
  host.innerHTML=svg;
  const items=window.replication.lessons;
  let selected=items.find(l=>l.id===location.hash.slice(1))||items[0];
  function btn(text,action,cls=''){const b=document.createElement('button');b.textContent=text;b.onclick=action;b.className=cls;return b;}
  function enter(id){location.href='workbench.html#replica/'+id;}
  function select(item){
    const refocus=document.activeElement?.closest('#card select');
    selected=item;const r=skills.regions[item.id], host=$('card');host.replaceChildren();
    history.replaceState(null,'','#'+item.id);
    replication.refresh();
    for(const f of document.querySelectorAll('[data-face]')){
      const group=items.filter(l=>skills.regions[l.id].code===f.dataset.face);
      f.classList.toggle('completed',group.length>0 && group.every(l=>replication.passed(l.id)));
      f.classList.toggle('on',f.dataset.face===r.code);
    }
    document.querySelectorAll('.regionlist button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===item.id));
    const el=(tag,t)=>{const n=document.createElement(tag);n.textContent=t;return n;};
    const pic=el('img','');pic.src='assets/collection/'+item.id+'.jpg';pic.alt=item.object;
    const count=[0,1].filter(i=>skills.studied(item.id,i)).length;
    const siblings=items.filter(l=>skills.regions[l.id].code===r.code);
    const picker=el('select','');picker.setAttribute('aria-label','选择本窑口馆藏');
    for(const sibling of siblings){const option=el('option',sibling.object);option.value=sibling.id;picker.append(option);}
    picker.value=item.id;picker.onchange=()=>select(items.find(l=>l.id===picker.value));
    const story=window.kilnStories[r.code];
    document.querySelector('.atlasHome').dataset.region=r.code;
    $('storyPlace').textContent=r.place+' · 工坊故事';$('storyTitle').textContent=story.title;$('storyOpen').textContent=story.opening;
    const figure=el('figure','');figure.append(pic);
    const info=el('div','');info.className='cardBody';
    const note=el('blockquote',story.pieces[item.id][0]);note.append(el('cite','—— '+story.person));
    const best=window.replication.bestCoins(item.id);
    const progress=['研习 '+count+'/2',best===null?'':'最佳 '+best+' 枚古钱',skills.mastered(item.id)?'已入自由工坊':''].filter(Boolean).join(' · ');
    info.append(el('small',item.period+' · '+item.museum+'藏'),picker,note,el('small',progress));host.append(figure,info);
    if(refocus)picker.focus({preventScroll:true});
    const row=el('div','');row.className='mapButtonRow';const practice=btn('实操仿制',()=>enter(item.id),'primary');practice.disabled=!skills.ready(item.id);if(practice.disabled)practice.title='完成两课研习后开启';row.append(btn('学习资料',()=>skills.study(item.id)),practice);info.append(row);
  }
  function directory(host,list){host.replaceChildren();for(const l of list){const b=btn(l.object,()=>select(l));b.dataset.id=l.id;b.setAttribute('aria-pressed',selected.id===l.id);host.append(b);}if(!list.length)host.textContent='没有匹配的器物';}
  for(const hit of document.querySelectorAll('.hit')){
    const item=items.find(l=>skills.regions[l.id].code===hit.dataset.region);
    const label=document.createElementNS('http://www.w3.org/2000/svg','title');label.textContent=skills.regions[item.id].place;hit.append(label);
    hit.onclick=()=>select(item);hit.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();select(item);}};
    const face=document.querySelector('[data-face="'+hit.dataset.region+'"]');
    hit.onfocus=()=>face.classList.toggle('focused',hit.matches(':focus-visible'));hit.onblur=()=>face.classList.remove('focused');
  }
  directory($('results'),items);
  $('search').oninput=e=>directory($('results'),items.filter(l=>(skills.regions[l.id].place+l.object+l.period).includes(e.target.value.trim())));
  $('close').onclick=()=>$('drawer').close();window.addEventListener('pottery-progress',()=>select(selected));window.addEventListener('pageshow',()=>select(selected));
  const dev=document.createElement('details'),title=document.createElement('summary');
  title.textContent='开发者模式'+(potteryDev.active?' · 测试中':'');dev.append(title);
  const modes=[['player','玩家进度'],['open','测试 · 全部解锁'],['gated','测试 · 按研习解锁']];
  for(const [id,label] of modes){const b=btn(label,()=>potteryDev.change(id));b.disabled=potteryDev.mode===id;dev.append(b);}
  if(potteryDev.active){
    dev.append(potteryDev.passButton(()=>{
      const id=encodeURIComponent(selected.id);
      location.href=skills.ready(selected.id)?'workbench.html?pass=1#replica/'+id:'study.html?id='+id+'&pass=1';
    }));
    dev.append(btn('从头测本关研习',()=>potteryDev.reset(selected.id,'study')),btn('从细坯重测实操',()=>potteryDev.reset(selected.id,'practice')));
  }
  if(potteryDev.active)dev.append(btn('重置当前关测试记录',()=>{if(confirm('重新测试「'+selected.object+'」？将清空本关测试答题、评级与熟练记录。'))potteryDev.reset(selected.id);}));
  $('atlas').closest('section').append(dev);
  window.addEventListener('storage',()=>select(selected));
  select(selected);
})().catch(err=>{
  console.error(err);
  const host=document.getElementById('atlasHost');
  if(host && !host.children.length)host.textContent='窑口地图未能载入，请确认 assets/atlas/china-kilns.svg 存在。';
});
