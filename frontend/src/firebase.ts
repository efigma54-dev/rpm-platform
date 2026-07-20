// src/firebase.ts

import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import {
  getAuth,
  GoogleAuthProvider,
  RecaptchaVerifier,
  Auth,
} from "firebase/auth";

// Firebase Configuration
const firebaseConfig = {
  apiKey: "your_firebase_api_key",
  authDomain: "rpm-platform-a2c6c.firebaseapp.com",
  projectId: "rpm-platform-a2c6c",
  storageBucket: "rpm-platform-a2c6c.firebasestorage.app",
  messagingSenderId: "354606534656",
  appId: "1:354606534656:web:275a89f5eb30b6a621c8e5",
  measurementId: "G-GWPLRY88N0",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Analytics
const analytics = getAnalytics(app);

// Authentication
export const auth: Auth = getAuth(app);

// Google Provider
export const googleProvider = new GoogleAuthProvider();

// reCAPTCHA Export
export { RecaptchaVerifier };

// Export Firebase App
export default app;
