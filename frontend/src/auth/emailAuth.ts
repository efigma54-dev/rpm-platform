// src/auth/emailAuth.ts

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  User as FirebaseUser,
} from "firebase/auth";
import { auth } from "../firebase";

export interface AuthResult {
  user?: FirebaseUser;
  error?: string;
}

// Signup
export const signup = async (
  email: string,
  password: string
): Promise<AuthResult> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    console.log("Signup Success:", userCredential.user);

    return { user: userCredential.user };
  } catch (error) {
    console.error("Signup Error:", error);
    return { error: error instanceof Error ? error.message : 'Signup failed' };
  }
};

// Login
export const login = async (
  email: string,
  password: string
): Promise<AuthResult> => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    console.log("Login Success:", userCredential.user);

    return { user: userCredential.user };
  } catch (error) {
    console.error("Login Error:", error);
    return { error: error instanceof Error ? error.message : 'Login failed' };
  }
};

// Logout
export const logout = async (): Promise<{ error?: string }> => {
  try {
    await signOut(auth);
    console.log("Logout Success");
    return {};
  } catch (error) {
    console.error("Logout Error:", error);
    return { error: error instanceof Error ? error.message : 'Logout failed' };
  }
};
