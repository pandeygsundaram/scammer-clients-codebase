import { DJANGO_SCREENPLAY } from '@/lib/apiRoutes';
import apiClient from '@/lib/api-client';

/**
 * Screenplay API Service
 */
export const screenplayApi = {
  /**
   * Create a new screenplay.
   */
  create: async ({ title, movieId }: { title: string; movieId: string }) => {
    return apiClient.post(DJANGO_SCREENPLAY.create(), { title, movie_id: movieId });
  },

  /**
   * Save / update an existing screenplay.
   */
  save: async ({
    id,
    content,
    content_json,
    title,
    logline,
  }: {
    id: string;
    content?: string;
    content_json?: any;
    title?: string;
    logline?: string;
  }) => {
    const body: any = {};
    if (content !== undefined) body.content = content;
    if (content_json !== undefined) body.content_json = content_json;
    if (title !== undefined) body.title = title;
    if (logline !== undefined) body.logline = logline;

    return apiClient.put(DJANGO_SCREENPLAY.save(id), body);
  },

  /**
   * Rename a revision's note/title
   */
  renameRevision: async (revisionId: string, note: string, color?: string) => {
    const body: any = { note };
    if (color !== undefined) body.color = color;
    return apiClient.put(DJANGO_SCREENPLAY.renameRevision(revisionId), body);
  },

  /**
   * Duplicate a revision
   */
  duplicateRevision: async (revisionId: string) => {
    return apiClient.post(DJANGO_SCREENPLAY.duplicateRevision(revisionId));
  },

  /**
   * Remove a revision by id
   */
  removeRevision: async (revisionId: string) => {
    return apiClient.delete(DJANGO_SCREENPLAY.deleteRevision(revisionId));
  },

  /**
   * Update a revision's content/content_json.
   */
  updateRevision: async (revisionId: string, content?: string, content_json?: any) => {
    const body: any = {};
    if (content !== undefined) body.content = content;
    if (content_json !== undefined) body.content_json = content_json;
    return apiClient.put(DJANGO_SCREENPLAY.updateRevision(revisionId), body);
  },

  /**
   * Get a screenplay by id.
   */
  getById: async (id: string) => {
    return apiClient.get(DJANGO_SCREENPLAY.getById(id));
  },

  /**
   * Get all screenplays.
   */
  getAll: async ({ movieId }: { movieId?: string } = {}) => {
    return apiClient.get(DJANGO_SCREENPLAY.list(movieId));
  },

  /**
   * Get revisions for a screenplay id
   */
  getRevisions: async (screenplayId: string) => {
    return apiClient.get(DJANGO_SCREENPLAY.revisions(screenplayId));
  },

  /**
   * Create a new revision for a screenplay.
   */
  createRevision: async (screenplayId: string, content?: string, content_json?: any, note?: string) => {
    const body: any = {};
    if (content !== undefined) body.content = content;
    if (content_json !== undefined) body.content_json = content_json;
    if (note !== undefined) body.note = note;
    return apiClient.post(DJANGO_SCREENPLAY.createRevision(screenplayId), body);
  },

  /**
   * Parse a Fountain or plain text screenplay into scenes.
   */
  parseFountain: async (content: string) => {
    return apiClient.post(DJANGO_SCREENPLAY.parseFountain(), { content });
  },

  /**
   * Create a screenplay from parsed content.
   */
  createFromParsed: async ({ title, movieId, content, content_json }: { title: string; movieId: string; content: string; content_json?: any }) => {
    return apiClient.post(DJANGO_SCREENPLAY.createFromParsed(), {
      title,
      movie_id: movieId,
      content,
      content_json,
    });
  },
};
