'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { DJANGO_BREAKDOWN, DJANGO_STRIPBOARD } from '../apiRoutes';
import serverApiClient from '../server-api-client';
import type { TagItem } from '@/types/breakdown';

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
export async function getLocations(): Promise<Array<{
  id: string;
  name: string;
  set_name?: string | null;
  city?: string | null;
  state?: string | null;
  address?: string | null;
  pincode?: string | null;
  google_map_url?: string | null;
  icon?: string | null;
}>> {
  const session = await auth();
  if (!session?.user) return [];

  try {
    const data = await serverApiClient.get(DJANGO_BREAKDOWN.locations());
    return Array.isArray(data) ? data : [];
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
export type CreatedLocation = { id: string; name: string; city?: string | null; state?: string | null };

export async function createLocation(
  name: string,
  googleMapUrl?: string,
  address?: string,
  city?: string,
  state?: string,
  pincode?: string,
  setName?: string,
  icon?: string,
): Promise<CreatedLocation> {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.createLocation(), {
      name,
      google_map_url: googleMapUrl,
      address,
      city,
      state,
      pincode,
      set_name: setName,
      icon,
    }) as unknown as CreatedLocation;
  } catch (error) {
    throw new Error(`Failed to create location: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function updateLocation(
  locationId: string,
  payload: {
    name?: string;
    google_map_url?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    set_name?: string;
    icon?: string;
  }
): Promise<CreatedLocation> {
  await ensureAuth();
  try {
    return await serverApiClient.patch(
      DJANGO_BREAKDOWN.updateLocation(locationId),
      payload
    ) as unknown as CreatedLocation;
  } catch (error) {
    throw new Error(`Failed to update location: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function deleteLocation(locationId: string) {
  await ensureAuth();
  const url = DJANGO_BREAKDOWN.deleteLocation(locationId);
  try {
    const response = await serverApiClient.delete(url);
    return response;
  } catch (error) {
    const responseBody = (error as { response?: { data?: unknown; status?: number } })?.response?.data as { error?: string; detail?: string } | undefined;
    console.error('[deleteLocation] error:', error instanceof Error ? error.message : String(error));
    const backendMessage = responseBody?.error ?? responseBody?.detail;
    throw new Error(backendMessage ?? `Failed to delete location: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Assign a location to a set of breakdown rows
 */
export async function assignLocations(breakdownIds: string[], locationIds: string | string[]) {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.assignLocations(), {
      breakdown_ids: breakdownIds,
      location_ids: Array.isArray(locationIds) ? locationIds : [locationIds],
    });
  } catch (error) {
    throw new Error(`Failed to assign locations: ${error instanceof Error ? error.message : String(error)}`);
  }
}

// ============ CAST OPERATIONS ============

/**
 * Return a list of available cast members (id + name)
 */
export async function getCast(): Promise<Array<{ id: string; name: string | null; role?: string | null; image?: string | null; source?: string | null }>> {
  const session = await auth();
  if (!session?.user) return [];

  try {
    const data = await serverApiClient.get(DJANGO_BREAKDOWN.cast());
    const list = Array.isArray(data) ? data : [];
    return list.map((item: any) => ({
      id: item.id,
      name: item.name ?? null,
      role: item.subdepartment ?? null,
      image: item.image ?? null,
      source: item.source ?? null,
    }));
  } catch (error) {
    console.error('Error fetching cast:', error);
    return [];
  }
}

export type ElementCastMember = {
  id: string;
  screen_name: string;
  image: string | null;
  user: {
    id: string;
    email: string | null;
    department: string | null;
    sub_department: string | null;
  };
};

export async function getElementCastList(screenplayId: string): Promise<ElementCastMember[]> {
  const session = await auth();
  if (!session?.user || !screenplayId) return [];

  try {
    const data = await serverApiClient.get(DJANGO_BREAKDOWN.elementCastList(screenplayId));
    const results = (data as { data?: { results?: unknown }; results?: unknown })?.data?.results
      ?? (data as { results?: unknown })?.results
      ?? data;
return Array.isArray(results) ? results : [];
  } catch (error) {
    console.error('Error fetching element cast list:', error instanceof Error ? error.message : String(error));
    return [];
  }
}

export type UserListingItem = {
  id: string;
  screen_name: string | null;
  image: string | null;
  department: string | null;
  sub_department: string | null;
  is_linked: boolean;
  cast_id: string | null;
};

export async function getUserListing(screenplayId: string, userType?: string): Promise<UserListingItem[]> {
  const session = await auth();
  if (!session?.user || !screenplayId) return [];
  try {
    const data = await serverApiClient.get(DJANGO_BREAKDOWN.userListing(screenplayId, userType));
const results = (data as { data?: unknown })?.data ?? data;
    return Array.isArray(results) ? results : [];
  } catch (error) {
    console.error('Error fetching user listing:', error);
    return [];
  }
}

export type AgencyItem = {
  id: string;
  brand_name?: string | null;
  registered_name?: string | null;
  screen_name?: string | null;
  image?: string | null;
  is_linked?: boolean;
  cast_id?: string | null;
};

export async function getAgencyListing(): Promise<AgencyItem[]> {
  try {
    const data = await serverApiClient.get(DJANGO_STRIPBOARD.agencyListing());
    const results = (data as { data?: unknown })?.data ?? data;
    return Array.isArray(results) ? results : [];
  } catch (error) {
    console.error('Error fetching agency listing:', error);
    return [];
  }
}

export type DepartmentItem = {
  id: string;
  name: string;
};

/** Master department list, used to populate the Add Department picker. */
export async function getDepartmentOptions(): Promise<DepartmentItem[]> {
  try {
    const data: any = await serverApiClient.get(DJANGO_STRIPBOARD.departmentList());
    // The endpoint may return a plain array, `{ results }`, or `{ data: { results } }`.
    const results =
      data?.results ?? data?.data?.results ?? data?.data ?? data;
    return Array.isArray(results)
      ? results
          .map((d: any) => ({ id: String(d.id ?? d.name), name: d.name }))
          .filter((d: DepartmentItem) => !!d.name)
      : [];
  } catch (error) {
    console.error('Error fetching department list:', error);
    return [];
  }
}

export type EquipmentCategoryItem = {
  id: string;
  name: string;
};

/**
 * Master equipment categories (Camera, Lighting, Sound, ...) from the rental
 * module, used to populate the breakdown Rental "Add Equipment Category" picker.
 * The endpoint wraps its list in `{ data: { results } }`; fall back to the
 * other common shapes so a contract tweak doesn't blank the picker.
 */
export async function getEquipmentCategoryOptions(): Promise<EquipmentCategoryItem[]> {
  try {
    const data: any = await serverApiClient.get(DJANGO_STRIPBOARD.rentCategory('equipment'));
    const results =
      data?.data?.results ?? data?.results ?? data?.data ?? data;
    return Array.isArray(results)
      ? results.map((c: any) => ({ id: String(c.id ?? c.code ?? c.name), name: c.name }))
          .filter((c: EquipmentCategoryItem) => !!c.name)
      : [];
  } catch (error) {
    console.error('Error fetching equipment categories:', error);
    return [];
  }
}

export type SubdepartmentItem = {
  id: string;
  name: string;
  department?: string | null;
};

export async function getSubdepartmentList(): Promise<SubdepartmentItem[]> {
  try {
    const data = await serverApiClient.get(DJANGO_BREAKDOWN.subdepartmentList());
    const results = (data as { results?: unknown })?.results ?? data;
    return Array.isArray(results) ? results : [];
  } catch (error) {
    console.error('Error fetching subdepartment list:', error);
    return [];
  }
}

export type AllElementItem = {
  id: string;
  name: string;
  category_id: string;
  category_name: string | null;
  default_color: string | null;
  element_number?: string | null;
  tagged_scenes_count?: number;
};

export type AllElementListingResponse = {
  results: AllElementItem[];
  count: number;
  next: string | null;
  previous: string | null;
};

export async function getAllElementListing(
  screenplayId: string,
  params?: { search?: string; page?: number; category?: string; breakdown_id?: string }
): Promise<AllElementListingResponse> {
  try {
    const data = await serverApiClient.get(DJANGO_BREAKDOWN.allElementListing(screenplayId, params));
    if (data && typeof data === 'object' && 'results' in (data as object)) {
      return data as unknown as AllElementListingResponse;
    }
    // flat array response
    return { results: Array.isArray(data) ? (data as AllElementItem[]) : [], count: 0, next: null, previous: null };
  } catch (error) {
    console.error('Error fetching all element listing:', error);
    return { results: [], count: 0, next: null, previous: null };
  }
}

/**
 * One row of the element listing. Crew and Rental are two levels deep: the
 * top-level rows are Departments (DPT##) / Agencies (AGY##) and their members
 * (CR##) / items (ITM##) come back nested in `children`.
 */
export type AllElementListingItem = {
  id: string;
  name: string;
  image: string | null;
  element_number: number | null;
  element_unique: string | null;
  notes: string | null;
  linked: {
    id: string;
    screen_name: string | null;
    image: string | null;
    sub_department: string | null;
  } | null;
  images: Array<{ id: string; image: string }>;
  tags: Array<{
    id: string;
    breakdown: {
      id: string;
      scene_number: number;
      scene_heading: string;
      time_of_day: string;
      scene_description: string;
    };
  }>;
  script: Array<{
    breakdown_id: string;
    heading: string;
    nodes: unknown[];
    characters: string[];
  }>;
  children?: AllElementListingItem[];
  default_qty?: number | null;
  sub_category?: string | null;
};

export type AllElementListingCategory = {
  id: string;
  name: string;
  icon: string | null;
  elements: AllElementListingItem[];
};

export async function getAllElementListingV2(screenplayId: string): Promise<AllElementListingCategory[]> {
  try {
    const data = await serverApiClient.get(DJANGO_BREAKDOWN.allElementListing(screenplayId)) as {
      data?: AllElementListingCategory[];
    };
    return Array.isArray(data?.data) ? data.data : [];
  } catch (error) {
    console.error('Error fetching all element listing v2:', error);
    return [];
  }
}

export type ScreenplayElementItem = {
  id: string;
  name: string;
  element_unique: string | null;
  category_id: string | null;
  category_name: string | null;
  user: {
    id: string;
    screen_name: string | null;
    image: string | null;
    subdepartment: string | null;
  } | null;
};

export async function getScreenplayElements(screenplayId: string, category?: 'cast' | 'crew' | 'rental', search?: string): Promise<ScreenplayElementItem[]> {
  try {
    const url = DJANGO_BREAKDOWN.screenplayElements(screenplayId, category, search);
    const data = await serverApiClient.get(url);
    const results = Array.isArray(data) ? data : ((data as { data?: unknown; results?: unknown })?.data ?? (data as { results?: unknown })?.results ?? []);
    return Array.isArray(results) ? results as ScreenplayElementItem[] : [];
  } catch (error) {
    console.error('Error fetching screenplay elements:', error);
    return [];
  }
}

export async function connectElementsToBreakdowns(elementIds: string[], breakdownIds: string[]) {
  await ensureAuth();
  const url = DJANGO_BREAKDOWN.connectElementsToBreakdowns();
  const payload = { elements: elementIds, breakdown_ids: breakdownIds };
  try {
    const response = await serverApiClient.post(url, payload);
    return response;
  } catch (error) {
    console.error('[connectElementsToBreakdowns] error:', error instanceof Error ? error.message : String(error));
    throw new Error(`Failed to connect elements to breakdown: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function moveElements(elementIds: string[], categoryId: string): Promise<void> {
  await serverApiClient.patch(DJANGO_BREAKDOWN.moveElement(), {
    elements: elementIds,
    element_category: categoryId,
  });
}

/**
 * Re-parent elements: move crew members into another department (or rental
 * items into another agency). Pass `null` to move them back up to the root.
 * The element_unique (CR##/DPT##) is renumbered server-side.
 */
export async function moveElementsToParent(elementIds: string[], parentId: string | null): Promise<void> {
  await ensureAuth();
  await serverApiClient.patch(DJANGO_BREAKDOWN.moveElement(), {
    elements: elementIds,
    parent: parentId,
  });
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
export type CreatedCast = { id: string; name: string };

export async function createCast(name: string, age?: number, gender?: string, contactInfo?: string): Promise<CreatedCast> {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.createCast(), {
      name, age, gender, contact_info: contactInfo
    }) as unknown as CreatedCast;
  } catch (error) {
    throw new Error(`Failed to create cast: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Assign cast members to a breakdown row with character mappings
 */
export async function assignCasts(breakdownId: string, assignments: Array<{ castId: string; characterName?: string; source?: string }>) {
  await ensureAuth();

  const url = DJANGO_BREAKDOWN.assignCasts(breakdownId);
  const payload = {
    assignments: assignments.map(a => ({
      cast_id: a.castId,
      character_name: a.characterName ?? '',
      source: a.source ?? 'registered',
    })),
  };
  try {
    return await serverApiClient.post(url, payload);
  } catch (error) {
    console.error('[assignCasts] error:', error instanceof Error ? error.message : String(error));
    throw new Error(`Failed to assign casts: ${error instanceof Error ? error.message : String(error)}`);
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
  } catch (error) {
    throw new Error(`Failed to tag all mentions: ${error instanceof Error ? error.message : String(error)}`);
  }
}

// ============ BREAKDOWN OPERATIONS ============

/**
 * Create a single new breakdown scene with written content
 */
export async function createBreakdownScene(breakdownId: string, nodes: unknown[], addToScreenplay = true) {
  await ensureAuth();
  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.newScene(breakdownId), {
      add_to_screenplay: String(addToScreenplay),
      content_json: nodes,
    });
  } catch (error) {
    throw new Error(`Failed to create scene: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Update a breakdown scene's editable fields
 */
export async function updateBreakdownScene(breakdownId: string, data: {
  scene_number?: number;
  casts?: string[];
  shoot_location?: string;
  time_of_day?: string;
  scene_heading?: string;
  scene_description?: string;
  add_to_screenplay?: string;
}) {
  await ensureAuth();
  const url = DJANGO_BREAKDOWN.updateDetails(breakdownId);
  try {
    const response = await serverApiClient.patch(url, data);
    return response;
  } catch (error) {
    console.error('[updateBreakdownScene] error:', error instanceof Error ? error.message : String(error));
    throw new Error(`Failed to update scene: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Add a subscene under an existing breakdown scene (e.g. scene 1 → 1A)
 */
export async function createSubscene(breakdownId: string, contentJson: unknown[], sceneSuffix: string, addToScreenplay = true) {
  await ensureAuth();
  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.subscene(breakdownId), {
      scene_suffix: sceneSuffix,
      add_to_screenplay: String(addToScreenplay),
      content_json: contentJson,
    });
  } catch (error) {
    throw new Error(`Failed to create subscene: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Duplicate a breakdown scene
 */
export async function duplicateBreakdownScene(breakdownId: string, addToScreenplay = true) {
  await ensureAuth();
  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.duplicateScene(breakdownId), {
      add_to_screenplay: String(addToScreenplay),
    });
  } catch (error) {
    throw new Error(`Failed to duplicate scene: ${error instanceof Error ? error.message : String(error)}`);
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
  } catch (error) {
    throw new Error(`Failed to create breakdown: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Check if breakdown exists for a screenplay
 */
export async function breakdownExists(screenplayId: string) {
  await ensureAuth();

  try {
    const data = await serverApiClient.get(DJANGO_BREAKDOWN.exists(screenplayId)) as { exists?: boolean };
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
    return await serverApiClient.get(url);
  } catch (error) {
    console.error('Error fetching breakdown by screenplay:', error);
    return [];
  }
}

/**
 * Fetch breakdown rows + saved column preferences for a screenplay (v2)
 */
export async function getBreakdownByScreenplayV2(screenplayId: string, omitted?: boolean) {
  await ensureAuth();
  try {
    let url = DJANGO_BREAKDOWN.byScreenplayV2(screenplayId);
    if (omitted !== undefined) url += `?omitted=${omitted}`;
    const result = await serverApiClient.get(url) as {
      columns?: string[];
      has_column_preference?: boolean;
      results?: unknown[];
    };
    return {
      columns: Array.isArray(result?.columns) ? result.columns as string[] : [],
      // Distinguishes "hid every column" from "never set a preference" - both
      // arrive as an empty `columns` list.
      hasColumnPreference: result?.has_column_preference === true,
      results: Array.isArray(result?.results) ? result.results : [],
    };
  } catch (error) {
    console.error('Error fetching breakdown v2:', error);
    return { columns: [], hasColumnPreference: false, results: [] };
  }
}

/**
 * Save column preferences for a screenplay.
 * The endpoint exposes GET + PATCH only (see docs/swagger.json) - a POST here
 * comes back 405 and the preference is never stored.
 */
export async function saveColumnPreferences(screenplayId: string, columns: string[]) {
  await ensureAuth();
  try {
    return await serverApiClient.patch(DJANGO_BREAKDOWN.columnPreferences(screenplayId), { columns });
  } catch (error) {
    throw new Error(`Failed to save column preferences: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Check if breakdown exists for any screenplay in a movie
 */
export async function getBreakdownExistsForMovie(movieId: string) {
  const session = await auth();
  if (!session?.user) return false;

  try {
    const data = await serverApiClient.get(DJANGO_BREAKDOWN.existsForMovie(movieId)) as { exists?: boolean };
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
    const data = await serverApiClient.get(DJANGO_BREAKDOWN.screenplayWithBreakdown(movieId)) as { screenplayId?: string };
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
    return res;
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
    const data = await serverApiClient.get(DJANGO_BREAKDOWN.content(breakdownId));
    return data;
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

  const url = DJANGO_BREAKDOWN.saveNote(breakdownId);
  const payload = { note };
  try {
    const response = await serverApiClient.put(url, payload);
    return response;
  } catch (error) {
    console.error('[saveSceneNote] error:', error instanceof Error ? error.message : String(error));
    throw new Error(`Failed to save scene note: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Get scene note for a breakdown row
 */
export async function getSceneNote(breakdownId: string) {
  await ensureAuth();

  try {
    const data = await serverApiClient.get(DJANGO_BREAKDOWN.getNote(breakdownId)) as { notes?: string };
    return data?.notes || '';
  } catch (error) {
    console.error('Error fetching scene note:', error);
    return '';
  }
}

export type SceneNoteMeta = {
  notes: string;
  updatedAt: string | null;
  updatedBy: string | null;
};

/** Note plus who last edited it, for the modal's history line. */
export async function getSceneNoteMeta(breakdownId: string): Promise<SceneNoteMeta> {
  await ensureAuth();

  try {
    const data = await serverApiClient.get(DJANGO_BREAKDOWN.getNote(breakdownId)) as {
      notes?: string;
      notes_updated_at?: string | null;
      notes_updated_by?: string | null;
    };
    return {
      notes: data?.notes || '',
      updatedAt: data?.notes_updated_at ?? null,
      updatedBy: data?.notes_updated_by ?? null,
    };
  } catch (error) {
    console.error('Error fetching scene note meta:', error);
    return { notes: '', updatedAt: null, updatedBy: null };
  }
}

// ============ ELEMENT CATEGORY OPERATIONS ============

/**
 * Get all element categories
 */
export async function getElementCategories(screenplayId?: string, search?: string) {
  const session = await auth();
  if (!session?.user) return [];

  try {
    let url = DJANGO_BREAKDOWN.elementCategories();
    const params = new URLSearchParams();
    if (screenplayId) params.set('screenplay_id', screenplayId);
    if (search) params.set('search', search);
    const qs = params.toString();
    if (qs) url += `?${qs}`;
    const data = await serverApiClient.get(url);
    return data;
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
      name, screenplay: screenplayId, description, default_color: defaultColor, icon
    });
  } catch (error) {
    throw new Error(`Failed to create element category: ${error instanceof Error ? error.message : String(error)}`);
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
  } catch (error) {
    throw new Error(`Failed to update element category: ${error instanceof Error ? error.message : String(error)}`);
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
  } catch (error) {
    throw new Error(`Failed to delete element category: ${error instanceof Error ? error.message : String(error)}`);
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
 * Get existing element or create a new one
 */
export async function getOrCreateElement(categoryId: string, name: string, screenplayId?: string, icon?: string, defaultColor?: string, defaultQty?: number, elementUnique?: string, parentId?: string | null, subCategory?: string): Promise<TagItem> {
  await ensureAuth();

  // parent_id nests the element one level down: a crew member under a
  // department, a rental item under an agency. Omitted => a top-level element.
  // sub_category is the badge shown in the table (Camera, Sound, G&E ...).
  const payload = { category_id: categoryId, name, screenplay_id: screenplayId, icon, default_color: defaultColor, default_qty: defaultQty, element_unique: elementUnique, parent_id: parentId ?? undefined, sub_category: subCategory || undefined };
  try {
    const data = await serverApiClient.post(DJANGO_BREAKDOWN.getOrCreateElement(), payload) as unknown as TagItem;
    return data;
  } catch (error) {
    throw new Error(`Failed to get or create element: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Update element
 */
export async function updateElement(elementId: string, name: string, icon?: string, defaultColor?: string, defaultQty?: number, elementUnique?: string) {
  await ensureAuth();

  try {
    return await serverApiClient.put(DJANGO_BREAKDOWN.updateElement(elementId), {
      name, icon, default_color: defaultColor, default_qty: defaultQty, element_unique: elementUnique
    });
  } catch (error) {
    throw new Error(`Failed to update element: ${error instanceof Error ? error.message : String(error)}`);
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
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (!msg.includes('204') && !msg.includes('No Content') && !msg.toLowerCase().includes('empty')) {
      throw new Error(`Failed to delete element: ${msg}`);
    }
    return { success: true };
  }
}

/**
 * Connect an element to a talent database user
 */
export async function connectElementToTalent(elementId: string, userId: string | null) {
  await ensureAuth();
  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.connectElementToTalent(), {
      element: elementId,
      user: userId,
    });
  } catch (error) {
    throw new Error(`Failed to connect element to talent: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function mergeElements(payload: {
  source_element_ids: string[];
  name: string;
  notes_source_element?: string;
  user_source_element?: string;
  main_image_source_element?: string;
  additional_images?: string[];
}) {
  await ensureAuth();
  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.mergeElements(), payload);
  } catch (error) {
    throw new Error(`Failed to merge elements: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Upload an image for an element
 */
export async function uploadElementImage(elementId: string, file: File) {
  await ensureAuth();
  try {
    const formData = new FormData();
    formData.append('image[0]', file);
    return await serverApiClient.patch(DJANGO_BREAKDOWN.elementImage(elementId), formData);
  } catch (error) {
    throw new Error(`Failed to upload element image: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Delete the image attached to an element
 */
export async function deleteElementImage(elementId: string) {
  await ensureAuth();
  try {
    await serverApiClient.delete(DJANGO_BREAKDOWN.elementImage(elementId));
    return { success: true };
  } catch (error) {
    throw new Error(`Failed to delete element image: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Update element notes
 */
export async function updateElementNotes(elementId: string, notes: string) {
  await ensureAuth();

  try {
    return await serverApiClient.put(DJANGO_BREAKDOWN.updateElementNotes(elementId), { notes });
  } catch (error) {
    throw new Error(`Failed to update element notes: ${error instanceof Error ? error.message : String(error)}`);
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
  } catch (error) {
    throw new Error(`Failed to create tag: ${error instanceof Error ? error.message : String(error)}`);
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
  } catch (error) {
    throw new Error(`Failed to update tag: ${error instanceof Error ? error.message : String(error)}`);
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
  } catch (error) {
    throw new Error(`Failed to delete tag: ${error instanceof Error ? error.message : String(error)}`);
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
  occurrenceIndex?: number,
  applyToScene?: boolean,
  applyToScreenplay?: boolean,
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
      apply_to_scene: applyToScene,
      apply_to_screenplay: applyToScreenplay,
    });
  } catch (error) {
    throw new Error(`Failed to create breakdown tag: ${error instanceof Error ? error.message : String(error)}`);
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
  } catch (error) {
    throw new Error(`Failed to delete breakdown tag: ${error instanceof Error ? error.message : String(error)}`);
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
  } catch (error) {
    throw new Error(`Failed to omit breakdown: ${error instanceof Error ? error.message : String(error)}`);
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
  } catch (error) {
    throw new Error(`Failed to delete breakdown: ${error instanceof Error ? error.message : String(error)}`);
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
  } catch (error) {
    throw new Error(`Failed to delete breakdowns: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Sync breakdown scenes to the screenplay
 */
export async function syncBreakdownsToScreenplay(breakdownIds: string[]) {
  await ensureAuth();
  try {
    return await serverApiClient.post(DJANGO_BREAKDOWN.syncToScreenplay(), { breakdown_ids: breakdownIds });
  } catch (error) {
    throw new Error(`Failed to sync breakdowns to screenplay: ${error instanceof Error ? error.message : String(error)}`);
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
  } catch (error) {
    throw new Error(`Failed to delete elements: ${error instanceof Error ? error.message : String(error)}`);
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
  } catch (error) {
    throw new Error(`Failed to delete element tags: ${error instanceof Error ? error.message : String(error)}`);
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
