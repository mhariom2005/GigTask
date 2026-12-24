import { getFirebaseAuth } from '@core/config/firebase';
import { isFirebaseConfigured } from '@core/config/env';
import { mapAuthError } from '@core/errors/authErrorMapper';
import { User } from '@domain/entities/User';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';

function mapFirebaseUser(firebaseUser: FirebaseUser): User {
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email ?? '',
    displayName: firebaseUser.displayName,
  };
}

export class FirebaseAuthDataSource {
  async login(email: string, password: string): Promise<User> {
    try {
      const auth = getFirebaseAuth();
      const credential = await signInWithEmailAndPassword(auth, email, password);
      return mapFirebaseUser(credential.user);
    } catch (error) {
      throw mapAuthError(error);
    }
  }

  async register(email: string, password: string): Promise<User> {
    try {
      const auth = getFirebaseAuth();
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      return mapFirebaseUser(credential.user);
    } catch (error) {
      throw mapAuthError(error);
    }
  }

  async logout(): Promise<void> {
    try {
      if (!isFirebaseConfigured()) {
        return;
      }
      const auth = getFirebaseAuth();
      await signOut(auth);
    } catch (error) {
      throw mapAuthError(error);
    }
  }

  getCurrentUser(): User | null {
    if (!isFirebaseConfigured()) {
      return null;
    }
    const auth = getFirebaseAuth();
    return auth.currentUser ? mapFirebaseUser(auth.currentUser) : null;
  }

  observeAuthState(onChange: (user: User | null) => void): () => void {
    if (!isFirebaseConfigured()) {
      // Allow UI to render cleanly with a Firebase configuration banner.
      onChange(null);
      return () => undefined;
    }

    const auth = getFirebaseAuth();
    return onAuthStateChanged(auth, (firebaseUser) => {
      onChange(firebaseUser ? mapFirebaseUser(firebaseUser) : null);
    });
  }
}
