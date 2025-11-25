'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { db } from '../db/db';
import { screenplay, breakdown, location, cast, breakdown_casts, element_category, element, tag, breakdown_tag, users } from '../db/schema';
import { eq, and, sql } from 'drizzle-orm';

/**
 * Return a list of available locations (id + name)
 */
export async function getLocations() {
  const session = await auth();
  const user = session?.user;
  if (!user) return [];

  const rows = await db.select({ id: location.id, name: location.name }).from(location);
  return rows;
}

/**
 * Fetch location names for a set of breakdown row ids
 * Returns a map of breakdown id to location name
 */
export async function getBreakdownLocations(breakdownIds: string[]) {
  const session = await auth();
  const user = session?.user;
  if (!user) return {};

  if (!breakdownIds || breakdownIds.length === 0) return {};

  const { inArray } = await import('drizzle-orm');
  const rows = await db
    .select({
      breakdownId: breakdown.id,
      locationName: location.name,
    })
    .from(breakdown)
    .leftJoin(location, eq(breakdown.shoot_location_id, location.id))
    .where(inArray(breakdown.id, breakdownIds));

  const map: Record<string, string> = {};
  for (const row of rows) {
    if ((row as any).locationName) {
      map[(row as any).breakdownId] = (row as any).locationName;
    }
  }
  return map;
}

/**
 * Create a new location row and return its id and name
 */
export async function createLocation(name: string, googleMapUrl?: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  // Insert using the Drizzle schema property name. The schema maps `google_map_url`
  // to the physical column `address`, so using the schema property ensures the
  // correct column is targeted. Let the DB populate default timestamps.
  try {
    await db.insert(location).values({ id, name, google_map_url: googleMapUrl ?? null } as any);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('createLocation insert failed', { err, payload: { id, name, googleMapUrl } });
    throw err;
  }
  return { id, name };
}

/**
 * Assign a location to a set of breakdown rows
 */
export async function assignLocations(breakdownIds: string[], locationId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  // simple loop update to avoid complex query builder usage
  for (const id of breakdownIds) {
    await db.update(breakdown).set({ shoot_location_id: locationId }).where(eq(breakdown.id, id));
  }
  return { success: true, updated: breakdownIds.length };
}

/**
 * Return a list of available cast members (id + name)
 */
export async function getCast() {
  const session = await auth();
  const user = session?.user;
  if (!user) return [];

  const rows = await db.select({ id: cast.id, name: cast.name }).from(cast);
  return rows;
}

/**
 * Fetch cast names for a set of breakdown row ids
 * Returns a map of breakdown id to array of cast assignments (with character names)
 */
export async function getBreakdownCasts(breakdownIds: string[]) {
  const session = await auth();
  const user = session?.user;
  if (!user) return {};

  if (!breakdownIds || breakdownIds.length === 0) return {};

  const { inArray } = await import('drizzle-orm');
  const rows = await db
    .select({
      breakdownId: breakdown_casts.breakdown_id,
      castName: cast.name,
      castId: cast.id,
      characterName: breakdown_casts.character_name,
    })
    .from(breakdown_casts)
    .leftJoin(cast, eq(breakdown_casts.cast_id, cast.id))
    .where(inArray(breakdown_casts.breakdown_id, breakdownIds));

  const map: Record<string, Array<{ castId: string; castName: string; characterName: string | null }>> = {};
  for (const row of rows) {
    const bid = (row as any).breakdownId;
    const cname = (row as any).castName;
    const cid = (row as any).castId;
    const charName = (row as any).characterName;
    if (bid && cname && cid) {
      if (!map[bid]) map[bid] = [];
      map[bid].push({ castId: cid, castName: cname, characterName: charName });
    }
  }
  return map;
}

/**
 * Create a new cast member and return its id and name
 */
export async function createCast(name: string, age?: number, gender?: string, contactInfo?: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  
  try {
    await db.insert(cast).values({
      id,
      name,
      age: age ?? null,
      gender: gender ?? null,
      contact_info: contactInfo ?? null,
      user_id: user.id,
      created_at: now,
      updated_at: now,
    } as any);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('createCast insert failed', { err, payload: { id, name } });
    throw err;
  }
  return { id, name };
}

/**
 * Assign cast members to a breakdown row with character mappings (replaces existing assignments)
 * @param breakdownId - The breakdown row ID
 * @param assignments - Array of { castId, characterName } mappings
 */
export async function assignCasts(breakdownId: string, assignments: Array<{ castId: string; characterName?: string }>) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  // Delete existing assignments for this breakdown row
  await db.delete(breakdown_casts).where(eq(breakdown_casts.breakdown_id, breakdownId));

  // Insert new assignments
  if (assignments.length > 0) {
    const values = assignments.map(a => ({
      breakdown_id: breakdownId,
      cast_id: a.castId,
      character_name: a.characterName ?? null,
    }));
    await db.insert(breakdown_casts).values(values as any);
  }

  return { success: true, assigned: assignments.length };
}

/**
 * Tag all mentions of a character across all breakdown rows with a specific cast member
 * @param screenplayId - The screenplay ID to search within
 * @param characterName - The character name to match
 * @param castId - The cast member ID to assign
 */
export async function tagAllMentions(screenplayId: string, characterName: string, castId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  // Get all breakdown rows for this screenplay
  const breakdownRows = await db.select().from(breakdown).where(eq(breakdown.screenplay_id, screenplayId));
  
  // Get the screenplay to access content_json
  const spRows = await db.select().from(screenplay).where(eq(screenplay.id, screenplayId)).limit(1);
  if (!spRows.length) throw new Error('Screenplay not found');
  const sp = spRows[0];
  
  const contentJson = sp.content_json;
  const updatedCount = 0;
  
  if (Array.isArray(contentJson) && contentJson.length) {
    // Group nodes into scenes to match with breakdown rows
    const scenes: { heading: string; characters: string[] }[] = [];
    let current: { heading: string; characters: string[] } | null = null;
    
    for (const n of contentJson) {
      if (!n) continue;
      if (n.type === 'scene') {
        const heading = Array.isArray(n.children) ? n.children.map((c: any) => c.text).join('\n') : (n.sceneLabel || '');
        current = { heading, characters: [] };
        scenes.push(current);
      } else if (n.type === 'character' && current) {
        const text = Array.isArray(n.children) && n.children[0] ? (n.children[0].text || '').trim() : (n.sceneLabel || '').trim();
        if (text && !current.characters.includes(text)) {
          current.characters.push(text);
        }
      } else if (!current) {
        current = { heading: '', characters: [] };
        scenes.push(current);
      }
    }
    
    // For each breakdown row, check if the character appears and insert/update assignment
    for (let i = 0; i < breakdownRows.length; i++) {
      const row = breakdownRows[i];
      const scene = scenes[i];
      
      if (scene && scene.characters.includes(characterName)) {
        // Check if this assignment already exists
        const existing = await db
          .select()
          .from(breakdown_casts)
          .where(
            and(
              eq(breakdown_casts.breakdown_id, row.id),
              eq(breakdown_casts.cast_id, castId)
            )
          )
          .limit(1);
        
        if (existing.length === 0) {
          // Insert new assignment
          await db.insert(breakdown_casts).values({
            breakdown_id: row.id,
            cast_id: castId,
            character_name: characterName,
          } as any);
        } else {
          // Update character name if needed
          await db
            .update(breakdown_casts)
            .set({ character_name: characterName })
            .where(
              and(
                eq(breakdown_casts.breakdown_id, row.id),
                eq(breakdown_casts.cast_id, castId)
              )
            );
        }
      }
    }
  }
  
  return { success: true, updated: updatedCount };
}

/**
 * Create breakdown rows for a screenplay by grouping scene blocks from `content_json`.
 * If no structured JSON is available, falls back to a simple heading-scan of `content`.
 * Returns the number of created rows and their ids.
 */
export async function createBreakdownFromScreenplay(screenplayId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const rows = await db.select().from(screenplay).where(eq(screenplay.id, screenplayId)).limit(1);
  if (!rows.length) throw new Error('Screenplay not found');
  const sp = rows[0];

  if (user.role !== 'ADMIN' && sp.author_id !== user.id) throw new Error('Unauthorized');

  const contentJson = sp.content_json;
  const scenes: { heading: string; excerpt?: string }[] = [];

  // Idempotency: if breakdown rows already exist for this screenplay, skip creation
  const existing = await db.select().from(breakdown).where(eq(breakdown.screenplay_id, screenplayId)).limit(1);
  if (existing.length) {
    return { success: true, created: 0, ids: [], alreadyExists: true };
  }

  if (Array.isArray(contentJson) && contentJson.length) {
    // Group nodes into scenes similar to the editor grouping logic
    let current: { heading: string; nodes: any[] } | null = null;
    for (const n of contentJson) {
      if (!n) continue;
      if (n.type === 'scene') {
        const heading = Array.isArray(n.children) ? n.children.map((c: any) => c.text).join('\n') : (n.sceneLabel || '');
        const excerpt = Array.isArray(n.children) ? n.children.slice(0, 6).map((c: any) => c.text).join('\n') : '';
        current = { heading, nodes: [n] };
        scenes.push({ heading, excerpt });
      } else {
        if (!current) {
          current = { heading: '', nodes: [n] };
          scenes.push({ heading: '', excerpt: '' });
        } else {
          current.nodes.push(n);
        }
      }
    }
  } else if (sp.content) {
    // Fallback: scan raw text for common heading patterns
    const lines = (sp.content || '').replace(/\r/g, '').split('\n');
    const headingRe = /^\s*(INT\.|EXT\.|INT\/EXT\.|EXT\.INT\.|INT|EXT)\b/i;
    let current: { heading: string; lines: string[] } | null = null;
    for (const line of lines) {
      if (headingRe.test(line)) {
        if (current) scenes.push({ heading: current.heading, excerpt: current.lines.slice(0, 6).join('\n') });
        current = { heading: line.trim(), lines: [] };
        continue;
      }
      if (!current) continue;
      current.lines.push(line);
    }
    if (current) scenes.push({ heading: current.heading, excerpt: current.lines.slice(0, 6).join('\n') });
  }

  const now = new Date().toISOString();
  const createdIds: string[] = [];

  if (!scenes.length) {
    // Create one empty breakdown row if no scenes detected
    const id = crypto.randomUUID();
    await db.insert(breakdown).values({
      id,
      screenplay_id: screenplayId,
      scene_number: 1,
      scene_label: sp.title ?? '',
      description: sp.logline ?? '',
      elements_count: 0,
      pages: '',
      notes: null,
      preview_url: null,
      created_at: now,
      updated_at: now,
    });
    createdIds.push(id);
  } else {
    for (let i = 0; i < scenes.length; i++) {
      const s = scenes[i];
      const id = crypto.randomUUID();
      await db.insert(breakdown).values({
        id,
        screenplay_id: screenplayId,
        scene_number: i + 1,
        scene_label: (s.heading || '').slice(0, 64),
        description: s.excerpt ?? '',
        elements_count: 0,
        pages: '',
        notes: null,
        preview_url: null,
        created_at: now,
        updated_at: now,
      });
      createdIds.push(id);
    }
  }

  return { success: true, created: createdIds.length, ids: createdIds };
}

export async function breakdownExists(screenplayId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const rows = await db.select().from(breakdown).where(eq(breakdown.screenplay_id, screenplayId)).limit(1);
  return rows.length > 0;
}

/**
 * Fetch breakdown rows for a given screenplay id.
 */
export async function getBreakdownByScreenplay(screenplayId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const rows = await db.select().from(breakdown).where(eq(breakdown.screenplay_id, screenplayId)).orderBy(breakdown.scene_number);
  return rows;
}

/**
 * Return true if any breakdown rows exist for any screenplay belonging to the given movie id.
 */
export async function getBreakdownExistsForMovie(movieId: string) {
  const session = await auth();
  const user = session?.user;
  // don't redirect from this helper; return false when unauthenticated so callers can decide
  if (!user) return false;

  const srows = await db.select({ id: screenplay.id }).from(screenplay).where(eq(screenplay.movie_id, movieId));
  if (!srows || srows.length === 0) return false;

  for (const s of srows) {
    const b = await db.select().from(breakdown).where(eq(breakdown.screenplay_id, (s as any).id)).limit(1);
    if (b.length) return true;
  }
  return false;
}

/**
 * Return the screenplay id (first found) that already has breakdown rows for the given movie id.
 * Returns `null` if none found.
 */
export async function getScreenplayIdWithBreakdown(movieId: string) {
  const session = await auth();
  const user = session?.user;
  // don't redirect here — return null if unauthenticated
  if (!user) return null;

  const srows = await db.select({ id: screenplay.id }).from(screenplay).where(eq(screenplay.movie_id, movieId));
  if (!srows || srows.length === 0) return null;

  for (const s of srows) {
    // s may be typed loosely here; access id via (s as any).id
    const sid = (s as any).id;
    const b = await db.select().from(breakdown).where(eq(breakdown.screenplay_id, sid)).limit(1);
    if (b.length) return sid;
  }
  return null;
}

/**
 * Return preview data for a given breakdown row id: heading, nodes and character list
 */
export async function getScenePreview(breakdownId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const bro = await db.select().from(breakdown).where(eq(breakdown.id, breakdownId)).limit(1);
  if (!bro.length) throw new Error('Breakdown row not found');
  const b = bro[0];

  const spRows = await db.select().from(screenplay).where(eq(screenplay.id, b.screenplay_id)).limit(1);
  if (!spRows.length) throw new Error('Screenplay not found');
  const sp = spRows[0];

  const contentJson = sp.content_json;
  const scenes: { heading: string; nodes: any[] }[] = [];

  if (Array.isArray(contentJson) && contentJson.length) {
    let current: { heading: string; nodes: any[] } | null = null;
    for (const n of contentJson) {
      if (!n) continue;
      if (n.type === 'scene') {
        const heading = Array.isArray(n.children) ? n.children.map((c: any) => c.text).join('\n') : (n.sceneLabel || '');
        current = { heading, nodes: [n] };
        scenes.push(current);
      } else {
        if (!current) {
          current = { heading: '', nodes: [n] };
          scenes.push(current);
        } else {
          current.nodes.push(n);
        }
      }
    }
  }

  const idx = (b.scene_number || 1) - 1;
  let target: { heading: string; nodes: any[] } | null = null;
  if (scenes.length && scenes[idx]) target = scenes[idx];

  // if no structured scene found, fall back to description
  if (!target) {
    const fallbackNodes = [{ type: 'action', id: crypto.randomUUID(), children: [{ text: b.description ?? '' }] }];
    const chars: string[] = [];
    return { heading: b.scene_label || '', nodes: fallbackNodes, characters: chars };
  }

  // detect characters in nodes (unique, in order)
  const chars: string[] = [];
  const seen = new Set<string>();
  for (const n of target.nodes) {
    if (!n) continue;
    if (n.type === 'character') {
      const text = Array.isArray(n.children) && n.children[0] ? (n.children[0].text || '').trim() : (n.sceneLabel || '').trim();
      if (text && !seen.has(text)) { seen.add(text); chars.push(text); }
    }
  }

  return { heading: target.heading || '', nodes: target.nodes || [], characters: chars };
}

/**
 * Get breakdown row by ID
 */
export async function getBreakdownById(breakdownId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const rows = await db.select().from(breakdown).where(eq(breakdown.id, breakdownId)).limit(1);
  if (!rows.length) return null;
  return rows[0];
}

/**
 * Get all breakdowns for a screenplay
 */
export async function getBreakdownsByScreenplayId(screenplayId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const rows = await db
    .select()
    .from(breakdown)
    .where(eq(breakdown.screenplay_id, screenplayId))
    .orderBy(breakdown.scene_number);
  
  return rows;
}

/**
 * Get scene content (nodes) for a breakdown row
 */
export async function getSceneContent(breakdownId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const preview = await getScenePreview(breakdownId);
  return preview;
}

/**
 * Save scene note for a breakdown row
 */
export async function saveSceneNote(breakdownId: string, note: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  await db.update(breakdown).set({ notes: note }).where(eq(breakdown.id, breakdownId));
  return { success: true };
}

/**
 * Get scene note for a breakdown row
 */
export async function getSceneNote(breakdownId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const rows = await db.select({ notes: breakdown.notes }).from(breakdown).where(eq(breakdown.id, breakdownId)).limit(1);
  if (!rows.length) return null;
  return rows[0].notes;
}

// ============ ELEMENT CATEGORY OPERATIONS ============

/**
 * Get all element categories for the current user
 */
export async function getElementCategories() {
  const session = await auth();
  const user = session?.user;
  if (!user) return [];

  const categories = await db.select().from(element_category).orderBy(element_category.name);
  return categories;
}

/**
 * Create a new element category
 */
export async function createElementCategory(name: string, description?: string, defaultColor?: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  
  await db.insert(element_category).values({
    id,
    name,
    description: description ?? null,
    default_color: defaultColor ?? '#cccccc',
    created_by: user.id,
    created_at: now,
    updated_at: now,
  } as any);
  
  return { id, name };
}

/**
 * Update element category
 */
export async function updateElementCategory(categoryId: string, name: string, description?: string, defaultColor?: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const now = new Date().toISOString();
  
  await db.update(element_category)
    .set({
      name,
      description: description ?? null,
      default_color: defaultColor ?? '#cccccc',
      updated_at: now,
    })
    .where(eq(element_category.id, categoryId));
  
  return { success: true };
}

/**
 * Delete element category
 */
export async function deleteElementCategory(categoryId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  await db.delete(element_category).where(eq(element_category.id, categoryId));
  return { success: true };
}

// ============ ELEMENT OPERATIONS ============

/**
 * Get all elements for a specific category
 */
export async function getElementsByCategory(categoryId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) return [];

  const elements = await db.select().from(element).where(eq(element.category_id, categoryId)).orderBy(element.name);
  return elements;
}

/**
 * Create a new element under a category
 */
export async function createElement(categoryId: string, name: string, icon?: string, defaultColor?: string, defaultQty?: number) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  
  await db.insert(element).values({
    id,
    category_id: categoryId,
    name,
    icon: icon ?? null,
    default_color: defaultColor ?? null,
    default_qty: defaultQty ?? 1,
    created_by: user.id,
    created_at: now,
    updated_at: now,
  } as any);
  
  return { id, name };
}

/**
 * Get existing element by category and name, or create a new one
 * Name matching is case-insensitive to prevent duplicates like "john" and "JOHN"
 */
export async function getOrCreateElement(categoryId: string, name: string, icon?: string, defaultColor?: string, defaultQty?: number) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  // Check if element already exists with this name in this category (case-insensitive)
  const existing = await db.select().from(element)
    .where(and(
      eq(element.category_id, categoryId),
      sql`lower(${element.name}) = lower(${name})`
    ))
    .limit(1);

  if (existing.length > 0) {
    return { id: existing[0].id, name: existing[0].name, existed: true };
  }

  // Create new element - store with original casing
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  
  await db.insert(element).values({
    id,
    category_id: categoryId,
    name,
    icon: icon ?? null,
    default_color: defaultColor ?? null,
    default_qty: defaultQty ?? 1,
    created_by: user.id,
    created_at: now,
    updated_at: now,
  } as any);
  
  return { id, name, existed: false };
}


export async function updateElement(elementId: string, name: string, icon?: string, defaultColor?: string, defaultQty?: number) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const now = new Date().toISOString();
  
  await db.update(element)
    .set({
      name,
      icon: icon ?? null,
      default_color: defaultColor ?? null,
      default_qty: defaultQty ?? 1,
      updated_at: now,
    })
    .where(eq(element.id, elementId));
  
  return { success: true };
}

/**
 * Delete element
 */
export async function deleteElement(elementId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  await db.delete(element).where(eq(element.id, elementId));
  return { success: true };
}

/**
 * Update element notes
 */
export async function updateElementNotes(elementId: string, notes: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const now = new Date().toISOString();
  
  await db.update(element)
    .set({
      notes: notes || null,
      updated_at: now,
    })
    .where(eq(element.id, elementId));
  
  return { success: true };
}

// ============ TAG OPERATIONS ============

/**
 * Get all tags for a specific element
 */
export async function getTagsByElement(elementId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) return [];

  const tags = await db.select().from(tag).where(eq(tag.element_id, elementId)).orderBy(tag.name);
  return tags;
}

/**
 * Create a new tag under an element
 */
export async function createTag(elementId: string, name: string, color?: string, shortCode?: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  
  await db.insert(tag).values({
    id,
    element_id: elementId,
    name,
    color: color ?? null,
    short_code: shortCode ?? null,
    created_by: user.id,
    created_at: now,
    updated_at: now,
  } as any);
  
  return { id, name };
}

/**
 * Update tag
 */
export async function updateTag(tagId: string, name: string, color?: string, shortCode?: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const now = new Date().toISOString();
  
  await db.update(tag)
    .set({
      name,
      color: color ?? null,
      short_code: shortCode ?? null,
      updated_at: now,
    })
    .where(eq(tag.id, tagId));
  
  return { success: true };
}

/**
 * Delete tag
 */
export async function deleteTag(tagId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  await db.delete(tag).where(eq(tag.id, tagId));
  return { success: true };
}

// ============ BREAKDOWN TAG OPERATIONS ============

/**
 * Get all tag instances for a breakdown row
 */
export async function getBreakdownTags(breakdownId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) return [];

  const tags = await db
    .select({
      id: breakdown_tag.id,
      elementId: breakdown_tag.element_id,
      tagId: breakdown_tag.tag_id,
      anchorStart: breakdown_tag.anchor_start,
      anchorEnd: breakdown_tag.anchor_end,
      contextText: breakdown_tag.context_text,
      occurrenceIndex: breakdown_tag.occurrence_index,
      notes: breakdown_tag.notes,
      elementName: element_category.name,
      elementColor: element_category.default_color,
    })
    .from(breakdown_tag)
    .leftJoin(element_category, eq(breakdown_tag.element_id, element_category.id))
    .where(eq(breakdown_tag.breakdown_id, breakdownId));
  
  return tags;
}

/**
 * Create a tag instance in a breakdown (marking content in script)
 */
export async function createBreakdownTag(
  breakdownId: string,
  elementId: string,
  tagId?: string,
  anchorStart?: number,
  anchorEnd?: number,
  contextText?: string,
  occurrenceIndex?: number
) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  
  // Check if this exact tag already exists at this position to avoid duplicates
  if (anchorStart !== undefined && anchorEnd !== undefined) {
    const existing = await db
      .select()
      .from(breakdown_tag)
      .where(
        and(
          eq(breakdown_tag.breakdown_id, breakdownId),
          eq(breakdown_tag.element_id, elementId),
          eq(breakdown_tag.anchor_start, anchorStart),
          eq(breakdown_tag.anchor_end, anchorEnd)
        )
      )
      .limit(1);
    
    if (existing.length > 0) {
      return { id: existing[0].id, success: true, duplicate: true };
    }
  }
  
  await db.insert(breakdown_tag).values({
    id,
    breakdown_id: breakdownId,
    element_id: elementId,
    tag_id: tagId ?? null,
    anchor_start: anchorStart ?? null,
    anchor_end: anchorEnd ?? null,
    context_text: contextText ?? null,
    occurrence_index: occurrenceIndex ?? 1,
    created_by: user.id,
    created_at: now,
    updated_at: now,
  } as any);
  
  return { id, success: true, duplicate: false };
}

/**
 * Delete a breakdown tag instance
 */
export async function deleteBreakdownTag(breakdownTagId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  await db.delete(breakdown_tag).where(eq(breakdown_tag.id, breakdownTagId));
  return { success: true };
}

/**
 * Get all elements (tags) with their tagged scenes for a specific screenplay
 * Used for the Elements table view
 */
export async function getElementsWithScenes(screenplayId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) return [];

  // Get all elements with their category info (including notes)
  const allElements = await db
    .select({
      id: element.id,
      name: element.name,
      categoryId: element.category_id,
      categoryName: element_category.name,
      color: element.default_color,
      categoryColor: element_category.default_color,
      notes: element.notes,
    })
    .from(element)
    .leftJoin(element_category, eq(element.category_id, element_category.id))
    .orderBy(element.name);

  // Get all breakdowns for this screenplay
  const breakdowns = await db
    .select({
      id: breakdown.id,
      sceneNumber: breakdown.scene_number,
      sceneLabel: breakdown.scene_label,
    })
    .from(breakdown)
    .where(eq(breakdown.screenplay_id, screenplayId))
    .orderBy(breakdown.scene_number);

  // Get all breakdown tags for this screenplay's breakdowns
  const breakdownIds = breakdowns.map(b => b.id);
  
  let taggedScenes: { tagId: string; breakdownId: string; sceneNumber: number; sceneLabel: string | null }[] = [];
  
  if (breakdownIds.length > 0) {
    const { inArray } = await import('drizzle-orm');
    const tags = await db
      .select({
        tagId: breakdown_tag.tag_id,
        breakdownId: breakdown_tag.breakdown_id,
      })
      .from(breakdown_tag)
      .where(inArray(breakdown_tag.breakdown_id, breakdownIds));
    
    // Map tag to scene info
    taggedScenes = tags
      .filter(t => t.tagId !== null)
      .map(t => {
        const b = breakdowns.find(br => br.id === t.breakdownId);
        return {
          tagId: t.tagId!,
          breakdownId: t.breakdownId,
          sceneNumber: b?.sceneNumber ?? 0,
          sceneLabel: b?.sceneLabel ?? null,
        };
      });
  }

  // Build result with unique scenes per element
  // Group by normalized name to handle case variations (john, JOHN, John -> single entry)
  // Merge notes from all case variations (prefer first non-null notes)
  const normalizedMap = new Map<string, typeof allElements[0]>();
  
  allElements.forEach(el => {
    const normalized = el.name.toLowerCase();
    const existing = normalizedMap.get(normalized);
    
    if (!existing) {
      // First occurrence
      normalizedMap.set(normalized, el);
    } else if (!existing.notes && el.notes) {
      // Merge: use notes from this element if existing doesn't have notes
      normalizedMap.set(normalized, { ...existing, notes: el.notes });
    }
  });

  const uniqueElements = Array.from(normalizedMap.values());

  const result = uniqueElements.map((el, index) => {
    const scenes = taggedScenes
      .filter(ts => {
        // Check if tag matches this element (case-insensitive)
        const tagElement = allElements.find(ae => ae.id === ts.tagId);
        return tagElement && tagElement.name.toLowerCase() === el.name.toLowerCase();
      })
      .reduce((acc, ts) => {
        // Deduplicate by breakdown ID
        if (!acc.find(s => s.breakdownId === ts.breakdownId)) {
          acc.push(ts);
        }
        return acc;
      }, [] as typeof taggedScenes)
      .sort((a, b) => a.sceneNumber - b.sceneNumber);

    return {
      index: index + 1,
      id: el.id,
      name: el.name,
      categoryId: el.categoryId,
      categoryName: el.categoryName,
      color: el.color || el.categoryColor || '#cccccc',
      taggedScenes: scenes,
      notes: el.notes || '',
    };
  });

  return result;
}

/**
 * Delete multiple elements by their IDs
 * Deletes all breakdown_tags associated with these elements first, then the elements themselves
 */
export async function deleteElements(elementIds: string[]) {
  const session = await auth();
  const user = session?.user;
  if (!user) throw new Error('Unauthorized');

  if (!elementIds || elementIds.length === 0) return { success: false, message: 'No elements to delete' };

  try {
    const { inArray } = await import('drizzle-orm');
    
    // First, delete all breakdown_tags that reference these elements
    await db.delete(breakdown_tag).where(inArray(breakdown_tag.element_id, elementIds));
    
    // Then, delete the elements themselves
    await db.delete(element).where(inArray(element.id, elementIds));

    return { success: true, message: `Successfully deleted ${elementIds.length} element(s)` };
  } catch (error) {
    console.error('Error deleting elements:', error);
    throw new Error('Failed to delete elements');
  }
}

/**
 * Delete breakdown tags for specific elements
 * This removes the tags from scenes but keeps the elements
 */
export async function deleteElementTags(elementIds: string[]) {
  const session = await auth();
  const user = session?.user;
  if (!user) throw new Error('Unauthorized');

  if (!elementIds || elementIds.length === 0) return { success: false, message: 'No tags to delete' };

  try {
    const { inArray } = await import('drizzle-orm');
    
    // Delete all breakdown_tags that reference these elements
    const result = await db.delete(breakdown_tag).where(inArray(breakdown_tag.element_id, elementIds));

    return { success: true, message: 'Successfully deleted tags from scenes' };
  } catch (error) {
    console.error('Error deleting tags:', error);
    throw new Error('Failed to delete tags');
  }
}

/**
 * Get screenplay metadata with author info for reports
 */
export async function getScreenplayMetadata(screenplayId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const result = await db
    .select({
      id: screenplay.id,
      title: screenplay.title,
      version: screenplay.version,
      created_at: screenplay.created_at,
      scene_count: screenplay.scene_count,
      author_name: users.name,
    })
    .from(screenplay)
    .leftJoin(users, eq(screenplay.author_id, users.id))
    .where(eq(screenplay.id, screenplayId))
    .limit(1);

  return result[0] || null;
}

/**
 * Get location info for a specific breakdown
 */
export async function getBreakdownLocationInfo(breakdownId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const result = await db
    .select({
      locationId: location.id,
      locationName: location.name,
      googleMapUrl: location.google_map_url,
    })
    .from(breakdown)
    .leftJoin(location, eq(breakdown.shoot_location_id, location.id))
    .where(eq(breakdown.id, breakdownId))
    .limit(1);

  return result[0] || null;
}

/**
 * Get breakdown summary - elements grouped with their tags
 */
export async function getBreakdownSummary(breakdownId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const tags = await db
    .select({
      id: breakdown_tag.id,
      categoryId: breakdown_tag.element_id, // This references element_category.id
      categoryName: element_category.name,
      categoryColor: element_category.default_color,
      contextText: breakdown_tag.context_text,
      tagId: breakdown_tag.tag_id,
    })
    .from(breakdown_tag)
    .leftJoin(element_category, eq(breakdown_tag.element_id, element_category.id))
    .where(eq(breakdown_tag.breakdown_id, breakdownId));

  // Group by element category
  const grouped: Record<string, any> = {};
  
  for (const tagEntry of tags) {
    const categoryId = tagEntry.categoryId;
    if (!categoryId) continue;

    if (!grouped[categoryId]) {
      grouped[categoryId] = {
        id: categoryId,
        name: tagEntry.categoryName,
        categoryName: tagEntry.categoryName,
        color: tagEntry.categoryColor || '#cccccc',
        tags: [],
        tagSet: new Set<string>(), // Track lowercase versions to avoid duplicates
      };
    }

    // Add the context text (the actual tagged content) as a tag, normalized to lowercase
    if (tagEntry.contextText) {
      const lowerTag = tagEntry.contextText.toLowerCase();
      if (!grouped[categoryId].tagSet.has(lowerTag)) {
        grouped[categoryId].tagSet.add(lowerTag);
        grouped[categoryId].tags.push(lowerTag);
      }
    }
  }

  // Remove the tagSet before returning (only used for deduplication)
  return Object.values(grouped).map(({ tagSet, ...rest }) => rest);
}

/**
 * Get element list for all scenes in a screenplay
 * Returns all tags grouped by element/category with their scene occurrences
 */
export async function getElementList(screenplayId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  // Get all breakdown tags for this screenplay
  const tags = await db
    .select({
      tagId: breakdown_tag.id,
      categoryId: breakdown_tag.element_id,
      categoryName: element_category.name,
      categoryColor: element_category.default_color,
      contextText: breakdown_tag.context_text,
      sceneNumber: breakdown.scene_number,
      sceneLabel: breakdown.scene_label,
      breakdownId: breakdown.id,
    })
    .from(breakdown_tag)
    .leftJoin(element_category, eq(breakdown_tag.element_id, element_category.id))
    .leftJoin(breakdown, eq(breakdown_tag.breakdown_id, breakdown.id))
    .where(eq(breakdown.screenplay_id, screenplayId))
    .orderBy(breakdown.scene_number);

  // Group by category first, then collect tags
  const grouped: Record<string, any> = {};

  for (const tagEntry of tags) {
    if (!tagEntry.contextText || !tagEntry.categoryId) continue;

    const categoryId = tagEntry.categoryId;
    const lowerTag = tagEntry.contextText.toLowerCase();

    // Initialize category if not exists
    if (!grouped[categoryId]) {
      grouped[categoryId] = {
        categoryId,
        categoryName: tagEntry.categoryName || 'Unknown',
        categoryColor: tagEntry.categoryColor || '#cccccc',
        tags: {},
      };
    }

    // Initialize tag if not exists
    if (!grouped[categoryId].tags[lowerTag]) {
      grouped[categoryId].tags[lowerTag] = {
        tag: lowerTag,
        scenes: [],
        sceneSet: new Set<number>(),
      };
    }

    // Add scene if not already added
    if (tagEntry.sceneNumber && !grouped[categoryId].tags[lowerTag].sceneSet.has(tagEntry.sceneNumber)) {
      grouped[categoryId].tags[lowerTag].sceneSet.add(tagEntry.sceneNumber);
      grouped[categoryId].tags[lowerTag].scenes.push({
        sceneNumber: tagEntry.sceneNumber,
        sceneLabel: tagEntry.sceneLabel,
        breakdownId: tagEntry.breakdownId,
      });
    }
  }

  // Convert to array and remove sceneSet
  return Object.values(grouped).map((category: any) => ({
    ...category,
    tags: Object.values(category.tags).map(({ sceneSet, ...rest }: any) => rest),
  }));
}

/**
 * Get element list for a specific scene (breakdown)
 * Returns all tags for a single scene grouped by element/category
 */
export async function getElementListByScene(breakdownId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  // Get all breakdown tags for this specific scene
  const tags = await db
    .select({
      tagId: breakdown_tag.id,
      categoryId: breakdown_tag.element_id,
      categoryName: element_category.name,
      categoryColor: element_category.default_color,
      contextText: breakdown_tag.context_text,
      sceneNumber: breakdown.scene_number,
      sceneLabel: breakdown.scene_label,
      breakdownId: breakdown.id,
    })
    .from(breakdown_tag)
    .leftJoin(element_category, eq(breakdown_tag.element_id, element_category.id))
    .leftJoin(breakdown, eq(breakdown_tag.breakdown_id, breakdown.id))
    .where(eq(breakdown_tag.breakdown_id, breakdownId));

  // Group by category first, then collect tags
  const grouped: Record<string, any> = {};

  for (const tagEntry of tags) {
    if (!tagEntry.contextText || !tagEntry.categoryId) continue;

    const categoryId = tagEntry.categoryId;
    const lowerTag = tagEntry.contextText.toLowerCase();

    // Initialize category if not exists
    if (!grouped[categoryId]) {
      grouped[categoryId] = {
        categoryId,
        categoryName: tagEntry.categoryName || 'Unknown',
        categoryColor: tagEntry.categoryColor || '#cccccc',
        tags: {},
      };
    }

    // Initialize tag if not exists
    if (!grouped[categoryId].tags[lowerTag]) {
      grouped[categoryId].tags[lowerTag] = {
        tag: lowerTag,
        scenes: [],
      };
    }

    // Add scene (should only be one for this query, but keeping consistent structure)
    grouped[categoryId].tags[lowerTag].scenes.push({
      sceneNumber: tagEntry.sceneNumber,
      sceneLabel: tagEntry.sceneLabel,
      breakdownId: tagEntry.breakdownId,
    });
  }

  // Convert to array
  return Object.values(grouped).map((category: any) => ({
    ...category,
    tags: Object.values(category.tags),
  }));
}
