'use server';

import { auth } from '@/lib/auth/authConfig';
import { db } from '@/lib/db/db';
import { censor_script, screenplay } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { CensorScriptRow } from '@/types/screenplay';

/**
 * Get censor_script row by screenplay id
 */
export async function getCensorScript(screenplayId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) throw new Error('Unauthorized');

  const rows = await db.select().from(censor_script).where(eq(censor_script.screenplay_id, screenplayId)).limit(1);
  if (!rows.length) return null;
  return rows[0];
}

/**
 * Initialize a censor script from the screenplay content by extracting dialogue blocks.
 * Stores the entries array as JSON string in the `dialogue` column (schema is a single-row per screenplay).
 */
export async function initCensorScriptFromScreenplay(screenplayId: string): Promise<CensorScriptRow[]> {
  const session = await auth();
  const user = session?.user;
  if (!user) throw new Error('Unauthorized');

  const spRows = await db.select().from(screenplay).where(eq(screenplay.id, screenplayId)).limit(1);
  if (!spRows.length) throw new Error('Screenplay not found');
  const sp = spRows[0];

  const contentJson = sp.content_json || [];
  const entries: Array<{ tcrStart: string; tcrEnd: string; description: string; dialogue: string; subtitle: string }> = [];

  // Walk through content_json and collect dialogue blocks only
  for (const node of contentJson as Array<{type?: string; children?: Array<{text?: string}>}>) {
    if (!node) continue;
    if (node.type === 'dialogue') {
      const text = (node.children || []).map((c: {text?: string}) => c.text).join('\n').trim();
      entries.push({ tcrStart: '', tcrEnd: '', description: '', dialogue: text, subtitle: '' });
    }
  }

  const now = new Date().toISOString();
  // delete any existing rows for this screenplay and insert entries as individual rows
  await db.delete(censor_script).where(eq(censor_script.screenplay_id, screenplayId));
  const out: CensorScriptRow[] = [];
  for (let i = 0; i < entries.length; i++) {
    const ent = entries[i];
    const line_number = i + 1;
    await db.insert(censor_script).values({
      screenplay_id: screenplayId,
      line_number,
      tcr: '',
      description: ent.description || '',
      dialogue: ent.dialogue || '',
      subtitle: ent.subtitle || '',
      comment: '',
      created_at: now,
      updated_at: now,
    });
    out.push({ id: '', tcrStart: '', tcrEnd: '', description: ent.description || '', dialogue: ent.dialogue || '', subtitle: ent.subtitle || '', comment: '', line_number });
  }

  return out;
}

/**
 * Upsert censor script (replace entries). We store the entries array as JSON in `dialogue`.
 */
export async function upsertCensorScript(screenplayId: string, entries: CensorScriptRow[]) {
  const session = await auth();
  const user = session?.user;
  if (!user) throw new Error('Unauthorized');

  // For the row-per-entry model, replace existing rows with the provided entries
  return await saveCensorBatch(screenplayId, entries);
}

/**
 * Get all censor_script rows for a screenplay, ordered by line_number.
 * Returns rows mapped to the editor-friendly shape (tcrStart, tcrEnd, description, dialogue, subtitle, comment, id, line_number)
 */
export async function getAllCensorRows(screenplayId: string): Promise<CensorScriptRow[]> {
  const session = await auth();
  const user = session?.user;
  if (!user) throw new Error('Unauthorized');

  const rows = await db.select().from(censor_script).where(eq(censor_script.screenplay_id, screenplayId)).orderBy(censor_script.line_number);
  return (rows || []).map(r => {
    const tcrRaw = r.tcr || '';
    // try to split into start/end by common separators
    let tcrStart = '';
    let tcrEnd = '';
    if (tcrRaw.includes('->')) {
      const parts = tcrRaw.split('->').map((s: string) => s.trim());
      tcrStart = parts[0] || '';
      tcrEnd = parts[1] || '';
    } else if (tcrRaw.includes(' ')) {
      const parts = tcrRaw.split(' ').filter(Boolean);
      tcrStart = parts[0] || '';
      tcrEnd = parts[1] || '';
    } else {
      tcrStart = tcrRaw;
    }
    return {
      id: r.id,
      line_number: r.line_number,
      tcrStart,
      tcrEnd,
      description: r.description || '',
      dialogue: r.dialogue || '',
      subtitle: r.subtitle || '',
      comment: r.comment || '',
    };
  });
}

/**
 * Save a batch of censor rows for a screenplay. This replaces existing rows for the screenplay
 * with the provided array. Each entry should include line_number and fields; id is optional.
 */
export async function saveCensorBatch(screenplayId: string, entries: CensorScriptRow[]) {
  const session = await auth();
  const user = session?.user;
  if (!user) throw new Error('Unauthorized');

  // Normalize: map tcrStart/tcrEnd into tcr string
  const now = new Date().toISOString();

  // Begin by deleting existing rows for this screenplay
  await db.delete(censor_script).where(eq(censor_script.screenplay_id, screenplayId));

  // Insert new rows
  for (const e of entries) {
    const tcr = [e.tcrStart || '', e.tcrEnd || ''].filter(Boolean).join(' ').trim();
    const line_number = typeof e.line_number === 'number' ? e.line_number : 0;
    await db.insert(censor_script).values({
      screenplay_id: screenplayId,
      line_number,
      tcr,
      description: e.description || '',
      dialogue: e.dialogue || '',
      subtitle: e.subtitle || '',
      comment: e.comment || '',
      created_at: now,
      updated_at: now,
    });
  }

  return { success: true };
}

/**
 * Update a single censor row by id. Partial fields allowed.
 */
export async function updateCensorRow(screenplayId: string, rowId: string, patch: Partial<CensorScriptRow>) {
  const session = await auth();
  const user = session?.user;
  if (!user) throw new Error('Unauthorized');

  const setObj: Record<string, any> = {};
  if (patch.tcrStart !== undefined || patch.tcrEnd !== undefined) {
    const tcr = [patch.tcrStart || '', patch.tcrEnd || ''].filter(Boolean).join(' ').trim();
    setObj.tcr = tcr;
  }
  if (patch.description !== undefined) setObj.description = patch.description;
  if (patch.dialogue !== undefined) setObj.dialogue = patch.dialogue;
  if (patch.subtitle !== undefined) setObj.subtitle = patch.subtitle;
  if (patch.comment !== undefined) setObj.comment = patch.comment;
  if (patch.line_number !== undefined) setObj.line_number = patch.line_number;
  setObj.updated_at = new Date().toISOString();

  await db.update(censor_script).set(setObj).where(and(eq(censor_script.id, rowId), eq(censor_script.screenplay_id, screenplayId)));
  return { success: true };
}

/**
 * Delete a censor row by id
 */
export async function deleteCensorRow(screenplayId: string, rowId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) throw new Error('Unauthorized');

  await db.delete(censor_script).where(and(eq(censor_script.id, rowId), eq(censor_script.screenplay_id, screenplayId)));
  return { success: true };
}


