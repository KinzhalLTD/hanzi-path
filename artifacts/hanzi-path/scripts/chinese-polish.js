// Presentation hooks only. Keep every original renderer, control and handler.
// Course-scoped CSS must not change Arabic study or native account/payment UI.

// A few imported English glosses were split on the comma inside their brackets,
// e.g. "particle ('s" + "of)". Rejoin them in memory so every screen shows the
// whole gloss. The packaged dataset itself stays byte-identical to the release.
(function hpRejoinSplitGlosses(){
  const open=text=>(text.match(/\(/g)||[]).length-(text.match(/\)/g)||[]).length;
  const words=typeof W!=='undefined'&&Array.isArray(W)?W:[];
  for(const word of words){
    if(!Array.isArray(word.en)||word.en.length<2)continue;
    const parts=[];
    for(const part of word.en){
      const last=parts.length-1;
      if(last>=0&&open(parts[last])>0)parts[last]+=', '+part;
      else parts.push(part);
    }
    if(parts.length!==word.en.length)word.en=parts;
  }
})();
for(const name of ['home','me','level','dict','culture','games','writehub','review','word']){
  const original=SCREENS[name];
  if(typeof original!=='function')continue;
  SCREENS[name]=function(main,...args){
    const result=original.call(this,main,...args);
    if(S.course==='zh'){
      main.classList.add('hp-zh-screen','hp-zh-'+name);
      if(name==='home'){
        // Learning comes before the seasonal discovery card. Move the real
        // node (and its listener), keeping visual and screen-reader order equal.
        const practice=main.querySelector('.hp-practice');
        const seasonal=main.querySelector('#fban');
        if(practice&&seasonal)practice.after(seasonal);
      }
    }
    return result;
  };
}
