(()=>{
  const source='https://www.dpm.org.cn/collection/ceramic/227567.html';
  const item={id:'cizhou',object:'磁州窑白地黑花花卉纹梅瓶',period:'宋',place:'河北 · 磁州',code:'130000',page:'227567',source,clay:'cizhou',route:'slipClear',
    height:1.88,stations:[0,.05,.18,.4,.65,.78,.85,.92,.95,1],outline:[.33,.32,.34,.45,.56,.58,.53,.35,.095,.114],layout:{slipGround:.5,ironScroll:.51,ironBorders:.81,ironFoot:.18},
    culture:'故宫藏这件梅瓶高39.4厘米，口径只有3厘米。肩上的莲瓣、腹部的缠枝花与下腹的仰莲瓣分层布置，细弦纹把几段画面隔开。',
    shape:'让肩部饱满，肩下渐收，留短颈小口。',materialNote:'外底露胎，器身却有能衬出黑彩的白地。磁州窑工匠在胎上施细白化妆土，为画花准备底色。',pattern:'先点击坯身施白化妆土，再点腹部画缠枝花，点肩部收边，最后在下腹补一圈仰莲瓣。',firing:'在白地上的铁绘外罩透明釉，烧后仍能同时看到深色笔触和花叶之间的留白。',
    quiz:[['白地来自哪里？',['白化妆土','白纸'],0],['黑彩外面是哪一层？',['透明釉','紫泥'],0]]};
  const tools={ironScroll:{label:'铁绘缠枝花',copies:6,draw(c){
    c.strokeStyle=c.fillStyle='#ff00ff';c.lineWidth=6;c.beginPath();c.moveTo(-172,12);c.bezierCurveTo(-82,-79,62,97,172,12);c.stroke();
    c.save();c.translate(-28,-16);for(let n=0;n<6;n++){c.rotate(Math.PI/3);c.beginPath();c.ellipse(0,-22,13,22,0,0,Math.PI*2);c.fill();}c.restore();
    for(const [x,y,a] of [[79,25,-.7],[-90,-7,.7],[114,30,.8]]){c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-18,-23,0,-50);c.quadraticCurveTo(19,-22,0,0);c.fill();c.restore();}
  }},ironBorders:{label:'莲瓣弦纹边带',copies:16,draw(c){
    c.lineWidth=4;c.strokeStyle='#ff00ff';for(const y of [-22,21,29]){c.beginPath();c.moveTo(-65,y);c.lineTo(65,y);c.stroke();}
    c.beginPath();c.moveTo(-62,-19);c.quadraticCurveTo(-40,-12,0,18);c.quadraticCurveTo(40,-12,62,-19);c.stroke();
  }}};
  tools.ironFoot={label:'下腹仰莲瓣',copies:16,draw(c){
    c.lineWidth=6;c.strokeStyle='#ff00ff';c.beginPath();c.moveTo(-56,40);c.quadraticCurveTo(-45,-4,0,-44);c.quadraticCurveTo(38,-12,56,40);c.stroke();
    for(const y of [-51,48]){c.beginPath();c.moveTo(-65,y);c.lineTo(65,y);c.stroke();}
  }};
  const articles=[['量一量梅瓶的小口',item.culture],['白地下面是什么',item.materialNote],['花叶怎样绕瓶',item.pattern+'在原照里找最宽的花瓣，再看纤细的卷叶怎样连接两朵花。'],['透明釉下面的笔触',item.firing+'和青花山水瓶对读，比较两件的底色来自哪一层。']].map(([title,body])=>({title,cat:'馆藏深读',paras:[body],source:'故宫博物院 · 磁州窑白地黑花花卉纹梅瓶及工坊观察',url:source}));
  const course={compare:'scape',read:[articles.slice(0,2),articles.slice(2)].map(a=>a.map(x=>x.title)),tasks:[
    ['要保留梅瓶的轮廓，重点修哪里？',['敞口低肩','短颈小口与丰肩','方肩平壁'],1,item.shape],
    ['为何看外底露胎？',['辨认底色与白地的区别','数花瓣','判断装了多少酒'],0,item.materialNote],
    ['缠枝花主题落在哪里？',['小口以内','足底','宽阔的瓶腹'],2,item.culture],
    ['怎样保留白地与黑彩的对比？',['先施化妆土再画花，外罩透明釉','画花后盖厚白土','先罩釉再揉泥'],0,item.firing]]};
  (window.kilnAdditions ||= []).push({item,tools,course,articles,sequence:['在成形的瓶坯上施白化妆土','以黑彩绘花叶和弦纹','覆透明釉烧成']});
})();
