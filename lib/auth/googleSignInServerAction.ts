"use server";

import { signIn } from "@/lib/auth/auth-node";

export const handleGoogleSignIn = async (returnUrl?: string | null) => {
  try {
    await signIn("google", { redirectTo: returnUrl || "/" });
  } catch (error) {
    throw error;
  }
};