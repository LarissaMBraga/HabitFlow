import { getApp, getApps, initializeApp } from 'firebase/app';
import * as FirebaseAuth from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBIQukPivtqXEJIwIpdrGd4vIvA9RQOBoc',
  authDomain: 'habitflow-8c6a0.firebaseapp.com',
  projectId: 'habitflow-8c6a0',
  storageBucket: 'habitflow-8c6a0.firebasestorage.app',
  messagingSenderId: '797131719736',
  appId: '1:797131719736:web:c577a022dcc593b89892cd',
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

const getReactNativePersistence = (
  FirebaseAuth as unknown as {
    getReactNativePersistence: (
      storage: typeof AsyncStorage,
    ) => NonNullable<Parameters<typeof FirebaseAuth.initializeAuth>[1]>['persistence'];
  }
).getReactNativePersistence;

const auth = (() => {
  try {
    return FirebaseAuth.initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    return FirebaseAuth.getAuth(app);
  }
})();

const db = getFirestore(app);

export { app, auth, db };