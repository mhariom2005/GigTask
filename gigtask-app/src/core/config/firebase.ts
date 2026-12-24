import AsyncStorage from '@react-native-async-storage/async-storage';
import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  getAuth,
  initializeAuth,
  Persistence,
  // @ts-expect-error getReactNativePersistence is provided by Firebase's RN bundle at runtime
  getReactNativePersistence,
} from 'firebase/auth';
import { Firestore, getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

import { firebaseConfig, isFirebaseConfigured } from './env';

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;

function createFirebaseApp(): FirebaseApp {
  if (cachedApp) {
    return cachedApp;
  }

  if (getApps().length > 0) {
    cachedApp = getApp();
    return cachedApp;
  }

  cachedApp = initializeApp(firebaseConfig);
  return cachedApp;
}

export function getFirebaseAuth(): Auth {
  if (!isFirebaseConfigured()) {
    throw new Error(
      'Firebase is not configured. Copy .env.example to .env and add your Firebase Web App credentials.'
    );
  }

  if (cachedAuth) {
    return cachedAuth;
  }

  const app = createFirebaseApp();

  if (Platform.OS === 'web') {
    cachedAuth = getAuth(app);
    return cachedAuth;
  }

  try {
    const persistence: Persistence = getReactNativePersistence(AsyncStorage);
    cachedAuth = initializeAuth(app, { persistence });
  } catch {
    // Handles Fast Refresh / hot reload when Auth has already been initialized.
    cachedAuth = getAuth(app);
  }

  return cachedAuth;
}

export function getFirebaseDb(): Firestore {
  if (!isFirebaseConfigured()) {
    throw new Error(
      'Firebase is not configured. Copy .env.example to .env and add your Firebase Web App credentials.'
    );
  }

  if (cachedDb) {
    return cachedDb;
  }

  const app = createFirebaseApp();
  cachedDb = getFirestore(app);
  return cachedDb;
}
