import { initializeApp } from "firebase/app";
import { 
  initializeFirestore, 
  getFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager 
} from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_API_KEY,
  authDomain: import.meta.env.VITE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_APP_ID,
  measurementId: import.meta.env.VITE_MEASUREMENT_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

// Initialize Analytics conditionally with graceful dev fallback
let analytics = null;
let analyticsReady = null;
if (typeof window !== "undefined" && firebaseConfig.measurementId) {
  analyticsReady = isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
      return analytics;
    })
    .catch(() => null);
}

export { analytics, analyticsReady };

// Initialize Firestore with IndexedDB Multi-Tab Offline Persistence
let firestoreInstance;
try {
  firestoreInstance = initializeFirestore(app, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager(),
    }),
  });
} catch {
  firestoreInstance = getFirestore(app);
}

export const firestore = firestoreInstance;
export const db = firestoreInstance;
export const storage = getStorage(app);