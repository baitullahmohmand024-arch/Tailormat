import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  linkWithCredential,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  User,
} from 'firebase/auth';
import { auth } from './firebaseClient';

export interface AuthUserIdentity {
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string | null;
  emailVerified: boolean;
  hasPasswordProvider: boolean;
}

export type GoogleSignInOutcome =
  | { status: 'success'; user: AuthUserIdentity }
  | { status: 'cancelled' }
  | { status: 'error'; message: string };

export type AppPasswordOutcome =
  | { status: 'success'; user: AuthUserIdentity }
  | { status: 'error'; requiresRecentLogin?: boolean; message: string };

export type PasswordResetOutcome =
  | { status: 'success' }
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
    hasPasswordProvider: user.providerData.some((p) => p.providerId === 'password'),
  };
}

export function hasPasswordProviderLinked(): boolean {
  return Boolean(auth.currentUser?.providerData.some((p) => p.providerId === 'password'));
}

export function subscribeToAuthChanges(
  callback: (user: AuthUserIdentity | null) => void
): () => void {
  return onAuthStateChanged(auth, (fbUser) => {
    callback(mapFirebaseUser(fbUser));
  });
}

function getAuthErrorCode(err: unknown): string {
  return typeof err === 'object' && err !== null && 'code' in err
    ? String((err as { code?: unknown }).code).toLowerCase()
    : '';
}

function isCancellationError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  const code = getAuthErrorCode(err);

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
  const code = getAuthErrorCode(err);

  if (lower.includes('network') || lower.includes('offline') || code.includes('network-request-failed')) {
    return 'Internet connection is required to sign in or update account settings. Your local TailorMate data remains offline-ready.';
  }
  if (code.includes('operation-not-allowed')) {
    return 'Email/Password sign-in is not enabled in Firebase Console yet. Enable Authentication -> Sign-in method -> Email/Password for project tailormat-247fc.';
  }
  if (
    code.includes('invalid-credential') ||
    code.includes('wrong-password') ||
    code.includes('user-not-found')
  ) {
    return 'Email or app password did not match. Enter the registered Google email and the app password you created during setup, or tap Reset Password.';
  }
  if (code.includes('invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (code.includes('weak-password')) {
    return 'App password must be at least 6 characters long.';
  }
  if (code.includes('too-many-requests')) {
    return 'Too many attempts detected. Wait a moment or use Reset Password.';
  }
  if (code.includes('requires-recent-login')) {
    return 'For your security, please re-verify with Google before changing your app password.';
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
  return raw || 'Authentication could not be completed.';
}

async function getNativeGoogleIdToken(): Promise<string | null> {
  let nativeResult;
  try {
    nativeResult = await FirebaseAuthentication.signInWithGoogle({
      useCredentialManager: true,
    });
  } catch (credMgrErr) {
    if (isCancellationError(credMgrErr)) {
      return null;
    }
    nativeResult = await FirebaseAuthentication.signInWithGoogle({
      useCredentialManager: false,
    });
  }
  return nativeResult.credential?.idToken ?? null;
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
      const idToken = await getNativeGoogleIdToken();
      if (!idToken) {
        return { status: 'cancelled' };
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

export async function signInWithEmailAndPasswordAccount(
  email: string,
  password: string
): Promise<GoogleSignInOutcome> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      status: 'error',
      message: 'You are currently offline. Connect to the internet to sign in with Email.',
    };
  }

  const trimmedEmail = email.trim();
  if (!trimmedEmail || !trimmedEmail.includes('@')) {
    return {
      status: 'error',
      message: 'Please enter the registered email address for your TailorMate account.',
    };
  }
  if (!password || password.length < 6) {
    return {
      status: 'error',
      message: 'Please enter your TailorMate app password (at least 6 characters).',
    };
  }

  try {
    const result = await signInWithEmailAndPassword(auth, trimmedEmail, password);
    const mapped = mapFirebaseUser(result.user);
    if (!mapped) {
      return { status: 'error', message: 'Signed in, but user session could not be verified.' };
    }
    return { status: 'success', user: mapped };
  } catch (err) {
    return { status: 'error', message: formatFriendlyAuthError(err) };
  }
}

export async function setOrUpdateAppPasswordForCurrentUser(
  newPassword: string
): Promise<AppPasswordOutcome> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      status: 'error',
      message: 'Internet connection is required to save your app password.',
    };
  }

  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.email) {
    return {
      status: 'error',
      message: 'Sign in with your Google account first to set an app password.',
    };
  }

  if (newPassword.length < 6) {
    return {
      status: 'error',
      message: 'App password must be at least 6 characters long.',
    };
  }

  try {
    const alreadyLinked = currentUser.providerData.some((p) => p.providerId === 'password');
    if (alreadyLinked) {
      await updatePassword(currentUser, newPassword);
    } else {
      const cred = EmailAuthProvider.credential(currentUser.email, newPassword);
      await linkWithCredential(currentUser, cred);
    }

    await currentUser.reload().catch(() => undefined);
    const refreshed = auth.currentUser ?? currentUser;
    const mapped = mapFirebaseUser(refreshed);
    if (!mapped) {
      return { status: 'error', message: 'Password saved, but session refresh failed.' };
    }
    return { status: 'success', user: mapped };
  } catch (err) {
    const code = getAuthErrorCode(err);
    if (code.includes('requires-recent-login')) {
      return {
        status: 'error',
        requiresRecentLogin: true,
        message: formatFriendlyAuthError(err),
      };
    }
    return {
      status: 'error',
      message: formatFriendlyAuthError(err),
    };
  }
}

export async function reauthenticateCurrentUserWithGoogle(): Promise<GoogleSignInOutcome> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    return signInWithGoogleAccount();
  }

  try {
    if (Capacitor.isNativePlatform()) {
      const idToken = await getNativeGoogleIdToken();
      if (!idToken) {
        return { status: 'cancelled' };
      }
      const cred = GoogleAuthProvider.credential(idToken);
      const res = await reauthenticateWithCredential(currentUser, cred);
      const mapped = mapFirebaseUser(res.user);
      if (!mapped) {
        return { status: 'error', message: 'Re-verification failed.' };
      }
      return { status: 'success', user: mapped };
    }

    const res = await reauthenticateWithPopup(currentUser, googleProvider);
    const mapped = mapFirebaseUser(res.user);
    if (!mapped) {
      return { status: 'error', message: 'Re-verification failed.' };
    }
    return { status: 'success', user: mapped };
  } catch (err) {
    if (isCancellationError(err)) {
      return { status: 'cancelled' };
    }
    return { status: 'error', message: formatFriendlyAuthError(err) };
  }
}

export async function sendAppPasswordResetEmail(email: string): Promise<PasswordResetOutcome> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      status: 'error',
      message: 'Internet connection is required to send a password reset email.',
    };
  }

  const trimmedEmail = email.trim();
  if (!trimmedEmail || !trimmedEmail.includes('@')) {
    return {
      status: 'error',
      message: 'Please enter a valid registered email address.',
    };
  }

  try {
    await sendPasswordResetEmail(auth, trimmedEmail);
    return { status: 'success' };
  } catch (err) {
    return {
      status: 'error',
      message: formatFriendlyAuthError(err),
    };
  }
}

export async function signOutGoogleAccount(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await FirebaseAuthentication.signOut().catch(() => undefined);
  }
  await signOut(auth).catch(() => undefined);
}
