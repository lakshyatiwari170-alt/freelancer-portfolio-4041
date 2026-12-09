import { initializeApp, FirebaseError } from 'firebase/app';
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export type GoogleSignInOutcome =
  | { status: 'success'; user: User }
  | { status: 'cancelled' }
  | { status: 'popup_blocked'; message: string }
  | { status: 'error'; message: string };

function mapFirebaseAuthError(error: unknown): GoogleSignInOutcome {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'auth/popup-closed-by-user':
      case 'auth/cancelled-popup-request':
      case 'auth/user-cancelled':
        // User intentionally dismissed the popup or superseded it; keep UI silent.
        return { status: 'cancelled' };

      case 'auth/popup-blocked':
        return {
          status: 'popup_blocked',
          message:
            'Your browser blocked the Google sign-in window. Please allow pop-ups for this site or continue with redirect sign-in.',
        };

      case 'auth/unauthorized-domain': {
        const host =
          typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        return {
          status: 'error',
          message: `Google Sign-In is not authorized for ${host}. Add it to Authorized Domains in Firebase Authentication.`,
        };
      }

      case 'auth/network-request-failed':
        return {
          status: 'error',
          message:
            'Network connection failed while contacting Google. Please check your internet connection and try again.',
        };

      case 'auth/operation-not-allowed':
        return {
          status: 'error',
          message:
            'Google Sign-In is currently disabled for this Firebase project.',
        };

      case 'auth/user-disabled':
        return {
          status: 'error',
          message: 'This Google account has been disabled for this application.',
        };

      case 'auth/account-exists-with-different-credential':
        return {
          status: 'error',
          message:
            'An account already exists with this email using a different sign-in method.',
        };

      case 'auth/too-many-requests':
        return {
          status: 'error',
          message: 'Too many sign-in attempts. Please wait a moment and try again.',
        };

      default:
        console.error('Firebase Auth error:', error.code, error.message);
        return {
          status: 'error',
          message: 'Unable to complete Google Sign-In. Please try again.',
        };
    }
  }

  console.error('Unexpected Google Sign-In error:', error);
  return {
    status: 'error',
    message: 'Unable to complete Google Sign-In. Please try again.',
  };
}

export async function signInWithGoogle(): Promise<GoogleSignInOutcome> {
  try {
    const credential = await signInWithPopup(auth, googleProvider);
    return { status: 'success', user: credential.user };
  } catch (error) {
    return mapFirebaseAuthError(error);
  }
}

export async function signInWithGoogleRedirect(): Promise<GoogleSignInOutcome> {
  try {
    await signInWithRedirect(auth, googleProvider);
    // Browser navigates away; only reached if redirect cannot initiate.
    return { status: 'cancelled' };
  } catch (error) {
    return mapFirebaseAuthError(error);
  }
}

export async function consumeGoogleRedirectResult(): Promise<GoogleSignInOutcome | null> {
  try {
    const result = await getRedirectResult(auth);
    if (!result) return null;
    return { status: 'success', user: result.user };
  } catch (error) {
    const mapped = mapFirebaseAuthError(error);
    return mapped.status === 'cancelled' ? null : mapped;
  }
}

export async function signOutUser() {
  return firebaseSignOut(auth);
}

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

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();
