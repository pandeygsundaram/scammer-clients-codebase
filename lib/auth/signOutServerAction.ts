"use server";

import { signOut } from "@/lib/auth/auth-node";

export const handleSignOut = async () => {
  try {
    await signOut({redirectTo:'/'});
  } catch (error) {
    throw error;
  }
};
