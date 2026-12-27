import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  sendEmailVerification,
  signOut as firebaseSignOut,
  type Auth,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  type Firestore,
} from 'firebase/firestore';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

interface NativeAppletFirebaseConfig {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
  firestoreDatabaseId?: string;
}

const nativeConfigModules = import.meta.glob<{ default: NativeAppletFirebaseConfig }>(
  '../../firebase-applet-config.json',
  { eager: true }
);
const nativeConfig: NativeAppletFirebaseConfig =
  Object.values(nativeConfigModules)[0]?.default || {};

// Public Firebase Web App config provided for abdullah-cheema-portfolio
// (Client Web config is public by design; data access is enforced by firestore.rules)
const defaultFirebaseConfig = {
  apiKey: 'AIzaSyCszb0ILSyUioKDg-2J5EGvEVszufvXdUk',
  authDomain: 'abdullah-cheema-portfolio.firebaseapp.com',
  projectId: 'abdullah-cheema-portfolio',
  storageBucket: 'abdullah-cheema-portfolio.firebasestorage.app',
  messagingSenderId: '270923779305',
  appId: '1:270923779305:web:1534698b1fd3752a90f478',
  measurementId: 'G-1TG4D2DYPV',
};

const env = import.meta.env;

const firebaseConfig = {
  apiKey:
    nativeConfig.apiKey?.trim() ||
    env.VITE_FIREBASE_API_KEY?.trim() ||
    defaultFirebaseConfig.apiKey,
  authDomain:
    nativeConfig.authDomain?.trim() ||
    env.VITE_FIREBASE_AUTH_DOMAIN?.trim() ||
    defaultFirebaseConfig.authDomain,
  projectId:
    nativeConfig.projectId?.trim() ||
    env.VITE_FIREBASE_PROJECT_ID?.trim() ||
    defaultFirebaseConfig.projectId,
  storageBucket:
    nativeConfig.storageBucket?.trim() ||
    env.VITE_FIREBASE_STORAGE_BUCKET?.trim() ||
    defaultFirebaseConfig.storageBucket,
  messagingSenderId:
    nativeConfig.messagingSenderId?.trim() ||
    env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() ||
    defaultFirebaseConfig.messagingSenderId,
  appId:
    nativeConfig.appId?.trim() ||
    env.VITE_FIREBASE_APP_ID?.trim() ||
    defaultFirebaseConfig.appId,
  measurementId: defaultFirebaseConfig.measurementId,
};

const databaseId =
  nativeConfig.firestoreDatabaseId?.trim() || env.VITE_FIREBASE_DATABASE_ID?.trim() || '';

export const CONFIGURED_ADMIN_EMAIL = (
  env.VITE_ADMIN_EMAIL?.trim() || 'trabap833@gmail.com'
).toLowerCase();

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
}

export { app, auth, db };

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(errInfo.error);
}

export async function testFirestoreConnection(): Promise<boolean> {
  if (!db) return false;
  try {
    await getDocFromServer(doc(db, 'siteSettings', 'profile'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firebase client is offline. Verify your VITE_FIREBASE_* configuration.');
    }
    return false;
  }
}

export async function signInAdminWithGoogle() {
  if (!auth) throw new Error('Firebase Authentication is not configured.');
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return signInWithPopup(auth, provider);
}

export async function signInAdminWithEmail(email: string, password: string) {
  if (!auth) throw new Error('Firebase Authentication is not configured.');
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function signOutAdmin() {
  if (!auth) return;
  await firebaseSignOut(auth);
}

export async function sendAdminVerificationEmail() {
  if (!auth?.currentUser) throw new Error('No signed-in user found.');
  await sendEmailVerification(auth.currentUser);
}

export async function refreshAdminUser() {
  if (!auth?.currentUser) return null;
  await auth.currentUser.reload();
  await auth.currentUser.getIdToken(true);
  return auth.currentUser;
}

export function isAuthorizedAdminUser(
  user: { email: string | null; emailVerified: boolean } | null
): boolean {
  if (!user || !user.email) return false;
  return (
    user.emailVerified &&
    user.email.toLowerCase() === CONFIGURED_ADMIN_EMAIL
  );
}
