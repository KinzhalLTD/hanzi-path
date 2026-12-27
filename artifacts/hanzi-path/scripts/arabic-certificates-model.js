// Local achievement certificates, never accredited proficiency credentials.
// Eligibility always comes from known saved learning outcomes, not XP, billing
// flags, a certificate ID imported alone, or a selected interface language.
function hpArCertificateModels(progress,data,cards){
  const done=value=>value===true||value?.done===true;
  // "Core units" are the 30 units of the first release; each level has its own certificate.
  const units=(data.units||[]).filter(u=>/^ar-a1-u(?:0[1-9]|[12]\d|30)$/.test(u.id));
  const levels=['A1','A2','B1','B2','C1'].map(level=>{
    const list=(data.units||[]).filter(u=>u.level===level);
    return ['level-'+level.toLowerCase(),'إتمام وحدات المستوى '+level,'All '+level+' units complete','完成 '+level+' 全部单元',
      list.filter(u=>done(progress.units?.[u.id])).length,list.length,'arhome'];
  }).filter(item=>item[5]>0);
  const unitsDone=units.filter(u=>done(progress.units?.[u.id])).length;
  const letters=data.letters||[];
  const lettersDone=letters.filter(l=>done(progress.letters?.[l.id])).length;
  const cultureDone=Object.keys(cards||{}).filter(id=>done(progress.quests?.['extra:culture:'+id])).length;
  const definitions=[
    ['first-unit','أول خطوة في العربية','First Arabic unit','首个阿拉伯语单元',unitsDone,1,'arhome'],
    ['five-units','خمس وحدات في العربية','Five Arabic units','五个阿拉伯语单元',unitsDone,5,'arhome'],
    ['alphabet','إنجاز تدريبات الحروف','Alphabet practice complete','完成字母练习',lettersDone,letters.length,'arletters'],
    ['culture-ten','عشر قراءات ثقافية','Ten culture readings','十篇文化阅读',cultureDone,10,'arculture'],
    ['core-units','إنجاز وحدات المقرر الأساسي','Core unit practice complete','完成基础课程单元',unitsDone,units.length,'arhome'],
    ...levels
  ];
  return definitions.map(([key,ar,en,zh,current,total,route])=>{
    const id='ar-cert-'+key,record=progress.quests?.['certificate:'+id];
    const eligible=total>0&&current>=total;
    const issuedAt=typeof record?.issuedAt==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(record.issuedAt)
      &&Number.isFinite(Date.parse(record.issuedAt))?record.issuedAt:null;
    return {id,ar,en,zh,current:Math.min(current,total),total,route,eligible,
      issued:eligible&&Array.isArray(progress.certificates)&&progress.certificates.includes(id)&&done(record)&&!!issuedAt,
      issuedAt:eligible?issuedAt:null};
  });
}
function hpArCertificateName(value){
  return Array.from(String(value||'').normalize('NFC')
    .replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,60).join('');
}
function hpArCertificateReference(item,learner){
  let hash=2166136261;
  for(const ch of String(learner||'local')+'|'+item.id+'|'+(item.issuedAt||'sample')){
    hash^=ch.codePointAt(0);hash=Math.imul(hash,16777619)>>>0;
  }
  return 'AR-'+hash.toString(36).toUpperCase().padStart(7,'0');
}
if(typeof module!=='undefined'&&module.exports)
  module.exports={hpArCertificateModels,hpArCertificateName,hpArCertificateReference};
