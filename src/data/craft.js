window.craft = (() => {
  const bodies={
    basic:{info:['练习陶泥','工坊提供的这批练习泥是低火陶泥。适合素烧，高火下易软化变形。'],range:[1,1],dry:[.74,.62,.50],bisque:[.86,.67,.49],mature:[.67,.43,.29],tone:'暖陶色'},
    purple:{info:['紫砂泥','含铁的有色陶土。观察露胎处的褐色颗粒与柔和反光。'],range:[2,3],dry:[.50,.35,.32],bisque:[.66,.43,.34],mature:[.43,.26,.25],tone:'紫褐色'},
    porcelain:{info:['景德镇瓷胎','浅色胎体为钴料留出清楚的蓝白对比。'],range:[3,3],dry:[.79,.76,.70],bisque:[.88,.84,.77],mature:[.92,.93,.91],tone:'清浅瓷色'},
    dehua:{info:['德化白瓷胎','烧成后胎体致密，浅胎与莹润白釉共同影响成器的白度。'],range:[3,3],dry:[.84,.80,.73],bisque:[.92,.87,.78],mature:[.965,.935,.86],tone:'暖白色'}
  };
  bodies.longquan={info:['龙泉青瓷胎','看圈足露胎与青釉覆盖处的色差。'],range:[3,3],dry:[.64,.61,.54],bisque:[.75,.69,.58],mature:[.64,.59,.49],tone:'灰米色'};
  bodies.cizhou={info:['磁州窑陶瓷胎','浅褐色坯体上可以施一层细白化妆土，托出黑彩。'],range:[3,3],dry:[.71,.62,.51],bisque:[.78,.68,.53],mature:[.72,.62,.49],tone:'灰褐色'};
  const firingRoutes={
    basic:{info:['基础烧成','本工坊采用无釉素烧练习，观察较浅的胎色和干涩的哑光面。'],heat:1,coat:'none',goal:'bisque'},
    bare:{info:['无釉烧成','成器直接呈现胎体。光泽主要来自泥料、修整和烧结。'],heat:2,coat:'none',goal:'mature'},
    celadon:{info:['青釉还原烧成','施含铁青釉，在还原气氛中烧成，观察刻线里的积釉。'],heat:3,coat:'celadon',goal:'mature'},
    slipClear:{info:['黑彩罩透明釉烧成','在装饰好的坯上罩透明釉，让白地和铁绘透过釉层显现。'],heat:3,coat:'slipClear',goal:'mature'},
    blue:{info:['釉下彩高温烧成','在胎上绘钴料，覆透明釉，在高温还原气氛中烧成。'],heat:3,coat:'clear',goal:'mature'},
    white:{info:['施白釉高温烧成','让白釉覆盖胎体与凸起构件，共同形成连续的乳白釉面。'],heat:3,coat:'white',goal:'mature'},
  };
  const labels=table=>Object.fromEntries(Object.entries(table).map(([id,entry])=>[id,entry.info]));
  for(const {item,body,schedule} of window.kilnAdditions||[]){
    if(body)bodies[item.clay]=body;
    if(schedule)firingRoutes[item.route]=schedule;
  }
  const clays=labels(bodies),routes=labels(firingRoutes);
  // Ordered by severity. Heat levels describe this workshop's batches and schedules.
  const firingRules=[
    {when:({excess})=>excess>=2,kind:'collapse',title:'过烧坍塌',reason:'热工量远超这批泥的承受范围，器壁软化，失去支撑。',tip:'改用适合这批泥的低火路线，或选用能承受这道高火的胎料。',sag:.83},
    {when:({excess})=>excess>0,kind:'warp',title:'过烧变形',reason:'这批泥超过适烧范围，口沿偏斜，器身受重力下沉。',tip:'降低烧成热工量，或换耐火范围更高的泥料。',sag:.30},
    {when:({route,body})=>route.goal==='mature' && route.heat<body.range[0],kind:'under',title:'胎体欠烧',reason:'这条成器路线的热工量不足，胎体尚未烧结到预期状态，表面保留干涩感。',tip:'选择达到该胎料成熟范围的路线。',sag:0}
  ];
  function fireResult(state){
    const reference=notes[state.artifact];
    const body=bodies[state.clay??reference?.clay??'porcelain'];
    const route=firingRoutes[state.route??reference?.route??'blue'];
    if(!body||!route)throw Error('缺少泥料或烧成路线的工艺资料');
    const rule=firingRules.find(rule=>rule.when({state,body,route,excess:route.heat-body.range[1]}));
    const {kind,title,reason,tip,sag}=rule||{kind:'sound',title:route.goal==='bisque'?'素烧完成':'烧成完整',reason:'',tip:'',sag:0};
    return {version:1,kind,title,reason,tip,sag};
  }
  function combination(state){
    const reference=notes[state.artifact];
    const clay=Object.hasOwn(bodies,state.clay)?state.clay:reference?.clay||'porcelain';
    const route=Object.hasOwn(routes,state.route)?state.route:reference?.route||'blue';
    const tint=clay===reference?.clay?reference.bodyTint:null;
    const body=bodies[clay],schedule=firingRoutes[route],bisque=schedule.goal==='bisque',clear=['clear','celadon','slipClear'].includes(schedule.coat),white=schedule.coat==='white';
    const description=schedule.note|| (bisque?'素烧后保留较浅的胎色。转动器身，表面的反光宽而弱。':
      schedule.coat==='celadon'?'青釉在凹刻处积得较深，露胎足边仍呈'+body.tone+'。':
      state.parts?.slipGround!=null && clear?'透明釉下白化妆土遮住胎色，黑彩与留白相衬，近足处仍见原胎。':
      clear?'透明釉下仍看得见'+body.tone+'胎，窗光会掠过纹样。'+(clay==='purple'||clay==='basic'?'深胎上的钴纹对比较低。':'浅胎衬得钴纹更清楚。'):
      white?'乳白釉覆盖器身和纹样，圈足露出'+body.tone+'胎，可对照釉面与足底。':
      '烧结后直接显出'+body.tone+'胎，器肩呈柔光，表面仍可辨出细微肌理。');
    return {clay,route,dry:body.dry,fired:bisque?body.bisque:(tint||body.mature),coat:schedule.coat,gloss:['oil','jun','olive'].includes(schedule.coat)?.82:clear?.90:white?.76:0,
      celadon:schedule.coat==='celadon',slip:state.parts?.slipGround!=null,polish:bisque?.012:clay==='purple'?.21:.10,white,clear,description};
  }
  const samples={
    longquan:['湿坯泛着水光，先观察足部的宽度。','干坯上刻出的瓣线在侧光中显形。','青釉盖住大部分胎体，足底仍能看到泥色。'],
    cizhou:['观察未加白地时的胎色。','薄施白化妆土，在浅色底上安排笔触。','把白地与圈足露胎并排看，两处呈色不同。'],
    celadon:['在刻好纹样的坯体上施青釉。','本路线以还原烧成表现青釉发色。','凹线处的积釉使瓣与瓣之间更清楚。'],
    slipClear:['等白地上的黑彩干燥。','罩上透明釉并烧成。','光泽掠过花叶，两者之间仍见白地。'],
    basic:['先观察湿坯的轮廓。','干燥与入窑会改变器面光泽。','用烧后样片对照器形和颜色。'],
    purple:['湿坯表面有水膜，指痕处容易出现窄小反光。','失水后泥色变浅，表面趋向哑光。','无釉烧成时，细微颗粒与修整痕迹仍可见。'],
    porcelain:['润湿的浅色坯料便于塑形，局部高光来自表面水分。','干燥坯面较哑，适合观察器壁弧度与绘图布局。','烧结的浅胎能衬出釉下青花；外面的透明釉产生较清晰的高光。'],
    dehua:['湿润的白瓷泥仍有灰暖的泥色，尚未呈现成器的乳白釉光。','干坯显出均匀的浅色，收颈和贴耳处的阴影更清楚。','德化白瓷以胎釉配合呈色，器表的乳白与露胎处的光泽不同。'],
    bare:['整理坯面，让整修痕迹与泥粒成为表面的一部分。','干燥后入窑烧结。泥料本身影响成色。','观察无釉表面的颗粒、泥色和细微光泽。'],
    blue:['用钴料在胎体上绘图，规划口沿、器腹与足边的不同纹带。','覆透明釉后高温烧成；温度、气氛都会影响最后的发色。','釉层在纹样上方，转动时反光可以掠过蓝色笔触。'],
    white:['修整胎面与附着构件，准备覆盖釉层。','施白釉并高温烧成，使釉层熔融、覆盖表面。','观察凸棱和凹处的受光变化，比较施釉部位与露胎圈足。']
  };
  const notes={
    yixing:{clay:'purple',route:'bare',texts:[
      '这把雍正时期的端把壶高 7.5 厘米，紫色砂泥构成光素的壶身。宫廷收藏的这类素壶注重泥色与造形，装饰判断可以从胎体本身开始。',
      '请顺着照片观察壶柄的两个接点：上端接肩，下端回到腹部。壶口、壶流出口与柄顶大致齐平，壶盖与钮另外构成顶部的层次。',
      '本关以无釉烧成为临作路线，让烧结后的胎色直接显露。加上一层白釉会遮盖紫泥，改变这件素器的面貌。']},
    lotus:{clay:'porcelain',route:'blue',texts:[
      '故宫登记尺寸为高 13.7、口径 35.5、足径 20 厘米。高度约为口径的 39%，足径约为口径的 56%。这是直口、弧壁、圈足的大碗。',
      '外口沿绘忍冬纹，外壁是缠枝莲，足墙有三道青线。碗心的石榴在馆方释读中寓意多子多福。内外壁选择不同布局，转动和俯视时看到的主题也不同。',
      '青花依靠浅色瓷胎衬托钴蓝。画好胎上纹饰后覆透明釉，经高温烧成，釉下纹样仍然可见。若改用遮盖力强的白釉，纹饰便难以辨读。']},
    dehua:{clay:'dehua',route:'white',texts:[
      '故宫所藏这件清代瓶高 33.5 厘米，口径 8.1 厘米，足径 8.9 厘米。长腹向下收束，颈比肩窄，兽耳分列两侧。',
      '德化白瓷的胎料与烧成共同影响白度和透光感。馆方以乳白、莹润描述这件器物，可以从受光的瓶肩和兽耳背阴处比较同一种白。',
      '成器通体施白釉，凸起的兽耳与瓶身具有连续的釉光。此处以施白釉高温烧成作为临制方案，馆藏记录未给出这件瓶的具体窑温曲线。']}
  };
  for(const item of window.collectionStudies)notes[item.id]={bodyTint:item.bodyTint,clay:item.clay,route:item.route,texts:[item.materialNote,item.shape+item.pattern,item.firing]};
  function assess(state,item,steps){
    const reference=window.replication.profile(item,state.profile.length);
    // Compare radial differences at equal body height, in units of the reference half-width.
    const extent=Math.max(...reference), scale=item.height/state.height;
    const deviations=reference.map((r,i)=>(state.profile[i]*scale-r)/extent);
    const rms=Math.sqrt(deviations.reduce((sum,d)=>sum+d*d,0)/reference.length);
    const shapeIntact=!(state.kilnResult?.sag>0);
    const wallsComplete=item.id!=='jar' || state.parts?.squareForm!=null;
    const shape=wallsComplete && shapeIntact && rms<=.18 && Math.max(...deviations.map(Math.abs))<=.34;
    const positions={spout:.50,handle:.48,ears:.64,lotus:.53,border:.85,footlines:.07};
    const qualities=steps.map(k=>{
      if(window.collectionTools[k]?.wholeSurface)return state.parts?.[k]!=null?1:0;
      if(['lid','inside','leafForm','squareForm','figurine','jarCap'].includes(k))return state.parts?.[k]!=null?1:0;
      const marks=state.marks.filter(m=>m.kind===k);
      const amount=marks.length?Math.min(1,marks.length/(window.collectionTools[k]?.copies||10)):1;
      const v=marks.length?marks[0].v:state.parts?.[k];
      return v!=null && amount===1 && Math.abs(v-(item.layout?.[k]??positions[k]))<=.24 ? 1 : 0;
    });
    const details=state.kilnResult?.kind!=='collapse' && qualities.every(Boolean) && state.marks.every(m=>steps.includes(m.kind));
    const process=(!state.kilnResult || state.kilnResult.kind==='sound') && state.clay===notes[item.id].clay && state.route===notes[item.id].route;
    const coins=Number(shape)+Number(details)+Number(process);
    return {shape,details,process,coins,deviations,wallsComplete};

  }
  return {clays,routes,samples,notes,assess,combination,fireResult};
})();
