// Presentation hooks only. Keep every original renderer, control and handler.
// Course-scoped CSS must not change Arabic study or native account/payment UI.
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
