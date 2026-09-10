import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

const getEnv = (key: string): string => {
  if (typeof import.meta !== 'undefined' && (import.meta as any).env && (import.meta as any).env[key]) {
    return (import.meta as any).env[key];
  }
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key]!;
  }
  return '';
};

export const firebaseConfig = {
  apiKey: getEnv('VITE_FIREBASE_API_KEY') || 'demo-api-key',
  authDomain: getEnv('VITE_FIREBASE_AUTH_DOMAIN') || 'dukaankhata-demo.firebaseapp.com',
  projectId: getEnv('VITE_FIREBASE_PROJECT_ID') || 'dukaankhata-demo',
  storageBucket: getEnv('VITE_FIREBASE_STORAGE_BUCKET') || 'dukaankhata-demo.appspot.com',
  messagingSenderId: getEnv('VITE_FIREBASE_MESSAGING_SENDER_ID') || '123456789',
  appId: getEnv('VITE_FIREBASE_APP_ID') || '1:123456789:web:abcdef',
};

// Check if live environment variables are supplied
export const isLiveFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  firebaseConfig.apiKey !== 'your_api_key_here' &&
  firebaseConfig.apiKey !== 'demo-api-key'
);

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let storage: FirebaseStorage;

if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

auth = getAuth(app);
db = getFirestore(app);
storage = getStorage(app);

/**
 * Secondary Auth helper for Admin creating Shop Owner accounts without losing Admin session
 */
export function getSecondaryAuth(): Auth {
  const secondaryAppName = 'SecondaryAuthApp';
  let secondaryApp: FirebaseApp;
  const existingApps = getApps();
  const found = existingApps.find((a) => a.name === secondaryAppName);
  if (found) {
    secondaryApp = found;
  } else {
    secondaryApp = initializeApp(firebaseConfig, secondaryAppName);
  }
  return getAuth(secondaryApp);
}

export { app, auth, db, storage };
