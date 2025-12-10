'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { db } from '../db/db';
import { screenplay, screenplay_revision } from '../db/schema';
import { eq, and, or, desc } from 'drizzle-orm';

/**
 * Create a new screenplay. Requires an authenticated user.
 * @param params.title - screenplay title
 * @param params.movieId - id of movie this screenplay belongs to
 */
export async function createScreenplay({ title, movieId }: { title: string; movieId: string }) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  if (!title || !movieId) throw new Error('Missing required fields');

  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  await db.insert(screenplay).values({
    id,
    movie_id: movieId,
    author_id: user.id,
    title,
    content: '',
    content_json: [],
    word_count: 0,
    page_count: 0,
    scene_count: 0,
    version: 1,
    is_shared: false,
    created_at: now,
    updated_at: now,
  });

  return { success: true, id };
}

/**
 * Save / update an existing screenplay. Creates a revision snapshot.
 * Only the author or ADMIN can update.
 */
export async function saveScreenplay({
  id,
  content,
  content_json,
  title,
  logline,
  note,
}: {
  id: string;
  content?: string;
  content_json?: any;
  title?: string;
  logline?: string;
  note?: string;
}) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  // fetch existing
  const rows = await db.select().from(screenplay).where(eq(screenplay.id, id)).limit(1);
  if (!rows.length) throw new Error('Screenplay not found');
  const existing = rows[0];

  if (user.role !== 'ADMIN' && existing.author_id !== user.id) {
    throw new Error('Unauthorized');
  }

  const now = new Date().toISOString();

  // compute a lightweight content hash (sha256 of content or json)
  let hashSource = '';
  if (content) hashSource = content;
  else if (content_json) hashSource = JSON.stringify(content_json);
  else if (existing.content) hashSource = existing.content;
  else if (existing.content_json) hashSource = JSON.stringify(existing.content_json);

  let content_hash: string | null = null;
  try {
    const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(hashSource || ''));
    content_hash = Array.from(new Uint8Array(h)).map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (e) {
    // fallback to random id if subtle not available
    content_hash = crypto.randomUUID();
  }

  // update screenplay (no automatic revision creation)
  await db.update(screenplay).set({
    content: content ?? existing.content,
    content_json: content_json ?? existing.content_json,
    title: title ?? existing.title,
    logline: logline ?? existing.logline,
    // keep version unchanged - revisions are manual
    updated_at: now,
    content_hash,
  }).where(eq(screenplay.id, id));

  return { success: true, id };
}


/**
 * Rename a revision's note/title
 */
export async function renameRevision(revisionId: string, note: string, color?: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');
  const now = new Date().toISOString();
  // If color provided, update note, color and updated_at; otherwise update note and updated_at only
  if (typeof color !== 'undefined') {
    await db.update(screenplay_revision).set({ note, color, updated_at: now }).where(eq(screenplay_revision.id, revisionId));
  } else {
    await db.update(screenplay_revision).set({ note, updated_at: now }).where(eq(screenplay_revision.id, revisionId));
  }
  return { success: true };
}

/**
 * Duplicate a revision - creates a new revision row copying content and increments version
 */
export async function duplicateRevision(revisionId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const rows = await db.select().from(screenplay_revision).where(eq(screenplay_revision.id, revisionId)).limit(1);
  if (!rows.length) throw new Error('Revision not found');
  const rev = rows[0];

  // find max version for screenplay
  const versions = await db.select({ v: screenplay_revision.version }).from(screenplay_revision).where(eq(screenplay_revision.screenplay_id, rev.screenplay_id));
  const maxVersion = versions.reduce((m: number, r: any) => Math.max(m, r.v ?? 0), 0);

  const newRevId = crypto.randomUUID();
  const now = new Date().toISOString();

  await db.insert(screenplay_revision).values({
    id: newRevId,
    screenplay_id: rev.screenplay_id,
    author_id: user.id,
    version: maxVersion + 1,
    // append "-copy" to the duplicated revision's note to indicate a copy
    note: rev.note ? `${rev.note}-copy` : 'Copy',
    content: rev.content,
    content_json: rev.content_json,
    created_at: now,
    updated_at: now,
  });

  return { success: true, id: newRevId };
}

/**
 * Remove a revision by id
 */
export async function removeRevision(revisionId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  await db.delete(screenplay_revision).where(eq(screenplay_revision.id, revisionId));
  return { success: true };
}


/**
 * Update a revision's content/content_json. Only the author or ADMIN can update.
 */
export async function updateRevision(revisionId: string, content?: string, content_json?: any) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const rows = await db.select().from(screenplay_revision).where(eq(screenplay_revision.id, revisionId)).limit(1);
  if (!rows.length) throw new Error('Revision not found');
  const existing = rows[0];

  if (user.role !== 'ADMIN' && existing.author_id !== user.id) {
    throw new Error('Unauthorized');
  }

  await db.update(screenplay_revision).set({
    content: content ?? existing.content,
    content_json: content_json ?? existing.content_json,
  }).where(eq(screenplay_revision.id, revisionId));

  return { success: true, id: revisionId };
}

/**
 * Get a screenplay by id.
 */
export async function getScreenplayById(id: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const rows = await db.select().from(screenplay).where(eq(screenplay.id, id)).limit(1);
  if (!rows.length) return null;
  const sp = rows[0];

  // If not author and not shared and not admin, deny
  if (user.role !== 'ADMIN' && !sp.is_shared && sp.author_id !== user.id) {
    throw new Error('Unauthorized');
  }

  return sp;
}

/**
 * Get all screenplays. If movieId is provided, filter by movie.
 * Otherwise return screenplays the user owns or that are shared.
 */
export async function getAllScreenplays({ movieId }: { movieId?: string } = {}) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  if (movieId) {
    const rows = await db.select().from(screenplay).where(eq(screenplay.movie_id, movieId));
    return rows;
  }

  const rows = await db.select().from(screenplay).where(or(eq(screenplay.author_id, user.id), eq(screenplay.is_shared, true))).limit(100);
  return rows;
}

/**
 * Get revisions for a screenplay id (most recent first)
 */
export async function getScreenplayRevisions(screenplayId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');
  // order by updated_at so the most recently edited revision is first
  const rows = await db.select().from(screenplay_revision).where(eq(screenplay_revision.screenplay_id, screenplayId)).orderBy(desc(screenplay_revision.updated_at));
  return rows;
}


/**
 * Create a new revision for a screenplay. Returns the new revision id.
 */
export async function createRevision(screenplayId: string, content?: string, content_json?: any, note?: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  // ensure screenplay exists and user has write access
  const spRows = await db.select().from(screenplay).where(eq(screenplay.id, screenplayId)).limit(1);
  if (!spRows.length) throw new Error('Screenplay not found');
  const sp = spRows[0];
  if (user.role !== 'ADMIN' && sp.author_id !== user.id) throw new Error('Unauthorized');

  // find max version
  const versions = await db.select({ v: screenplay_revision.version }).from(screenplay_revision).where(eq(screenplay_revision.screenplay_id, screenplayId));
  const maxVersion = versions.reduce((m: number, r: any) => Math.max(m, r.v ?? 0), 0);

  const newRevId = crypto.randomUUID();
  const now = new Date().toISOString();

  await db.insert(screenplay_revision).values({
    id: newRevId,
    screenplay_id: screenplayId,
    author_id: user.id,
    version: maxVersion + 1,
    note: note ?? null,
    content: content ?? '',
    content_json: content_json ?? [],
    created_at: now,
    updated_at: now,
  });

  return { success: true, id: newRevId };
}

/**
 * Parse a Fountain or plain text screenplay into scenes.
 * This is a lightweight parser — it looks for common scene-heading patterns (INT./EXT./INT/EXT/EXT.INT)
 */
export async function parseFountain(content: string) {
  // no auth required — but keep auth check for consistency
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const lines = content.replace(/\r/g, '').split('\n');
  const scenes: { heading: string; lines: string[]; excerpt: string }[] = [];

  const headingRe = /^\s*(INT\.|EXT\.|INT\/EXT\.|EXT\.INT\.|INT|EXT)\b/i;
  let current: { heading: string; lines: string[] } | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (headingRe.test(line)) {
      // start new scene
      if (current) scenes.push({ heading: current.heading, lines: current.lines.slice(), excerpt: current.lines.slice(0, 6).join('\n') });
      current = { heading: line.trim(), lines: [] };
      continue;
    }
    if (!current) {
      // before first heading, ignore or treat as prologue — append to first scene if exists later
      continue;
    }
    current.lines.push(line);
  }
  if (current) scenes.push({ heading: current.heading, lines: current.lines.slice(), excerpt: current.lines.slice(0, 6).join('\n') });

  return scenes;
}

/**
 * Create a screenplay from parsed content. Accepts raw content (string) and optional parsed content_json.
 */
export async function createScreenplayFromParsed({ title, movieId, content, content_json }: { title: string; movieId: string; content: string; content_json?: any }) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  if (!title || !movieId) throw new Error('Missing required fields');

  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  // if content_json not provided, build a structured JSON that matches our editor blocks
  let json = content_json;
  if (!json) {
    // Helper: convert raw content into structured blocks
    const buildContentJsonFromText = (raw: string) => {
      const lines = (raw || '').replace(/\r/g, '').split('\n');
      const headingRe = /^\s*(INT\.|EXT\.|INT\/EXT\.|EXT\.INT\.|INT|EXT)\b/i;

      const isAllCaps = (s: string) => {
        const t = s.trim();
        if (!t) return false;
        // treat as caps if most letters are uppercase and there are no lowercase letters
        return /[A-Z0-9 \-\.\'\"]+/.test(t) && !/[a-z]/.test(t);
      };

      const isTransition = (s: string) => {
        const t = s.trim().toUpperCase();
        return t.endsWith('TO:') || t.startsWith('CUT TO') || t.startsWith('FADE OUT') || t.startsWith('FADE IN') || /TO:$/.test(t);
      };

      const blocks: any[] = [];
      let currentScene: any = null;
      let lastBlockType: string | null = null;

      const pushAction = (text: string) => {
        if (!text.trim()) return;
        blocks.push({ type: 'action', id: crypto.randomUUID(), children: [{ text: text }] });
        lastBlockType = 'action';
      };

      for (let i = 0; i < lines.length; i++) {
        const rawLine = lines[i];
        const line = rawLine.replace(/\t/g, '    ');
        if (!line.trim()) {
          // add a small paragraph break as action (skip adding empty nodes)
          lastBlockType = null;
          continue;
        }

        if (headingRe.test(line)) {
          // start new scene element with the heading as the first child
          const headingText = line.trim();
          currentScene = { type: 'scene', id: crypto.randomUUID(), children: [{ text: headingText }] };
          blocks.push(currentScene);
          lastBlockType = 'scene';
          continue;
        }

        const trimmed = line.trim();

        // parenthetical lines e.g. (whispering)
        if (trimmed.startsWith('(') && trimmed.endsWith(')')) {
          // strip the surrounding parentheses since the editor renders parens in the UI
          const inner = trimmed.slice(1, -1).trim();
          blocks.push({ type: 'parenthetical', id: crypto.randomUUID(), children: [{ text: inner }] });
          lastBlockType = 'parenthetical';
          continue;
        }

        // transitions (often uppercase and end with TO: or start with CUT TO)
        if (isTransition(trimmed)) {
          blocks.push({ type: 'transition', id: crypto.randomUUID(), children: [{ text: trimmed }] });
          lastBlockType = 'transition';
          continue;
        }

        // character lines: short, all-caps
        if (isAllCaps(trimmed) && trimmed.length <= 60) {
          // avoid misclassifying scene headings (already handled) and common transitions
          blocks.push({ type: 'character', id: crypto.randomUUID(), children: [{ text: trimmed }] });
          lastBlockType = 'character';
          continue;
        }

        // dialogue: if previous was character or parenthetical, treat as dialogue
        if (lastBlockType === 'character' || lastBlockType === 'parenthetical') {
          blocks.push({ type: 'dialogue', id: crypto.randomUUID(), children: [{ text: trimmed }] });
          lastBlockType = 'dialogue';
          continue;
        }

        // fallback: action/general
        blocks.push({ type: 'action', id: crypto.randomUUID(), children: [{ text: trimmed }] });
        lastBlockType = 'action';
      }

      // If no explicit scene headings were present, wrap everything in a general block list
      if (!blocks.some(b => b.type === 'scene')) {
        // compress consecutive actions into paragraphs
        const paras: any[] = [];
        let buf: string[] = [];
        for (const b of blocks) {
          if (b.type === 'action') {
            buf.push(b.children[0].text);
          } else {
            if (buf.length) {
              paras.push({ type: 'general', id: crypto.randomUUID(), children: [{ text: buf.join('\n') }] });
              buf = [];
            }
            paras.push(b);
          }
        }
        if (buf.length) paras.push({ type: 'general', id: crypto.randomUUID(), children: [{ text: buf.join('\n') }] });
        return paras;
      }

      return blocks;
    };

    json = buildContentJsonFromText(content || '');
  }

  await db.insert(screenplay).values({
    id,
    movie_id: movieId,
    author_id: user.id,
    title,
    content: content ?? '',
    content_json: json,
    word_count: 0,
    page_count: 0,
    scene_count: Array.isArray(json) ? json.filter((n:any)=>n.type==='scene').length : 0,
    version: 1,
    is_shared: false,
    created_at: now,
    updated_at: now,
  });

  // create initial revision
  await db.insert(screenplay_revision).values({
    id: crypto.randomUUID(),
    screenplay_id: id,
    author_id: user.id,
    version: 1,
    note: 'Initial import',
    content: content ?? '',
    content_json: json,
    created_at: now,
    updated_at: now,
  });

  return { success: true, id };
}
