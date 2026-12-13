import assert from 'node:assert/strict';
import { initializeApp } from 'firebase/app';
import { connectFirestoreEmulator, getFirestore, doc, setDoc, getDoc, deleteDoc, updateDoc, serverTimestamp, terminate, collection, getDocs, query, limit } from 'firebase/firestore';

if (process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:8080') throw new Error('Local emulator only');
const appId = 'demo-jengaforge-production';
function fixture(name, verified, provider) {
  const db = getFirestore(initializeApp({ projectId: appId }, name));
  connectFirestoreEmulator(db, '127.0.0.1', 8080, provider ? {
    mockUserToken: { sub: name, email: name + '@example.invalid', email_verified: verified, firebase: { sign_in_provider: provider, identities: {} } }
  } : {});
  return db;
}
const a = fixture('alice', true, 'google.com');
const b = fixture('bob', true, 'google.com');
const guest = fixture('guest');
const wrongProvider = fixture('wrong', true, 'password');
const unverified = fixture('unverified', false, 'google.com');
const id = 'cb-72f10d90-e8fd-4523-aab4-0e055e277801';
const ref = (db, user) => doc(db, 'users', user, 'context_blocks', id);
const list = (db, user) => query(collection(db, 'users', user, 'context_blocks'), limit(100));
const value = (uid) => ({ uid, title: 'Synthetic fixture', kind: 'Domain Docs', weight: 'High', enabled: true, content: 'No private data', order: 0, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
const denied = { code: 'permission-denied' };
try {
  await setDoc(ref(a, 'alice'), value('alice'));
  assert.equal((await getDoc(ref(a, 'alice'))).exists(), true);
  assert.equal((await getDocs(list(a, 'alice'))).size, 1);
  await updateDoc(ref(a, 'alice'), { enabled: false, updatedAt: serverTimestamp() });
  assert.equal((await getDoc(ref(a, 'alice'))).data()?.enabled, false);
  assert.equal((await getDocs(list(b, 'bob'))).size, 0);
  await assert.rejects(getDoc(ref(b, 'alice')), denied);
  await assert.rejects(getDocs(list(b, 'alice')), denied);
  await assert.rejects(updateDoc(ref(b, 'alice'), { enabled: true, updatedAt: serverTimestamp() }), denied);
  await assert.rejects(getDoc(ref(guest, 'alice')), denied);
  await assert.rejects(getDocs(collection(a, 'users', 'alice', 'context_blocks')), denied);
  await assert.rejects(setDoc(ref(wrongProvider, 'wrong'), value('wrong')), denied);
  await assert.rejects(setDoc(ref(unverified, 'unverified'), value('unverified')), denied);
  await assert.rejects(setDoc(doc(a, 'vibe_projects', 'fixture'), { title: 'No publishing' }), denied);
  await setDoc(ref(b, 'bob'), value('bob'));
  await deleteDoc(ref(b, 'bob'));
  await deleteDoc(ref(a, 'alice'));
  assert.equal((await getDocs(list(a, 'alice'))).size, 0);
  console.log('Production rules: two independent owners passed; cross-account, guest and unsupported writes denied.');
} finally {
  await Promise.all([a, b, guest, wrongProvider, unverified].map(terminate));
}
