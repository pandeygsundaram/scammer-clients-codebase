'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { DJANGO_SCREENPLAY_DOCS } from '../apiRoutes';
import serverApiClient from '../server-api-client';
import type {
  Paginated,
  ScreenplayDoc,
  ScreenplayDocFolder,
} from '@/types/screenplay';

/**
 * Server actions for the Screenplay Docs workspace (documents + folders).
 * Mirrors the patterns in ./screenplay.ts — `serverApiClient`'s response
 * interceptor already unwraps `.data`, so these return the payload directly.
 */
async function ensureAuth() {
  const session = await auth();
  if (!session?.user) redirect('/auth/login');
  return session;
}

/**
 * Some list endpoints may return either a paginated envelope or a bare array.
 * Normalise to a flat array, client-side filtering by screenplay as a safety
 * net in case the backend ignores the `?screenplay=` param.
 */
/**
 * These endpoints wrap their payload in a Django envelope:
 * `{ status_code, status, message, data: <actual payload> }`. The axios
 * interceptor only strips the HTTP layer, so peel the `data` envelope here.
 */
function unwrap(payload: unknown): unknown {
  if (
    payload &&
    typeof payload === "object" &&
    "data" in (payload as Record<string, unknown>) &&
    ("status" in (payload as Record<string, unknown>) ||
      "status_code" in (payload as Record<string, unknown>) ||
      "message" in (payload as Record<string, unknown>))
  ) {
    return (payload as { data: unknown }).data;
  }
  return payload;
}

function toArray<T>(payload: unknown): T[] {
  const data = unwrap(payload);
  if (Array.isArray(data)) return data as T[];
  const env = data as Paginated<T> | null | undefined;
  return env?.results ?? [];
}

/**
 * Defensive: the API returns `screenplay`/`folder`/`parent` as bare UUID
 * strings today, but coerce to a string id (or null) so we tolerate a future
 * switch to nested `{ id, ... }` objects without breaking filtering/tree-building.
 */
function idOf(value: unknown): string | null {
  if (value == null) return null;
  if (typeof value === "string") return value;
  if (typeof value === "object" && "id" in (value as Record<string, unknown>)) {
    const id = (value as { id?: unknown }).id;
    return typeof id === "string" ? id : id != null ? String(id) : null;
  }
  return null;
}

function normalizeDoc(d: ScreenplayDoc): ScreenplayDoc {
  return {
    ...d,
    screenplay: idOf(d.screenplay) ?? "",
    folder: idOf(d.folder),
  };
}

function normalizeFolder(f: ScreenplayDocFolder): ScreenplayDocFolder {
  return {
    ...f,
    screenplay: idOf(f.screenplay) ?? "",
    parent: idOf(f.parent),
  };
}

// ---------------------------------------------------------------------------
// Documents
// ---------------------------------------------------------------------------

export async function listDocs(
  screenplayId: string,
  opts: { search?: string; page?: number } = {},
): Promise<ScreenplayDoc[]> {
  await ensureAuth();
  try {
    const payload = await serverApiClient.get(
      DJANGO_SCREENPLAY_DOCS.docsList({ screenplayId, ...opts }),
    );
    const result = toArray<ScreenplayDoc>(payload)
      .map(normalizeDoc)
      .filter((d) => !d.screenplay || d.screenplay === screenplayId);
    return result;
  } catch (error: unknown) {
    throw new Error(
      `Failed to fetch documents: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

export async function getDoc(id: string): Promise<ScreenplayDoc | null> {
  await ensureAuth();
  const url = DJANGO_SCREENPLAY_DOCS.doc(id);
  try {
    const doc = unwrap(await serverApiClient.get(url)) as ScreenplayDoc | null;
    return doc ? normalizeDoc(doc) : doc;
  } catch (error: unknown) {
    const ax = error as {
      response?: { status?: number; data?: unknown };
      message?: string;
    };
    if (ax.response?.status === 404) return null;
    throw new Error(
      `Failed to fetch document: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

export async function createDoc(input: {
  screenplay: string;
  title: string;
  folder?: string | null;
  content?: string;
  order_index?: number;
  is_pinned?: boolean;
}): Promise<ScreenplayDoc> {
  await ensureAuth();
  if (!input.screenplay || !input.title)
    throw new Error('Missing required fields');

  const body: Record<string, unknown> = {
    screenplay: input.screenplay,
    title: input.title,
  };
  if (input.folder !== undefined) body.folder = input.folder;
  if (input.content !== undefined) body.content = input.content;
  if (input.order_index !== undefined) body.order_index = input.order_index;
  if (input.is_pinned !== undefined) body.is_pinned = input.is_pinned;

  try {
    const raw = unwrap(
      await serverApiClient.post(DJANGO_SCREENPLAY_DOCS.docCreate(), body),
    ) as ScreenplayDoc;
    return normalizeDoc(raw);
  } catch (error: unknown) {
    throw new Error(
      `Failed to create document: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

export async function updateDoc(
  id: string,
  patch: Partial<
    Pick<
      ScreenplayDoc,
      'title' | 'content' | 'folder' | 'order_index' | 'is_pinned'
    >
  >,
): Promise<ScreenplayDoc> {
  await ensureAuth();
  try {
    return normalizeDoc(
      unwrap(
        await serverApiClient.patch(DJANGO_SCREENPLAY_DOCS.doc(id), patch),
      ) as ScreenplayDoc,
    );
  } catch (error: unknown) {
    throw new Error(
      `Failed to update document: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

export async function deleteDoc(id: string): Promise<{ success: true }> {
  await ensureAuth();
  try {
    await serverApiClient.delete(DJANGO_SCREENPLAY_DOCS.doc(id));
    return { success: true };
  } catch (error: unknown) {
    throw new Error(
      `Failed to delete document: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

// ---------------------------------------------------------------------------
// Folders
// ---------------------------------------------------------------------------

export async function listFolders(
  screenplayId: string,
  opts: { search?: string } = {},
): Promise<ScreenplayDocFolder[]> {
  await ensureAuth();
  try {
    const payload = await serverApiClient.get(
      DJANGO_SCREENPLAY_DOCS.foldersList({ screenplayId, ...opts }),
    );
    const result = toArray<ScreenplayDocFolder>(payload)
      .map(normalizeFolder)
      .filter((f) => !f.screenplay || f.screenplay === screenplayId);
    return result;
  } catch (error: unknown) {
    throw new Error(
      `Failed to fetch folders: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

export async function createFolder(input: {
  screenplay: string;
  name: string;
  parent?: string | null;
}): Promise<ScreenplayDocFolder> {
  await ensureAuth();
  if (!input.screenplay || !input.name)
    throw new Error('Missing required fields');

  const body: Record<string, unknown> = {
    screenplay: input.screenplay,
    name: input.name,
  };
  if (input.parent !== undefined) body.parent = input.parent;

  try {
    return normalizeFolder(
      unwrap(
        await serverApiClient.post(DJANGO_SCREENPLAY_DOCS.folderCreate(), body),
      ) as ScreenplayDocFolder,
    );
  } catch (error: unknown) {
    throw new Error(
      `Failed to create folder: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

export async function updateFolder(
  id: string,
  patch: Partial<Pick<ScreenplayDocFolder, 'name' | 'parent'>>,
): Promise<ScreenplayDocFolder> {
  await ensureAuth();
  try {
    return normalizeFolder(
      unwrap(
        await serverApiClient.patch(DJANGO_SCREENPLAY_DOCS.folder(id), patch),
      ) as ScreenplayDocFolder,
    );
  } catch (error: unknown) {
    throw new Error(
      `Failed to update folder: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

export async function deleteFolder(id: string): Promise<{ success: true }> {
  await ensureAuth();
  try {
    await serverApiClient.delete(DJANGO_SCREENPLAY_DOCS.folder(id));
    return { success: true };
  } catch (error: unknown) {
    throw new Error(
      `Failed to delete folder: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}
