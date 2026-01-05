// lib/auth/signOutServerAction.ts
'use server';

import { signOut } from '@/lib/auth/authConfig';

export async function handleSignOut() {
  try {
    console.log('Server-side sign out initiated');
    await signOut({ redirect: false });
    console.log('Server-side sign out completed');
  } catch (error) {
    console.error('Server-side sign out error:', error);
    throw error;
  }
}