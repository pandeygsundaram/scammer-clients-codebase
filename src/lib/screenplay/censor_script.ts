'use server';

import { DJANGO_SCREENPLAY } from '@/lib/apiRoutes';
import { CensorScriptRow } from '@/types/screenplay';
import serverApiClient from '../server-api-client';
import { auth } from '../auth/authConfig';
import { redirect } from 'next/navigation';

/**
 * Helper to ensure authentication and get session
 */
async function ensureAuth() {
  const session = await auth();
  if (!session?.user) redirect('/auth/login');
  return session;
}

/**
 * Get censor_script row by screenplay id
 */
export async function getCensorScript(screenplayId: string) {
  await ensureAuth();

  try {
    return await serverApiClient.get(DJANGO_SCREENPLAY.getCensorScript(screenplayId));
  } catch (error) {
    console.error('Error getting censor script:', error);
    return null;
  }
}

/**
 * Get all censor_script rows for a screenplay, ordered by line_number.
 */
export async function getAllCensorRows(screenplayId: string): Promise<CensorScriptRow[]> {
  await ensureAuth();

  try {
    const data: any = await serverApiClient.get(DJANGO_SCREENPLAY.getAllCensorRows(screenplayId));
    return data || [];
  } catch (error) {
    console.error('Error getting all censor rows:', error);
    return [];
  }
}

/**
 * Initialize a censor script from the screenplay content by extracting dialogue blocks.
 */
export async function initCensorScriptFromScreenplay(screenplayId: string): Promise<CensorScriptRow[]> {
  await ensureAuth();

  try {
    const data: any = await serverApiClient.post(DJANGO_SCREENPLAY.initCensorScript(screenplayId));
    return data || [];
  } catch (error: any) {
    console.error('Error initializing censor script:', error.response?.data || error.message);
    return [];
  }
}

/**
 * Upsert censor script (replace entries).
 */
export async function upsertCensorScript(screenplayId: string, entries: CensorScriptRow[]) {
  return await saveCensorBatch(screenplayId, entries);
}

/**
 * Save a batch of censor rows for a screenplay.
 */
export async function saveCensorBatch(screenplayId: string, entries: CensorScriptRow[]) {
  await ensureAuth();

  try {
    await serverApiClient.post(DJANGO_SCREENPLAY.saveCensorBatch(screenplayId), { entries });
    return { success: true };
  } catch (error: any) {
    console.error('Error saving censor batch:', error.response?.data || error.message);
    return { success: false };
  }
}

/**
 * Update a single censor row by id. Partial fields allowed.
 */
export async function updateCensorRow(screenplayId: string, rowId: string, patch: Partial<CensorScriptRow>) {
  await ensureAuth();

  try {
    await serverApiClient.put(DJANGO_SCREENPLAY.updateCensorRow(screenplayId, rowId), patch);
    return { success: true };
  } catch (error: any) {
    console.error('Error updating censor row:', error.response?.data || error.message);
    return { success: false };
  }
}

/**
 * Delete a censor row by id
 */
export async function deleteCensorRow(screenplayId: string, rowId: string) {
  await ensureAuth();

  try {
    await serverApiClient.delete(DJANGO_SCREENPLAY.deleteCensorRow(screenplayId, rowId));
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting censor row:', error.response?.data || error.message);
    return { success: false };
  }
}
