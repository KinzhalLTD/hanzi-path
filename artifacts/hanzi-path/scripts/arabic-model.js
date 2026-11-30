// Pure Arabic course rules. Root Chinese state is never an owner here.
function hpArIsDone(value){return value===true||value?.done===true;}
function hpArUnitAllowed(unit,verifiedPro){return !!unit&&(unit.index<=5||verifiedPro===true);}
function hpArLevel(xp){return {level:1+Math.floor(xp/100),levelProgress:xp%100,levelTarget:100};}
function hpArScore(first,total){const accuracy=total?first/total:0;return {accuracy,stars:accuracy>=.9?3:accuracy>=.7?2:1};}
function hpArOutcome(previous,score){
  const done=hpArIsDone(previous),oldStars=typeof previous==='object'?previous.stars||0:0;
  return {xp:done?Math.max(0,score.stars-oldStars)*5:20+Math.round(score.accuracy*10),
    coins:done?Math.max(0,score.stars-oldStars)*2:12,
    newBest:!done||score.accuracy>(previous?.accuracy||0),
    improvement:done&&previous?.accuracy>0?Math.max(0,Math.round((score.accuracy/previous.accuracy-1)*100)):0,
    replay:done};
}
function hpArReviewOutcome(previous,count,score){
  const outcome=hpArOutcome(previous,score),claimed=hpArIsDone(previous);
  return {...outcome,xp:claimed?0:Math.min(8,2+count),coins:claimed?0:Math.min(3,Math.ceil(count/3))};
}
function hpArAddRewards(progress,xp,coins,day){
  const before=hpArLevel(progress.xp).level;
  if(progress.day!==day){progress.day=day;progress.todayXP=0;}
  if(progress.lastActive!==day){progress.lastActive=day;progress.streak++;} // Retained active-day count, not a punitive streak reset.
  progress.xp+=xp;progress.todayXP+=xp;
  const levelBonus=(hpArLevel(progress.xp).level-before)*5;
  progress.coins+=coins+levelBonus;
  return coins+levelBonus;
}
function hpArDueWords(data,progress,now=Date.now()){
  return data.words.filter(word=>progress.srs[word.id]&&progress.srs[word.id].d<=now);
}
function hpArHarakaQuestion(word){
  const marks=[...word.ar].map((mark,index)=>({mark,index})).filter(x=>'َُِ'.includes(x.mark));
  const picked=marks[0];
  return picked?{text:word.ar.slice(0,picked.index)+'◌'+word.ar.slice(picked.index+1),answer:picked.mark}:null;
}
if(typeof module!=='undefined'&&module.exports)module.exports={
  hpArIsDone,hpArUnitAllowed,hpArLevel,hpArScore,hpArOutcome,hpArReviewOutcome,hpArAddRewards,hpArDueWords,hpArHarakaQuestion,
};
