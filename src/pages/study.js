(()=>{
  const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
  const item=replication.get(params.get('id'))||replication.lessons[0],course=studyCourses[item.id];
  const notes=craft.notes[item.id],skills=potterySkills,units=['读器辨胎','装饰与烧成','资料架'];
  const library=POTTERY_KNOWLEDGE.concat(POTTERY_LIBRARY.map(card=>({...card,cat:'工艺手记',paras:[card.body]})));
  const fromStudio=params.get('from')==='studio',draftKey=potteryDev.key('folk.pottery.reading.'+item.id);
  let drafts={};try{drafts=JSON.parse(sessionStorage.getItem(draftKey))||{};}catch{}
  let unit=0;
  const el=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n;};
  const button=(text,fn)=>{const b=el('button',text);b.type='button';b.onclick=fn;return b;};
  function source(text,url){const a=el('a',text+' ↗');a.href=url;a.target='_blank';a.rel='noopener';a.className='source';return a;}
  function article(entry){
    const d=el('details');d.append(el('summary',entry.title),...entry.paras.map(p=>el('p',p)));
    d.append(entry.url?source(entry.source,entry.url):el('small',entry.source||'工坊观察笔记'));return d;
  }
  $('map').href='index.html#'+item.id;
  $('practice').href='workbench.html#replica/'+item.id;
  if(fromStudio){
    $('practice').textContent='返回当前制作 →';
    $('practice').onclick=e=>{if(history.length>1){e.preventDefault();history.back();}};
  }
  $('place').textContent=skills.regions[item.id].place+'　/　'+item.period;
  $('title').textContent=item.object;document.title=item.object+' · 馆藏研习室';
  const views=[[item,'原件','assets/collection/'+item.id+'.jpg']];
  if(item.id==='cizhou')views.push([item,'外底与露胎','assets/collection/cizhou-foot.jpg']);
  if(item.id==='lotus')views.push([item,'碗心与内壁','assets/collection/lotus-interior.jpg']);
  const peer=replication.get(course.compare);views.push([peer,'对照 · '+peer.object,'assets/collection/'+peer.id+'.jpg']);
  function reveal(node){
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)node.animate([{opacity:.58},{opacity:1}],{duration:220,easing:'ease-out'});
  }
  function showView(i){
    const [piece,label,url]=views[i];$('object').onload=()=>reveal($('object'));$('object').src=url;$('object').alt=piece.object+' · '+label;
    $('pictured').textContent=piece.object;$('source').textContent=piece.museum+'藏 ↗';$('source').href=piece.source;
    $('zoom').setAttribute('aria-pressed','false');$('zoom').setAttribute('aria-label','放大馆藏照片');
    Array.from($('views').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  }
  views.forEach((v,i)=>$('views').append(button(v[1],()=>showView(i))));showView(0);
  $('zoom').onclick=()=>{const active=$('zoom').getAttribute('aria-pressed')!=='true';$('zoom').setAttribute('aria-pressed',active);$('zoom').setAttribute('aria-label',active?'还原照片':'放大馆藏照片');};
  $('zoom').onpointermove=e=>{const b=$('zoom').getBoundingClientRect();$('object').style.transformOrigin=((e.clientX-b.left)/b.width*100)+'% '+((e.clientY-b.top)/b.height*100)+'%';};
  function showBooks(){
    const q=$('search').value.trim().toLowerCase();
    const matches=library.filter(e=>(!$('category').value||e.cat===$('category').value)&&[e.title,e.source,...e.paras].join(' ').toLowerCase().includes(q));
    $('count').textContent=matches.length?'共 '+matches.length+' 条资料':'没有匹配的资料，可换用器名、部位或工艺词。';
    $('books').replaceChildren(...matches.map(article));
  }
  for(const cat of new Set(library.map(e=>e.cat)))$('category').append(new Option(cat,cat));
  $('search').oninput=showBooks;$('category').onchange=showBooks;
  function exercise(){
    const form=$('judgment'),tasks=course.tasks.slice(unit*2,unit*2+2),answers=drafts[unit]??=[null,null];
    form.replaceChildren(el('h2','临制判断'));
    const cues=[];
    tasks.forEach(([prompt,options],i)=>{
      const field=el('fieldset');field.append(el('legend',prompt));
      options.forEach((s,j)=>{
        const label=el('label'),input=el('input');label.className='answer';input.type='radio';input.name='task'+i;input.required=true;input.checked=answers[i]===j;
        input.onchange=()=>{answers[i]=j;cues[i].textContent='';status.textContent='';
          try{sessionStorage.setItem(draftKey,JSON.stringify(drafts));}catch{}};
        label.append(input,document.createTextNode(s));field.append(label);
      });
      const cue=el('small');cue.className='feedback';cues.push(cue);field.append(cue);form.append(field);
    });
    const sequence=unit===1?studySequences[item.id]:null;
    const order=drafts.order??=[];
    let sequenceHint;
    if(sequence){
      const field=el('fieldset');field.append(el('legend','按先后安排这件临作的三道工序'));
      const tray=el('div'),chosen=el('ol');tray.className='sequence';sequenceHint=el('small');sequenceHint.className='feedback';
      const reset=button('重新排列',()=>{order.length=0;update();});reset.className='next';
      function update(){
        tray.replaceChildren();chosen.replaceChildren(...order.map(i=>el('li',sequence[i])));
        for(const i of [2,0,1]){
          const b=button(sequence[i],()=>{order.push(i);update();});b.disabled=order.includes(i);tray.append(b);
        }
        reset.hidden=!order.length;sequenceHint.textContent='';
        try{sessionStorage.setItem(draftKey,JSON.stringify(drafts));}catch{}
      }
      update();field.append(tray,chosen,reset,sequenceHint);form.append(field);
    }
    const submit=el('button','核对判断');submit.className='check';submit.type='submit';
    const status=el('p',skills.studied(item.id,unit)?'已完成本课，可随时复习。':'');status.setAttribute('role','status');
    form.append(submit,status);
    form.onsubmit=e=>{
      e.preventDefault();const correct=tasks.map((t,i)=>answers[i]===t[2]);
      cues.forEach((cue,i)=>cue.textContent=correct[i]?'判断成立。':'再观察：'+tasks[i][3]);
      const ordered=!sequence || order.join(',')==='0,1,2';
      if(sequence)sequenceHint.textContent=ordered?'工序次序成立。':'想想哪一步需要完整的坯体，哪些装饰必须在入窑前完成。';
      if(!ordered || !correct.every(Boolean)){status.textContent='请根据提示复看原照或资料，再次核对。';return;}
      if(!skills.completeUnit(item.id,unit)){status.textContent='浏览器未能保存研习记录，请检查本地存储。';return;}
      status.textContent=unit?'已取得本件器物的装饰与烧成资格。':item.id==='jar'?'已解锁紫砂选泥与方身镶接。':'已取得本件器物的选泥资格。';navState();
      if(skills.ready(item.id)){showCompletion();return;}
      if(!unit&&!form.querySelector('.next')){const next=button('研习装饰与烧成 →',()=>switchTo(1));next.className='next';submit.after(next);}
    };
  }
  function showCompletion(){
    unit=1;navState();
    history.replaceState(history.state,'','#complete');
    $('desk').hidden=false;$('shelf').hidden=true;
    $('reading').replaceChildren(el('h2','研习完成'),el('p',item.object+'的两课均已完成，可进入实操仿制。'));
    $('judgment').replaceChildren();$('practice').focus();
  }
  function passStudy(){
    if(![0,1].every(i=>skills.completeUnit(item.id,i)))return;
    showCompletion();
  }
  const nav=Array.from(document.querySelectorAll('nav button'));
  function navState(){$('practice').hidden=!skills.ready(item.id);nav.forEach((b,i)=>{b.textContent=units[i]+(i<2&&skills.studied(item.id,i)?' ✓':'');b.setAttribute('aria-current',i===unit);});}
  function switchTo(i){
    unit=i;history.replaceState(history.state,'','#'+['body','firing','library'][i]);navState();
    $('desk').hidden=i===2;$('shelf').hidden=i!==2;
    if(i===2){showBooks();reveal($('shelf'));return;}
    reveal($('reading'));
    const entries=course.read[i].map(title=>POTTERY_KNOWLEDGE.find(e=>e.title===title));
    const r=$('reading');r.replaceChildren(el('h2',i?'临制工序':'藏品档案'),
      el('p',i?item.pattern:item.culture),el('p',i?notes.texts[2]:notes.texts[0]),source('馆藏记录',item.source));
    // Exhibit records and general process readings retain their respective attributions.
    if(r.children[2].textContent===r.children[1].textContent)r.children[2].remove();
    const first=article(entries[0]);first.open=true;r.append(first,article(entries[1]));
    const sameRegion=skills.regions[peer.id].code===skills.regions[item.id].code;
    r.append(el('h3',sameRegion?'同窑对读':'跨窑对读 · '+skills.regions[peer.id].place),el('p',peer.object+'。'+(i?peer.pattern:peer.shape)));
    exercise();
  }
  nav.forEach((b,i)=>b.onclick=()=>switchTo(i));
  const initial=['#body','#firing','#library'].indexOf(location.hash);
  if(potteryDev.active)$('map').after(potteryDev.passButton(passStudy));
  if(potteryDev.consumePass())passStudy();
  else if(location.hash==='#complete'&&skills.ready(item.id))showCompletion();
  else switchTo(initial>=0?initial:skills.studied(item.id,0)&&!skills.studied(item.id,1)?1:0);
})();
