/* Music and ambience controller for the Arabic course.
   The Chinese app starts its music on the first tap anywhere (musUnlock), also while the Arabic
   course is open, but only the Chinese top bar had the music chip. This adds the same controller
   to the Arabic course: a chip in its top bar and a row in Settings, in the three interface
   languages. It only calls the app's own player (musSetVol, ambStart, ambVol), so the choice is
   stored exactly as the Chinese music sheet stores it and applies to both courses. */
(function(g){
  'use strict';
  const T=(ar,en,zh)=>tx(ar,en,zh),E=v=>esc(String(v));
  const NOTE='<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>';
  const svg=on=>'<svg class="hp-ar-ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+NOTE+(on?'':'<path d="M4 4l16 16"/>')+'</svg>';
  const AMB_ZH={none:'无',rain:'瓦上雨声',stream:'山间溪流',wind:'大漠风声',temple:'寺院钟声',night:'夏夜'};
  function on(){try{return typeof musVol==='function'&&musVol()>0;}catch(e){return false;}}
  function amb(){return S.amb&&S.amb!=='none'?S.amb:'none';}
  function label(){return T('الموسيقى والأجواء','Music and ambience','音乐与环境音');}
  function state(){return on()?T('تعمل','On','开启'):T('متوقفة','Off','关闭');}
  function chip(){
    // a 40px touch target around a chip of the usual size, so the bar keeps its height
    return '<button type="button" class="hp-course-mus" data-hp-music aria-haspopup="dialog" aria-label="'+E(label()+' · '+state())+'" data-on="'+on()+'"><span class="hp-course-chip">'+svg(on())+'</span></button>';
  }
  function refresh(){
    $$('[data-hp-music]').forEach(b=>{b.dataset.on=String(on());b.setAttribute('aria-label',label()+' · '+state());b.firstElementChild.innerHTML=svg(on());});
    $$('[data-hp-action="music"] .hp-course-row-sub').forEach(x=>{x.textContent=state();});
  }
  function ambName(row){return S.lang==='zh'?(AMB_ZH[row[0]]||row[1]):(S.lang==='ar'?row[3]:row[2]);}
  function now(){
    try{
      const key=MUS.key||MUS.want||trackFor(route),song=SONGS[TRACKS[key].song];
      return S.lang==='zh'?song.zh:'<span lang="zh-Hans">'+E(song.zh)+'</span> · '+E(S.lang==='ar'?song.ar:song.en);
    }catch(e){return '';}
  }
  function open(){
    if(typeof sheet!=='function'||typeof musSetVol!=='function')return;
    const dir=S.lang==='ar'?'rtl':'ltr',lang=S.lang==='zh'?'zh-Hans':S.lang,list=typeof AMB_LIST==='undefined'?[]:AMB_LIST;
    sheet('<section class="hp-mus" dir="'+dir+'" lang="'+lang+'" role="dialog" aria-labelledby="hp-mus-title">'+
      '<div class="hp-mus-head"><h2 id="hp-mus-title">'+E(label())+'</h2><button type="button" class="hp-mus-close" id="hp-mus-close">'+E(T('إغلاق','Close','关闭'))+'</button></div>'+
      '<p class="hp-mus-now" id="hp-mus-now"></p>'+
      '<button type="button" class="hp-ar-btn hp-ar-primary hp-mus-toggle" id="hp-mus-toggle"></button>'+
      '<label class="hp-mus-row"><span>'+E(T('مستوى الموسيقى','Music volume','音乐音量'))+'</span><input type="range" id="hp-mus-vol" min="0" max="1" step=".05"></label>'+
      (list.length?'<p class="hp-mus-k" id="hp-mus-amb-k">'+E(T('الأجواء المحيطة','Ambience','环境音'))+'</p><div class="hp-mus-seg" role="group" aria-labelledby="hp-mus-amb-k">'+
        list.map(r=>'<button type="button" data-hp-amb="'+E(r[0])+'">'+E(ambName(r))+'</button>').join('')+'</div>'+
        '<label class="hp-mus-row"><span>'+E(T('مستوى الأجواء','Ambience volume','环境音音量'))+'</span><input type="range" id="hp-mus-av" min="0" max="1" step=".05"></label>':'')+
      '<p class="hp-mus-note">'+E(T('تُحفظ هذه الإعدادات للمقررين معًا.','These settings are kept for both courses.','这些设置对两门课程都有效。'))+'</p></section>',
    panel=>{
      const paint=()=>{
        const live=on();
        $('#hp-mus-toggle',panel).textContent=live?T('إيقاف الموسيقى','Stop the music','关闭音乐'):T('تشغيل الموسيقى','Play the music','播放音乐');
        $('#hp-mus-toggle',panel).setAttribute('aria-pressed',String(live));
        $('#hp-mus-vol',panel).value=String(musVol());
        const n=$('#hp-mus-now',panel),text=live?now():'';n.innerHTML=text?E(T('تُعزف الآن:','Now playing:','正在播放：'))+' '+text:E(T('الموسيقى متوقفة.','The music is off.','音乐已关闭。'));
        $$('[data-hp-amb]',panel).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hpAmb===amb())));
        const av=$('#hp-mus-av',panel);if(av){av.value=String(S.av??.5);av.disabled=amb()==='none';}
        refresh();
      };
      $('#hp-mus-close',panel).onclick=()=>closeSheet();
      $('#hp-mus-toggle',panel).onclick=()=>{musUnlock();musSetVol(on()?0:(S.mvLast||.6));paint();setTimeout(()=>{if(panel.isConnected)paint();},400);};
      $('#hp-mus-vol',panel).oninput=e=>{musUnlock();musSetVol(e.target.value);paint();};
      $$('[data-hp-amb]',panel).forEach(b=>b.onclick=()=>{musUnlock();ambStart(b.dataset.hpAmb);save();paint();});
      const av=$('#hp-mus-av',panel);if(av)av.oninput=e=>ambVol(e.target.value);
      paint();
    });
  }
  g.hpCourseMusicChip=chip;g.hpCourseMusicSheet=open;g.hpCourseMusicRefresh=refresh;g.hpCourseMusicState=state;g.hpCourseMusicLabel=label;
})(window);
