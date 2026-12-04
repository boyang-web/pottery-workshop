(()=>{
  const source='https://digicol.dpm.org.cn/cultural/detail?id=d353ecfdcfc74d4b83eb9b89709a4cb3';
  const item={id:'longquan',object:'龙泉窑青釉刻莲瓣纹碗',period:'南宋',place:'浙江 · 龙泉',code:'330000',page:'d353ecfdcfc74d4b83eb9b89709a4cb3',source,clay:'longquan',route:'celadon',
    viewElevation:.078,footHeight:.052,height:.39,outline:[.38,.53,.65,.74,.81,.87,.92,.96,1],layout:{carvedPetal:.52},
    culture:'故宫数字文物库以新00039382著录此碗。把它和永乐青花碗并排看，两件都取莲为纹，一件要借光读刀路，一件可以循着蓝线读花枝。',
    materialNote:'从圈足向口沿观察。足边是判断胎与釉分界的位置，腹壁上深浅相间的绿色随表面转折而变化。',shape:'收小圈足，让弧壁向碗口舒展。',pattern:'点碗的下腹，沿外壁刻一周仰莲瓣。转一转，看瓣尖怎样接住侧光。',firing:'施青釉后采用还原烧成，比较凹线与平处的釉色。',
    quiz:[['哪种处理让莲瓣在侧光下显形？',['刻入坯面','描蓝线'],0],['采用哪道烧法？',['无釉','青釉还原烧成'],1]]};
  const tools={carvedPetal:{label:'刻仰莲瓣',layer:'carving',copies:16,draw(c){
    c.scale(1,2.30);c.beginPath();c.moveTo(-60,63);c.bezierCurveTo(-55,11,-43,-38,0,-74);c.bezierCurveTo(45,-35,55,15,60,63);
    for(const [width,alpha] of [[14,.22],[8,.4],[3,.85]]){c.lineWidth=width;c.strokeStyle='rgba(0,255,0,'+alpha+')';c.stroke();}
    c.beginPath();c.moveTo(0,-66);c.quadraticCurveTo(-4,2,0,56);c.lineWidth=4;c.stroke();
  }}};
  const articles=[['从足到口看弧壁',item.shape+'先用手挡住花纹，看轮廓最宽处在哪里。'],['一朵莲的两种做法',item.culture],['从高光辨认刀线','在照片中选一瓣，沿瓣尖向下追踪两侧轮廓。临作时转动碗身，观察亮边怎样随方向改变。'],['青釉与刻线',item.firing+'同一色釉落在凹凸不同的位置，会形成可以辨认的深浅。']].map(([title,body])=>({title,cat:'馆藏深读',paras:[body],source:'故宫博物院 · 龙泉窑青釉刻莲瓣纹碗及工坊观察',url:source}));
  const course={compare:'lotus',read:[articles.slice(0,2),articles.slice(2)].map(a=>a.map(x=>x.title)),tasks:[
    ['从圈足向上应怎样修坯？',['先展开弧壁，保留宽口','收成瓶肩','做成直筒'],0,item.shape],
    ['同是莲纹，识别本碗最有用的是哪处？',['蓝色枝叶','下腹随光显出的瓣棱','杯心塑像'],1,item.pattern],
    ['在哪个阶段做刻纹？',['出窑后','釉熔融时','在成形的坯面上'],2,'观察釉层与刀线的上下关系。'],
    ['选哪种烧法保留本件的青釉效果？',['龙泉青釉还原烧成','无釉烧结','施乳白釉'],0,item.firing]]};
  (window.kilnAdditions ||= []).push({item,tools,course,articles,sequence:['修出圈足与弧壁','沿外壁刻莲瓣','施青釉还原烧成']});
})();
