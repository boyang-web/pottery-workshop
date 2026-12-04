// 图片和器物说明来自故宫博物院对应的馆藏页。id 用于持久保存通关进度。
(() => {
  const lessons=[
    {id:'yixing',title:'复作紫砂端把壶',object:'宜兴窑紫砂端把茶壶',period:'清 · 雍正',page:'227238',
     height:.76, outline:[.72,.78,.86,.92,.958,.985,.999,1,.994,.981,.958,.927,.885,.829,.754,.697,.689,.689,.689], parts:['lid','spout','handle'],
     shape:'把壶腹推出圆弧，在肩部收回，留一道短颈。',
     pattern:'在坯身对应高度依次安装壶盖、壶流和端把。壶流与端把分居两侧。',
     culture:'雍正时期，宜兴进贡宫廷的素壶以造形和泥色见长。请对照原件，观察光素的紫砂壶怎样只靠肩腹转折显出轮廓。',
     firing:'紫砂的泥色本身就是装饰。观察出窑后素面上的柔光，再核对口、流、柄的高低。'},
    {id:'lotus',title:'复作永乐青花碗',object:'青花缠枝莲纹碗',period:'明 · 永乐',page:'227625',
     height:(2*13.7/35.5)/1.32,outline:[(20/35.5)/.83,.776,.856,.914,.955,.982,.997,1,1],parts:[],
     shape:'从小圈足向上展开碗壁，保留宽阔的碗口。',
     pattern:'先在碗腹落一圈缠枝莲，再布置口沿边纹和近足青线。最后点碗内，加入折枝石榴与内壁纹样。',
     culture:'这件永乐青花碗以花枝组织器面：外壁是连续缠枝莲，碗心是独立的折枝石榴。转动时，外壁纹带可以连续阅读。',
     firing:'青花纹样在透明釉下呈蓝色。看釉面高光跨过花瓣，比较实物上的蓝色浓淡。'},
    {id:'dehua',title:'复作德化白釉兽耳瓶',object:'德化窑白釉兽耳瓶',period:'清',page:'227347',
     height:1.96,stations:[0,.06,.12,.18,.24,.30,.36,.42,.48,.54,.60,.66,.72,.78,.82,.85,.89,.925,.943,.969,.992],outline:[.318,.321,.327,.335,.345,.357,.370,.383,.395,.407,.418,.429,.440,.449,.455,.458,.455,.435,.384,.274,.312],parts:['ears'],
     shape:'拉出细长瓶腹，在肩上收颈，最后让口沿微撇。留意瓶足比瓶肩窄。',
     pattern:'在瓶腹偏上的位置贴塑一对兽耳。观察两侧凸起投下的小片阴影。',
     culture:'这件清代德化窑瓶高 33.5 厘米。馆方以乳白莹润形容它的白釉，兽耳与瓶身使用同一釉色。',
     firing:'观察白釉覆盖后的兽耳和瓶肩。即使釉色相同，朝向光源的曲面也会呈现不同明暗。'}
  ];
  lessons.push(...window.collectionStudies);
  for(const item of lessons){
    item.museum??='故宫博物院';item.source??='https://www.dpm.org.cn/collection/ceramic/'+item.page+'.html';
  }
  function profile(item,count=24){
    return Array.from({length:count},(_,i)=>{
      const level=i/(count-1);
      let p=level*(item.outline.length-1);
      if(item.stations){
        const end=item.stations.findIndex(v=>v>=level);
        p=end<=0?(end===0?0:item.stations.length-1):end-1+(level-item.stations[end-1])/(item.stations[end]-item.stations[end-1]);
      }
      const k=Math.floor(p);
      const r=item.outline[k]+((item.outline[k+1]??item.outline[k])-item.outline[k])*(p-k);

      return r;
    });
  }
  const key=potteryDev.key('folk.pottery.replications.v1');
  let done=new Set(),best={},coins={};
  function refresh(){
    try{coins=JSON.parse(localStorage.getItem(key+'.coins')||'{}')||{};}catch{}
    try{best=JSON.parse(localStorage.getItem(key+'.best')||'{}')||{};}catch{}
    try{done=new Set(JSON.parse(localStorage.getItem(key)||'[]'));}catch{}
  }
  refresh();
  function list(){location.href='index.html';}
  window.replication={
    get:id=>lessons.find(item=>item.id===id),profile,list,
    refresh,passed:id=>done.has(id),
    bestCoins(id){
      if(Object.hasOwn(coins,id))return coins[id];
      if(!Object.hasOwn(best,id))return null;
      return best[id]>=90?3:best[id]>=75?2:best[id]>=60?1:0;
    },
    complete(id,count,intact=true){coins[id]=Math.max(this.bestCoins(id)??0,count);if(intact && count>=2)done.add(id);try{localStorage.setItem(key+'.coins',JSON.stringify(coins));localStorage.setItem(key,JSON.stringify([...done]));}catch{}}
  };
  const lessonTrigger=document.getElementById('lessons');
  if(lessonTrigger)lessonTrigger.onclick=list;
  window.replication.lessons=lessons;
})();
