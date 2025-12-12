'use server';

import { auth } from '@/lib/auth/authConfig';
import { DJANGO_SCREENPLAY } from '@/lib/apiRoutes';
import { CensorScriptRow } from '@/types/screenplay';

/**
 * Helper to get auth token
 */
async function getAuthToken() {
  const session = await auth();
  const user = session?.user;
  if (!user) throw new Error('Unauthorized');
  
  const token = (session as any)?.accessToken;
  if (!token) throw new Error('No access token');
  
  return { token, user };
}

/**
 * Helper to safely parse JSON response
 */
async function safeJsonParse(res: Response) {
  const text = await res.text();
  if (!text || text.trim() === '') {
    return null;
  }
  try {
    return JSON.parse(text);
  } catch (e) {
    console.error('Failed to parse JSON:', text);
    throw new Error('Invalid JSON response from server');
  }
}

/**
 * Get censor_script row by screenplay id
 */
export async function getCensorScript(screenplayId: string) {
  const { token } = await getAuthToken();

  try {
    const res = await fetch(DJANGO_SCREENPLAY.getCensorScript(screenplayId), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      console.error('Failed to get censor script:', res.status);
      return null;
    }

    const data = await safeJsonParse(res);
    return data || null;
  } catch (error) {
    console.error('Error getting censor script:', error);
    return null;
  }
}

/**
 * Get all censor_script rows for a screenplay, ordered by line_number.
 * Returns rows mapped to the editor-friendly shape (tcrStart, tcrEnd, description, dialogue, subtitle, comment, id, line_number)
 */
export async function getAllCensorRows(screenplayId: string): Promise<CensorScriptRow[]> {
  const { token } = await getAuthToken();

  try {
    const res = await fetch(DJANGO_SCREENPLAY.getAllCensorRows(screenplayId), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      console.error('Failed to get all censor rows:', res.status);
      return [];
    }

    const data = await safeJsonParse(res);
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
  const { token } = await getAuthToken();

  try {
    const res = await fetch(DJANGO_SCREENPLAY.initCensorScript(screenplayId), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) {
      const error = await res.text();
      console.error(`Failed to init censor script: ${res.status} - ${error}`);
      return [];
    }

    const data = await safeJsonParse(res);
    return data || [];
  } catch (error) {
    console.error('Error initializing censor script:', error);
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
 * Save a batch of censor rows for a screenplay. This replaces existing rows for the screenplay
 * with the provided array.
 */
export async function saveCensorBatch(screenplayId: string, entries: CensorScriptRow[]) {
  const { token } = await getAuthToken();

  try {
    const res = await fetch(DJANGO_SCREENPLAY.saveCensorBatch(screenplayId), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ entries }),
    });

    if (!res.ok) {
      const error = await res.text();
      console.error(`Failed to save censor batch: ${res.status} - ${error}`);
      return { success: false };
    }

    return { success: true };
  } catch (error) {
    console.error('Error saving censor batch:', error);
    return { success: false };
  }
}

/**
 * Update a single censor row by id. Partial fields allowed.
 */
export async function updateCensorRow(screenplayId: string, rowId: string, patch: Partial<CensorScriptRow>) {
  const { token } = await getAuthToken();

  try {
    const res = await fetch(DJANGO_SCREENPLAY.updateCensorRow(screenplayId, rowId), {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(patch),
    });

    if (!res.ok) {
      const error = await res.text();
      console.error(`Failed to update censor row: ${res.status} - ${error}`);
      return { success: false };
    }

    return { success: true };
  } catch (error) {
    console.error('Error updating censor row:', error);
    return { success: false };
  }
}

/**
 * Delete a censor row by id
 */
export async function deleteCensorRow(screenplayId: string, rowId: string) {
  const { token } = await getAuthToken();

  try {
    const res = await fetch(DJANGO_SCREENPLAY.deleteCensorRow(screenplayId, rowId), {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      const error = await res.text();
      console.error(`Failed to delete censor row: ${res.status} - ${error}`);
      return { success: false };
    }

    return { success: res.status === 204 || res.status === 200 };
  } catch (error) {
    console.error('Error deleting censor row:', error);
    return { success: false };
  }
}


