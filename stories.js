// Fictional workshop commissions. Museum catalogue text stays in the study room.
window.kilnStories={
  '320000':{title:'茶寮添器',person:'茶寮掌柜',opening:'明早开茶席，掌柜腾出一格木架，等你送来新器。',waiting:'掌柜擦净茶架，留下了那一格。',retry:'掌柜把样器留在案边，约你再试一件。',failed:'这件先留作窑样。掌柜收起茶盘，等下一窑。',
    pieces:{yixing:['配一把端把壶。倒茶时，我想看壶口、流口和柄顶排成一线。','掌柜接过端把壶，把它摆在第一席。'],flat:['给矮茶盘配一把扁圆壶，别让壶肩压过短流。','扁圆壶正落在矮茶盘中央，茶席齐了。'],jar:['架角缺个方茶罐。罐身留一枝竹，侧光下能看清就好。','掌柜将方罐转向窗边，竹枝在罐壁上显了出来。']}},
  '360000':{title:'画坯房交样',person:'画坯师傅',opening:'画坯房要交一批新样。师傅留出窗边的位置，请你接手一件。',waiting:'画坯师傅已在窗下铺好看样的白布。',retry:'师傅把两件器物并排放好，留你再对一遍。',failed:'师傅留了这件窑样，下一件还用这张画案。',
    pieces:{lotus:['大碗外壁让莲枝绕一周，碗心给石榴留个位置。','师傅转碗看过莲枝，又俯身看碗心，把样收下了。'],press:['这只小杯要贴手。撇口留得轻些，莲枝围住杯腹。','师傅握住杯口，沿腹看完一圈花，把它收入杯匣。'],scape:['这回画一幅能转着看的山水，到了瓶肩，给山留些空处。','师傅轻转长瓶看过远山，将它放上窗边的样架。']}},
  '350000':{title:'白瓷铺陈窗',person:'瓷铺学徒',opening:'瓷铺学徒在布置新窗。只用一色白瓷，也想让过路人看清器形。',waiting:'学徒推开半扇窗，等着看新瓷的侧影。',retry:'学徒把样器挪到窗侧，请你再看一眼明暗。',failed:'学徒把这件收到窑样架上，窗边的位置还留着。',
    pieces:{dehua:['给窗边做一只长瓶。让人从侧面也能认出一对兽耳。','学徒转过瓶肩，一双兽耳的影子落在窗纸上。'],leafcup:['窗前缺一只荷叶杯。叶缘要有起伏，低头还能见到杯心的小像。','学徒把杯子放低了一层，客人一俯身便能看见杯心。']}}
};
window.kilnStories['330000']={title:'窗下看莲',person:'看样师傅',opening:'师傅把碗移到窗下，邀你刻一圈能随光显影的莲瓣。',waiting:'窗边留着一方空碗托。',retry:'把碗转半圈，再对一对瓣尖与足边。',failed:'师傅留下窑样，等你再试。',pieces:{longquan:['这碗只用一色青釉，你能让人看清每瓣莲吗？','师傅转过碗沿，莲瓣在窗下逐一显出。']}};
window.kilnStories['130000']={title:'花样上瓶',person:'画花师傅',opening:'画案上搁着一瓶白土浆，师傅请你给新梅瓶铺底画花。',waiting:'师傅洗了笔，等出窑看花。',retry:'师傅将样瓶留在案上，让你再对一次肩腹。',failed:'这件留下做窑样，下次再交瓶。',pieces:{cizhou:['先给土色盖一层白，再让枝叶沿着瓶腹走一圈。','师傅转动梅瓶，花叶在两道边纹间舒展开来。']}};

for(const {item,body} of window.kilnAdditions||[]){
  if(!body)continue;
  window.kilnStories[item.code]={title:item.place.split(' · ')[1]+'看样',person:'制器师傅',opening:item.cue,waiting:'样器已经摆上案，等出窑后并排看。',retry:item.shape,failed:'师傅留下这件窑样，请你对照泥料与烧法。',pieces:{[item.id]:[item.pattern,'师傅把新器摆到样器旁，转过半圈，收进器架。']}};
}
