// Rasterise once, then compare pointer segments with the glyph's real outline.
// No handwriting image or pointer coordinates are persisted or uploaded.
function hpArTraceHit(points,hits,a,b,radius){
  let covered=0;const dx=b.x-a.x,dy=b.y-a.y,length=dx*dx+dy*dy;
  for(let i=0;i<points.length;i++){
    if(!hits[i]){
      const p=points[i],t=length?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/length)):0;
      if((p.x-a.x-t*dx)**2+(p.y-a.y-t*dy)**2<=radius*radius)hits[i]=1;
    }
    covered+=hits[i];
  }
  return points.length?covered/points.length:0;
}
async function hpArTrace(canvas,letter,onPass){
  const status=canvas.parentElement.parentElement.querySelector('#hp-ar-trace-status');
  const counter=canvas.parentElement.parentElement.querySelector('#hp-ar-trace-coverage');
  let disposed=false,busy=false,drag=null,points=[],hits,base,coverage=0;
  const setStatus=value=>{if(!disposed&&canvas.isConnected)status.textContent=value;};
  try{
    const loaded=await document.fonts.load('170px "Noto Naskh Arabic"',letter.isolated);
    // Match the actual bundled family; do not silently score a fallback glyph.
    if(!loaded.length)throw Error('Bundled Arabic font unavailable');
    if(!canvas.isConnected)return {destroy(){}};
    const dpr=Math.min(window.devicePixelRatio||1,2),size=Math.round(canvas.getBoundingClientRect().width||280);
    canvas.width=canvas.height=Math.round(size*dpr);
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    if(!ctx)throw Error('Canvas unavailable');
    const family='"Noto Naskh Arabic"';
    ctx.font=`${Math.round(canvas.width*.68)}px ${family}`;ctx.textAlign='center';ctx.fillStyle='#888';
    const metrics=ctx.measureText(letter.isolated);
    ctx.fillText(letter.isolated,canvas.width/2,(canvas.height+metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2);
    base=ctx.getImageData(0,0,canvas.width,canvas.height);
    const alpha=(x,y)=>base.data[(y*canvas.width+x)*4+3];
    for(let y=2;y<canvas.height-2;y+=2)for(let x=2;x<canvas.width-2;x+=2){
      if(alpha(x,y)>90&&[alpha(x-2,y),alpha(x+2,y),alpha(x,y-2),alpha(x,y+2)].some(v=>v<90))points.push({x,y});
    }
    if(points.length<8)throw Error('No traceable outline');
    hits=new Uint8Array(points.length);
    ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=12*dpr;ctx.strokeStyle='#d7a64b';
    canvas.style.touchAction='none';
    const loc=e=>{const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};};
    const draw=async e=>{
      if(disposed||busy||!drag||drag.id!==e.pointerId)return;
      e.preventDefault();const p=loc(e);
      ctx.beginPath();ctx.moveTo(drag.p.x,drag.p.y);ctx.lineTo(p.x,p.y);ctx.stroke();
      coverage=hpArTraceHit(points,hits,drag.p,p,9*dpr);drag.p=p;
      if(counter)counter.textContent=Math.round(coverage*100)+'%';
      setStatus(tx('تغطية المسار: ','Outline covered: ','轮廓覆盖：')+Math.round(coverage*100)+'% · 70%');
      if(coverage>=.7){
        busy=true;drag=null;
        const ok=await onPass(coverage);
        setStatus(ok?tx('تم حفظ إتقان التتبع.','Tracing mastery saved.','描写达标，已保存。'):
          tx('لم يُحفظ بعد. تابع التتبع للمحاولة مجددًا.','Not saved. Continue tracing to retry.','尚未保存，继续描写以重试。'));
        busy=false;
      }
    };
    const down=e=>{if(busy||e.isPrimary===false)return;drag={id:e.pointerId,p:loc(e)};canvas.setPointerCapture(e.pointerId);void draw(e);};
    const up=e=>{if(drag?.id===e.pointerId){void draw(e);drag=null;}};
    canvas.addEventListener('pointerdown',down);
    canvas.addEventListener('pointermove',draw);
    canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
    return {reset(){if(busy)return;ctx.putImageData(base,0,0);hits.fill(0);coverage=0;if(counter)counter.textContent='0%';setStatus(tx('ارسم حتى تغطي 70% من المحيط.','Cover at least 70% of the outline.','请覆盖至少 70% 的字母轮廓。'));},
      destroy(){disposed=true;canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',draw);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',up);}};
  }catch{
    setStatus(tx('لوحة التتبع غير متاحة. يمكنك استخدام تمرين التعرّف، لكنه لا يمنح إتقان التتبع.',
      'Tracing is unavailable. Recognition practice is separate and does not award tracing mastery.',
      '描写区暂不可用。仍可进行识别练习，但不会计为描写达标。'));
    return {destroy(){}};
  }
}
if(typeof module!=='undefined'&&module.exports)module.exports={hpArTraceHit};
