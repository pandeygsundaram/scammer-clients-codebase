'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { DJANGO_BREAKDOWN } from '../apiRoutes';

/**
 * Helper to get auth token
 */
async function getAuthToken() {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');
  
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
 * Return a list of available locations (id + name)
 */
export async function getLocations() {
  const session = await auth();
  const user = session?.user;
  if (!user) return [];

  const token = (session as any)?.accessToken;
  if (!token) return [];

  try {
    const res = await fetch(DJANGO_BREAKDOWN.locations(), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      console.error('Failed to fetch locations:', res.status);
      return [];
    }

    const data = await safeJsonParse(res);
    return data || [];
  } catch (error) {
    console.error('Error fetching locations:', error);
    return [];
  }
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

  const token = (session as any)?.accessToken;
  if (!token) return {};

  try {
    const res = await fetch(DJANGO_BREAKDOWN.locationsByBreakdowns(), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ breakdown_ids: breakdownIds }),
    });

    if (!res.ok) {
      console.error('Failed to fetch breakdown locations:', res.status);
      return {};
    }

    const data = await safeJsonParse(res);
    return data || {};
  } catch (error) {
    console.error('Error fetching breakdown locations:', error);
    return {};
  }
}

/**
 * Create a new location row and return its id and name
 */
export async function createLocation(name: string, googleMapUrl?: string) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.createLocation(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, google_map_url: googleMapUrl }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to create location: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Assign a location to a set of breakdown rows
 */
export async function assignLocations(breakdownIds: string[], locationId: string) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.assignLocations(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ breakdown_ids: breakdownIds, location_id: locationId }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to assign locations: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Return a list of available cast members (id + name)
 */
export async function getCast() {
  const session = await auth();
  const user = session?.user;
  if (!user) return [];

  const token = (session as any)?.accessToken;
  if (!token) return [];

  try {
    const res = await fetch(DJANGO_BREAKDOWN.cast(), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      console.error('Failed to fetch cast:', res.status);
      return [];
    }

    const data = await safeJsonParse(res);
    return data || [];
  } catch (error) {
    console.error('Error fetching cast:', error);
    return [];
  }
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

  const token = (session as any)?.accessToken;
  if (!token) return {};

  try {
    const res = await fetch(DJANGO_BREAKDOWN.castsByBreakdowns(), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ breakdown_ids: breakdownIds }),
    });

    if (!res.ok) {
      console.error('Failed to fetch breakdown casts:', res.status);
      return {};
    }

    const data = await safeJsonParse(res);
    return data || {};
  } catch (error) {
    console.error('Error fetching breakdown casts:', error);
    return {};
  }
}

/**
 * Create a new cast member and return its id and name
 */
export async function createCast(name: string, age?: number, gender?: string, contactInfo?: string) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.createCast(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, age, gender, contact_info: contactInfo }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to create cast: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Assign cast members to a breakdown row with character mappings (replaces existing assignments)
 */
export async function assignCasts(breakdownId: string, assignments: Array<{ castId: string; characterName?: string }>) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.assignCasts(breakdownId), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ assignments }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to assign casts: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Tag all mentions of a character across all breakdown rows with a specific cast member
 */
export async function tagAllMentions(screenplayId: string, characterName: string, castId: string) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.tagAllMentions(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ screenplay_id: screenplayId, character_name: characterName, cast_id: castId }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to tag all mentions: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Create breakdown rows for a screenplay
 */
export async function createBreakdownFromScreenplay(screenplayId: string) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.createFromScreenplay(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ screenplay_id: screenplayId }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to create breakdown: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Check if breakdown exists for a screenplay
 */
export async function breakdownExists(screenplayId: string) {
  const { token } = await getAuthToken();

  try {
    const res = await fetch(DJANGO_BREAKDOWN.exists(screenplayId), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      console.error('Failed to check breakdown exists:', res.status);
      return false;
    }

    const data = await safeJsonParse(res);
    return data?.exists || false;
  } catch (error) {
    console.error('Error checking breakdown exists:', error);
    return false;
  }
}

/**
 * Fetch breakdown rows for a given screenplay id
 */
export async function getBreakdownByScreenplay(screenplayId: string) {
  const { token } = await getAuthToken();

  try {
    const res = await fetch(DJANGO_BREAKDOWN.byScreenplay(screenplayId), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      const error = await res.text();
      console.error(`Failed to fetch breakdown: ${res.status} - ${error}`);
      return [];
    }

    const data = await safeJsonParse(res);
    return data || [];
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
  const user = session?.user;
  if (!user) return false;

  const token = (session as any)?.accessToken;
  if (!token) return false;

  try {
    const res = await fetch(DJANGO_BREAKDOWN.existsForMovie(movieId), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      console.error('Failed to check breakdown exists for movie:', res.status);
      return false;
    }

    const data = await safeJsonParse(res);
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
  const user = session?.user;
  if (!user) return null;

  const token = (session as any)?.accessToken;
  if (!token) return null;

  try {
    const res = await fetch(DJANGO_BREAKDOWN.screenplayWithBreakdown(movieId), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      console.error('Failed to get screenplay with breakdown:', res.status);
      return null;
    }

    const data = await safeJsonParse(res);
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
  const { token } = await getAuthToken();

  try {
    const res = await fetch(DJANGO_BREAKDOWN.preview(breakdownId), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      const error = await res.text();
      console.error(`Failed to fetch scene preview: ${res.status} - ${error}`);
      return null;
    }

    const data = await safeJsonParse(res);
    return data || null;
  } catch (error) {
    console.error('Error fetching scene preview:', error);
    return null;
  }

}
/**
 * Get breakdown row by ID
 */
export async function getBreakdownById(breakdownId: string) {
  const { token } = await getAuthToken();

  try {
    const res = await fetch(DJANGO_BREAKDOWN.getById(breakdownId), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      const error = await res.text();
      console.error(`Failed to fetch breakdown: ${res.status} - ${error}`);
      return null;
    }

    const data = await safeJsonParse(res);
    return data || null;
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
  const { token } = await getAuthToken();

  try {
    const res = await fetch(DJANGO_BREAKDOWN.content(breakdownId), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      const error = await res.text();
      console.error(`Failed to fetch scene content: ${res.status} - ${error}`);
      return null;
    }

    const data = await safeJsonParse(res);
    // console.log('Fetched scene content:', data);
    return data || null;
  } catch (error) {
    console.error('Error fetching scene content:', error);
    return null;
  }
}

/**
 * Save scene note for a breakdown row
 */
export async function saveSceneNote(breakdownId: string, note: string) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.saveNote(breakdownId), {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ note }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to save scene note: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Get scene note for a breakdown row
 */
export async function getSceneNote(breakdownId: string) {
  const { token } = await getAuthToken();

  try {
    const res = await fetch(DJANGO_BREAKDOWN.getNote(breakdownId), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      const error = await res.text();
      console.error(`Failed to fetch scene note: ${res.status} - ${error}`);
      return '';
    }

    const data = await safeJsonParse(res);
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
  const user = session?.user;
  if (!user) return [];

  const token = (session as any)?.accessToken;
  if (!token) return [];

  try {
    let url = DJANGO_BREAKDOWN.elementCategories();
    if (screenplayId) {
      url += `?screenplay_id=${screenplayId}`;
    }
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      console.error('Failed to fetch element categories:', res.status);
      return [];
    }

    const data = await safeJsonParse(res);
    // console.log('Fetched element categories:', data);
    return data || [];
  } catch (error) {
    console.error('Error fetching element categories:', error);
    return [];
  }
}

/**
 * Create a new element category
 */
export async function createElementCategory(name: string, screenplayId?: string, description?: string, defaultColor?: string) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.createElementCategory(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, screenplay_id: screenplayId, description, default_color: defaultColor }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to create element category: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Update element category
 */
export async function updateElementCategory(categoryId: string, name: string, description?: string, defaultColor?: string) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.updateElementCategory(categoryId), {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, description, default_color: defaultColor }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to update element category: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Delete element category
 */
export async function deleteElementCategory(categoryId: string) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.deleteElementCategory(categoryId), {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to delete element category: ${res.status} - ${error}`);
  }

  return { success: res.status === 204 || res.status === 200 };
}

// ============ ELEMENT OPERATIONS ============

/**
 * Get all elements for a specific category
 */
export async function getElementsByCategory(categoryId: string, breakdownId?: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) return [];

  const token = (session as any)?.accessToken;
  if (!token) return [];

  try {
    let url = DJANGO_BREAKDOWN.elementsByCategory(categoryId);
    if (breakdownId) {
      url += `?breakdown_id=${breakdownId}`;
    }
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      console.error('Failed to fetch elements:', res.status);
      return [];
    }

    const data = await safeJsonParse(res);
    // console.log('Fetched elements by category:', data);
    return data || [];
  } catch (error) {
    console.error('Error fetching elements by category:', error);
    return [];
  }
}

/**
 * Create a new element under a category
 */
export async function createElement(categoryId: string, name: string, icon?: string, defaultColor?: string, defaultQty?: number) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.createElement(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ category_id: categoryId, name, icon, default_color: defaultColor, default_qty: defaultQty }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to create element: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Get existing element or create a new one
 */
export async function getOrCreateElement(categoryId: string, name: string, screenplayId?: string, icon?: string, defaultColor?: string, defaultQty?: number) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.getOrCreateElement(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ category_id: categoryId, name, screenplay_id: screenplayId, icon, default_color: defaultColor, default_qty: defaultQty }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to get or create element: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Update element
 */
export async function updateElement(elementId: string, name: string, icon?: string, defaultColor?: string, defaultQty?: number) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.updateElement(elementId), {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, icon, default_color: defaultColor, default_qty: defaultQty }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to update element: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Delete element
 */
export async function deleteElement(elementId: string) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.deleteElement(elementId), {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to delete element: ${res.status} - ${error}`);
  }

  return { success: res.status === 204 || res.status === 200 };
}

/**
 * Update element notes
 */
export async function updateElementNotes(elementId: string, notes: string) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.updateElementNotes(elementId), {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ notes }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to update element notes: ${res.status} - ${error}`);
  }

  return res.json();
}

// ============ TAG OPERATIONS ============

/**
 * Get all tags for a specific element
 */
export async function getTagsByElement(elementId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) return [];

  const token = (session as any)?.accessToken;
  if (!token) return [];

  try {
    const res = await fetch(DJANGO_BREAKDOWN.tagsByElement(elementId), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      console.error('Failed to fetch tags:', res.status);
      return [];
    }

    const data = await safeJsonParse(res);
    return data || [];
  } catch (error) {
    console.error('Error fetching tags by element:', error);
    return [];
  }
}

/**
 * Create a new tag under an element
 */
export async function createTag(elementId: string, name: string, screenplayId?: string, color?: string, shortCode?: string) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.createTag(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ element_id: elementId, screenplay_id: screenplayId, name, color, short_code: shortCode }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to create tag: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Update tag
 */
export async function updateTag(tagId: string, name: string, color?: string, shortCode?: string) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.updateTag(tagId), {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, color, short_code: shortCode }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to update tag: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Delete tag
 */
export async function deleteTag(tagId: string) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.deleteTag(tagId), {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to delete tag: ${res.status} - ${error}`);
  }

  return { success: res.status === 204 || res.status === 200 };
}

// ============ BREAKDOWN TAG OPERATIONS ============

/**
 * Get all tag instances for a breakdown row
 */
export async function getBreakdownTags(breakdownId: string, screenplayId?: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) return [];

  const token = (session as any)?.accessToken;
  if (!token) return [];

  try {
    // Use breakdownId in the URL path - don't pass screenplay_id as it may cause the backend
    // to return all tags for the screenplay instead of just this breakdown
    const url = DJANGO_BREAKDOWN.breakdownTags(breakdownId);
    // console.log('Fetching breakdown tags for breakdownId:', breakdownId);
    
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      console.error('Failed to fetch breakdown tags:', res.status);
      return [];
    }

    const data = await safeJsonParse(res);
    // console.log('Fetched breakdown tags:', data);

    return data || [];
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
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.createBreakdownTag(breakdownId), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      element_id: elementId,
      screenplay_id: screenplayId,
      tag_id: tagId,
      anchor_start: anchorStart,
      anchor_end: anchorEnd,
      context_text: contextText,
      occurrence_index: occurrenceIndex,
    }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to create breakdown tag: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Delete a breakdown tag instance
 */
export async function deleteBreakdownTag(breakdownTagId: string) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.deleteBreakdownTag(breakdownTagId), {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to delete breakdown tag: ${res.status} - ${error}`);
  }

  return { success: res.status === 204 || res.status === 200 };
}

/**
 * Delete a single breakdown by ID
 */
export async function deleteBreakdown(breakdownId: string) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.deleteBreakdown(breakdownId), {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to delete breakdown: ${res.status} - ${error}`);
  }

  return { success: res.status === 204 || res.status === 200 };
}

/**
 * Delete multiple breakdowns by their IDs
 */
export async function deleteBreakdownsMultiple(breakdownIds: string[]) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.deleteBreakdownMultiple(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ breakdown_ids: breakdownIds }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to delete breakdowns: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Get all elements with their tagged scenes for a screenplay
 */
export async function getElementsWithScenes(screenplayId: string, breakdownId?: string) {
  console.log('breakdownId hh', breakdownId);
  const { token } = await getAuthToken();

  try {
    let url = DJANGO_BREAKDOWN.elementsWithScenes(screenplayId);
    if (breakdownId) {
      url += `?breakdown_id=${breakdownId}`;
    }

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      const error = await res.text();
      console.error(`Failed to fetch elements with scenes: ${res.status} - ${error}`);
      return [];
    }

    const data = await safeJsonParse(res);
    return data || [];
  } catch (error) {
    console.error('Error fetching elements with scenes:', error);
    return [];
  }
}

/**
 * Delete multiple elements by their IDs
 */
export async function deleteElements(elementIds: string[]) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.deleteElements(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ element_ids: elementIds }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to delete elements: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Delete breakdown tags for specific elements
 */
export async function deleteElementTags(elementIds: string[]) {
  const { token } = await getAuthToken();

  const res = await fetch(DJANGO_BREAKDOWN.deleteElementTags(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ element_ids: elementIds }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to delete element tags: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Get screenplay metadata with author info
 */
export async function getScreenplayMetadata(screenplayId: string) {
  const { token } = await getAuthToken();

  try {
    const res = await fetch(DJANGO_BREAKDOWN.screenplayMetadata(screenplayId), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      const error = await res.text();
      console.error(`Failed to fetch screenplay metadata: ${res.status} - ${error}`);
      return null;
    }

    const data = await safeJsonParse(res);
    return data || null;
  } catch (error) {
    console.error('Error fetching screenplay metadata:', error);
    return null;
  }
}

/**
 * Get location info for a specific breakdown
 */
export async function getBreakdownLocationInfo(breakdownId: string) {
  const { token } = await getAuthToken();

  try {
    const res = await fetch(DJANGO_BREAKDOWN.locationInfo(breakdownId), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      const error = await res.text();
      console.error(`Failed to fetch breakdown location info: ${res.status} - ${error}`);
      return null;
    }

    const data = await safeJsonParse(res);
    return data || null;
  } catch (error) {
    console.error('Error fetching breakdown location info:', error);
    return null;
  }
}

/**
 * Get breakdown summary
 */
export async function getBreakdownSummary(breakdownId: string) {
  const { token } = await getAuthToken();

  try {
    const res = await fetch(DJANGO_BREAKDOWN.breakdownSummary(breakdownId), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      const error = await res.text();
      console.error(`Failed to fetch breakdown summary: ${res.status} - ${error}`);
      return null;
    }

    const data = await safeJsonParse(res);
    return data || null;
  } catch (error) {
    console.error('Error fetching breakdown summary:', error);
    return null;
  }
}

/**
 * Get element list for all scenes in a screenplay
 */
export async function getElementList(screenplayId: string) {
  const { token } = await getAuthToken();

  try {
    const res = await fetch(DJANGO_BREAKDOWN.elementList(screenplayId), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      const error = await res.text();
      console.error(`Failed to fetch element list: ${res.status} - ${error}`);
      return [];
    }

    const data = await safeJsonParse(res);
    return data || [];
  } catch (error) {
    console.error('Error fetching element list:', error);
    return [];
  }
}

/**
 * Get element list for a specific scene
 */
export async function getElementListByScene(breakdownId: string) {
  const { token } = await getAuthToken();

  try {
    const res = await fetch(DJANGO_BREAKDOWN.elementListByScene(breakdownId), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      const error = await res.text();
      console.error(`Failed to fetch element list by scene: ${res.status} - ${error}`);
      return [];
    }

    const data = await safeJsonParse(res);
    return data || [];
  } catch (error) {
    console.error('Error fetching element list by scene:', error);
    return [];
  }
}
