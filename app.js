'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const requested=location.hash.match(/^#replica\/([a-z0-9-]+)$/);
  if(requested && replication.get(requested[1]) && !potteryDev.unlocked && !potterySkills.ready(requested[1])){
    location.replace('study.html?id='+encodeURIComponent(requested[1]));return;
  }
  const canvas = $('clay');
  const key = potteryDev.key('folk.pottery.shelf.v1');

  const initialProfile = () => Array.from({length:24}, (_, i) => {
    const y = i / 23;
    return .65 + .27 * Math.sin(y * 2.33) + .08 * (1 - Math.exp(-y * 13));
  });
  const fresh = () => ({profile:initialProfile(),height:1,rotation:0,stage:'material',firing:0,marks:Array.from({length:10},(_,i)=>({kind:'leaf',u:i/10,v:.58}))});
  let state = fresh(), kind = 'leaf', shaped = false, history = [], drag = null, lastTime = 0, burnStart = 0, saved = false, editingId = null, autoTurn = true, dirty = true;
  let ringMode=false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stages = {
    material:['一捧泥，一只杯','成品观摩','从一只茶杯开始','转一转这只杯子，看窗光怎样沿杯腹移动。泥料已经备好，接下来由你决定它的形状。','clay'],
    shape:['在陶轮上塑形','湿坯 · 拉坯','用手势拉出轮廓','按住杯身向内或向外拖动，可以收窄或鼓起这一圈。上下拖动可以改变杯高。','ridges'],
    pattern:['把纹样落在杯上','素胎 · 落纹','选一枚纹，落一笔','点选纹样后轻点杯身，也可以从纹样盘直接拖到杯上。转动杯子，还能装饰另一面。','pigment'],
    fire:['等候一层釉光','釉烧 · 演示','看素胎如何呈色','工坊自动演示釉烧后的外观变化。','glaze'],
    finished:['你的茶杯出窑了','成品 · 鉴赏','为作品落款','左右拖动环看，上下拖动看器内和底足。找到喜欢的角度后，可以命名保存。','glaze']
  };
  const motifs = {
    leaf:['柳叶','<path fill="currentColor" d="M4 23Q27 23 46 4Q37 23 4 23M12 21Q15 6 29 6Q25 17 12 21M26 17Q34 15 43 18Q34 24 26 17"/>'],
    petal:['花瓣','<g fill="currentColor"><ellipse cx="24" cy="8" rx="4" ry="7"/><ellipse cx="24" cy="8" rx="4" ry="7" transform="rotate(72 24 14)"/><ellipse cx="24" cy="8" rx="4" ry="7" transform="rotate(144 24 14)"/><ellipse cx="24" cy="8" rx="4" ry="7" transform="rotate(216 24 14)"/><ellipse cx="24" cy="8" rx="4" ry="7" transform="rotate(288 24 14)"/></g>'],
    wave:['水波','<path fill="none" stroke="currentColor" stroke-width="2" d="M3 14Q9 4 17 14T31 14T46 14M3 20Q9 10 17 20T31 20T46 20"/>']
  };
  function el(tag, text, cls) {
    const node=document.createElement(tag);
    if (text !== undefined) node.textContent=text;
    if (cls) node.className=cls;
    return node;
  }
  function button(label, fn, cls='primary') {
    const b=el('button',label,cls); b.onclick=fn; return b;
  }
  function report(msg){ $('hint').textContent=msg; }
  function sceneChanged(){ dirty=true; saved=false; }
  function checkpoint(){ history.push(structuredClone(state)); if(history.length>40) history.shift(); }

  function stageTo(stage) {

    canvas.parentElement.style.setProperty('--fired','0');
    $('help').open=false;
    $('contact').hidden=true;canvas.removeAttribute('data-tool');
    if(renderer)renderer.touchHeight=-1;
    if(stage==='finished'&&state.name?.endsWith(' · 草稿'))state.name=state.name.slice(0,-5);
    state.stage=stage; drag=null; history=[]; autoTurn=stage==='material'; sceneChanged(); renderUI();
  }
  function begin() {
    ringMode=false;kind='leaf';selectedPart=null;state=startBlank();shaped=false;editingId=null;stageTo('material');chooseProcess('clay');
  }
  function firingNote(state,combo){
    const result=state.kilnResult;
    return result && result.kind!=='sound'?result.title+'。'+result.reason+result.tip:combo.description;
  }
  function fire() {
    state.kilnResult=window.craft.fireResult(state);
    burnStart=performance.now(); state.firing=0; stageTo('fire');
  }
  function undo() {
    if(!history.length) return;
    const angle=state.rotation;state=history.pop();if(state.stage==='shape')state.rotation=angle; shaped=history.length>0; sceneChanged(); renderUI();
  }
  const partNames={lid:'壶盖',spout:'壶流',handle:'端把',ears:'双兽耳',lotus:'缠枝莲',border:'口沿边纹',inside:'碗内纹样',footlines:'三道青线'};
  
  const addedTools=window.collectionTools;
  for(const [key,tool] of Object.entries(addedTools))partNames[key]=tool.label;
  let selectedPart=null;
  function lesson(){return window.replication.get(state.artifact);}
  function startBlank(artifact){
    const blank=fresh();
    blank.profile=Array(48).fill(.16);blank.height=.34;blank.marks=[];blank.parts={};
    if(artifact){blank.artifact=artifact.id;blank.name=artifact.object+' · 临作';}
    return blank;
  }
  const {studyModel,placeBand}=window.potteryExhibit;
  let referenceModel=null;
  function dossier(item,process=null){
    const draft={state,kind,shaped,history,saved,editingId,ringMode,selectedPart,autoTurn,process};
    try{window.history.replaceState({studyDraft:draft,scope:potteryDev.draftScope},'');}
    catch{report('浏览器未能暂存当前作品，请先留在制作台。');return;}
    const section=process?.type==='route'||state.stage==='pattern'?'firing':'body';
    location.href='study.html?id='+encodeURIComponent(item.id)+'&from=studio#'+section;
  }
  function chooseProcess(type,previous=null,previousPhase=0){
    const material=type==='clay',options=material?window.craft.clays:window.craft.routes;
    const nodes=[];
    if(lesson())nodes.push(button('阅读这件器物的研习资料',()=>dossier(lesson(),{type,choice,phase}),'text'));
    const permitted=id=>window.potterySkills.allowed(type,id,Boolean(lesson()));
    const candidate=previous||state[type];
    let choice=permitted(candidate)?candidate:null;
    function explain(id){
      if(material)return options[id][1];
      const candidate={...state,route:id};
      const combo=window.craft.combination(candidate),result=window.craft.fireResult(candidate);
      return result.kind==='sound'?combo.description:'试片预判 · '+result.title+'。'+result.reason;
    }
    const summary=el('p',choice?explain(choice):'','entry');
    const tray=el('div',undefined,'processChoices');
    const sampleControls=el('div',undefined,'sampleTabs'), observation=el('p',undefined,'observation');
    const phases=material?['看湿坯','看干坯','看烧后样片']:['入窑之前','窑中变化','冷却之后'];
    let phase=previousPhase;
    const sampleImage=el('img',undefined,'sampleDetail');
    const sampleSrc=(id,phase)=>'assets/clay-samples/'+id+'-'+phase+'.webp';
    function observe(){
      sampleControls.replaceChildren();observation.textContent='';
      if(!choice)return;
      if(material){sampleImage.src=sampleSrc(choice,phase);sampleImage.alt=options[choice][0]+' · '+phases[phase];}
      phases.forEach((label,i)=>{
        const tab=button(label,()=>{phase=i;observe();},'ringMode');
        tab.setAttribute('aria-pressed',phase===i);sampleControls.append(tab);
      });
      observation.textContent=window.craft.samples[choice]?.[phase]??options[choice][1];
    }
    observe();
    const confirm=button(material?'用这份泥起坯':'采用此法入窑',()=>{
      if(!choice||!permitted(choice))return;
      state[type]=choice;$('drawer').close();
      if(material){state.forming=method;state.rotation=method==='slab'?.34:0;stageTo('shape');}else fire();
    });confirm.disabled=!choice;
    for(const [id,[label]] of Object.entries(options)){
      if(!permitted(id))continue;
      const b=button(label,()=>{choice=id;summary.textContent=explain(id);confirm.disabled=false;observe();
        for(const other of tray.children)other.setAttribute('aria-pressed',other===b);},'lessonAnswer');
      if(material){const tile=el('img');tile.src=sampleSrc(id,0);tile.alt='';b.prepend(tile);b.classList.add('clayTile');}
      b.dataset.sample=id;b.setAttribute('aria-pressed',choice===id);tray.append(b);
    }
    const samples=el('details',undefined,'disclosure');
    samples.open=Boolean(material);
    samples.append(el('summary',material?'比较坯体状态':'查看烧成过程'),sampleControls,observation);samples.hidden=!choice;
    if(material){const pair=el('div',undefined,'samplePair');pair.append(sampleImage,observation);samples.append(pair);}
    tray.addEventListener('click',()=>{samples.hidden=false;});
    if(!tray.childElementCount)nodes.push(el('p','研习相应资料后，材料或烧法会出现在这里。','entry'));
    let method=lesson()?.id==='jar'?'slab':'wheel';
    nodes.push(tray,summary,samples);
    if(material && (lesson()?.id==='jar'||(!lesson()&&potterySkills.available('jar',0,false)))){
      const methods=el('fieldset',undefined,'formMethods');methods.append(el('legend','成形方法'));
      for(const [id,label] of (lesson()?[['slab','泥片镶接']]:[['wheel','轮制拉坯'],['slab','泥片镶接']])){
        const b=button(label,()=>{method=id;for(const x of methods.querySelectorAll('button'))x.setAttribute('aria-pressed',x===b);},'ringMode');
        b.setAttribute('aria-pressed',id===method);methods.append(b);
      }
      nodes.push(methods);
    }
    nodes.push(confirm);showDialog(material?'选泥 · 观察胎色':'烧成 · 选择工艺',nodes);
  }
  function editMotif(){
    showDialog('绘制纹样 · 在画板上落笔',[window.motifEditor(strokes=>{
      state.designs ||= {};
      kind='draw-'+crypto.randomUUID();
      state.designs[kind]=structuredClone(strokes);selectedPart='custom';$('drawer').close();renderUI();
    },state.designs?.[kind])]);
  }
  let toolCanvas,toolRenderer;
  function decorationDesk(){
    const host=$('tools'),existing=new Map();
    for(const b of host.querySelectorAll('[data-decoration]'))existing.set(b.dataset.decoration,b);
    const ring=$('ringToggle');host.replaceChildren();
    $('sideTitle').textContent='装饰与配件';
    const preview=el('figure',undefined,'toolPreview'),caption=el('figcaption','移到工具上预览效果');
    toolCanvas ||= el('canvas');preview.append(toolCanvas,caption);host.append(preview);
    const groups=new Map();
    function add(group,id,b){
      if(!groups.has(group)){const section=el('section',undefined,'decorationGroup');section.append(el('h3',group));host.append(section);groups.set(group,section);}
      b.classList.add('toolTile');b.dataset.decoration=id;groups.get(group).append(b);
      const previewTool=()=>{
        const owner=replication.lessons.find(l=>fittingSteps(l).includes(id));
        const model=owner?studyModel(owner):{...state,profile:[.52,.62,.78,.87,.89],height:.9,clay:'porcelain',route:'blue'};
        model.stage='finished';model.rotation=owner?.viewTurn||0;model.parts={};model.marks=[];
        const v=owner?.layout?.[id]??({spout:.5,handle:.52,ears:.64,footlines:.07,border:.85}[id]??.53);
        if(id==='inside'){model.parts.inside=true;model.viewPitch=.92;}
        else if(owner && !addedTools[id]?.copies && !['border','lotus','footlines'].includes(id))model.parts[id]=v;
        else {const sample=id==='draw'?'penSample':id;
          model.designs=id==='draw'?{penSample:[[[.12,.8],[.32,.24],[.45,.7],[.8,.22]]]}:state.designs;
          placeBand(model,sample,.25,v,addedTools[id]?.copies||10);}
        if(id==='bamboo'||id==='jarCap')model.parts.squareForm=1;
        if(id.startsWith('iron'))model.parts.slipGround=true;
        toolRenderer ||= new PotteryRenderer(toolCanvas);toolRenderer.draw(model);caption.textContent=b.textContent.replace('✓ ','');
      };
      b.addEventListener('pointerenter',previewTool);b.addEventListener('focus',previewTool);return previewTool;
    }
    let first;
    const ids=lesson()?fittingSteps(lesson()).filter(()=>potterySkills.available(lesson().id,1,true)):
      [...new Set([...Object.keys(motifs),...Object.entries(potterySkills.regions).filter(([id])=>potterySkills.available(id,1,false)).flatMap(([,r])=>r.parts).filter(p=>addedTools[p]?.stage!=='shape')])];
    for(const id of ids){
      const b=existing.get(id)||button(partNames[id],()=>{selectedPart=id;renderUI();},'ringMode');
      if(!existing.has(id))b.setAttribute('aria-pressed',selectedPart===id);
      const group=addedTools[id]?.wholeSurface?'施衣与挂釉':['lid','spout','handle','ears','shortSpout','figurine','jarCap','leafForm'].includes(id)?'配件与造型':'纹样';
      const show=add(group,id,b);if(!first || b.getAttribute('aria-pressed')==='true')first=show;
    }
    add('纹样','draw',button('手绘 / 导入',editMotif,'ringMode'));
    for(const [i,id] of Object.keys(state.designs||{}).entries()){
      const b=button('自绘 '+(i+1),()=>{kind=id;selectedPart='custom';renderUI();},'ringMode');
      b.setAttribute('aria-pressed',id===kind&&selectedPart==='custom');add('纹样',id,b);
    }
    if(ring)groups.get('纹样')?.append(ring);
    if(first)first();
  }
  function fittingSteps(item){return item.id==='lotus'?['lotus','border','footlines','inside']:item.parts.filter(p=>addedTools[p]?.stage!=='shape');}
  function hasStep(part){
    if(addedTools[part]?.copies||['lotus','footlines','border'].includes(part))return state.marks.some(m=>m.kind===part);
    return state.parts?.[part]!=null;
  }
  function atMouth(){
    const item=lesson();
    if(item?.id==='lotus')return true;
    const active=selectedPart||(item?fittingSteps(item).find(p=>!hasStep(p)):null);
    return ['inside','figurine','jarCap'].includes(active);
  }
  function applyPart(hit){
    const item=lesson()||window.replication.lessons.find(l=>window.potterySkills.available(l.id,1,false)&&window.potterySkills.regions[l.id].parts.includes(selectedPart));
    if(!item||!window.potterySkills.available(item.id,1,Boolean(lesson())))return;
    const steps=fittingSteps(item);
    const part=selectedPart||steps.find(p=>!hasStep(p))||steps[0];
    if(item.id==='cizhou' && lesson() && part!=='slipGround' && !hasStep('slipGround')){report('先点坯身施白化妆土，再在白地上落笔。');return;}
    if(part==='jarCap' && !hit.inside && hit.v<.78){report('盖要合在小圆口上。点罐口或上沿试试。');return;}
    if(part==='inside' && !hit.inside){report('点在碗口以内，铺设碗心和内壁的青花');return;}

    checkpoint();
    state.parts ||= {};
    if(addedTools[part]?.wholeSurface){state.parts[part]=true;}
    else if(part==='inside'){state.parts.inside=true;}
    else if(addedTools[part]?.copies){placeBand(state,part,hit.u,hit.v,addedTools[part].copies);}
    else if(item.id==='lotus'){
      state.marks=state.marks.filter(m=>m.kind!==part);
      for(let i=0;i<10;i++)state.marks.push({kind:part,u:(hit.u+i/10)%1,v:hit.v});
    }else state.parts[part]=hit.v;
    selectedPart=null;sceneChanged();renderUI();
  }
  function squareBench(){
    const mask=state.parts?.squareForm!=null?15:state.parts?.squarePanels||0;
    const board=el('section',undefined,'squareBench');
    const count=[0,1,2,3].filter(i=>mask&(1<<i)).length;
    const caption=el('strong',count===4?'四壁合拢 · 留圆口':'镶接四壁 · '+count+'/4');
    const plan=el('div',undefined,'squarePlan');
    plan.setAttribute('role','group');plan.setAttribute('aria-label','俯看罐身，选择泥片接入的位置');
    plan.append(el('span','圆口'));
    const slab=el('div','泥片','cutSlab');slab.draggable=true;
    slab.ondragstart=e=>{e.dataTransfer.setData('text/pottery-slab','wall');e.dataTransfer.effectAllowed='copy';};
    for(const [i,name] of ['前','右','后','左'].entries()){
      const bit=1<<i,joined=Boolean(mask&bit);
      function join(){
        if((state.parts?.squarePanels||0)&bit || state.parts?.squareForm!=null)return;
        checkpoint();state.parts||={};state.parts.squarePanels=(state.parts.squarePanels||0)|bit;
        if(state.parts.squarePanels===15)state.parts.squareForm=1;
        shaped=true;sceneChanged();renderUI();
        $('tools').querySelector('.wallSlot:not(:disabled)')?.focus({preventScroll:true});
      }
      const slot=button('',join,'wallSlot side'+i);slot.disabled=joined;
      slot.setAttribute('aria-label',name+'壁'+(joined?'已镶接':'：接入泥片'));slot.title=slot.getAttribute('aria-label');
      slot.ondragover=e=>{if(!joined && e.dataTransfer.types.includes('text/pottery-slab'))e.preventDefault();};
      slot.ondrop=e=>{e.preventDefault();if(e.dataTransfer.getData('text/pottery-slab')==='wall')join();};plan.append(slot);
    }
    const table=el('div',undefined,'jointTable');if(count<4)table.append(slab);table.append(plan);
    board.append(caption,table,el('small',count===4?'还可拖动坯体微调高宽。':'拖泥片到虚线边，或直接点边镶接。'));
    return board;
  }
  function updateProfileGuide(item){
    const guide=$('ratioGuide');
    if(!guide)return;
    const target=window.replication.profile(item,state.profile.length);
    const ref=target.map(r=>r/(1.32*item.height));
    const work=state.profile.map(r=>r/(1.32*state.height));
    const unit=Math.min(82,139/Math.max(...ref,...work));
    for(const [index,profile] of [ref,work].entries()){
      const side=sign=>profile.map((r,i)=>[150+sign*r*unit,96-unit*i/(profile.length-1)]);
      const points=[...side(-1).reverse(),...side(1)];
      guide.querySelector(index===0?'.target':'.work').setAttribute('points',points.map(p=>p.join(',')).join(' '));
    }
    guide.querySelector('small').textContent='器身宽高比　原件 '+(2*Math.max(...ref)).toFixed(1)+' 倍　临作 '+(2*Math.max(...work)).toFixed(1)+' 倍';
  }
  function addProfileGuide(host,item){
    const guide=el('div',undefined,'profileGuide');guide.id='ratioGuide';
    guide.innerHTML='<p>等高轮廓 <span>┄ 原件　<b>━ 临作</b></span></p><svg viewBox="0 0 300 108" aria-label="器身正面轮廓叠合图"><polyline class="work"/><polyline class="target"/></svg><small></small>';
    // Draw the dashed museum contour last so overlaps stay legible.
    host.append(guide);updateProfileGuide(item);
  }
  function renderLesson(item){
    const stage=state.stage, ref=$('reference');
    const story=window.kilnStories[window.potterySkills.regions[item.id].code];
    ref.hidden=false;ref.replaceChildren();
    const photo=el('img');photo.src='assets/collection/'+item.id+'.jpg';photo.alt=item.object;
    const link=el('a',item.period+' · '+item.museum+'藏');link.href=item.source;link.target='_blank';link.rel='noopener';
    ref.append(photo,link,button('研习资料',()=>dossier(item),'text'));
    $('title').textContent=item.object;$('chapter').textContent=story.title+' · '+item.period;
    if(stage==='material'){
      $('sceneLabel').textContent='参考器 · 拖动转看';
      $('sideTitle').textContent='识泥备料';$('description').textContent=story.pieces[item.id][0];
      if(item.id==='jar')$('description').textContent='看肩和足的四条直边，再看上面的小圆口。宜兴紫砂方器常用泥片逐壁镶接。';
      $('actions').replaceChildren(button('观察泥料',()=>chooseProcess('clay')));
    }
    if(stage==='shape'){
      $('sideTitle').textContent='依原件修形';
      $('description').textContent='长拖展宽，短拖细修。';
      $('gesture').textContent+=' 双击器壁可依样顺弧，按住 Shift 拖动可渐进贴近原件。';
      addProfileGuide(ref,item);
      $('actions').replaceChildren(button('定形',()=>{state.rotation=0;selectedPart=null;stageTo('pattern');}));
      if(item.id==='jar'){
        $('sideTitle').textContent='定高宽，镶四壁';
        $('description').textContent='先拖坯定高宽，再把泥片接到四边。圆口留给罐盖。';
        if(window.potterySkills.available('jar',0,true))$('tools').append(squareBench());
        else $('tools').append(button('研习方身镶接',()=>dossier(item),'text'));
        const next=$('actions').firstChild;
        next.textContent=state.parts?.squareForm!=null?'定形，去装盖':'沿用当前器形';
      }
    }
    if(stage==='pattern'){
      const steps=fittingSteps(item);
      if(item.layout)$('description').textContent=item.pattern;
      if(item.id==='jar')$('description').textContent='点小圆口装盖，再选竹石点在罐壁上。';
      $('sideTitle').textContent=item.layout?'器形与装饰':item.id==='lotus'?'布置青花纹带':'安装器物构件';
      $('tools').replaceChildren();
      const active=selectedPart||steps.find(p=>!hasStep(p))||steps[0];
      if(active==='inside'){photo.src='assets/collection/lotus-interior.jpg';photo.alt='青花缠枝莲纹碗内壁及碗心';}
      if(!window.potterySkills.available(item.id,1,true)){
        $('tools').append(button('研习当地技法',()=>dossier(item),'ringMode'));
      }
      for(const p of window.potterySkills.available(item.id,1,true)?steps:[]){
        const b=button((hasStep(p)?'✓ ':'')+partNames[p],()=>{selectedPart=p;renderUI();},'ringMode');
        b.dataset.decoration=p;b.setAttribute('aria-pressed',p===active);$('tools').append(b);
      }
      report('');
      $('actions').replaceChildren(button('选择烧成工艺',()=>chooseProcess('route')));
    }
    if(stage==='fire'){
      $('sideTitle').textContent='候窑';$('description').textContent=story.waiting;
    }
    if(stage==='finished'){
      const ratingDetails=el('details',undefined,'disclosure');ratingDetails.append(el('summary','细看临制差异'));
      const result=window.craft.assess(state,item,fittingSteps(item));state.rating=result;
      window.replication.complete(item.id,result.coins,!state.kilnResult || state.kilnResult.kind==='sound');window.potterySkills.recordPractice(item.id,result);
      $('sideTitle').textContent=['尚待琢磨','一枚古钱','两枚古钱','三枚古钱'][result.coins];
      const row=el('div',undefined,'coinRow');
      for(const [label,earned] of [['器形',result.shape],['纹饰',result.details],['工艺',result.process]]){
        const mark=el('span',undefined,earned?'earned':'');
        mark.append(el('i'),el('small',label));mark.setAttribute('aria-label',label+(earned?'钱已获得':'钱待获得'));row.append(mark);
      }
      if(canvas.parentElement.dataset.reveal==='finished')row.classList.add('revealCoins');
      $('description').after(row);
      $('sceneLabel').textContent='临作 · 拖动环看与俯仰';
      ref.prepend(el('strong','馆藏原件'));if(!state.kilnResult?.sag)addProfileGuide(ref,item);
      const notes=window.craft.notes[item.id];
      if(result.wallsComplete===false)ratingDetails.append(el('p','方身尚未合拢。回到塑形，在俯视图中补齐四壁。'));
      if(!result.shape && result.wallsComplete!==false && !state.kilnResult?.sag){
        const errors=result.deviations;
        const i=errors.reduce((worst,d,i)=>Math.abs(d)>Math.abs(errors[worst])?i:worst,0);
        const zone=['足部','下腹','上腹','肩口'][Math.min(3,Math.floor(i/errors.length*4))];
        ratingDetails.append(el('p','等高对照时，'+zone+(errors[i]>0?'偏宽，下次可稍收。':'偏窄，下次可稍展。')));
      }
      const absent=fittingSteps(item).filter(p=>!hasStep(p));
      if(absent.length)ratingDetails.append(el('p','与原件相比，尚缺'+absent.map(p=>partNames[p]).join('、')+'。'));
      if(!result.details&&!absent.length)ratingDetails.append(el('p','对照原件，留意构件或纹带的高度，以及多余的纹样。'));
      if(window.potterySkills.mastered(item.id)){
        $('actions').append(button('去自由工坊运用所学',()=>{location.href='studio.html';},'text'));
      }
      ref.append(ratingDetails);ratingDetails.append(el('p','原件参考工艺：'+window.craft.clays[notes.clay][0]+'，'+window.craft.routes[notes.route][0]+'。'));
      $('actions').append(button('重新临制',()=>window.dispatchEvent(new CustomEvent('begin-replica',{detail:item.id})),'text'));
      $('actions').append(button('返回馆藏关卡',window.replication.list,'text'));
    }
  }
  window.addEventListener('begin-replica',event=>{
    const item=window.replication.get(event.detail);
    if(!item)return;
    referenceModel=studyModel(item);state=startBlank(item);kind='leaf';ringMode=false;
    shaped=false;editingId=null;selectedPart=null;stageTo('material');
  });

  function renderUI() {
    const stage=state.stage, info=stages[stage], current=['material','shape','pattern','fire','finished'].indexOf(stage);
    document.querySelector('aside').classList.toggle('compareResult',Boolean(lesson()) && stage==='finished');
    const stageChanged=canvas.parentElement.dataset.stage!==stage;
    canvas.parentElement.dataset.stage=stage;canvas.parentElement.dataset.reveal=stageChanged?stage:'';
    if(stageChanged&&!reduced){
      document.querySelector('aside').animate([{opacity:.35,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:190,easing:'ease-out'});
      canvas.animate([{opacity:.78},{opacity:1}],{duration:220,easing:'ease-out'});
    }
    document.querySelector('.coinRow')?.remove();
    $('reference').hidden=true;
    const focusBefore=document.activeElement;
    const focusLabel=$('tools').contains(focusBefore)?focusBefore.textContent:null;
    $('title').textContent=info[0]; $('sceneLabel').textContent=info[1];
    $('chapter').textContent=lesson()?'馆藏临制':'自由创作';
    $('gesture').textContent=(lesson() && stage==='pattern'?'选择构件或纹样，再点器身放置。拖动空白处可转动器物。':info[3])+(stage==='shape'||stage==='pattern'?' 可用撤销返回上一步。':'');
    if(stage==='shape')$('gesture').textContent+=' 在口沿或足边短拖可局部修弧；从内口横拖调壁厚。';
    $('sideTitle').textContent=({material:'选泥起坯',shape:'陶轮',pattern:'纹样盘',fire:'窑中观察',finished:'作品落款'})[stage];
    $('description').textContent='';
    $('tools').replaceChildren(); $('actions').replaceChildren(); report('');
    $('undo').hidden=!history.length;
    document.querySelectorAll('.steps span').forEach((step,i)=>{
      const active=i===Math.min(current,3);step.classList.toggle('active',active);
      step.classList.toggle('done',i<current);
      if(active)step.setAttribute('aria-current','step');else step.removeAttribute('aria-current');
    });
    if(stage==='material') $('actions').append(button('开始做杯',begin));
    if(stage==='shape') {
      if(state.forming==='slab'&&!lesson())$('tools').append(squareBench());
      $('description').textContent='横拖器壁塑形，短拖口沿或底足修弧；拖内口调厚薄。';
      if(shaped) $('actions').append(button('定形，去落纹',()=>stageTo('pattern')));
      else $('actions').append(button('沿用此形',()=>stageTo('pattern'),'text'));
    }
    if(stage==='pattern'){
      const tray=el('div',undefined,'patterns');
      for(const [id,[label,svg]] of Object.entries(motifs)){
        const b=button(label,()=>{kind=id;selectedPart=null;renderUI();},'');
        b.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 50 28" aria-hidden="true">'+svg+'</svg>');
        b.setAttribute('aria-pressed',id===kind&&!selectedPart);
        b.dataset.decoration=id;
        b.onpointerdown=event=>{
          if(event.button!==0)return;
          const startX=event.clientX, startY=event.clientY;
          let ghost=null;
          const listeners=new AbortController();
          const follow=move=>{
            if(move.pointerId!==event.pointerId)return;
            if(!ghost && Math.hypot(move.clientX-startX,move.clientY-startY)<5)return;
            if(!ghost){
              ghost=b.querySelector('svg').cloneNode(true);
              ghost.classList.add('motifGhost');document.body.append(ghost);
            }
            ghost.style.left=move.clientX+'px';ghost.style.top=move.clientY+'px';
          };
          const finish=end=>{
            if(end.pointerId!==event.pointerId)return;
            const moved=Boolean(ghost);
            ghost?.remove();listeners.abort();
            if(moved && end.type==='pointerup'){
              const hit=renderer.pick(end.clientX,end.clientY);
              if(hit){kind=id;selectedPart=null;stamp(hit,id);}
            }
          };
          const options={capture:true,signal:listeners.signal};
          window.addEventListener('pointermove',follow,options);
          window.addEventListener('pointerup',finish,options);
          window.addEventListener('pointercancel',finish,options);
          window.addEventListener('blur',()=>{ghost?.remove();listeners.abort();},options);
        };
        tray.append(b);
      }
      const toggle=button(ringMode?'✓ 整圈落纹':'整圈落纹',()=>{ringMode=!ringMode;renderUI();},'ringMode');
      toggle.setAttribute('aria-pressed',ringMode);
      toggle.id='ringToggle';$('tools').append(tray,toggle);
      $('actions').append(button('选择烧成工艺',()=>chooseProcess('route')));
    }
    if(stage==='finished') {
      const label=el('label','作品名','namefield'), input=el('input');
      input.maxLength=36;input.value=state.name||'一席茶'; input.oninput=()=>{state.name=input.value;saved=false;$('saveWork').textContent='保存到我的陶架';};
      label.append(input); $('tools').append(label);
      const save=button(saved?'已放入陶架':'保存到我的陶架',()=>saveWork(input.value)); save.id='saveWork'; $('actions').append(save);
      if(saved) $('actions').append(button('再做一只',begin,'text'));
    }
    if(lesson())renderLesson(lesson());
    if(stage==='shape'&&state.forming==='slab'){
      $('title').textContent='镶接方身';$('sceneLabel').textContent='泥片 · 镶接';$('sideTitle').textContent='镶接四壁';
      $('description').textContent='依次接合四面泥片，拖器身调高宽，拖旁边转看接缝。';
      const next=$('actions').firstElementChild;if(next)next.disabled=state.parts?.squareForm==null;
    }
    if(['shape','pattern'].includes(stage)){
      const save=button(saved?'草稿已存入陶架':'存入陶架 · 草稿',()=>saveWork(state.name||((lesson()?.object||'自由创作')+' · 草稿')),'text');
      $('actions').append(save);
    }
    if(stage==='finished'){
      const combo=window.craft.combination(state);
      if(state.kilnResult?.kind && state.kilnResult.kind!=='sound'){
        $('sceneLabel').textContent='出窑 · '+state.kilnResult.title;
        if(!lesson())$('sideTitle').textContent=state.kilnResult.title;

      }
      const item=lesson(),story=item&&window.kilnStories[window.potterySkills.regions[item.id].code];
      const firedNote=window.craft.clays[combo.clay][0]+' · '+window.craft.routes[combo.route][0];
      const failed=state.kilnResult && state.kilnResult.kind!=='sound';
      if(story){
        $('description').textContent=failed?story.failed:state.rating.coins===3?story.pieces[item.id][1]:story.retry;
        const detail=$('reference').querySelector('.disclosure');
        detail?.append(el('p',firedNote+'。'+firingNote(state,combo)));
        if(failed)detail.open=true;
      }else $('description').textContent=failed?firingNote(state,combo):firedNote;
    }
    if(stage==='pattern')decorationDesk();
    if(focusLabel){
      const replacement=[...$('tools').querySelectorAll('button,summary')].find(n=>n.textContent===focusLabel);
      replacement?.focus({preventScroll:true});
    }
  }
  function showDialog(title,nodes) {
    $('dialogTitle').textContent=title; $('dialogBody').replaceChildren(...nodes);
    if(potteryDev.active && lesson() && state.stage!=='finished')$('dialogBody').append(potteryDev.passButton(passReplica));
    if(!$('drawer').open) $('drawer').showModal();
  }
  function readShelf(){const works=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(works))throw Error('invalid shelf');return works;}
  function saveWork(name){
    try{
      const works=readShelf();state.name=name.trim()||'一席茶';
      renderer.draw(state);
      const small=el('canvas');small.width=240;small.height=Math.round(240*canvas.height/canvas.width);
      small.getContext('2d').drawImage(canvas,0,0,small.width,small.height);
      const prior=works.find(w=>w.id===editingId);
      const id=prior?.state.stage==='finished' && state.stage!=='finished'?crypto.randomUUID():editingId||crypto.randomUUID(); const work={id,state:structuredClone(state),thumbnail:small.toDataURL('image/jpeg',.76)};
      if(['shape','pattern'].includes(state.stage))work.tools={kind,selectedPart,ringMode};
      const list=[work,...works.filter(w=>w.id!==id)];
      localStorage.setItem(key,JSON.stringify(list));editingId=id;saved=true;renderUI();report('已保存在此浏览器的陶架中');
    }catch{report('浏览器暂时无法保存，请检查本地存储空间或权限');}
  }
  let shelfView=null,shelfRenderer=null;
  const shelfCanvas=el('canvas',undefined,'savedOrbit');
  shelfCanvas.tabIndex=0;shelfCanvas.setAttribute('aria-label','拖动或用方向键转看已保存的作品');
  potteryExhibit.bindOrbit(shelfCanvas,()=>shelfView,()=>shelfRenderer,()=>shelfRenderer.draw(shelfView));
  new ResizeObserver(()=>{if(shelfView && shelfRenderer && shelfCanvas.isConnected)shelfRenderer.draw(shelfView);}).observe(shelfCanvas);
  $('drawer').addEventListener('close',()=>{shelfView=null;if(location.hash==='#shelf')location.replace('studio.html');});
  $('shelf').onclick=()=>{
    shelfView=null;let works;try{works=readShelf();}catch{showDialog('我的陶架',[el('p','无法读取本地陶架。','empty')]);return;}
    showDialog('我的陶架',works.length?works.map(w=>{
      const item=el('article',undefined,'entry saved'),img=el('img');img.src=w.thumbnail;img.alt='';
      const details=el('div',undefined,'savedDetails');
      const draft=['shape','pattern'].includes(w.state.stage);
      const resume=()=>{
        const hash=w.state.artifact?'#replica/'+encodeURIComponent(w.state.artifact):'#resume';
        const target=new URL('workbench.html?draft='+encodeURIComponent(w.id)+hash,location.href);
        if(location.href===target.href)location.reload();else location.href=target.href;
      };
      const openWork=button(w.state.name,()=>{
        if(draft){resume();return;}
        shelfView={...w.state,stage:'finished'};
        const combo=window.craft.combination(w.state);
        const metadata=el('p',window.craft.clays[combo.clay][0]+' · '+window.craft.routes[combo.route][0]+'。'+firingNote(w.state,combo),'status');
        showDialog(w.state.name,[shelfCanvas,metadata,button('返回陶架',()=>$('shelf').click(),'text')]);
        shelfRenderer ||= new window.PotteryRenderer(shelfCanvas);shelfRenderer.draw(shelfView);
      },'workName');
      const status=draft?(w.state.stage==='shape'?'塑形草稿':'装饰草稿'):(w.state.kilnResult?.title||'已烧成');
      details.append(openWork,el('small',status+' · '+w.state.marks.length+' 枚纹样'));
      item.append(img,details);if(draft)item.append(button('继续制作',resume,'text'));return item;
    }):[el('p','陶架上还没有作品。塑形和装饰时都可以存入草稿。','empty')]);
  };
  $('close').onclick=()=>$('drawer').close();$('studio').onclick=()=>{location.href='studio.html';};$('lessons').onclick=()=>location.href='index.html'+(lesson()?'#'+lesson().id:'');$('undo').onclick=undo;
  $('drawer').addEventListener('click',e=>{if(e.target===$('drawer')){const b=$('drawer').getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)$('drawer').close();}});
  let renderer;
  try {renderer=new window.PotteryRenderer(canvas);} catch(err) {
    renderUI();$('actions').replaceChildren();report('三维工作台未能启动，请打开支持图形加速的桌面浏览器');console.error(err);return;
  }
  potteryExhibit.bindOrbit(canvas,()=>state.stage==='finished'?state:null,()=>renderer,()=>{
    saved=false;dirty=true;const save=$('saveWork');if(save)save.textContent='保存到我的陶架';
  });
  function stamp(hit, motif) {
    if(!lesson() && selectedPart && selectedPart!=='custom'){applyPart(hit);return;}
    if(lesson() && !(selectedPart==='custom'&&state.designs?.[motif])){applyPart(hit);return;}
    checkpoint();
    const copies=ringMode?10:1;
    for(let i=0;i<copies;i++)state.marks.push({kind:motif,u:(hit.u+i/copies)%1,v:hit.v});
    sceneChanged(); renderUI();
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||drag||['fire','finished'].includes(state.stage))return;
    let hit=renderer.pick(e.clientX,e.clientY);
    const inside=state.stage==='shape' && renderer.insideMouth(e.clientX,e.clientY) && (!hit||hit.v>.92);
    if(inside)hit={v:1};
    autoTurn=false;
    contactAt(e,hit);
    drag={inside,thickness:rimTools.thickness(state.profile.at(-1),state.artifact,state.rimThickness),refine:e.shiftKey && state.stage==='shape' && lesson(),id:e.pointerId,hit,x:e.clientX,y:e.clientY,base:[...state.profile],h:state.height,angle:state.rotation,changed:false,moved:false};
    canvas.setPointerCapture(e.pointerId);
  };
  function contactAt(event,hit){
    const marker=$('contact'),stage=state.stage;
    const sculpt=stage==='shape' && hit;
    if(stage==='shape' && !drag && state.forming!=='slab'){
      const inner=renderer.insideMouth(event.clientX,event.clientY) && (!hit||hit.v>.92);
      const hint=inner?'内口 · 横拖调厚薄':hit?.v>.90?'口沿 · 短拖修弧':hit?.v<.22?'底足 · 短拖修弧':'';
      if($('hint').textContent!==hint)report(hint);
    }
    renderer.touchHeight=sculpt?hit.v:-1;
    const inside=stage==='pattern' && atMouth() && renderer.insideMouth(event.clientX,event.clientY);
    const stampable=stage==='pattern' && (hit||inside);
    canvas.dataset.tool=sculpt?'sculpt':stampable?'stamp':stage==='shape'?'idle':'turn';
    marker.hidden=!stampable || Boolean(drag?.moved);
    if(!marker.hidden){
      const rect=canvas.getBoundingClientRect();
      marker.style.left=(event.clientX-rect.left)+'px';marker.style.top=(event.clientY-rect.top)+'px';
      const icon=(!lesson() && !selectedPart || selectedPart==='custom')?motifs[kind]?.[1]:null;
      const key=icon?kind:'target';
      if(marker.dataset.icon!==key){
        marker.dataset.icon=key;marker.replaceChildren();
        if(icon)marker.innerHTML='<svg viewBox="0 0 50 28">'+icon+'</svg>';
      }
    }
    dirty=true;
  }
  canvas.ondblclick=e=>{
    if(state.stage!=='shape'||!lesson()||state.forming==='slab')return;
    const hit=renderer.pick(e.clientX,e.clientY);if(!hit)return;
    const foot=lesson().footHeight!=null?lesson().footHeight/(1.32*state.height):({yixing:.12,dehua:.044}[state.artifact]??.095);
    const level=Math.max(0,(hit.v-foot)/(1-foot)),target=replication.profile(lesson(),state.profile.length);
    checkpoint();state.profile=state.profile.map((r,i)=>{
      const u=Math.max(0,1-Math.abs(i/(target.length-1)-level)/.22),w=u*u*(3-2*u);
      return r+(Math.min(1.24,Math.max(.055,target[i]*state.height/lesson().height))-r)*w;
    });shaped=true;sceneChanged();renderUI();
  };
  canvas.onpointerleave=()=>{
    if(drag)return;
    renderer.touchHeight=-1;$('contact').hidden=true;if(state.stage==='shape')report('');dirty=true;
  };
  canvas.onpointermove=e=>{
    if(!drag){
      if(state.stage==='shape'||state.stage==='pattern')contactAt(e,renderer.pick(e.clientX,e.clientY));
      return;
    }
    if(drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    const threshold=drag.hit && state.stage==='shape' ? 1 : 3;
    if(!drag.moved && Math.hypot(dx,dy)<threshold)return;
    drag.moved=true;$('contact').hidden=true;
    if(drag.hit && state.stage==='shape'){
      if(!drag.changed) {checkpoint();drag.changed=true;}
      const b=canvas.getBoundingClientRect(), side=drag.x<b.left+b.width/2?-1:1;
      const bodyStart=lesson()?.footHeight!=null?lesson().footHeight/(1.32*drag.h):lesson()?({yixing:.12,dehua:.044}[state.artifact]??.095):.15/(1.32*drag.h);
      const level=Math.max(0,(drag.hit.v-bodyStart)/(1-bodyStart));
      if(state.forming==='slab' && !drag.refine){
        const reach=Math.max(...drag.base),change=side*dx/Math.max(1,renderer.factor)*.65*(canvas.width/b.width);
        state.profile=drag.base.map(radius=>Math.min(1.24,Math.max(.055,radius*(1+change/reach))));
        state.height=Math.max(.34,Math.min(Math.max(1.5,(lesson()?.height||1)*1.2),drag.h-dy/b.height*1.25));
      }else if(drag.inside&&!drag.refine){
        state.rimThickness=rimTools.thickness(drag.base.at(-1),state.artifact,drag.thickness-side*dx*.0007);
      }else if(drag.refine){
        const target=window.replication.profile(drag.refine,drag.base.length);
        const blend=1-Math.exp(-Math.hypot(dx,dy)/(b.height*.06));
        state.profile=drag.base.map((r,i)=>{
          const local=Math.exp(-((i/(drag.base.length-1)-level)**2)/.095);
          const radius=target[i]*drag.h/drag.refine.height;
          return Math.min(1.24,Math.max(.055,r+(radius-r)*blend*local));
        });
      }else{
        const reach=Math.min(1,Math.abs(dx)/(b.height*.10));
        const edge=level<.23||level>.79;
        const span=edge?.065+.18*reach:.16+.48*reach;
        const push=side*dx*(.32+.68*reach)/Math.min(b.width*.325,b.height*.376);
        state.profile=drag.base.map((r,i)=>{
          const distance=i/(drag.base.length-1)-level;
          const influence=Math.exp(-Math.pow(distance/span,2));
          return Math.min(1.24,Math.max(.055,r+push*influence));
        });
        const edgeDrag=(level<.22 || level>.82) && Math.abs(dx)>Math.abs(dy)*1.6;
        state.height=edgeDrag?drag.h:Math.max(.34,Math.min(Math.max(1.38,(lesson()?.height||1)*1.2),drag.h-dy*(.35+.65*Math.min(1,Math.abs(dy)/(b.height*.10)))/(b.height*.50)));
      }
      shaped=true;sceneChanged();if(lesson())updateProfileGuide(lesson());

    }else if(state.stage!=='shape'||state.forming==='slab'){state.rotation=drag.angle+dx*.009;dirty=true;}
  };
  function end(e){
    if(!drag||drag.id!==e.pointerId)return;
    if(e.type==='pointerup' && state.stage==='pattern' && !drag.moved){
      const inside=atMouth() && renderer.insideMouth(e.clientX,e.clientY);
      if(inside && selectedPart!=='custom')applyPart({inside:true,v:1});else if(drag.hit)stamp(drag.hit,kind);
    }else if(drag.changed)renderUI();
    drag=null;$('contact').hidden=true;renderer.touchHeight=-1;dirty=true;
  }
  canvas.onpointerup=end;canvas.onpointercancel=end;canvas.onlostpointercapture=end;
  function frame(now){
    const dt=Math.min(200,now-lastTime);lastTime=now;
    if(state.stage==='shape' && state.forming!=='slab' && !document.hidden){
      state.rotation+=dt*(reduced ? .002 : .0126);dirty=true;
    }
    if(autoTurn && !reduced && !document.hidden && !$('drawer').open){state.rotation+=dt*.00014;dirty=true;}
    if(state.stage==='fire'){
      state.firing=Math.min(1,(now-burnStart)/6500);canvas.parentElement.style.setProperty('--fired',String(state.firing));canvas.parentElement.style.setProperty('--kiln-glow',String(.09+.27*Math.sin(state.firing*Math.PI)));dirty=true;
      if(state.firing===1)stageTo('finished');
      else $('sceneLabel').textContent=state.firing<.35?'釉烧演示 · 升温':state.firing<.72?'釉烧演示 · 烧结':'釉烧演示 · 冷却';
    }
    if(dirty){
      const preview=state.stage==='material' && referenceModel?.artifact===state.artifact && state.artifact;
      if(preview)referenceModel.rotation=state.rotation+(lesson()?.viewTurn||0);
      renderer.draw(preview?referenceModel:state);dirty=false;
    }
    requestAnimationFrame(frame);
  }
  window.addEventListener('pottery-progress',renderUI);
  function resumeStudy(){
    const draft=window.history.state?.scope===potteryDev.draftScope && window.history.state.studyDraft;
    if(!draft || draft.state.artifact!==requested?.[1])return false;
    ({state,kind,shaped,history,saved,editingId,ringMode,selectedPart,autoTurn}=draft);
    referenceModel=studyModel(lesson());dirty=true;
    if(state.stage==='fire')burnStart=performance.now()-state.firing*6500;
    window.history.replaceState(null,'');renderUI();
    if(draft.process)chooseProcess(draft.process.type,draft.process.choice,draft.process.phase);
    return true;
  }
  function passReplica(){
    const item=lesson();if(!potteryDev.active || !item)return;
    if(![0,1].every(i=>potterySkills.completeUnit(item.id,i)))return;
    if($('drawer').open)$('drawer').close();
    state=studyModel(item);state.name=item.object+' · 测试样器';state.rotation=item.viewTurn||0;
    state.firing=1;state.kilnResult=craft.fireResult(state);editingId=null;
    stageTo('finished');
  }
  function resumeShelfDraft(){
    const id=new URLSearchParams(location.search).get('draft');if(!id)return false;
    const work=readShelf().find(w=>w.id===id && ['shape','pattern'].includes(w.state.stage));if(!work)return false;
    state=structuredClone(work.state);editingId=id;referenceModel=lesson()?studyModel(lesson()):null;
    selectedPart=work.tools?.selectedPart??null;kind=work.tools?.kind||'leaf';ringMode=Boolean(work.tools?.ringMode);
    shaped=true;stageTo(state.stage);saved=true;
    return true;
  }
  if(!resumeStudy() && !resumeShelfDraft() && requested)window.dispatchEvent(new CustomEvent('begin-replica',{detail:requested[1]}));
  if(requested && lesson() && potteryDev.active){
    $('lessons').after(potteryDev.passButton(passReplica));
    if(potteryDev.consumePass())passReplica();
  }
  window.addEventListener('pageshow',e=>{if(e.persisted)resumeStudy();});
  if(location.hash==='#create')begin();
  if(location.hash==='#shelf')$('shelf').click();
  new ResizeObserver(()=>{dirty=true;}).observe(canvas);renderUI();requestAnimationFrame(frame);
})();
