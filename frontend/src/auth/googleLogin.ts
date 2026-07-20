// src/auth/googleLogin.ts

import { signInWithPopup, User as FirebaseUserType } from "firebase/auth";
import { auth, googleProvider } from "../firebase";
import type { FirebaseUser } from "@/types";

export interface GoogleLoginResult {
  user?: FirebaseUserType;
  error?: string;
}

export const loginWithGoogle = async (): Promise<GoogleLoginResult> => {
  try {
    const result = await signInWithPopup(auth, googleProvider);

    console.log("Google User:", result.user);

    // Firebase JWT Token
    const token = await result.user.getIdToken();

    console.log("Firebase Token:", token);

    return { user: result.user };
  } catch (error) {
    console.error("Google Login Error:", error);
    return { error: error instanceof Error ? error.message : 'Google login failed' };
  }
};
