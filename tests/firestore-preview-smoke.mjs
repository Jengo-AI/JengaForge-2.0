import assert from 'node:assert/strict';
import { initializeApp } from 'firebase/app';
import { connectFirestoreEmulator, getFirestore, doc, setDoc, getDoc, deleteDoc, serverTimestamp, terminate, collection, getDocs, query, where } from 'firebase/firestore';

if (!/^127\.0\.0\.1:8080$/.test(process.env.FIRESTORE_EMULATOR_HOST ?? '')) throw new Error('Local emulator only');
function client(name, token) {
  const app = initializeApp({projectId: 'demo-jengaforge-v2'}, name);
  const db = getFirestore(app);
  connectFirestoreEmulator(db, '127.0.0.1', 8080, token ? { mockUserToken: token } : {});
  return db;
}
const google = {sign_in_provider:'google.com',identities:{}};
const owner = client('owner', {sub:'fixture-owner',email:'aicreatorske@gmail.com',email_verified:true,firebase:google});
const other = client('other', {sub:'fixture-other',email:'other@example.invalid',email_verified:true,firebase:google});
const guest = client('guest');
const ref = db => doc(db,'users','fixture-owner','context_blocks','test-qa');
const value = () => ({uid:'fixture-owner', title:'QA fixture',kind:'Domain Docs',weight:'High',enabled:true,content:'Synthetic preview verification',order:0,createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
try {
  await setDoc(ref(owner), value());
  assert.equal((await getDoc(ref(owner))).data()?.title,'QA fixture');
  assert.equal((await getDocs(query(collection(owner,'users','fixture-owner','context_blocks'),where('uid','==','fixture-owner')))).size,1);
  await assert.rejects(getDoc(ref(guest)), {code:'permission-denied'});
  await assert.rejects(getDoc(ref(other)), {code:'permission-denied'});
  await assert.rejects(setDoc(doc(other,'users','fixture-other','safari_progress','sl-1'),{uid:'fixture-other',lessonId:'sl-1',completed:true,updatedAt:serverTimestamp()}),{code:'permission-denied'});
  await assert.rejects(getDoc(doc(other,'users','fixture-owner','private','info')), {code:'permission-denied'});
  const waitlist = { email: 'builder@example.com', consent: true, consentVersion: 'beta-waitlist-v1', source: 'overview', createdAt: serverTimestamp() };
  await setDoc(doc(guest, 'waitlist_signups', 'builder_at_example_dot_com'), waitlist);
  await assert.rejects(getDoc(doc(guest, 'waitlist_signups', 'builder_at_example_dot_com')), {code:'permission-denied'});
  await assert.rejects(getDocs(collection(owner, 'waitlist_signups')), {code:'permission-denied'});
  await deleteDoc(ref(owner));
  assert.equal((await getDoc(ref(owner))).exists(),false);
  console.log('Rules: owner save/read/list/delete passed; stranger and guest blocked.');
} finally { await Promise.all([owner,other,guest].map(terminate)); }
