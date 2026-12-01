// Text is shaped by the browser using the bundled OFL Arabic font. Never draw
// isolated Arabic letters. No network fonts, generation service or signatures.
async function hpArCertificateCanvas(item,name,{sample=false,learner='local'}={}){
  if(document.fonts){
    await document.fonts.load('700 64px "Noto Naskh Arabic"');
    await document.fonts.ready;
  }
  const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=1131;
  const x=canvas.getContext('2d');if(!x)throw Error('certificate-canvas-unavailable');
  const ar='"Noto Naskh Arabic","Geeza Pro",serif';
  const ui='"PingFang SC","Noto Sans CJK SC","Noto Sans SC",sans-serif';
  x.fillStyle='#fbf4e6';x.fillRect(0,0,1600,1131);
  x.strokeStyle='#c49a4b';x.lineWidth=5;x.strokeRect(38,38,1524,1055);
  x.lineWidth=1;x.strokeRect(54,54,1492,1023);
  const line=(text,y,size,color,font=ar,max=1300)=>{
    x.direction=font===ar?'rtl':'ltr';x.textAlign='center';x.fillStyle=color;
    let n=size;x.font=`600 ${n}px ${font}`;
    while(x.measureText(text).width>max&&n>26){n-=2;x.font=`600 ${n}px ${font}`;}
    x.fillText(text,800,y,max);
  };
  for(const [cx,cy] of [[90,90],[1510,90],[90,1041],[1510,1041]]){
    x.save();x.translate(cx,cy);x.rotate(Math.PI/4);
    x.strokeStyle='#a32b25';x.lineWidth=2;x.strokeRect(-14,-14,28,28);x.restore();
  }
  line('H A N Z I   P A T H',124,25,'#79342b',ui);
  line('شهادة إنجاز في تعلّم العربية',232,76,'#842820');
  line('阿拉伯语学习成就证书',289,30,'#665541',ui);
  x.strokeStyle='#c49a4b';x.beginPath();x.moveTo(620,324);x.lineTo(980,324);x.stroke();
  line('تُمنح هذه الشهادة إلى',390,32,'#6e604d');
  line(name||'اسم المتعلّم',493,78,'#271d18',/[\u0600-\u06ff]/.test(name||'')||!name?ar:ui,1230);
  line('تقديرًا لإنجاز التعلّم التالي داخل التطبيق',569,30,'#6e604d');
  line(item.ar,658,52,'#842820');
  line(item.zh,713,30,'#3d3328',ui);
  line(`${item.current} / ${item.total}`,762,26,'#6e604d',ui);
  x.strokeStyle='#d9c49e';x.beginPath();x.moveTo(150,825);x.lineTo(1450,825);x.stroke();
  const date=item.issuedAt?new Date(item.issuedAt).toLocaleDateString('ar-SA-u-ca-gregory-nu-latn',{year:'numeric',month:'long',day:'numeric'}):'—';
  line('تاريخ الإصدار: '+date,882,28,'#3d3328');
  line('مرجع محلي: '+hpArCertificateReference(item,learner),926,26,'#665541');
  line('Kinzhal LTD Co.  ·  Hanzi Path',980,26,'#842820',ui);
  line('شهادة إنجاز داخل التطبيق، وليست اعتمادًا أكاديميًا أو شهادة كفاءة لغوية.',1020,24,'#665541');
  line('应用内学习成就记录，非语言能力认证。',1053,20,'#665541',ui);
  if(sample){
    x.save();x.translate(800,590);x.rotate(-.28);x.globalAlpha=.15;
    x.direction='rtl';x.textAlign='center';x.font=`700 160px ${ar}`;x.fillStyle='#842820';
    x.fillText('نموذج · 预览',0,0);x.restore();
  }
  return canvas;
}
