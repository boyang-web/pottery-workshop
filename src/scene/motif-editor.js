// A stamp is a set of normalized pen strokes. It can be drawn, exchanged as JSON, and saved with a work.
window.motifEditor = function(onApply,initial) {
  const box=document.createElement('section'), pad=document.createElement('canvas');
  pad.width=400;pad.height=240;pad.className='drawingPad';
  const ctx=pad.getContext('2d'), note=document.createElement('p');
  let strokes=structuredClone(initial||[]),active=null;
  function draw(){
    ctx.clearRect(0,0,400,240);ctx.strokeStyle='#254778';ctx.lineWidth=4;ctx.lineCap=ctx.lineJoin='round';
    for(const stroke of strokes){
      ctx.beginPath();for(const [i,[x,y]] of stroke.entries()){if(!i)ctx.moveTo(x*400,y*240);ctx.lineTo(x*400+.01,y*240);}
      ctx.stroke();
    }
  }
  function point(e){const b=pad.getBoundingClientRect();return [Math.max(0,Math.min(1,(e.clientX-b.left)/b.width)),Math.max(0,Math.min(1,(e.clientY-b.top)/b.height))].map(n=>+n.toFixed(3));}
  pad.onpointerdown=e=>{if(active||strokes.length>=64)return;active=[point(e)];strokes.push(active);pad.setPointerCapture(e.pointerId);draw();};
  pad.onpointermove=e=>{if(active&&active.length<256){active.push(point(e));draw();}};
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=()=>{active=null;};
  const btn=(name,fn)=>{const b=document.createElement('button');b.className='ringMode';b.textContent=name;b.onclick=fn;return b;};
  const file=document.createElement('input');file.type='file';file.accept='.json';file.hidden=true;
  file.onchange=async()=>{
    try{const f=file.files[0];if(!f)return;if(f.size>512000)throw Error();
      const data=JSON.parse(await f.text()),s=data.strokes;
      if(data.format!=='pottery-motif-v1'||!Array.isArray(s)||!s.length||s.length>64||!s.every(row=>Array.isArray(row)&&row.length>0&&row.length<=256&&row.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&n>=0&&n<=1))))throw Error();
      strokes=s;draw();note.textContent='纹样已导入。';
    }catch{note.textContent='请选择从此画板导出的有效纹样 JSON。';}file.value='';
  };
  box.append(pad,btn('撤一笔',()=>{strokes.pop();draw();}),btn('导入 JSON',()=>file.click()),btn('导出 JSON',()=>{
    if(!strokes.length)return;const url=URL.createObjectURL(new Blob([JSON.stringify({format:'pottery-motif-v1',strokes})],{type:'application/json'}));
    const link=document.createElement('a');link.href=url;link.download='自绘纹样.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }),btn('用这枚纹样',()=>{if(strokes.length)onApply(strokes);else note.textContent='请先落笔或导入一枚纹样。';}),file,note);
  draw();return box;
};
