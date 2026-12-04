// Heights and opening/foot ratios come from the object entries. Intermediate radii follow the front views.
(()=>{
  const pieces=[
    {id:'ma',object:'马家窑文化彩陶弦纹瓶',period:'新石器时代',place:'甘肃 · 马家窑',code:'620000',page:'226958',dims:[21.5,8,6.5],rim:.38,
      walls:[.42,.51,.62,.66,.62,.53,.31,.29],layout:{paintBands:.63},route:'paintFire',clayLabel:'彩陶细泥',tone:[.66,.41,.23],range:[1,1],routeLabel:'无釉彩陶烧成',coat:'none',heat:1,
      shape:'小平底向上展开，在上腹鼓起，束颈后重新敞口。',pattern:'让六道黑彩围住上腹，在肩与颈之间留出陶色。',firing:'保持无釉表面，观察黑彩与赭色底的对比。',compare:'cizhou',cue:'看瓶肩上几道黑线，再看看线与线之间透出的底色。',choice:'把六道黑彩集中在上腹',wrong:'用青花布满长颈'},
    {id:'yao',object:'耀州窑青釉刻花菊瓣纹碗',period:'宋',place:'陕西 · 耀州',code:'610000',page:'227502',dims:[5.1,13.2,4.1],rim:1,
      walls:[.43,.51,.60,.68,.75,.82,.89,.95],layout:{chrysanthemum:.50},route:'oliveGlaze',clayLabel:'耀州青瓷胎',tone:[.71,.65,.51],range:[3,3],routeLabel:'耀州青釉烧成',coat:'olive',heat:3,
      shape:'小圈足承托弧壁，沿壁向上展开，口沿略撇。',pattern:'在碗腹刻菊瓣，转到碗口观察内外放射的瓣纹。',firing:'青中泛黄的釉覆住刻纹，足边保留露胎。',compare:'longquan',cue:'菊瓣由碗心向口沿散开，内外都有刀路。',choice:'围绕碗心放射排列',wrong:'只在口沿画一条蓝线'},
    {id:'oil',object:'黑釉油滴釉盘',period:'宋',place:'山西 · 山西瓷窑',code:'140000',page:'227572',dims:[5,21,6.5],rim:1,
      walls:[.47,.57,.66,.74,.81,.87,.93,.97],layout:{oilDip:.50},route:'oilGlaze',clayLabel:'山西黑釉瓷胎',tone:[.57,.50,.42],range:[3,3],routeLabel:'油滴黑釉烧成',coat:'oil',heat:3,
      shape:'圈足小而盘面开阔，放低盘壁，让口沿向外舒展。',pattern:'点盘壁浸施黑釉，烧成时观察黑底上析出的细小银斑。',firing:'铁系黑釉在烧成中形成油滴状斑点，转盘比较亮斑与黑底的光泽。',compare:'jun',cue:'先看盘有多浅，再对光看黑釉里那些大小不一的银点。',choice:'让斑点在黑釉烧成时显现',wrong:'在干坯上逐点贴银片'},
    {id:'jun',object:'钧窑天蓝釉碗',period:'元',place:'河南 · 钧窑',code:'410000',page:'227966',dims:[9,18.5,5.6],rim:.97,
      walls:[.41,.54,.67,.79,.89,.96,1,.995],layout:{junDip:.50},route:'junGlaze',clayLabel:'钧窑瓷胎',tone:[.66,.49,.34],range:[3,3],routeLabel:'天蓝钧釉烧成',coat:'jun',heat:3,
      shape:'从较高的圈足向上拉出深弧壁，最宽处往上稍稍敛口。',pattern:'点器身挂釉，留下足底，转看碗里和碗外的釉面。',firing:'乳浊的天蓝釉覆盖器壁，露胎足底保留较暖的颜色。',compare:'longquan',cue:'先看碗足，再看肩口之间轻轻收回的那段弧线。',choice:'内外施天蓝釉，保留露胎底',wrong:'刻出莲瓣后施透明釉'}
  ];
  const tools={
    paintBands:{label:'黑彩六道弦纹',copies:12,draw(c){c.strokeStyle='#ff00ff';for(let i=0;i<6;i++){c.lineWidth=4+(i%2);c.beginPath();c.moveTo(-87,i*14-34);c.quadraticCurveTo(0,i*14-33,87,i*14-34);c.stroke();}}},
    chrysanthemum:{label:'刻放射菊瓣',copies:28,layer:'carving',draw(c){c.beginPath();c.moveTo(-7,215);c.bezierCurveTo(-13,120,-34,-100,-31,-188);c.quadraticCurveTo(-3,-229,30,-188);c.bezierCurveTo(24,-88,12,100,7,215);for(const [w,a] of [[11,.28],[5,.84]]){c.strokeStyle='rgba(0,255,0,'+a+')';c.lineWidth=w;c.stroke();}}},
    oilDip:{label:'浸施油滴黑釉',wholeSurface:true},junDip:{label:'浸施天蓝釉',wholeSurface:true}
  };
  for(const p of pieces){
    const [h,d,f]=p.dims,source='https://www.dpm.org.cn/collection/ceramic/'+p.page+'.html';
    const item={...p,source,clay:p.id,height:2*p.rim*h/d/1.32,outline:[p.rim*f/d/.83,...p.walls,p.rim],viewElevation:p.id==='ma'?.075:.14,footHeight:p.id==='jun'?.115:p.id==='ma'?.025:.06,
      culture:p.object+'，高'+h+'厘米、口径'+d+'厘米、足径'+f+'厘米。'+p.cue,materialNote:p.cue+'对照足边和器身，找出泥色与表面处理的分界。',
      quiz:[['原件是什么轮廓？',[p.shape,'直筒方壁'],0],['器面怎样处理？',['满绘青花',p.choice],1]]};
    const articles=[['读尺寸',item.culture],['看正面',p.shape],['分辨装饰',p.cue+p.pattern],['观察成色',p.firing]].map(([title,body])=>({cat:'馆藏深读',title:p.object+' · '+title,paras:[body],source:'故宫博物院 · '+p.object,url:source}));
    const course={compare:p.compare,read:[articles.slice(0,2),articles.slice(2)].map(a=>a.map(e=>e.title)),tasks:[
      ['对照照片，哪种塑形接近原件？',[p.shape,'拉直腹壁，使腰部与口足等宽'],0,p.shape],
      ['按馆方尺寸等比例缩小，足径应约为口径的多少？',['两倍',Math.round(f/d*100)+'%','与口径相等'],1,item.culture],
      ['装饰时哪一处理与实物吻合？',[p.wrong,p.choice],1,p.pattern],
      ['出窑应观察到哪种表面？',[p.firing,p.id==='ma'?'亮白釉覆盖黑彩。':'露出无釉的通体彩陶。'],0,p.cue]]};
    const body={info:[p.clayLabel,item.materialNote],range:p.range,dry:p.tone.map(x=>x*.76+.2),bisque:p.tone.map(x=>x*.85+.13),mature:p.tone,tone:p.id==='ma'?'赭红色':'暖灰褐色'};
    const schedule={info:[p.routeLabel,p.firing],heat:p.heat,coat:p.coat,goal:'mature',note:p.firing};
    (window.kilnAdditions ||= []).push({item,course,articles,tools:{[Object.keys(p.layout)[0]]:tools[Object.keys(p.layout)[0]]},body,schedule,sequence:[p.shape,p.pattern,p.routeLabel]});
  }
})();
