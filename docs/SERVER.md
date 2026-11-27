# Server (one deploy for both apps): teams/licences, Firestore rules, team dashboard and invite page

Everything lives in `server/` (identical in the Hanzi Path `main` branch and the Cipher Path branch) and goes to the
shared Firebase project `hanzi-path-64170`:
- `functions/index.js` → Cloud Function `org` (docs/TEAMS.md). The apps have no AI features (removed Nov 2026).
- `firestore.rules` → rules for both apps (`users`, `cipher_users`, `org_members`, `orgs`); replaces any older rules file
- `dashboard/index.html` → Firebase Hosting site `kinzhal-teams` (https://kinzhal-teams.web.app)

## One-time deploy – Google Cloud Shell, copy-paste
Needs the Blaze plan. Replace the e-mail with yours (the seller
account that may create licences).
```bash
gcloud config set project hanzi-path-64170
npm i -g firebase-tools
rm -rf ~/kz && git clone --depth 1 https://github.com/KinzhalLTD/hanzi-path ~/kz && cd ~/kz/server/functions && npm install && cd ..
echo "SUPER_ADMINS=YOUR_EMAIL@example.com" > functions/.env
firebase login --no-localhost
firebase hosting:sites:create kinzhal-teams --project hanzi-path-64170
firebase deploy --only functions,firestore:rules,hosting --project hanzi-path-64170
# let the dashboard use Google sign-in on its own domain
TOKEN=$(gcloud auth print-access-token); API=https://identitytoolkit.googleapis.com/admin/v2/projects/hanzi-path-64170/config
CUR=$(curl -s -H "Authorization: Bearer $TOKEN" -H "x-goog-user-project: hanzi-path-64170" $API | python3 -c "import sys,json;d=json.load(sys.stdin);print(json.dumps(sorted(set(d.get('authorizedDomains',[])+['kinzhal-teams.web.app','kinzhal-teams.firebaseapp.com']))))")
curl -s -X PATCH -H "Authorization: Bearer $TOKEN" -H "x-goog-user-project: hanzi-path-64170" -H "Content-Type: application/json" "$API?updateMask=authorizedDomains" -d "{\"authorizedDomains\":$CUR}" | head -c 300
```
Later updates: `cd ~/kz && git pull && cd server && firebase deploy --only functions,firestore:rules,hosting --project hanzi-path-64170`.
The function URL must match `ORG_URL` in `mobile/src/firebase.js` of both apps (`https://us-central1-hanzi-path-64170.cloudfunctions.net/org`).

If you deployed the old AI tutor function before, remove it and its keys once:
```bash
firebase functions:delete tutor --region us-central1 --project hanzi-path-64170 --force
firebase functions:secrets:destroy ANTHROPIC_API_KEY --project hanzi-path-64170 --force
firebase functions:secrets:destroy REVENUECAT_SECRET --project hanzi-path-64170 --force
```
