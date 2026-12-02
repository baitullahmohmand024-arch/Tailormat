import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { auth } from './firebaseClient';

export interface AuthUserIdentity {
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string | null;
  emailVerified: boolean;
}

export type GoogleSignInOutcome =
  | { status: 'success'; user: AuthUserIdentity }
  | { status: 'cancelled' }
  | { status: 'error'; message: string };

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

export function mapFirebaseUser(user: User | null): AuthUserIdentity | null {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email || '',
    displayName: user.displayName || user.email?.split('@')[0] || 'TailorMate User',
    photoUrl: user.photoURL || null,
    emailVerified: Boolean(user.emailVerified),
  };
}

export function subscribeToAuthChanges(
  callback: (user: AuthUserIdentity | null) => void
): () => void {
  return onAuthStateChanged(auth, (fbUser) => {
    callback(mapFirebaseUser(fbUser));
  });
}

function isCancellationError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code).toLowerCase()
      : '';

  return (
    code.includes('popup-closed-by-user') ||
    code.includes('cancelled-popup-request') ||
    code.includes('canceled') ||
    msg.includes('cancel') ||
    msg.includes('12501') ||
    msg.includes('user dismissed')
  );
}

function formatFriendlyAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (lower.includes('network') || lower.includes('offline')) {
    return 'Internet connection is required to sign in with Google. Your local TailorMate data remains offline-ready.';
  }
  if (lower.includes('popup-blocked')) {
    return 'Sign-in popup was blocked. Please allow popups or open the app directly.';
  }
  if (lower.includes('10:') || lower.includes('developer_error') || lower.includes('sha-1')) {
    return `Android Google Sign-In config/SHA-1 mismatch (${raw}). Verify the APK signing SHA-1 matches Firebase Console & android/app/google-services.json for com.tailormate.studio.`;
  }
  if (lower.includes('no credential') || lower.includes('nocredential')) {
    return 'No Google account was found on this device. Add a Google account in Android Settings and try again.';
  }
  return raw || 'Google sign-in could not be completed.';
}

export async function signInWithGoogleAccount(): Promise<GoogleSignInOutcome> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      status: 'error',
      message: 'You are currently offline. Connect to the internet to sign in with Google.',
    };
  }

  try {
    if (Capacitor.isNativePlatform()) {
      let nativeResult;
      try {
        nativeResult = await FirebaseAuthentication.signInWithGoogle({
          useCredentialManager: true,
        });
      } catch (credMgrErr) {
        if (isCancellationError(credMgrErr)) {
          return { status: 'cancelled' };
        }
        // Fallback to legacy GoogleSignInClient on devices without Credential Manager provider
        nativeResult = await FirebaseAuthentication.signInWithGoogle({
          useCredentialManager: false,
        });
      }

      const idToken = nativeResult.credential?.idToken;
      if (!idToken) {
        return {
          status: 'error',
          message: 'Google Sign-In did not return a valid ID token. Verify Web OAuth Client ID and SHA-1 in Firebase.',
        };
      }

      const credential = GoogleAuthProvider.credential(idToken);
      const webCred = await signInWithCredential(auth, credential);
      const mapped = mapFirebaseUser(webCred.user);
      if (!mapped) {
        return { status: 'error', message: 'Signed in, but user session could not be verified.' };
      }
      return { status: 'success', user: mapped };
    }

    const result = await signInWithPopup(auth, googleProvider);
    const mapped = mapFirebaseUser(result.user);
    if (!mapped) {
      return { status: 'error', message: 'Google sign-in returned an empty profile.' };
    }
    return { status: 'success', user: mapped };
  } catch (err) {
    if (isCancellationError(err)) {
      return { status: 'cancelled' };
    }
    return { status: 'error', message: formatFriendlyAuthError(err) };
  }
}

export async function signOutGoogleAccount(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await FirebaseAuthentication.signOut().catch(() => undefined);
  }
  await signOut(auth).catch(() => undefined);
}
