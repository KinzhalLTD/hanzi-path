// Stable word IDs let existing learners keep their original ten-word lesson path
// even though the imported release reclassified 511 words into different HSK levels.
function hpMigrateCourseState(value,missingCurriculum='legacy-v1') {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid saved course state');
  for (const key of ['__proto__','constructor','prototype']) {
    if (Object.prototype.hasOwnProperty.call(value,key)) throw new Error('Invalid saved course field');
  }
  const state = {...value};
  if (!state.hpCurriculum) state.hpCurriculum = missingCurriculum;
  if (!['legacy-v1','release-2026-11'].includes(state.hpCurriculum)) throw new Error('Unknown saved curriculum');
  if(typeof hpNormalizeCourseState==='function')return hpNormalizeCourseState(state);
  if(typeof module!=='undefined'&&module.exports)return require('./course-state').hpNormalizeCourseState(state);
  throw new Error('Course state support is unavailable');
}
function hpCourseUnits(level,latestWords,byId,state) {
  let words = latestWords;
  if (state.hpCurriculum === 'legacy-v1') {
    const ranges = {1:[1,154],2:[155,301],3:[302,599],4:[600,1197],5:[1198,2495],6:[2496,4995]};
    const range = ranges[level];
    if (!range) return [];
    words = [];
    for (let id=range[0];id<=range[1];id++) {
      if (!byId[id]) throw new Error('Missing legacy vocabulary');
      words.push(byId[id]);
    }
    // New entries follow, rather than changing the meaning of saved unit indices.
    // Start them in a new lesson so an old partial final unit stays identical.
    const units=[];
    for(let i=0;i<words.length;i+=10) units.push(words.slice(i,i+10));
    const extra=latestWords.filter(word=>word.id>4995);
    for(let i=0;i<extra.length;i+=10) units.push(extra.slice(i,i+10));
    return units;
  }
  const units=[];
  for(let i=0;i<words.length;i+=10) units.push(words.slice(i,i+10));
  if(units.length>1 && units[units.length-1].length<5) units[units.length-2]=units[units.length-2].concat(units.pop());
  return units;
}
function hpDecodeProgressCode(code,migrate=hpMigrateCourseState) {
  if(typeof code!=='string' || code.length>2100000 || !code.trim().startsWith('HP1:')) throw new Error('Invalid progress code');
  const value=JSON.parse(decodeURIComponent(escape(atob(code.trim().slice(4)))),(key,item)=>{
    if(['__proto__','constructor','prototype'].includes(key)) throw new Error('Invalid progress field');
    return item;
  });
  const state=migrate(value,'release-2026-11');
  for(const key of ['xp','coins']) if(!Number.isSafeInteger(state[key]) || state[key]<0) throw new Error('Invalid progress amount');
  for(const key of ['srs','units']) if(!state[key] || typeof state[key]!=='object' || Array.isArray(state[key])) throw new Error('Invalid progress collection');
  if(JSON.stringify(state).length>1500000) throw new Error('Progress code too large');
  return state;
}
if (typeof module!=='undefined' && module.exports) module.exports={hpMigrateCourseState,hpCourseUnits,hpDecodeProgressCode};
