// Legacy Chinese progress stays at its original keys. Never move/rekey it or
// infer an Arabic course from an existing user's Chinese interface preference.
function hpNewArabicProgress() {
  return { xp:0, coins:0, todayXP:0, streak:0, lessons:0, goal:50,
    lastActive:null, day:null, srs:{}, units:{}, letters:{}, grammar:{},
    certificates:[], achievements:{}, quests:{}, wrong:{} };
}
function hpNormalizeCourseState(value) {
  const course=value.course===undefined?'zh':value.course;
  if(!['zh','ar'].includes(course)) throw new Error('Invalid course selection');
  const plain=v=>v&&typeof v==='object'&&!Array.isArray(v)
    &&!['__proto__','constructor','prototype'].some(k=>Object.prototype.hasOwnProperty.call(v,k));
  if(value.courseProgress!==undefined&&!plain(value.courseProgress)) throw new Error('Invalid course progress');
  if(value.courseProgress&&Object.keys(value.courseProgress).some(k=>k!=='ar')) throw new Error('Unknown course progress');
  const supplied=value.courseProgress?.ar;
  if(supplied!==undefined&&!plain(supplied)) throw new Error('Invalid Arabic progress');
  const ar={...hpNewArabicProgress(),...supplied};
  const allowed=Object.keys(hpNewArabicProgress());
  if(Object.keys(ar).some(k=>!allowed.includes(k))) throw new Error('Unknown Arabic progress field');
  for(const key of ['xp','coins','todayXP','streak','lessons','goal'])
    if(!Number.isSafeInteger(ar[key])||ar[key]<0) throw new Error('Invalid Arabic progress amount');
  for(const key of ['srs','units','letters','grammar','achievements','quests','wrong'])
    if(!plain(ar[key])) throw new Error('Invalid Arabic progress collection');
  for(const value of Object.values(ar.srs))
    if(!plain(value)||!Number.isInteger(value.b)||value.b<0||value.b>7
      ||!Number.isFinite(value.d)||value.d<0)throw new Error('Invalid Arabic review record');
  for(const value of Object.values(ar.wrong))
    if(!Number.isSafeInteger(value)||value<0)throw new Error('Invalid Arabic mistake count');
  if(!Array.isArray(ar.certificates)||ar.certificates.some(k=>typeof k!=='string'||k.length>100))
    throw new Error('Invalid Arabic certificates');
  for(const key of ['day','lastActive'])
    if(ar[key]!==null&&(typeof ar[key]!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(ar[key])))
      throw new Error('Invalid Arabic progress date');
  const normalized={...value,course,courseProgress:{...value.courseProgress,ar}};
  // Old/exported/debug flags are never purchase evidence and do not travel
  // through local storage, course switching, backup codes or cloud restoration.
  for(const key of ['proAr','arabicPro','arabicBilling'])delete normalized[key];
  return normalized;
}
if(typeof module!=='undefined'&&module.exports)
  module.exports={hpNewArabicProgress,hpNormalizeCourseState};
