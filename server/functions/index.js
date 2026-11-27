// Cloud Functions for Hanzi Path and Cipher Path (one deploy, both apps). Firebase project hanzi-path-64170.
// Only the teams/licences function lives here; the apps have no AI features.
const { onRequest } = require('firebase-functions/v2/https');
const admin = require('firebase-admin');
admin.initializeApp();

// ===================== Teams / classes (company and school licences) =====================
// Orgs are sold outside the App Store to organisations (invoice), which App Store guideline 3.1.3(c) allows for
// enterprise/education services. Learners join with a code; an active seat gives PRO in the app(s) the licence covers.
// Data: orgs/{orgId} {name, app: 'hp'|'cp'|'both', code, seats, used, until, admins[uid], adminEmails[]}
//       orgs/{orgId}/members/{uid} {name, joinedAt, seen, shp, scp (progress summaries written by the app)}
//       org_members/{uid} {orgId, orgName, app, active, until}  ← read by the app to grant PRO; written only here.
// SUPER_ADMINS: comma-separated e-mails allowed to create and renew orgs (the seller). Set with:
//   firebase functions:config is not used – put it in server/functions/.env as SUPER_ADMINS=you@example.com
const db = () => admin.firestore();
const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from({ length: 7 }, () => CODE_ABC[Math.floor(Math.random() * CODE_ABC.length)]).join('');
const supers = () => String(process.env.SUPER_ADMINS || '').toLowerCase().split(',').map((s) => s.trim()).filter(Boolean);

async function leaveCurrent(tx, uid) {
  const mref = db().doc(`org_members/${uid}`); const m = await tx.get(mref);
  if (!m.exists) return null;
  const oref = db().doc(`orgs/${m.data().orgId}`); const o = await tx.get(oref);
  return { mref, oref, o };
}

exports.org = onRequest({ cors: true, region: 'us-central1', maxInstances: 10 }, async (req, res) => {
  if (req.method === 'OPTIONS') return res.status(204).send('');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  let user;
  try { user = await admin.auth().verifyIdToken(String(req.get('Authorization') || '').replace(/^Bearer /, '')); }
  catch { return res.status(401).json({ ok: false, error: 'signin' }); }
  const uid = user.uid, email = String(user.email || '').toLowerCase(), b = req.body || {}, isSuper = !!email && supers().includes(email);
  const isAdmin = async (orgId) => { const o = await db().doc(`orgs/${orgId}`).get(); return o.exists && ((o.data().admins || []).includes(uid) || isSuper) ? o : null; };
  try {
    switch (b.action) {
      case 'whoami': return res.json({ ok: true, super: isSuper, uid, email });
      case 'join': {
        const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        const q = await db().collection('orgs').where('code', '==', code).limit(1).get();
        if (q.empty) return res.json({ ok: false, error: 'code' });
        const oref = q.docs[0].ref;
        const out = await db().runTransaction(async (tx) => {
          const o = await tx.get(oref), d = o.data();
          if (d.until && d.until.toMillis() < Date.now()) return { ok: false, error: 'expired' };
          const prev = await leaveCurrent(tx, uid);
          if (prev && prev.oref.id === oref.id) return { ok: true, org: { id: oref.id, name: d.name }, already: true };
          if ((d.used || 0) >= (d.seats || 0)) return { ok: false, error: 'full' };
          if (prev) { tx.delete(prev.mref); tx.delete(prev.oref.collection('members').doc(uid)); if (prev.o.exists) tx.update(prev.oref, { used: Math.max(0, (prev.o.data().used || 1) - 1) }); }
          tx.set(oref.collection('members').doc(uid), { name: String(b.name || user.name || '').slice(0, 60), joinedAt: admin.firestore.FieldValue.serverTimestamp(), seen: admin.firestore.FieldValue.serverTimestamp() });
          tx.set(db().doc(`org_members/${uid}`), { orgId: oref.id, orgName: d.name, app: d.app || 'both', active: true, until: d.until || null });
          tx.update(oref, { used: (d.used || 0) + 1 });
          return { ok: true, org: { id: oref.id, name: d.name } };
        });
        return res.json(out);
      }
      case 'leave': {
        await db().runTransaction(async (tx) => { const p = await leaveCurrent(tx, uid); if (!p) return;
          tx.delete(p.mref); tx.delete(p.oref.collection('members').doc(uid)); if (p.o.exists) tx.update(p.oref, { used: Math.max(0, (p.o.data().used || 1) - 1) }); });
        return res.json({ ok: true });
      }
      case 'remove': {                       // admin removes a member
        const o = await isAdmin(String(b.orgId)); if (!o) return res.status(403).json({ ok: false });
        const mid = String(b.uid);
        await db().runTransaction(async (tx) => { const m = await tx.get(db().doc(`org_members/${mid}`)); if (!m.exists || m.data().orgId !== o.id) return;
          tx.delete(m.ref); tx.delete(o.ref.collection('members').doc(mid)); tx.update(o.ref, { used: admin.firestore.FieldValue.increment(-1) }); });
        return res.json({ ok: true });
      }
      case 'newcode': {
        const o = await isAdmin(String(b.orgId)); if (!o) return res.status(403).json({ ok: false });
        const code = newCode(); await o.ref.update({ code }); return res.json({ ok: true, code });
      }
      case 'create': case 'renew': {        // the seller only
        if (!isSuper) return res.status(403).json({ ok: false, error: 'super' });
        const months = Math.max(1, Math.min(36, +b.months || 12)), until = admin.firestore.Timestamp.fromMillis(Date.now() + months * 30.44 * 864e5);
        if (b.action === 'renew') {
          const o = await db().doc(`orgs/${String(b.orgId)}`).get(); if (!o.exists) return res.json({ ok: false });
          const seats = b.seats ? Math.max(1, +b.seats) : o.data().seats;
          await o.ref.update({ until, seats });
          const ms = await db().collection('org_members').where('orgId', '==', o.id).get();
          const batch = db().batch(); ms.forEach((d) => batch.update(d.ref, { until, active: true })); await batch.commit();
          return res.json({ ok: true });
        }
        let adminUid = uid; if (b.adminEmail) { try { adminUid = (await admin.auth().getUserByEmail(String(b.adminEmail))).uid; } catch { return res.json({ ok: false, error: 'admin_not_found' }); } }
        const ref = db().collection('orgs').doc();
        await ref.set({ name: String(b.name || 'Team').slice(0, 80), app: ['hp', 'cp', 'both'].includes(b.app) ? b.app : 'both', code: newCode(), seats: Math.max(1, Math.min(10000, +b.seats || 10)),
          used: 0, until, admins: [adminUid], createdAt: admin.firestore.FieldValue.serverTimestamp() });
        return res.json({ ok: true, id: ref.id });
      }
      default: return res.status(400).json({ ok: false, error: 'action' });
    }
  } catch (e) { console.error(e); return res.status(500).json({ ok: false, error: 'server' }); }
});
