/**
 * DukaanKhata - Admin Bootstrap CLI Tool
 * 
 * Usage:
 *   npx tsx src/scripts/bootstrap-admin.ts <admin_email> <admin_password>
 * 
 * Example:
 *   npx tsx src/scripts/bootstrap-admin.ts admin@dukaankhata.com AdminSecret@123
 */

import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';

import fs from 'fs';
import path from 'path';

// Automatically load variables from .env if present
try {
  const envPath = path.resolve(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach((line) => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, ...rest] = trimmed.split('=');
        if (key && rest.length > 0) {
          process.env[key.trim()] = rest.join('=').trim().replace(/^["']|["']$/g, '');
        }
      }
    });
  }
} catch {}

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

async function main() {
  const email = process.argv[2] || process.env.VITE_INITIAL_ADMIN_EMAIL || 'admin@dukaankhata.com';
  const password = process.argv[3] || 'Admin@123456';

  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
    console.error('Error: Firebase environment variables are not configured in your environment.');
    console.error('Please ensure VITE_FIREBASE_API_KEY and VITE_FIREBASE_PROJECT_ID are set.');
    process.exit(1);
  }

  console.log(`[Bootstrap] Initializing admin account: ${email}...`);

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);

  let uid: string;

  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    uid = cred.user.uid;
    console.log(`[Bootstrap] Firebase Auth user created successfully. UID: ${uid}`);
  } catch (err: any) {
    if (err.code === 'auth/email-already-in-use') {
      console.log(`[Bootstrap] User already exists in Auth. Signing in to verify UID...`);
      const cred = await signInWithEmailAndPassword(auth, email, password);
      uid = cred.user.uid;
      console.log(`[Bootstrap] Authenticated. UID: ${uid}`);
    } else {
      console.error(`[Bootstrap] Failed to create auth user:`, err.message);
      process.exit(1);
    }
  }

  const nowIso = new Date().toISOString();

  // Create /admins/{uid}
  await setDoc(
    doc(db, 'admins', uid),
    {
      id: uid,
      email,
      createdAt: nowIso,
    },
    { merge: true }
  );
  console.log(`[Bootstrap] Admin document /admins/${uid} written.`);

  // Create /users/{uid}
  await setDoc(
    doc(db, 'users', uid),
    {
      id: uid,
      email,
      role: 'admin',
      status: 'ACTIVE',
      createdAt: nowIso,
    },
    { merge: true }
  );
  console.log(`[Bootstrap] User document /users/${uid} assigned role: 'admin'.`);

  console.log('\n=========================================');
  console.log('SUCCESS: Platform Admin provisioned!');
  console.log(`Email:    ${email}`);
  console.log(`Role:     admin`);
  console.log('You can now log in at /login or /admin.');
  console.log('=========================================\n');

  process.exit(0);
}

main().catch((err) => {
  console.error('[Bootstrap] Fatal error:', err);
  process.exit(1);
});
