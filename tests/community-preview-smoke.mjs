import assert from 'node:assert/strict';
import { initializeApp } from 'firebase/app';
import { connectFirestoreEmulator, getFirestore, doc, setDoc, getDoc, deleteDoc, serverTimestamp, terminate, updateDoc, writeBatch, increment } from 'firebase/firestore';

if (process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:8080') throw new Error('Local emulator only');
const uid = 'suite-test-owner';
const google = {sign_in_provider:'google.com',identities:{}};
function client(name, token) {
  const app = initializeApp({projectId:'demo-jengaforge-v2'}, name);
  const db = getFirestore(app);
  connectFirestoreEmulator(db, '127.0.0.1', 8080, {mockUserToken: token});
  return db;
}
const owner = client('suite-owner', {sub:uid,email:'aicreatorske@gmail.com',email_verified:true,firebase:google});
const reader = client('suite-other', {sub:'suite-test-other',email:'fixture@example.invalid',email_verified:true,firebase:google});
const id = `fixture-${Date.now()}`;
const book = doc(owner, 'physical_books', id);
const project = doc(owner, 'vibe_projects', id);
const comment = doc(project, 'comments', 'fixture');
const vote = doc(project, 'upvotes', uid);
try {
  await setDoc(book, {
    ownerId:uid,owner:'Fixture',visibility:'public',title:'Synthetic book',author:'Fixture',
    category:'Design',hub:'Nairobi · CBD',condition:'Good',available:true,borrowerId:'',borrower:'',notes:'',
    createdAt:serverTimestamp(),updatedAt:serverTimestamp(),
  });
  assert.equal((await getDoc(book)).data()?.available, true);
  await updateDoc(book, {available:false,borrowerId:uid,borrower:'Fixture',updatedAt:serverTimestamp()});
  assert.equal((await getDoc(book)).data()?.borrowerId, uid);
  await updateDoc(book, {available:true,borrowerId:'',borrower:'',updatedAt:serverTimestamp()});
  assert.equal((await getDoc(book)).data()?.borrowerId, '');
  await assert.rejects(getDoc(doc(reader, 'physical_books', id)), {code:'permission-denied'});

  await setDoc(project, {
    authorId:uid,creator:'Fixture',handle:'fixture',city:'Nairobi',stack:'Next/Vite',visibility:'public',
    title:'Synthetic project',summary:'Emulator-only project',demoUrl:'https://example.invalid/demo',upvotes:0,
    createdAt:serverTimestamp(),updatedAt:serverTimestamp(),
  });
  const cast = writeBatch(owner);
  cast.set(vote, {uid,createdAt:serverTimestamp()});
  cast.update(project, {upvotes:increment(1),updatedAt:serverTimestamp()});
  await cast.commit();
  assert.equal((await getDoc(project)).data()?.upvotes, 1);
  const retract = writeBatch(owner);
  retract.delete(vote);
  retract.update(project, {upvotes:increment(-1),updatedAt:serverTimestamp()});
  await retract.commit();
  assert.equal((await getDoc(project)).data()?.upvotes, 0);
  await setDoc(comment, {authorId:uid,author:'Fixture',visibility:'public',text:'Synthetic comment',createdAt:serverTimestamp()});
  assert.equal((await getDoc(comment)).data()?.text, 'Synthetic comment');
  await assert.rejects(getDoc(doc(reader, 'vibe_projects', id)), {code:'permission-denied'});

  await deleteDoc(comment);
  await deleteDoc(project);
  await deleteDoc(book);
  console.log('Community rules: synthetic book listing, borrow/return, project, comment and atomic vote/retract verified; other identity blocked.');
} finally {
  await Promise.all([owner, reader].map(terminate));
}
