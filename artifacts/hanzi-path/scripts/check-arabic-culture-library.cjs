const assert=require('node:assert/strict');
const source=require('../content/ar-reference.json'),load=require('./load-arabic-expansion.cjs');
const {hpArExpandedCatalogue}=require('./arabic-expansion-model');
const {hpArCompleteCultureLibrary}=require('./arabic-culture-library-model');
const pack=load(),base=hpArExpandedCatalogue(source,pack),before=JSON.stringify(base);
const d=hpArCompleteCultureLibrary(base,pack.library);
assert.equal(JSON.stringify(base),before,'assembly is nonmutating');
assert.equal(d.library.readings,177);assert.equal(d.chapters.length,9);
assert.equal(d.proverbs.length,60);assert.deepEqual(d.proverbs.slice(0,6),source.proverbs);
assert.deepEqual(d.referenceUnits,base.referenceUnits);
for(const key of ['referenceLetters','referenceGrammar','dialogues','checkpoint'])assert.deepEqual(d[key],source[key]);
for(const [id,c] of Object.entries(source.cards)){
  assert(c.words.every((w,i)=>d.cards[id].words[i][0]===w[0]&&d.cards[id].words[i][1]===w[1]),'saved glossary index changed: '+id);
}
const chapter=k=>d.chapters.find(c=>c.k===k);
for(const [k,n] of Object.entries({wisdom:8,legends:10,people:10,classics:10,history:16,saudi:47,proverbs:60,kitchen:11,calendar:7})){
  assert.equal(chapter(k).cards.length,n,k);
  assert(chapter(k).libraryComplete);assert.deepEqual(chapter(k).more,[]);
}
assert.deepEqual(chapter('saudi').sub6.map(g=>g[2].length),[6,13,8,6,7,6,1]);
assert(chapter('saudi').sub6.every(g=>g[3].length===0&&g[4]));
// Explicitly cover every one of the 70 previously unfinished outline slots.
const mappings={
  legends:['basus','dahis','hilal','arabian-horse','anqa','ghoul','iram','sayf','ukaz'],
  people:['antarah','qays','imru','khansa','samawal','zir','zarqa','juha','battuta'],
  classics:['muallaqat','qifa','mutanabbi','nights','sinbad','bukhala','rihla','hayy','grammar-scholars']
};
let coverage=0;
for(const [k,ids] of Object.entries(mappings)){
  assert.equal(ids.length,source.chapters.find(c=>c.k===k).more.length);
  ids.forEach(id=>{assert(chapter(k).cards.includes(id));coverage++;});
}
const originalSaudi=source.chapters.find(c=>c.k==='saudi').sub6;
originalSaudi.forEach((g,i)=>{
  assert.equal(chapter('saudi').sub6[i][2].length,g[2].length+g[3].length);
  coverage+=g[3].length;
});
assert.equal(coverage,70);
for(const [id,c] of Object.entries(d.cards)){
  for(const field of ['ar','en','zh','read','readEn','readzh'])assert(c[field]?.trim(),'missing '+id+'.'+field);
  for(const field of ['q','qEn','qAr']){assert.equal(c[field].length,4,id);assert.equal(new Set(c[field].slice(1)).size,3,id);}
  assert(c.words.every(w=>w.length>=3&&w.slice(0,3).every(Boolean)),'glossary '+id);
  assert(c.photo?d.photos[c.photo]:c.artOnly,'explicit real-photo or illustration '+id);
  if(!id.startsWith('proverb-'))assert(c.read.split(/\s+/).length>=25,'thin reading '+id);
}
for(const id of chapter('kitchen').cards){
  const r=d.cards[id].recipeData;assert(r.ingredients.length>=3&&r.steps.length>=4);
  for(const t of [...r.ingredients,...r.steps,r.safety])assert(['ar','en','zh'].every(l=>t[l]?.trim()));
}
d.timeline.forEach(r=>assert(chapter('history').cards.includes(r[3])));
for(const row of d.occasions)assert(d.cards['occasion-'+row[0]]);
assert.equal(d.cards.juha.kind,'folklore');assert.equal(d.cards.qays.kind,'literature');
assert.throws(()=>hpArCompleteCultureLibrary(base,{...pack.library,cards:{...pack.library.cards,coffee:{...pack.library.cards.coffee,readEn:''}}}),/readEn/);
assert.throws(()=>hpArCompleteCultureLibrary(base,{...pack.library,sets:{...pack.library.sets,regions:['missing-reading']}}),/missing reading/);
console.log('Culture library: 177 trilingual readings; all 70 outline topics, 60 proverbs, 11 recipes, 7 occasions, 15 timeline readings; original IDs/glossary/lessons preserved.');
