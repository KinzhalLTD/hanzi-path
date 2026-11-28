// Compatible promotion of the uploaded server/functions/org API. STAGED ONLY.
// Keep existing organisation records and other applications' rules on deployment.
const { onRequest } = require('firebase-functions/v2/https');
const admin = require('firebase-admin');
const { randomInt } = require('node:crypto');
if (!admin.apps.length) admin.initializeApp();
const db = () => admin.firestore();
const segment = value => typeof value === 'string' && /^[a-z0-9_-]{1,128}$/i.test(value);
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from({ length: 10 }, () => alphabet[randomInt(alphabet.length)]).join('');
const allowedApp = value => ['hp','cp','both'].includes(value);
const stamp = () => admin.firestore.FieldValue.serverTimestamp();
function bounded(value, fallback, low, high) {
  if (value === undefined) return fallback;
  const n=Number(value);
  if(!Number.isSafeInteger(n)||n<low||n>high) throw Error('invalid-input');
  return n;
}
async function previousSeat(tx,uid) {
  const ref=db().doc(`org_members/${uid}`),member=await tx.get(ref);
  if(!member.exists)return null;
  if(!segment(member.data().orgId))throw Error('invalid-membership');
  const org=db().doc(`orgs/${member.data().orgId}`),data=await tx.get(org);
  return {ref,org,data};
}
function removeSeat(tx,seat,uid) {
  tx.delete(seat.ref);tx.delete(seat.org.collection('members').doc(uid));
  if(seat.data.exists)tx.update(seat.org,{used:Math.max(0,(seat.data.data().used||1)-1)});
}
exports.org=onRequest({cors:true,region:'us-central1',maxInstances:10},async(req,res)=>{
  if(req.method==='OPTIONS')return res.status(204).send('');
  if(req.method!=='POST')return res.status(405).json({ok:false,error:'method'});
  let user;
  try {
    // Revocation checks also reject tokens belonging to a deleted Firebase user.
    user=await admin.auth().verifyIdToken(String(req.get('Authorization')||'').replace(/^Bearer /,''),true);
    if(!segment(user.uid))throw Error('invalid-user');
  } catch{return res.status(401).json({ok:false,error:'signin'});}
  const uid=user.uid,b=req.body&&typeof req.body==='object'?req.body:{};
  const superEmails=String(process.env.SUPER_ADMINS||'').toLowerCase().split(',').map(s=>s.trim()).filter(Boolean);
  const isSuper=user.email_verified===true&&typeof user.email==='string'&&superEmails.includes(user.email.toLowerCase());
  const isAdmin=async id=>{
    if(!segment(id))return null;
    const org=await db().doc(`orgs/${id}`).get();
    return org.exists&&(isSuper||(org.data().admins||[]).includes(uid))?org:null;
  };
  try {
    switch(b.action){
      case 'whoami':return res.json({ok:true,super:isSuper,uid,email:user.email||''});
      case 'join':{
        if(!['hp','cp'].includes(b.app))return res.status(400).json({ok:false,error:'app'});
        const code=String(b.code||'').trim().toUpperCase();
        if(!/^[A-Z0-9]{6,10}$/.test(code))return res.json({ok:false,error:'code'});
        const found=await db().collection('orgs').where('code','==',code).limit(1).get();
        if(found.empty)return res.json({ok:false,error:'code'});
        const ref=found.docs[0].ref;
        const out=await db().runTransaction(async tx=>{
          // Reading the flag INSIDE the seat transaction makes a concurrent
          // deletion force a retry/rejection, not a resurrected membership.
          if((await tx.get(db().doc(`hanzi_account_deletions/${uid}`))).exists)return {ok:false,error:'deleted'};
          const org=await tx.get(ref);if(!org.exists)return {ok:false,error:'code'};
          const data=org.data();
          if(data.app!==b.app&&data.app!=='both')return {ok:false,error:'app'};
          if(data.until&&data.until.toMillis()<=Date.now())return {ok:false,error:'expired'};
          const prev=await previousSeat(tx,uid);
          const membership={orgId:ref.id,orgName:data.name,app:data.app,active:true,until:data.until||null};
          if(prev&&prev.org.id===ref.id){
            tx.set(prev.ref,membership);return {ok:true,org:{id:ref.id,name:data.name},already:true};
          }
          if((data.used||0)>=(data.seats||0))return {ok:false,error:'full'};
          if(prev)removeSeat(tx,prev,uid);
          // Do not silently share the provider's name. A separately authorized
          // admin client may submit an explicit classroom display name.
          tx.set(ref.collection('members').doc(uid),{name:typeof b.name==='string'?b.name.slice(0,60):'',joinedAt:stamp(),seen:stamp()});
          tx.set(db().doc(`org_members/${uid}`),membership);
          tx.update(ref,{used:(data.used||0)+1});
          return {ok:true,org:{id:ref.id,name:data.name}};
        });
        return res.json(out);
      }
      case 'leave':{
        await db().runTransaction(async tx=>{const seat=await previousSeat(tx,uid);if(seat)removeSeat(tx,seat,uid);});
        return res.json({ok:true});
      }
      case 'remove':{
        const org=await isAdmin(b.orgId);if(!org||!segment(b.uid))return res.status(403).json({ok:false});
        await db().runTransaction(async tx=>{
          const seat=await previousSeat(tx,b.uid);
          if(seat&&seat.org.id===org.id)removeSeat(tx,seat,b.uid);
        });
        return res.json({ok:true});
      }
      case 'newcode':{
        const org=await isAdmin(b.orgId);if(!org)return res.status(403).json({ok:false});
        const code=newCode();await org.ref.update({code});return res.json({ok:true,code});
      }
      case 'create':case 'renew':{
        if(!isSuper)return res.status(403).json({ok:false,error:'super'});
        const months=bounded(b.months,12,1,36),until=admin.firestore.Timestamp.fromMillis(Date.now()+months*30.44*864e5);
        if(b.action==='renew'){
          const org=await isAdmin(b.orgId);if(!org)return res.status(404).json({ok:false});
          const seats=bounded(b.seats,org.data().seats,1,10000);
          await org.ref.update({until,seats});
          const members=await db().collection('org_members').where('orgId','==',org.id).get();
          // Firestore batches stop at 500 writes; preserve large classrooms.
          const writer=db().bulkWriter();
          try{await Promise.all(members.docs.map(doc=>writer.update(doc.ref,{until,active:true})));}
          finally{await writer.close();}
          return res.json({ok:true});
        }
        if(!allowedApp(b.app)||typeof b.name!=='string'||!b.name.trim())return res.status(400).json({ok:false,error:'input'});
        let adminUid=uid;
        if(b.adminEmail){
          try{adminUid=(await admin.auth().getUserByEmail(String(b.adminEmail))).uid;}
          catch{return res.json({ok:false,error:'admin_not_found'});}
        }
        const ref=db().collection('orgs').doc();
        await ref.set({name:b.name.trim().slice(0,80),app:b.app,code:newCode(),seats:bounded(b.seats,10,1,10000),used:0,until,admins:[adminUid],createdAt:stamp()});
        return res.json({ok:true,id:ref.id});
      }
      default:return res.status(400).json({ok:false,error:'action'});
    }
  }catch{return res.status(500).json({ok:false,error:'server'});}
});
