// Each accessory is built in vessel coordinates so it shares the wheel axis and the clay lighting.
window.replicaParts = function(state, radiusAt, lathe) {
  const pieces=[];
  const h=state.height*1.32, parts=state.parts||{};
  function turned(points) {
    pieces.push(lathe(points.map(([r,y])=>[r,y,Math.min(.99,y/h),3]),80));
  }
  function tube(points, hollow=false) {
    const vertices=[], indices=[], sides=24;
    points.forEach(([x,y,r],j)=>{
      const before=points[Math.max(0,j-1)], after=points[Math.min(points.length-1,j+1)];
      const dx=after[0]-before[0],dy=after[1]-before[1],len=Math.hypot(dx,dy)||1;
      for(let i=0;i<=sides;i++){
        const a=i*2*Math.PI/sides,nx=-dy/len*Math.cos(a),ny=dx/len*Math.cos(a),nz=Math.sin(a);
        vertices.push(x+r*nx,y+r*ny,r*nz,nx,ny,nz,i/sides,y/h,3);
        if(j && i){const k=j*(sides+1)+i;indices.push(k-1,k,k-sides-1,k-1,k-sides-1,k-sides-2);}
      }
    });
    if(hollow){
      const [x,y,r]=points.at(-1), previous=points.at(-2);
      const d=Math.hypot(x-previous[0],y-previous[1]),tx=(x-previous[0])/d,ty=(y-previous[1])/d;
      let last=(points.length-1)*(sides+1);
      for(const [width,depth] of [[.92,0],[.72,.06],[.62,.85],[.02,1.2]]){
        const start=vertices.length/9;
        for(let i=0;i<=sides;i++){
          const a=i*2*Math.PI/sides,c=Math.cos(a),s=Math.sin(a);
          vertices.push(x-r*(depth*tx+width*ty*c),y+r*(-depth*ty+width*tx*c),r*width*s,ty*c,-tx*c,-s,i/sides,.9,depth>.1?4:3);
          if(i)indices.push(last+i-1,last+i,start+i,last+i-1,start+i,start+i-1);
        }
        last=start;
      }
    }
    pieces.push({vertices:new Float32Array(vertices),indices:new Uint16Array(indices)});
  }
  function curve(fn){return Array.from({length:41},(_,i)=>fn(i/40));}
  if(parts.lid){
    const r=radiusAt(1);
    // Heights follow the shallow domed lid, inset seam and button in the collection photograph.
    const lid=[[1,0],[1.008,.009],[1.01,.034],[1.002,.052],[.977,.057],[.94,.079],[.90,.107],[.82,.144],[.72,.169],[.59,.184],[.39,.19],[.23,.192],[.19,.201],[.172,.217],[.164,.234],[.179,.247],[.207,.257],[.222,.275],[.225,.29],[.215,.312],[.186,.330],[.143,.345],[.081,.355],[.001,.358]];
    turned(lid.map(([x,y])=>[r*x,h*(1+y)]));
  }
  const shoulderStart=({lotus:.095,yixing:.12,dehua:.044}[state.artifact]??.15/h);
  const wall=v=>radiusAt(Math.max(0,Math.min(1,(v-shoulderStart)/(1-shoulderStart))));
  const width=Math.max(...state.profile);
  if(parts.jarCap){
    const r=radiusAt(1)*1.10;
    turned([[r*.94,h],[r,h*1.01],[r,h*1.16],[r*.95,h*1.17],[.001,h*1.17]]);
  }
  if(parts.figurine){
    // The model abstracts the seated figure seen inside the museum cup.
    const r=width*.20;
    turned([[r*.60,h*.16],[r*.90,h*.27],[r,h*.39],[r*.94,h*.53],[r*.66,h*.68],[r*.40,h*.74],[r*.61,h*.79],[r*.65,h*.88],[r*.52,h*.97],[r*.18,h],[.001,h]]);
  }
  if(parts.spout||parts.shortSpout){
    const root=Math.min(.78,Math.max(.30,parts.shortSpout||parts.spout)),base=wall(root);
    tube(curve(t=>{
      const s=t*t*(2-t);
      return [-base+width*(.09-(parts.shortSpout?.32:.46)*(1.7*t-.7*t*t)),h*(root+((parts.shortSpout?.94:1.04)-root)*(.18*t+.82*s)),width*(.145-.061*t+.009*t**8)];
    }),true);
  }
  if(parts.handle){
    const center=Math.min(.70,Math.max(.32,parts.handle)),lo=center-.17,hi=Math.min(.90,center+.28);
    const lower=wall(lo)-width*.08,upper=wall(hi)-width*.08;
    tube(curve(t=>{
      const a=t*Math.PI,u=(1-Math.cos(a))*.5;
      return [lower+(upper-lower)*u+width*.61*Math.sin(a),h*(lo+(hi-lo)*u-.12*Math.sin(2*a)),width*(.076+.017*Math.cos(a)**4)];
    }));
  }
  if(parts.ears){
    // Low relief: a mane, muzzle, paired brows and eyes share the glaze of the body.
    for(const side of [-1,1]){
      const v=parts.ears,root=wall(v),size=Math.min(width*.24,h*.055);
      function relief(out,up,across,depth,height,breadth){
        const rows=Array.from({length:25},(_,i)=>{
          const a=i*Math.PI/24;
          return [Math.max(.001,Math.sin(a)), -Math.cos(a),.65,3];
        });
        const data=lathe(rows,36),verts=data.vertices;
        for(let i=0;i<verts.length;i+=9){
          verts[i]=side*(root+size*out)+verts[i]*size*depth;
          verts[i+1]=h*v+size*up+verts[i+1]*size*height;
          verts[i+2]=(across+verts[i+2]*breadth)*size;
          const nx=verts[i+3]/depth,ny=verts[i+4]/height,nz=verts[i+5]/breadth,len=Math.hypot(nx,ny,nz);
          verts[i+3]=nx/len;verts[i+4]=ny/len;verts[i+5]=nz/len;
        }
        pieces.push(data);
      }
      relief(-.08,0,0,.61,.96,.70);
      relief(.43,-.08,0,.39,.39,.37);
      for(const z of [-1,1]){
        relief(.21,.56,z*.41,.31,.41,.21);
        relief(.43,.25,z*.30,.23,.16,.22);
        relief(.18,-.25,z*.46,.27,.42,.20);
      }
    }
  }
  return pieces;
};
