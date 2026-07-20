// src/auth/phoneAuth.ts

import { User as FirebaseUserType, signInWithPhoneNumber, ConfirmationResult, RecaptchaVerifier } from "firebase/auth";
import { auth } from "../firebase";
import type { FirebaseUser } from "@/types";

export interface PhoneAuthResult {
  user?: FirebaseUserType;
  error?: string;
}

export interface OTPResult {
  verificationId?: string;
  error?: string;
}

// Setup reCAPTCHA
export const setupRecaptcha = (): RecaptchaVerifier => {
  if (!(window as any).recaptchaVerifier) {
    (window as any).recaptchaVerifier = new RecaptchaVerifier(
      auth,
      "recaptcha-container",
      {
        size: "normal",
        callback: (response: string) => {
          console.log("reCAPTCHA Solved");
        },
      }
    );
  }
  return (window as any).recaptchaVerifier;
};

// Send OTP
export const sendOTP = async (
  phoneNumber: string
): Promise<OTPResult> => {
  try {
    const appVerifier = setupRecaptcha();
    const confirmationResult = await signInWithPhoneNumber(
      auth,
      phoneNumber,
      appVerifier
    );

    (window as any).confirmationResult = confirmationResult;
    console.log("OTP Sent");

    return { verificationId: confirmationResult.verificationId };
  } catch (error) {
    console.error("Phone Auth Error:", error);
    return { error: error instanceof Error ? error.message : 'Failed to send OTP' };
  }
};

// Verify OTP
export const verifyOTP = async (
  otp: string
): Promise<PhoneAuthResult> => {
  try {
    const result = await (window as any).confirmationResult.confirm(otp);
    console.log("Phone Login Success:", result.user);

    return { user: result.user };
  } catch (error) {
    console.error("OTP Verification Error:", error);
    return { error: error instanceof Error ? error.message : 'OTP verification failed' };
  }
};
