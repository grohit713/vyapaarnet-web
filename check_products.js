import admin from 'firebase-admin';
import { readFile } from 'fs/promises';

const serviceAccount = JSON.parse(
  await readFile(new URL('./server/serviceAccount.json', import.meta.url))
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
try {
  const s = await db.collection('products').where('name', '==', 'baggy pant').get();
  console.log('Count:', s.size);
  s.forEach(d => console.log(d.id, d.data()));
  process.exit(0);
} catch (e) {
  console.error(e);
  process.exit(1);
}
