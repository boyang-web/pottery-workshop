// Revolved, editable stoneware with a shared photographic light direction for every stage.
(() => {
  'use strict';
  const TAU = Math.PI * 2;
  const SINE = .28;
  const COSINE = Math.sqrt(1-SINE*SINE);
  const SEGMENTS = 144;
  const vertex = `
    attribute vec3 pos, normal;
    attribute vec2 uv;
    attribute float zone;
    uniform vec2 scale;
    uniform float turn, offset, sag, vesselHeight;
    uniform vec2 elevation;
    varying vec3 N, P;
    varying vec2 localXZ;
    varying vec2 UV;
    varying float Z;
    void main(){
      float c=cos(turn), s=sin(turn);
      mat3 rot=mat3(c,0.,-s,0.,1.,0.,s,0.,c);
      float t=clamp(pos.y/vesselHeight,0.,1.3);
      float spread=1.+.38*sag*t;
      float lift=1.-sag*(.84+.14*sin(pos.x*2.6/vesselHeight));
      vec3 form=vec3(pos.x*spread+pos.y*sag*.28,pos.y*lift,pos.z*(1.+.16*sag*t));
      localXZ=pos.xz; P=rot*form; N=rot*normalize(vec3(normal.x/spread,normal.y/lift,normal.z/(1.+.16*sag*t))); UV=uv; Z=zone;
      gl_Position=vec4(P.x*scale.x,(P.y*elevation.y-P.z*elevation.x)*scale.y+offset,-(P.z*elevation.y+P.y*elevation.x)*.18,1.);
    }`;
  const fragment = `
    precision highp float;
    varying vec3 N, P;
    varying vec2 localXZ;
    varying vec2 UV;
    varying float Z;
    uniform sampler2D grain, ink, scene, reliefMap, innerInk, mineral;
    uniform float innerScale, fired, polish, cobalt, greenGlaze, slipGround, oilCoat, junCoat, oliveCoat, dipped, insideCuts;
    uniform sampler2D carving;
    uniform vec3 dryBody, firedBody;
    uniform float glaze, wet, contact, wheel, kiln, heat, bodyType, whiteCover, touchHeight;
    uniform vec2 elevation;
    #define view vec3(0.,elevation.x,elevation.y)
    const vec3 sun=vec3(-.61,.58,.54);
    float windowLight(vec3 r,float rough){
      vec3 direction=normalize(vec3(-.69,.42,.57));
      vec3 axis=normalize(cross(vec3(0.,1.,0.),direction));
      vec3 up=cross(direction,axis);
      vec2 p=vec2(dot(r,axis),dot(r,up))/max(.01,dot(r,direction));
      vec2 extent=vec2(.46,.49);
      float t=.012+rough*.09;
      vec2 box=1.-smoothstep(extent-vec2(t),extent+vec2(t),abs(p));
      vec2 frames=abs(fract((p+vec2(.012,.072))/vec2(.244,.315))-.5);
      vec2 pane=smoothstep(vec2(.033)-t*.4,vec2(.067)+t,frames);
      return box.x*box.y*mix(.12,1.,pane.x*pane.y)*smoothstep(.2,.45,dot(r,direction));
    }
    void main(){
      vec3 n=normalize(N);
      if(wheel>1.5){
        vec2 p=P.xz-vec2(.07,-.01);
        float r=length(p*vec2(.94,.90));
        float a=.43*(1.-smoothstep(1.11,1.83,r))+.25*(1.-smoothstep(1.42,1.52,r));
        gl_FragColor=vec4(.085,.063,.043,a); return;
      }
      if(wheel>.5){
        float r=length(P.xz);
        vec4 wood=texture2D(grain,localXZ*vec2(.28,2.3)+.31);
        vec2 tableUV=vec2(.5+.28*localXZ.x,.23+.095*localXZ.y);
        vec3 timber=texture2D(scene,tableUV).rgb;
        float carving=sin(r*133.+wood.g*2.)*.006;
        vec3 color=mix(timber,vec3(.43,.326,.241),.22)+carving;
        color=mix(color,vec3(.52,.485,.429)+(wood.r-.5)*.095,wet*.71);
        float angle=atan(localXZ.y,localXZ.x);
        float rim=smoothstep(1.18,1.44,r);
        float claySlip=exp(-pow((r-1.36)/.073,2.))*smoothstep(.15,.78,sin(angle*2.+r*3.)+.32*sin(angle*5.));
        color=mix(color,vec3(.78,.67,.53),wet*claySlip*.77);
        color*=1.-wet*rim*.35*pow(max(0.,cos(angle-.62)),110.);
        color*=.74+.22*max(0.,dot(n,sun))+.06*max(n.y,0.);
        float ao=smoothstep(contact*.82,contact*1.26,r);
        color*=mix(.45,1.,ao);
        gl_FragColor=vec4(color,1.);return;
      }
      vec2 tc=vec2(UV.x*6.,UV.y);
      vec4 fine=texture2D(grain,tc*1.9);
      vec4 broad=texture2D(grain,tc*.73);
      float foot=(1.-smoothstep(.003,.018,UV.y))*(1.-step(1.5,Z));
      float gloss=glaze*(1.-foot);
      vec2 detailUV=vec2(UV.x*5.,UV.y*1.35);
      vec2 sampleA=texture2D(reliefMap,detailUV).rg;
      vec2 sampleB=texture2D(reliefMap,detailUV*1.87+vec2(.17,.39)).rg;
      float sampleRelief=mix(sampleA.r,sampleA.g,gloss);
      float detail=mix(sampleB.r,sampleB.g,gloss);
      vec2 dd=texture2D(reliefMap,detailUV+vec2(.0,.004)).rg-sampleA;
      vec2 dx=texture2D(reliefMap,detailUV+vec2(.004,0.)).rg-sampleA;
      float waves=sin(UV.y*195.+broad.r*1.4+sin(UV.x*50.26)*.16);
      float ridges=.55*waves+.30*sin(UV.y*367.+broad.r*3.)+.15*sin(UV.y*745.+fine.r*2.);
      float body=step(.05,Z)*step(Z,1.5);
      vec3 tangent=normalize(vec3(n.z+.0001,0.,-n.x));
      float relief=mix(.014,.005,gloss)+.012*wet;
      n=normalize(n+vec3(0.,relief*ridges*body,0.)+tangent*(fine.r-.5)*(.041-.019*gloss)+vec3(0.,(fine.g-.5)*.033,0.));
      n=normalize(n+(tangent*mix(dx.r,dx.g,gloss)*.26+vec3(0.,mix(dd.r,dd.g,gloss)*(.40+.29*wet),0.))*(.18+.82*wet));
      float silica=smoothstep(.63,.89,fine.b)+.63*smoothstep(.72,.91,broad.b);
      vec3 clay=mix(dryBody*(1.-.18*wet),firedBody,fired);
      float enamel=whiteCover*(1.-foot);
      float outer=1.-step(1.5,Z);
      outer=max(outer,insideCuts*step(1.5,Z)*(1.-step(2.5,Z)));
      float cut=texture2D(carving,UV).a*outer;
      float cutX=(texture2D(carving,UV+vec2(.001,0.)).a-texture2D(carving,UV-vec2(.001,0.)).a)*outer;
      float cutY=(texture2D(carving,UV+vec2(0.,.003)).a-texture2D(carving,UV-vec2(0.,.003)).a)*outer;
      n=normalize(n+.45*(tangent*cutX+vec3(0.,cutY,0.)));
      clay=mix(clay,vec3(.91,.865,.73),slipGround*(1.-foot)*.96);
      vec3 green=mix(clay,vec3(.41,.49,.335),.76)-cut*vec3(.11,.08,.05);
      green=mix(green,vec3(.61,.55,.37),.47*smoothstep(.94,1.,UV.y));
      clay=mix(clay,green,greenGlaze*(1.-foot));
      float glazedArea=1.-foot;
      clay=mix(clay,vec3(.46,.49,.29)-cut*.105,oliveCoat*glazedArea);
      clay=mix(clay,vec3(.57,.68,.71)+(broad.r-.5)*.14,junCoat*glazedArea);
      float silver=smoothstep(.69,.79,fine.b)*(.40+.60*broad.r);
      clay=mix(clay,vec3(.065,.071,.083)+vec3(.60,.58,.55)*silver,oilCoat*glazedArea);
      clay=mix(clay,vec3(.60,.55,.48),dipped*glazedArea*(1.-fired)*.72);
      vec3 color=mix(clay,vec3(.962,.950,.914),enamel*.98);
      color*=1.-.075*gloss*(1.-enamel);
      color+=(broad.r-.48)*.077+(fine.r-.5)*(.060-.035*gloss)+ridges*(.008+.012*wet);
      color+=((sampleRelief-.5)*(.077+.11*wet)+(detail-.5)*.052)*(1.-.78*gloss);
      color-=mix(1.,.22,gloss)*silica*(.19+.08*foot)*vec3(.76,.94,1.);
      vec4 pigment=texture2D(ink,UV);
      float inkAlpha=pigment.a*step(Z,1.5)*(1.-wet);
      vec3 oxide=mix(vec3(.23,.24,.27),clay*.46+.028,fired);
      vec3 blue=mix(oxide,vec3(.055,.16,.33)*(.43+.57*firedBody),cobalt);
      blue+=(fine.r-.5)*.105+(broad.g-.5)*.08;
      if(innerScale>0. && Z>1.5 && Z<2.5 && wet<.5){
        vec2 disk=localXZ/innerScale;
        inkAlpha=texture2D(innerInk,.5+.49*disk).a*(1.-smoothstep(.98,1.,length(disk)));
      }
      if(innerScale>0. && Z>1.5 && Z<2.5 && UV.y>.83)inkAlpha=max(inkAlpha,texture2D(ink,vec2(UV.x,.85+(UV.y-.91)*.85)).a);
      float slipMark=step(.6,pigment.r)*(1.-step(.24,pigment.b))*step(Z,1.5);
      float reliefEdge=texture2D(ink,UV+vec2(.001,.003)).a-texture2D(ink,UV-vec2(.001,.003)).a;
      color+=slipMark*(reliefEdge*.20+pigment.a*.025);
      float iron=step(pigment.g+.25,min(pigment.r,pigment.b))*outer;
      blue=mix(blue,mix(vec3(.30,.20,.14),vec3(.095,.075,.057),fired)+(fine.r-.5)*.06,iron);
      color=mix(color,blue,(1.-slipMark)*(1.-.98*enamel)*inkAlpha*(.91+.08*fine.g));
      float diffuse=max(dot(n,sun),0.);
      float sky=max(n.y,0.);
      float soft=.56+.42*diffuse+.15*sky+.019*n.x;
      float inside=step(1.5,Z)*(1.-step(2.5,Z));
      soft*=mix(1.,.61+.38*smoothstep(.08,1.,UV.y),inside);
      soft*=mix(.81,1.,smoothstep(.00,.17,UV.y));
      vec3 reflected=reflect(-view,n);
      float highlight=windowLight(reflected,1.-gloss);
      float slip=smoothstep(.34,.68,sampleRelief*.62+.38*detail);
      highlight*=mix(1.,.17+slip*.68,wet);
      float fresnel=pow(1.-max(dot(n,view),0.),4.);
      float shine=.043+.78*gloss+.31*wet;
      float purple=step(.5,bodyType)*(1.-step(1.5,bodyType));
      float firedPorcelain=gloss;
      soft+=firedPorcelain*(.09+.075*max(0.,-dot(n,sun)));
      vec3 lit=color*soft;
      float satin=pow(max(0.,dot(reflected,normalize(vec3(-.32,.55,.77)))),14.);
      vec2 stoneUV=vec2(UV.x*6.0,UV.y*1.8);
      vec3 mineralGrain=texture2D(mineral,stoneUV).rgb-.502;
      lit+=fired*polish*(1.-gloss)*vec3(1.,.88,.91)*satin;
      lit+=purple*(1.-wet)*(1.-enamel)*(1.-.65*gloss)*mineralGrain*.30;
      
      lit+=firedPorcelain*vec3(.12,.12,.115)*pow(max(0.,dot(reflected,sun)),12.);
      lit*=mix(1.,.25,step(3.5,Z));
      lit=mix(lit,vec3(.96,.966,.941),highlight*shine*(.58+.4*fresnel));
      vec2 envUV=vec2(.5+atan(reflected.x,reflected.z)/6.283,.5+asin(clamp(reflected.y,-1.,1.))/3.142);
      vec3 room=texture2D(scene,envUV).rgb;
      lit+=(room-vec3(.39,.36,.30))*(.12+.23*fresnel)*gloss;
      float skim=pow(max(0.,dot(reflected,normalize(vec3(-.55,.23,.80)))),9.);
      lit+=vec3(.12,.114,.102)*skim*(.23+slip*1.25)*wet;
      lit+=vec3(.094,.090,.074)*fresnel*(gloss+.36*wet);
      // Long, softer reflection of the opposite studio wall.
      float fill=pow(max(0.,dot(reflected,normalize(vec3(.86,.35,-.20)))),15.);
      lit+=fill*(.095*gloss+.025*wet);
      if(kiln>.5)lit=lit*(.62+.22*diffuse)+vec3(.55,.17,.037)*heat*(.52+.4*max(-n.x,0.));
      if(touchHeight>=0. && Z>.5 && Z<1.5){
        float band=1.-smoothstep(.008,.065,abs(UV.y-touchHeight));
        lit=mix(lit,vec3(.99,.85,.64),band*.26);
      }
      gl_FragColor=vec4(lit,1.);
    }`;
  function program(gl, vs, fs) {
    function compile(type,text) {
      const shader=gl.createShader(type);gl.shaderSource(shader,text);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      return shader;
    }
    const p=gl.createProgram();
    gl.attachShader(p,compile(gl.VERTEX_SHADER,vs));gl.attachShader(p,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    return p;
  }
  function materialGrain(){
    const dim=256, pixels=new Uint8Array(dim*dim*4);
    let seed=5961;
    const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    const fields=[8,32,96].map(n=>({n,values:Array.from({length:n*n},rand)}));
    function field({n,values},x,y){
      x*=n/dim;y*=n/dim;
      const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
      const f=(u,v)=>values[(v%n)*n+(u%n)];
      return (f(i,j)*(1-a)+f(i+1,j)*a)*(1-b)+(f(i,j+1)*(1-a)+f(i+1,j+1)*a)*b;
    }
    for(let y=0;y<dim;y++)for(let x=0;x<dim;x++){
      const k=4*(y*dim+x), a=field(fields[0],x,y), b=field(fields[1],x,y), c=field(fields[2],x,y);
      pixels[k]=255*(.34*a+.26*b+.23*c+.17*rand());pixels[k+1]=255*(.44*b+.56*rand());
      pixels[k+2]=255*(.58*c+.42*rand());pixels[k+3]=255;
    }
    // Sparse iron inclusions, baked into a periodic material rather than screen-space noise.
    for(let i=0;i<200;i++){
      const x=Math.floor(rand()*dim),y=Math.floor(rand()*dim);
      pixels[4*(y*dim+x)+2]=230+rand()*25;
      if(rand()<.32)pixels[4*(y*dim+(x+1)%dim)+2]=216;
    }
    return pixels;
  }
  function profileRadius(profile,t){
    const n=profile.length-1, p=Math.min(n,Math.max(0,t*n)), i=Math.floor(p), f=p-i;
    const a=profile[Math.max(0,i-1)], b=profile[i], c=profile[Math.min(i+1,n)], d=profile[Math.min(i+2,n)];
    return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*b-a-3*c+d)));
  }
  function cupRings(profile,height,artifact,customThickness){
    const H=1.32*height, foot=profile[0]*.83, r=t=>profileRadius(profile,t);
    const footHeight=window.replication.get(artifact)?.footHeight??.15;
    const rows=[];
    const add=(radius,y,v,part)=>rows.push([Math.max(.001,radius),y,v,part]);
    // A narrow blank sits on its full base. The foot emerges as the lower wall widens.
    const base=profile[0];
    const t=Math.max(0,Math.min(1,(base-.16)/.32));
    const formed=t*t*(3-2*t);
    const support=base+(foot-base)*formed;
    const bevel=Math.min(.018,support*.10);
    add(.001,0,0,0);
    for(let i=0;i<=8;i++){
      const angle=i*Math.PI/16;
      const y=bevel*(1-Math.cos(angle));
      add(support-bevel+bevel*Math.sin(angle),y,y/H,0);
    }
    for(let i=1;i<16;i++){
      const u=i/16, y=bevel+(footHeight-bevel)*u;
      const shoulder=Math.max(0,(u-.40)/.60);
      add(support+(base-support)*shoulder*shoulder*(3-2*shoulder),y,y/H,1);
    }
    for(let i=0;i<=105;i++){
      const t=i/105, y=footHeight+(H-footHeight)*t;
      add(r(t),y,y/H,1);
    }
    const rim=r(1), thick=window.rimTools.thickness(rim,artifact,customThickness);
    for(let i=1;i<=10;i++){
      const a=Math.PI*i/10;
      add(rim-thick*.5+thick*.5*Math.cos(a),H+thick*.47*Math.sin(a),1,1);
    }
    for(let i=105;i>=4;i--){
      const t=i/105,y=footHeight+(H-footHeight)*t;
      add(r(t)-window.rimTools.wall(r(t),rim,t,artifact,customThickness),y,y/H,2);
    }
    const inner=r(4/105)-window.rimTools.wall(r(4/105),rim,4/105,artifact,customThickness), bottom=footHeight+(H-footHeight)*4/105;
    for(let i=1;i<=26;i++){
      const t=i/26,a=t*Math.PI*.5;
      add(inner*Math.cos(a),bottom-Math.min(.063,bottom*.7)*Math.sin(a),bottom/H-.035*Math.sin(a),2);
    }
    if(artifact && !window.replication.get(artifact)?.footHeight){
      // A low foot wall and a straight lip; preserve the full measured height.
      for(const row of rows){
        const y=row[1],base=.15,join=H*({lotus:.095,yixing:.12,dehua:.044}[artifact]??.095);
        row[1]=y<=base?y/base*join:join+(y-base)*(H-join)/(H-base);
        row[2]=Math.max(0,Math.min(1,row[1]/H));
      }
    }
    return rows;
  }
  function mesh(rings, segments, imperfect=false, parts={}){
    const vertices=new Float32Array(rings.length*(segments+1)*9);
    const indices=new Uint16Array((rings.length-1)*segments*6);
    const walls=parts.squareForm!=null?15:(parts.squarePanels||0);
    let p=0,k=0;
    for(let j=0;j<rings.length;j++){
      const [radius,y,v,zone]=rings[j];
      const prev=rings[Math.max(0,j-1)], next=rings[Math.min(rings.length-1,j+1)];
      const dr=next[0]-prev[0],dy=next[1]-prev[1],len=Math.hypot(dr,dy)||1;
      for(let i=0;i<=segments;i++){
        const u=i/segments, angle=u*TAU, sx=Math.sin(angle),cz=Math.cos(angle);
        // Blend at the corners while only some of the four walls are in place.
        const sector=u*4,side=Math.floor(sector+.5)%4;
        const offset=sector-Math.floor(sector+.5);
        const adjacent=(side+(offset>0?1:3))%4;
        const blend=Math.max(0,(Math.abs(offset)-.30)*2.5);
        const formed=((walls>>side)&1)*(1-blend)+((walls>>adjacent)&1)*blend;
        const square=(parts.assembling?1:formed)*Math.min(1,Math.max(0,(.95-v)*12));
        const leaf=parts.leafForm?Math.min(1,Math.max(0,v)):0;
        const squareRadius=square?Math.pow(Math.pow(Math.abs(sx),14)+Math.pow(Math.abs(cz),14),-1/14):1;
        const lateral=1+square*(squareRadius-1)+leaf*.075*Math.cos(7*angle);
        const r=radius*lateral*(1+(imperfect?.0028*Math.sin(3*angle+v*2.8)+.0012*Math.cos(7*angle-v):0));
        const h=y*(1+leaf*.065*Math.cos(7*angle))+(imperfect?.0016*Math.sin(4*angle+v)*Math.min(1,r*4)*Math.min(1,y/.09):0);
        const faceX=square?sx*(1-square)+square*Math.sign(sx)*Math.abs(sx)**13:sx;
        const faceZ=square?cz*(1-square)+square*Math.sign(cz)*Math.abs(cz)**13:cz;
        const faceLen=Math.hypot(faceX,faceZ)||1;
        const panelHeight=parts.assembling?Math.min(h,.035)+Math.max(0,h-.035)*Math.min(1,Math.max(0,(formed-.48)*25)):h;
        vertices.set([r*sx,panelHeight,r*cz,dy*faceX/(faceLen*len),-dr/len,dy*faceZ/(faceLen*len),u,v,zone],p);p+=9;
        if(j<rings.length-1 && i<segments){
          const a=j*(segments+1)+i,b=a+segments+1;
          indices.set([a,a+1,b,a+1,b+1,b],k);k+=6;
        }
      }
    }
    return {vertices,indices};
  }
  function pigmentMap(marks,samples,designs){
    const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=512;
    const ctx=canvas.getContext('2d');
    function leaf(x,y,x2,y2,w){
      ctx.save();ctx.translate(x,y);const d=Math.hypot(x2-x,y2-y);
      ctx.rotate(Math.atan2(y2-y,x2-x));
      ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(d*.4,-w,d*.75,-w*.72,d,0);
      ctx.bezierCurveTo(d*.55,w*.72,d*.22,w*.33,0,0);
      const gradient=ctx.createLinearGradient(0,0,d,0);
      gradient.addColorStop(0,'rgba(35,65,110,.76)');gradient.addColorStop(.45,'rgba(24,53,100,.98)');gradient.addColorStop(1,'rgba(53,84,122,.72)');
      ctx.fillStyle=gradient;ctx.fill();
      ctx.beginPath();ctx.moveTo(2,0);ctx.quadraticCurveTo(d*.52,-w*.18,d*.78,-w*.13);
      ctx.lineWidth=1.1;ctx.strokeStyle='rgba(255,255,255,.38)';ctx.globalCompositeOperation='destination-out';ctx.stroke();ctx.restore();
    }
    for(const mark of marks)for(const seam of [-1,0,1]){
      ctx.save();ctx.translate((mark.u+seam)*2048,(1-mark.v)*512);
      ctx.strokeStyle='rgba(26,57,105,.88)';ctx.lineWidth=3;ctx.lineCap='round';
      if(designs?.[mark.kind]){
        ctx.lineWidth=3;
        for(const stroke of designs[mark.kind]){
          ctx.beginPath();
          stroke.forEach(([x,y],i)=>{const px=(x-.5)*200,py=(y-.5)*110;if(!i)ctx.moveTo(px,py);ctx.lineTo(px+.01,py);});
          ctx.stroke();
        }
      }else if(window.collectionTools?.[mark.kind]?.draw){
        window.collectionTools[mark.kind].draw(ctx,mark);
      }else if(mark.kind==='rimline'){
        for(const offset of [-3,3]){ctx.beginPath();ctx.moveTo(-104,offset);ctx.lineTo(104,offset);ctx.stroke();}
      }else if(mark.kind==='landscape' && samples.landscape){
        const image=samples.landscape;
        for(let j=0;j<5;j++){ctx.save();ctx.translate(-1280+j*512,0);
          if(j%2){ctx.translate(512,0);ctx.scale(-1,1);}
          ctx.drawImage(image,0,-192,512,384);ctx.restore();}
      }else if(mark.kind==='bamboo'){
        ctx.strokeStyle='#ff1600';ctx.fillStyle='#ff1600';ctx.lineWidth=3;
        for(let i=-1;i<=1;i++){
          ctx.save();ctx.rotate(i*.23);ctx.beginPath();ctx.moveTo(0,95);ctx.quadraticCurveTo(-15,8,8,-85);ctx.stroke();
          for(let j=0;j<6;j++){ctx.save();ctx.translate(0,50-j*20);ctx.rotate(j%2?.72:-.72);
            ctx.beginPath();ctx.ellipse(0,-13,4,18,0,0,Math.PI*2);ctx.fill();ctx.restore();}
          ctx.restore();}
      }else if(samples[mark.kind] && mark.kind!=='inside'){
        const height=mark.kind==='border'?138:300, sample=samples[mark.kind];
        const segment=Math.floor(((mark.u+1)%1)*10+.00001)%10;
        ctx.drawImage(sample,segment*sample.width/10,0,sample.width/10,sample.height,-103,-height/2,206,height);
      }else if(mark.kind==='footlines'){
        for(const y of [-5,0,5]){ctx.beginPath();ctx.moveTo(-104,y);ctx.lineTo(104,y);ctx.stroke();}
      }else if(mark.kind==='lotus'){
        ctx.beginPath();ctx.moveTo(-104,4);ctx.bezierCurveTo(-50,-32,53,36,104,4);ctx.stroke();
        leaf(29,12,75,-19,12);leaf(-29,-3,-79,20,10);
        for(let j=-2;j<=2;j++){ctx.save();ctx.rotate(j*.33);leaf(0,8,0,-27+Math.abs(j)*3,9);ctx.restore();}
      }else if(mark.kind==='leaf'){
        ctx.beginPath();ctx.moveTo(-101,6);ctx.bezierCurveTo(-29,9,39,-14,104,1);ctx.stroke();
        leaf(-88,7,-37,-44,14);leaf(-53,4,-8,44,13);leaf(-19,-1,27,-46,15);
        leaf(18,-4,69,31,13);leaf(48,-5,96,-41,13);
      }else if(mark.kind==='petal'){
        for(let i=0;i<5;i++){ctx.save();ctx.rotate(i*TAU/5);leaf(0,-3,4,-32,12);ctx.restore();}
        ctx.beginPath();ctx.arc(0,0,4,0,TAU);ctx.fillStyle='#123565';ctx.fill();
      }else {
        for(let i=0;i<3;i++){
          ctx.beginPath();ctx.moveTo(-61,i*7-6);ctx.bezierCurveTo(-32,-40+i*7,-20,19+i*7,1,i*7-3);
          ctx.bezierCurveTo(29,-37+i*7,36,20+i*7,62,i*7-9);ctx.stroke();
        }
      }ctx.restore();
    }
    return canvas;
  }
  class PotteryRenderer {
    constructor(canvas){
      this.canvas=canvas;
      const gl=this.gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
      if(!gl)throw Error('WebGL unavailable');
      this.surfaceProgram=program(gl,vertex,fragment);
      this.locations={};
      for(const name of ['elevation','scale','turn','offset','grain','ink','scene','reliefMap','wet','glaze','wheel','contact','kiln','heat','bodyType','whiteCover','touchHeight','innerInk','innerScale','carving','greenGlaze','slipGround','oilCoat','junCoat','oliveCoat','dipped','insideCuts','mineral','dryBody','firedBody','fired','polish','cobalt','sag','vesselHeight'])
        this.locations[name]=gl.getUniformLocation(this.surfaceProgram,name);
      this.attributes=Object.fromEntries(['pos','normal','uv','zone'].map(n=>[n,gl.getAttribLocation(this.surfaceProgram,n)]));
      this.backProgram=program(gl,`
        attribute vec2 pos;
        varying vec2 st;
        void main(){st=pos*.5+.5;gl_Position=vec4(pos,1.,1.);}`,`
        precision mediump float;
        varying vec2 st;
        uniform vec2 crop;
        uniform sampler2D plate;
        uniform float kiln, heat, exhibit;
        void main(){
          if(exhibit>.5){
            float light=clamp(1.-length((st-vec2(.37,.68))*vec2(.83,.70)),0.,1.);
            vec3 paper=mix(vec3(.746,.687,.581),vec3(.955,.931,.865),light);
            float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
            gl_FragColor=vec4(paper+(grain-.5)*.009,1.);return;
          }
          vec3 col=texture2D(plate,(st-.5)*crop+.5).rgb;
          if(kiln>.5)col=col*(.60+heat*.40)+vec3(.19,.052,.008)*heat;
          gl_FragColor=vec4(col*(1.-.11*dot(st-.5,st-.5)),1.);
        }`);
      this.backKiln=gl.getUniformLocation(this.backProgram,'kiln');
      this.backExhibit=gl.getUniformLocation(this.backProgram,'exhibit');
      this.backHeat=gl.getUniformLocation(this.backProgram,'heat');
      this.backgrounds={};
      this.backPosition=gl.getAttribLocation(this.backProgram,'pos');
      this.backCrop=gl.getUniformLocation(this.backProgram,'crop');
      this.backSampler=gl.getUniformLocation(this.backProgram,'plate');
      this.backBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.backBuffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      this.grain=this.texture(false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,materialGrain());gl.generateMipmap(gl.TEXTURE_2D);
      this.mineral=this.texture(false);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]));gl.generateMipmap(gl.TEXTURE_2D);
      const mineral=new Image();
      mineral.onload=()=>{
        gl.bindTexture(gl.TEXTURE_2D,this.mineral);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,mineral);gl.generateMipmap(gl.TEXTURE_2D);
        if(this.state)this.draw(this.state);
      };
      mineral.src=window.MUSEUM_SURFACES.mineral;
      this.samples={};
      this.innerInk=this.texture(true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
      for(const [kind,src] of Object.entries({...window.MUSEUM_PIGMENT,...window.STUDY_INKS,lotus:window.MUSEUM_SURFACES.lotus,border:window.MUSEUM_SURFACES.border})){
        const sample=new Image();
        sample.onload=()=>{
          this.samples[kind]=sample;
          if(kind==='inside'){
            gl.bindTexture(gl.TEXTURE_2D,this.innerInk);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
            gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sample);
          }
          this.marksKey=null;if(this.state)this.draw(this.state);
        };
        sample.src=src;
      }
      this.carving=this.texture(false);this.ink=this.texture(false);
      this.plate=this.texture(true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([138,118,96,255]));
      this.plateAspect=4/3;
      this.cup={vbo:gl.createBuffer(),ibo:gl.createBuffer()};
      this.wheel=this.upload(mesh([
        [.001,-.223,0,0],[1.25,-.223,0,0],[1.31,-.207,0,0],[1.32,-.176,0,0],
        [1.32,-.155,0,0],[1.50,-.143,0,0],[1.516,-.127,0,0],[1.524,-.059,0,0],
        [1.522,-.028,0,0],[1.51,-.014,0,0],[1.487,-.005,0,0],[1.35,-.004,0,0],
        [.001,-.004,0,0]
      ],144));
      this.shadow=this.upload(mesh([[.001,-.226,0,0],[1.98,-.226,0,0]],80));
      this.relief=this.texture(false);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]));gl.generateMipmap(gl.TEXTURE_2D);
      const reliefImage=new Image();
      reliefImage.onload=()=>{
        gl.bindTexture(gl.TEXTURE_2D,this.relief);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,reliefImage);gl.generateMipmap(gl.TEXTURE_2D);
        if(this.state)this.draw(this.state);
      };
      if(window.POTTERY_RELIEF)reliefImage.src=window.POTTERY_RELIEF;
      const image=new Image();
      image.onload=()=>{
        this.plateAspect=image.width/image.height;
        gl.bindTexture(gl.TEXTURE_2D,this.plate);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
        if(this.state)this.draw(this.state);
      };
      if(window.POTTERY_PLATE)image.src=window.POTTERY_PLATE;
      for(const [stage,src] of Object.entries(window.POTTERY_SCENES||{})){
        const photo=new Image();
        photo.onload=()=>{
          const texture=this.texture(true);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo);
          this.backgrounds[stage]={texture,aspect:photo.width/photo.height};
          if(this.state?.stage===stage)this.draw(this.state);
        };
        photo.src=src;
      }
    }
    texture(clamped){
      const gl=this.gl, t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
      for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,clamped?gl.CLAMP_TO_EDGE:gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,clamped?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);
      return t;
    }
    upload(data,out){
      const gl=this.gl;
      out=out||{vbo:gl.createBuffer(),ibo:gl.createBuffer()};
      gl.bindBuffer(gl.ARRAY_BUFFER,out.vbo);gl.bufferData(gl.ARRAY_BUFFER,data.vertices,gl.DYNAMIC_DRAW);
      if(out.count!==data.indices.length){
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,out.ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,data.indices,gl.STATIC_DRAW);
      }
      out.count=data.indices.length;return out;
    }
    drawMesh(model){
      const gl=this.gl, a=this.attributes;
      gl.bindBuffer(gl.ARRAY_BUFFER,model.vbo);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,model.ibo);
      for(const [loc,size,offset] of [[a.pos,3,0],[a.normal,3,12],[a.uv,2,24],[a.zone,1,32]]){
        gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,36,offset);
      }
      gl.drawElements(gl.TRIANGLES,model.count,gl.UNSIGNED_SHORT,0);
    }
    draw(state){
      this.state=state;
      const gl=this.gl, canvas=this.canvas, box=canvas.getBoundingClientRect();
      const dpr=Math.min(window.devicePixelRatio||1,1.5,1600/Math.max(1,box.width));
      const w=Math.max(1,Math.round(box.width*dpr)),h=Math.max(1,Math.round(box.height*dpr));
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      const assembling=state.stage==='shape' && state.forming==='slab' && state.parts?.squareForm==null;
      const profileKey=[assembling,!!state.parts?.leafForm,state.parts?.squareForm!=null?15:(state.parts?.squarePanels||0),state.artifact||'cup'].join(':')+':'+state.height+':'+state.profile.join(',')+':'+(state.rimThickness??'');
      if(this.profileKey!==profileKey){
        this.rings=cupRings(state.profile,state.height,state.artifact,state.rimThickness);
        this.upload(mesh(this.rings,SEGMENTS,true,assembling?{...state.parts,assembling:true}:state.parts),this.cup);
        this.profileKey=profileKey;
      }
      const fittingsKey=profileKey+JSON.stringify(state.parts||{});
      if(this.fittingsKey!==fittingsKey){
        for(const piece of this.fittings||[]){gl.deleteBuffer(piece.vbo);gl.deleteBuffer(piece.ibo);}
        this.fittings=window.replicaParts(state,t=>profileRadius(state.profile,t),mesh).map(data=>this.upload(data));
        this.fittingsKey=fittingsKey;
      }
      const marksKey=JSON.stringify([state.marks,state.designs]);
      if(this.marksKey!==marksKey){
        this.marksKey=marksKey;
        gl.bindTexture(gl.TEXTURE_2D,this.ink);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pigmentMap(state.marks.filter(m=>window.collectionTools[m.kind]?.layer!=='carving'),this.samples,state.designs));
        gl.generateMipmap(gl.TEXTURE_2D);
      }
      const cuts=state.marks.filter(m=>window.collectionTools[m.kind]?.layer==='carving');
      const cutKey=JSON.stringify(cuts);
      if(this.cutKey!==cutKey){
        this.cutKey=cutKey;gl.bindTexture(gl.TEXTURE_2D,this.carving);
        if(cuts.length)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pigmentMap(cuts,this.samples));
        else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
        gl.generateMipmap(gl.TEXTURE_2D);
      }
      const kiln=state.stage==='fire';
      const heat=kiln?Math.sin(Math.PI*state.firing)*(.92+.08*Math.sin(state.firing*45)):0;
      const separateRoom=kiln||state.stage==='pattern';
      const backdrop=this.backgrounds[state.stage]||{texture:this.plate,aspect:this.plateAspect};
      this.factor=Math.min(w*.325,h*.376)*(kiln ? .82 : 1);
      if(state.artifact)this.factor=Math.min(this.factor,h*(state.artifact==='dehua'?.64:.56)/(1.32*state.height*(state.parts?.jarCap?1.17:state.parts?.lid?1.36:1)));
      this.originY=h*(state.artifact==='dehua' ? .83 : .713);
      const exhibit=state.stage==='finished';
      gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(this.backProgram);
      for(const loc of Object.values(this.attributes))gl.disableVertexAttribArray(loc);
      gl.bindBuffer(gl.ARRAY_BUFFER,this.backBuffer);gl.enableVertexAttribArray(this.backPosition);
      gl.vertexAttribPointer(this.backPosition,2,gl.FLOAT,false,0,0);
      gl.uniform1f(this.backExhibit,Number(exhibit));gl.uniform1f(this.backKiln,Number(kiln));gl.uniform1f(this.backHeat,heat);
      gl.uniform2f(this.backCrop,Math.min(1,(w/h)/backdrop.aspect),Math.min(1,backdrop.aspect/(w/h)));
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,backdrop.texture);
      gl.uniform1i(this.backSampler,0);if(!separateRoom && !state.galleryBackdrop)gl.drawArrays(gl.TRIANGLES,0,3);
      gl.disableVertexAttribArray(this.backPosition);
      gl.enable(gl.DEPTH_TEST);gl.useProgram(this.surfaceProgram);
      const u=this.locations;
      this.sinElevation=state.artifact && ['material','finished'].includes(state.stage) ? (window.replication.get(state.artifact)?.viewElevation??{yixing:.14,dehua:.085,lotus:.088,jar:.22,press:.14,scape:.10,leafcup:.48,flat:.15}[state.artifact]??SINE) : state.stage==='shape' ? (window.replication.get(state.artifact)?.viewElevation??(state.artifact==='lotus'?.088:SINE)) : SINE;
      if(exhibit && Number.isFinite(state.viewPitch))this.sinElevation=Math.sin(state.viewPitch);
      this.cosElevation=Math.sqrt(1-this.sinElevation*this.sinElevation);
      if(exhibit){
        const tall=1.32*state.height*(state.parts?.lid?1.38:state.parts?.jarCap?1.19:1);
        const radius=Math.max(...state.profile)*(state.parts?.spout!=null||state.parts?.shortSpout!=null||state.parts?.handle!=null?1.84:state.parts?.squareForm!=null?1.38:1.08);
        const vertical=tall*this.cosElevation+2*radius*Math.abs(this.sinElevation);
        this.factor=Math.min(w*.43/radius,h*.73/Math.max(.1,vertical),h*1.04);
        this.originY=h*.50+this.factor*tall*.5*this.cosElevation;
      }
      gl.uniform2f(u.elevation,this.sinElevation,this.cosElevation);
      const recipe=window.craft.combination(state),clay=recipe.clay;
      gl.uniform1f(u.touchHeight,state.stage==='shape' ? (this.touchHeight??-1) : -1);
      gl.uniform1f(u.bodyType,clay==='purple'?1:clay==='dehua'?2:0);gl.uniform1f(u.kiln,Number(kiln));gl.uniform1f(u.heat,heat);
      gl.uniform2f(u.scale,2*this.factor/w,2*this.factor/h);gl.uniform1f(u.offset,1-2*this.originY/h);
      gl.uniform1f(u.wet,state.stage==='shape'||state.samplePhase===0?1:0);
      const progress=state.samplePhase<2?0:state.stage==='fire'?state.firing:['material','finished'].includes(state.stage)?1:0;
      const melt=Math.max(0,Math.min(1,(progress-.40)/.48));
      const coat=melt*melt*(3-2*melt);
      const outcome=state.kilnResult,under=outcome?.kind==='under';
      gl.uniform3fv(u.dryBody,recipe.dry);gl.uniform3fv(u.firedBody,under?recipe.dry:recipe.fired);
      gl.uniform1f(u.vesselHeight,1.32*state.height);gl.uniform1f(u.sag,0);
      gl.uniform1f(u.fired,progress);gl.uniform1f(u.polish,under?0:recipe.polish);
      gl.uniform1f(u.glaze,recipe.gloss*coat);gl.uniform1f(u.whiteCover,recipe.white?coat:0);
      gl.uniform1f(u.oliveCoat,recipe.coat==='olive'?coat:0);
      gl.uniform1f(u.oilCoat,recipe.coat==='oil'?coat:0);
      gl.uniform1f(u.junCoat,recipe.coat==='jun'?coat:0);
      gl.uniform1f(u.insideCuts,Number(cuts.some(m=>m.kind==='chrysanthemum')));
      gl.uniform1f(u.dipped,Number(state.stage!=='shape' && (state.parts?.junDip!=null || state.parts?.oilDip!=null)));
      gl.uniform1f(u.greenGlaze,recipe.celadon?coat:0);
      gl.uniform1f(u.slipGround,Number(recipe.slip && state.stage!=='shape'));
      gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,this.carving);gl.uniform1i(u.carving,6);
      gl.uniform1f(u.cobalt,recipe.clear?coat:0);
      gl.uniform1f(u.contact,state.profile[0]*.83);
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.grain);gl.uniform1i(u.grain,0);
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.ink);gl.uniform1i(u.ink,1);
      gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,backdrop.texture);gl.uniform1i(u.scene,2);
      gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,this.relief);gl.uniform1i(u.reliefMap,3);
      gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,this.innerInk);gl.uniform1i(u.innerInk,4);
      gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,this.mineral);gl.uniform1i(u.mineral,5);
      gl.uniform1f(u.innerScale,state.parts?.inside ? state.profile.at(-1) : 0);
      gl.uniform1f(u.turn,0);gl.uniform1f(u.wheel,2);
      gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      if(!exhibit)this.drawMesh(this.shadow);gl.disable(gl.BLEND);
      if(!kiln && !exhibit){
        gl.uniform1f(u.turn,state.stage==='shape'?state.rotation:0);
        gl.uniform1f(u.wheel,1);this.drawMesh(this.wheel);
      }
      gl.uniform1f(u.sag,(outcome?.sag||0)*coat);
      gl.uniform1f(u.turn,state.rotation||0);gl.uniform1f(u.wheel,0);this.drawMesh(this.cup);for(const piece of this.fittings)this.drawMesh(piece);
    }
    insideMouth(clientX,clientY){
      const b=this.canvas.getBoundingClientRect(),s=this.state;
      const x=(clientX-b.left-b.width/2)*this.canvas.width/b.width/this.factor;
      const y=(this.originY-(clientY-b.top)*this.canvas.height/b.height)/this.factor;
      const rim=s.profile.at(-1),radius=rim-window.rimTools.thickness(rim,s.artifact,s.rimThickness);
      return x*x+Math.pow((y-1.32*s.height*this.cosElevation)/this.sinElevation,2)<radius*radius;
    }
    pick(clientX,clientY){
      if(!this.state)return null;
      const rect=this.canvas.getBoundingClientRect(), w=this.canvas.width,h=this.canvas.height;
      const x=((clientX-rect.left)/rect.width-.5)*w/this.factor;
      const y=(this.originY-(clientY-rect.top)/rect.height*h)/this.factor;
      // Intersect the projected rows with the near (and, near a silhouette, far) side.
      let best=null, depth=-Infinity;
      for(let i=1;i<this.rings.length;i++){
        const a=this.rings[i-1],b=this.rings[i];
        const footPick=this.state.stage==='shape'||(this.state.artifact==='lotus' && this.state.stage==='pattern');
        if(a[3]>1||b[3]>1||(!footPick&&(a[3]!==1||b[3]!==1)))continue;
        for(const sign of [1,-1]){
          if(Math.abs(x)>Math.max(a[0],b[0]))continue;
          const z0=sign*Math.sqrt(Math.max(0,a[0]*a[0]-x*x));
          const z1=sign*Math.sqrt(Math.max(0,b[0]*b[0]-x*x));
          const y0=a[1]*this.cosElevation-z0*this.sinElevation,y1=b[1]*this.cosElevation-z1*this.sinElevation;
          const t=(y-y0)/(y1-y0);
          if(!(t>=0&&t<=1))continue;
          const z=z0+(z1-z0)*t;
          // The opposite wall is occluded by the interior or by the near wall.
          if(sign<0)continue;
          const d=z*this.cosElevation+(a[1]+(b[1]-a[1])*t)*this.sinElevation;
          if(d<=depth)continue;
          depth=d;
          best={u:((Math.atan2(x,z)-this.state.rotation)/TAU%1+1)%1,v:a[2]+(b[2]-a[2])*t};
        }
      }
      return best;
    }
  }
  window.PotteryRenderer=PotteryRenderer;
})();
