'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { DJANGO_BREAKDOWN } from '../apiRoutes';
import serverApiClient from '../server-api-client';

/**
 * Helper to ensure authentication and get session
 */
async function ensureAuth() {
  const session = await auth();
  if (!session?.user) redirect('/auth/login');
  return session;
}

// ============ LOCATION OPERATIONS ============

/**
 * Return a list of available locations (id + name)
 */
export async function getLocations() {
  const session = await auth();
  if (!session?.user) return [];

  try {
    return await serverApiClient.get(DJANGO_BREAKDOWN.locations());
  } catch (error) {
    console.error('Error fetching locations:', error);
    return [];
  }
}

/**
 * Fetch location names for a set of breakdown row ids
 */
export async function getBreakdownLocations(breakdownIds: string[]) {
  const session = await auth();
  if (!session?.user || !breakdownIds || breakdownIds.length === 0) return {};

  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.locationsByBreakdowns(), { 
      breakdown_ids: breakdownIds 
    });
  } catch (error) {
    console.error('Error fetching breakdown locations:', error);
    return {};
  }
}

/**
 * Create a new location row and return its id and name
 */
export async function createLocation(name: string, googleMapUrl?: string) {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.createLocation(), { 
      name, 
      google_map_url: googleMapUrl 
    });
  } catch (error: any) {
    throw new Error(`Failed to create location: ${error.message}`);
  }
}

/**
 * Assign a location to a set of breakdown rows
 */
export async function assignLocations(breakdownIds: string[], locationId: string) {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.assignLocations(), { 
      breakdown_ids: breakdownIds, 
      location_id: locationId 
    });
  } catch (error: any) {
    throw new Error(`Failed to assign locations: ${error.message}`);
  }
}

// ============ CAST OPERATIONS ============

/**
 * Return a list of available cast members (id + name)
 */
export async function getCast() {
  const session = await auth();
  if (!session?.user) return [];

  try {
    return await serverApiClient.get(DJANGO_BREAKDOWN.cast());
  } catch (error) {
    console.error('Error fetching cast:', error);
    return [];
  }
}

/**
 * Fetch cast names for a set of breakdown row ids
 */
export async function getBreakdownCasts(breakdownIds: string[]) {
  const session = await auth();
  if (!session?.user || !breakdownIds || breakdownIds.length === 0) return {};

  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.castsByBreakdowns(), { 
      breakdown_ids: breakdownIds 
    });
  } catch (error) {
    console.error('Error fetching breakdown casts:', error);
    return {};
  }
}

/**
 * Create a new cast member and return its id and name
 */
export async function createCast(name: string, age?: number, gender?: string, contactInfo?: string) {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.createCast(), { 
      name, age, gender, contact_info: contactInfo 
    });
  } catch (error: any) {
    throw new Error(`Failed to create cast: ${error.message}`);
  }
}

/**
 * Assign cast members to a breakdown row with character mappings
 */
export async function assignCasts(breakdownId: string, assignments: Array<{ castId: string; characterName?: string }>) {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.assignCasts(breakdownId), { assignments });
  } catch (error: any) {
    throw new Error(`Failed to assign casts: ${error.message}`);
  }
}

/**
 * Tag all mentions of a character across all breakdown rows with a specific cast member
 */
export async function tagAllMentions(screenplayId: string, characterName: string, castId: string) {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.tagAllMentions(), { 
      screenplay_id: screenplayId, 
      character_name: characterName, 
      cast_id: castId 
    });
  } catch (error: any) {
    throw new Error(`Failed to tag all mentions: ${error.message}`);
  }
}

// ============ BREAKDOWN OPERATIONS ============

/**
 * Create a single new breakdown scene with written content
 */
export async function createBreakdownScene(screenplayId: string, nodes: unknown[], afterSceneId?: string) {
  await ensureAuth();
  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.createScene(), { screenplay_id: screenplayId, nodes, after_scene_id: afterSceneId });
  } catch (error: any) {
    throw new Error(`Failed to create scene: ${error.message}`);
  }
}

/**
 * Update a breakdown scene's editable fields
 */
export async function updateBreakdownScene(breakdownId: string, data: { scene_label?: string; description?: string; pages?: string }) {
  await ensureAuth();
  try {
    return await serverApiClient.patch(DJANGO_BREAKDOWN.getById(breakdownId), data);
  } catch (error: any) {
    throw new Error(`Failed to update scene: ${error.message}`);
  }
}

/**
 * Duplicate a breakdown scene
 */
export async function duplicateBreakdownScene(breakdownId: string) {
  await ensureAuth();
  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.duplicateScene(breakdownId), {});
  } catch (error: any) {
    throw new Error(`Failed to duplicate scene: ${error.message}`);
  }
}

/**
 * Create breakdown rows for a screenplay
 */
export async function createBreakdownFromScreenplay(screenplayId: string) {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.createFromScreenplay(), { 
      screenplay_id: screenplayId 
    });
  } catch (error: any) {
    throw new Error(`Failed to create breakdown: ${error.message}`);
  }
}

/**
 * Check if breakdown exists for a screenplay
 */
export async function breakdownExists(screenplayId: string) {
  await ensureAuth();

  try {
    const data: any = await serverApiClient.get(DJANGO_BREAKDOWN.exists(screenplayId));
    return data?.exists || false;
  } catch (error) {
    console.error('Error checking breakdown exists:', error);
    return false;
  }
}

/**
 * Fetch breakdown rows for a given screenplay id
 */
export async function getBreakdownByScreenplay(screenplayId: string, omitted?: boolean) {
  await ensureAuth();

  try {
    let url = DJANGO_BREAKDOWN.byScreenplay(screenplayId);
    if (omitted !== undefined) url += `?omitted=${omitted}`;
    const result = await serverApiClient.get(url);
    console.log('[breakdown API] getBreakdownByScreenplay response:', JSON.stringify(result, null, 2));
    return result;
  } catch (error) {
    console.error('Error fetching breakdown by screenplay:', error);
    return [];
  }
}

/**
 * Check if breakdown exists for any screenplay in a movie
 */
export async function getBreakdownExistsForMovie(movieId: string) {
  const session = await auth();
  if (!session?.user) return false;

  try {
    const data: any = await serverApiClient.get(DJANGO_BREAKDOWN.existsForMovie(movieId));
    return data?.exists || false;
  } catch (error) {
    console.error('Error checking breakdown exists for movie:', error);
    return false;
  }
}

/**
 * Get screenplay ID that has breakdown for a movie
 */
export async function getScreenplayIdWithBreakdown(movieId: string) {
  const session = await auth();
  if (!session?.user) return null;

  try {
    const data: any = await serverApiClient.get(DJANGO_BREAKDOWN.screenplayWithBreakdown(movieId));
    return data?.screenplayId || null;
  } catch (error) {
    console.error('Error getting screenplay with breakdown:', error);
    return null;
  }
}

/**
 * Get scene preview for a breakdown row
 */
export async function getScenePreview(breakdownId: string) {
  await ensureAuth();

  try {
    const res = await serverApiClient.get(DJANGO_BREAKDOWN.preview(breakdownId));
    return res.data;
  } catch (error) {
    console.error('Error fetching scene preview:', error);
    return null;
  }
}

/**
 * Get breakdown row by ID
 */
export async function getBreakdownById(breakdownId: string) {
  await ensureAuth();

  try {
    return await serverApiClient.get(DJANGO_BREAKDOWN.getById(breakdownId));
  } catch (error) {
    console.error('Error fetching breakdown by id:', error);
    return null;
  }
}

/**
 * Get all breakdowns for a screenplay
 */
export async function getBreakdownsByScreenplayId(screenplayId: string) {
  return getBreakdownByScreenplay(screenplayId);
}

/**
 * Get scene content for a breakdown row
 */
export async function getSceneContent(breakdownId: string) {
  await ensureAuth();

  try {
    return await serverApiClient.get(DJANGO_BREAKDOWN.content(breakdownId));
  } catch (error) {
    console.error('Error fetching scene content:', error);
    return null;
  }
}

/**
 * Save scene note for a breakdown row
 */
export async function saveSceneNote(breakdownId: string, note: string) {
  await ensureAuth();

  try {
    return await serverApiClient.put(DJANGO_BREAKDOWN.saveNote(breakdownId), { note });
  } catch (error: any) {
    throw new Error(`Failed to save scene note: ${error.message}`);
  }
}

/**
 * Get scene note for a breakdown row
 */
export async function getSceneNote(breakdownId: string) {
  await ensureAuth();

  try {
    const data: any = await serverApiClient.get(DJANGO_BREAKDOWN.getNote(breakdownId));
    return data?.notes || '';
  } catch (error) {
    console.error('Error fetching scene note:', error);
    return '';
  }
}

// ============ ELEMENT CATEGORY OPERATIONS ============

/**
 * Get all element categories
 */
export async function getElementCategories(screenplayId?: string) {
  const session = await auth();
  if (!session?.user) return [];

  try {
    let url = DJANGO_BREAKDOWN.elementCategories();
    if (screenplayId) url += `?screenplay_id=${screenplayId}`;
    return await serverApiClient.get(url);
  } catch (error) {
    console.error('Error fetching element categories:', error);
    return [];
  }
}

/**
 * Create a new element category
 */
export async function createElementCategory(name: string, screenplayId?: string, description?: string, defaultColor?: string, icon?: string) {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.createElementCategory(), {
      name, screenplay_id: screenplayId, description, default_color: defaultColor, icon
    });
  } catch (error: any) {
    throw new Error(`Failed to create element category: ${error.message}`);
  }
}

/**
 * Update element category
 */
export async function updateElementCategory(categoryId: string, name: string, description?: string, defaultColor?: string, icon?: string) {
  await ensureAuth();

  try {
    return await serverApiClient.put(DJANGO_BREAKDOWN.updateElementCategory(categoryId), {
      name, description, default_color: defaultColor, icon
    });
  } catch (error: any) {
    throw new Error(`Failed to update element category: ${error.message}`);
  }
}

/**
 * Delete element category
 */
export async function deleteElementCategory(categoryId: string) {
  await ensureAuth();

  try {
    await serverApiClient.delete(DJANGO_BREAKDOWN.deleteElementCategory(categoryId));
    return { success: true };
  } catch (error: any) {
    throw new Error(`Failed to delete element category: ${error.message}`);
  }
}

// ============ ELEMENT OPERATIONS ============

/**
 * Get all elements for a specific category
 */
export async function getElementsByCategory(categoryId: string, breakdownId?: string) {
  const session = await auth();
  if (!session?.user) return [];

  try {
    let url = DJANGO_BREAKDOWN.elementsByCategory(categoryId);
    if (breakdownId) url += `?breakdown_id=${breakdownId}`;
    return await serverApiClient.get(url);
  } catch (error) {
    console.error('Error fetching elements by category:', error);
    return [];
  }
}

/**
 * Create a new element under a category
 */
export async function createElement(categoryId: string, name: string, icon?: string, defaultColor?: string, defaultQty?: number) {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.createElement(), { 
      category_id: categoryId, name, icon, default_color: defaultColor, default_qty: defaultQty 
    });
  } catch (error: any) {
    throw new Error(`Failed to create element: ${error.message}`);
  }
}

/**
 * Get existing element or create a new one
 */
export async function getOrCreateElement(categoryId: string, name: string, screenplayId?: string, icon?: string, defaultColor?: string, defaultQty?: number) {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.getOrCreateElement(), { 
      category_id: categoryId, name, screenplay_id: screenplayId, icon, default_color: defaultColor, default_qty: defaultQty 
    });
  } catch (error: any) {
    throw new Error(`Failed to get or create element: ${error.message}`);
  }
}

/**
 * Update element
 */
export async function updateElement(elementId: string, name: string, icon?: string, defaultColor?: string, defaultQty?: number) {
  await ensureAuth();

  try {
    return await serverApiClient.put(DJANGO_BREAKDOWN.updateElement(elementId), { 
      name, icon, default_color: defaultColor, default_qty: defaultQty 
    });
  } catch (error: any) {
    throw new Error(`Failed to update element: ${error.message}`);
  }
}

/**
 * Delete element
 */
export async function deleteElement(elementId: string) {
  await ensureAuth();

  try {
    await serverApiClient.delete(DJANGO_BREAKDOWN.deleteElement(elementId));
    return { success: true };
  } catch (error: any) {
    throw new Error(`Failed to delete element: ${error.message}`);
  }
}

/**
 * Update element notes
 */
export async function updateElementNotes(elementId: string, notes: string) {
  await ensureAuth();

  try {
    return await serverApiClient.put(DJANGO_BREAKDOWN.updateElementNotes(elementId), { notes });
  } catch (error: any) {
    throw new Error(`Failed to update element notes: ${error.message}`);
  }
}

// ============ TAG OPERATIONS ============

/**
 * Get all tags for a specific element
 */
export async function getTagsByElement(elementId: string) {
  const session = await auth();
  if (!session?.user) return [];

  try {
    return await serverApiClient.get(DJANGO_BREAKDOWN.tagsByElement(elementId));
  } catch (error) {
    console.error('Error fetching tags by element:', error);
    return [];
  }
}

/**
 * Create a new tag under an element
 */
export async function createTag(elementId: string, name: string, screenplayId?: string, color?: string, shortCode?: string) {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.createTag(), { 
      element_id: elementId, screenplay_id: screenplayId, name, color, short_code: shortCode 
    });
  } catch (error: any) {
    throw new Error(`Failed to create tag: ${error.message}`);
  }
}

/**
 * Update tag
 */
export async function updateTag(tagId: string, name: string, color?: string, shortCode?: string) {
  await ensureAuth();

  try {
    return await serverApiClient.put(DJANGO_BREAKDOWN.updateTag(tagId), { 
      name, color, short_code: shortCode 
    });
  } catch (error: any) {
    throw new Error(`Failed to update tag: ${error.message}`);
  }
}

/**
 * Delete tag
 */
export async function deleteTag(tagId: string) {
  await ensureAuth();

  try {
    await serverApiClient.delete(DJANGO_BREAKDOWN.deleteTag(tagId));
    return { success: true };
  } catch (error: any) {
    throw new Error(`Failed to delete tag: ${error.message}`);
  }
}

// ============ BREAKDOWN TAG OPERATIONS ============

/**
 * Get all tag instances for a breakdown row
 */
export async function getBreakdownTags(breakdownId: string) {
  const session = await auth();
  if (!session?.user) return [];

  try {
    return await serverApiClient.get(DJANGO_BREAKDOWN.breakdownTags(breakdownId));
  } catch (error) {
    console.error('Error fetching breakdown tags:', error);
    return [];
  }
}

/**
 * Create a tag instance in a breakdown
 */
export async function createBreakdownTag(
  breakdownId: string,
  elementId: string,
  screenplayId?: string,
  tagId?: string,
  anchorStart?: number,
  anchorEnd?: number,
  contextText?: string,
  occurrenceIndex?: number
) {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.createBreakdownTag(breakdownId), {
      element_id: elementId,
      screenplay_id: screenplayId,
      tag_id: tagId,
      anchor_start: anchorStart,
      anchor_end: anchorEnd,
      context_text: contextText,
      occurrence_index: occurrenceIndex,
    });
  } catch (error: any) {
    throw new Error(`Failed to create breakdown tag: ${error.message}`);
  }
}

/**
 * Delete a breakdown tag instance
 */
export async function deleteBreakdownTag(breakdownTagId: string) {
  await ensureAuth();

  try {
    await serverApiClient.delete(DJANGO_BREAKDOWN.deleteBreakdownTag(breakdownTagId));
    return { success: true };
  } catch (error: any) {
    throw new Error(`Failed to delete breakdown tag: ${error.message}`);
  }
}

/**
 * Mark a breakdown scene as omitted
 */
export async function omitBreakdown(breakdownId: string, isOmitted: boolean) {
  await ensureAuth();

  try {
    const res = await serverApiClient.patch(DJANGO_BREAKDOWN.getById(breakdownId), { is_omitted: String(isOmitted) });
    return res;
  } catch (error: any) {
    throw new Error(`Failed to omit breakdown: ${error.message}`);
  }
}

/**
 * Delete a single breakdown by ID
 */
export async function deleteBreakdown(breakdownId: string) {
  await ensureAuth();

  try {
    await serverApiClient.delete(DJANGO_BREAKDOWN.deleteBreakdown(breakdownId));
    return { success: true };
  } catch (error: any) {
    throw new Error(`Failed to delete breakdown: ${error.message}`);
  }
}

/**
 * Delete multiple breakdowns by their IDs
 */
export async function deleteBreakdownsMultiple(breakdownIds: string[]) {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.deleteBreakdownMultiple(), { 
      breakdown_ids: breakdownIds 
    });
  } catch (error: any) {
    throw new Error(`Failed to delete breakdowns: ${error.message}`);
  }
}

/**
 * Get all elements with their tagged scenes for a screenplay
 */
export async function getElementsWithScenes(screenplayId: string, breakdownId?: string) {
  await ensureAuth();

  try {
    let url = DJANGO_BREAKDOWN.elementsWithScenes(screenplayId);
    if (breakdownId) url += `?breakdown_id=${breakdownId}`;
    return await serverApiClient.get(url);
  } catch (error) {
    console.error('Error fetching elements with scenes:', error);
    return [];
  }
}

/**
 * Delete multiple elements by their IDs
 */
export async function deleteElements(elementIds: string[]) {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.deleteElements(), { 
      element_ids: elementIds 
    });
  } catch (error: any) {
    throw new Error(`Failed to delete elements: ${error.message}`);
  }
}

/**
 * Delete breakdown tags for specific elements
 */
export async function deleteElementTags(elementIds: string[]) {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.deleteElementTags(), { 
      element_ids: elementIds 
    });
  } catch (error: any) {
    throw new Error(`Failed to delete element tags: ${error.message}`);
  }
}

/**
 * Get screenplay metadata with author info
 */
export async function getScreenplayMetadata(screenplayId: string) {
  await ensureAuth();

  try {
    return await serverApiClient.get(DJANGO_BREAKDOWN.screenplayMetadata(screenplayId));
  } catch (error) {
    console.error('Error fetching screenplay metadata:', error);
    return null;
  }
}

/**
 * Get location info for a specific breakdown
 */
export async function getBreakdownLocationInfo(breakdownId: string) {
  await ensureAuth();

  try {
    return await serverApiClient.get(DJANGO_BREAKDOWN.locationInfo(breakdownId));
  } catch (error) {
    console.error('Error fetching breakdown location info:', error);
    return null;
  }
}

/**
 * Get breakdown summary
 */
export async function getBreakdownSummary(breakdownId: string) {
  await ensureAuth();

  try {
    return await serverApiClient.get(DJANGO_BREAKDOWN.breakdownSummary(breakdownId));
  } catch (error) {
    console.error('Error fetching breakdown summary:', error);
    return null;
  }
}

/**
 * Get element list for all scenes in a screenplay
 */
export async function getElementList(screenplayId: string) {
  await ensureAuth();

  try {
    return await serverApiClient.get(DJANGO_BREAKDOWN.elementList(screenplayId));
  } catch (error) {
    console.error('Error fetching element list:', error);
    return [];
  }
}

/**
 * Get element list for a specific scene
 */
export async function getElementListByScene(breakdownId: string) {
  await ensureAuth();

  try {
    return await serverApiClient.get(DJANGO_BREAKDOWN.elementListByScene(breakdownId));
  } catch (error) {
    console.error('Error fetching element list by scene:', error);
    return [];
  }
}
