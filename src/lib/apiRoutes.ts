// Centralized API route helpers and constants

export const DJANGO_BASE = (process.env.DJANGO_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '');

export const DJANGO = {
  moviesList: (productionHouseId?: string) =>
    `${DJANGO_BASE}/api/movies/list/${productionHouseId ? `?production_house_id=${encodeURIComponent(productionHouseId)}` : ''}`,
};

export const DJANGO_MOVIES = {
  create: () => `${DJANGO_BASE}/api/movies/create/`,
  getById: (id: string) => `${DJANGO_BASE}/api/movies/${id}/`,
  edit: (id: string) => `${DJANGO_BASE}/api/movies/${id}/edit/`,
  delete: (id: string) => `${DJANGO_BASE}/api/movies/${id}/delete/`,
};

export const DJANGO_SCREENPLAY = {
  create: () => `${DJANGO_BASE}/api/screenplay/create/`,
  getById: (id: string) => `${DJANGO_BASE}/api/screenplay/${id}/`,
  save: (id: string) => `${DJANGO_BASE}/api/screenplay/${id}/save/`,
  list: (movieId?: string) =>
    movieId
      ? `${DJANGO_BASE}/api/screenplay/list/?movie_id=${encodeURIComponent(movieId)}`
      : `${DJANGO_BASE}/api/screenplay/list/`,
  revisions: (id: string) => `${DJANGO_BASE}/api/screenplay/${id}/revisions/`,
  createRevision: (id: string) => `${DJANGO_BASE}/api/screenplay/${id}/revisions/create/`,
  updateRevision: (revisionId: string) => `${DJANGO_BASE}/api/screenplay/revisions/${revisionId}/`,
  renameRevision: (revisionId: string) => `${DJANGO_BASE}/api/screenplay/revisions/${revisionId}/rename/`,
  duplicateRevision: (revisionId: string) => `${DJANGO_BASE}/api/screenplay/revisions/${revisionId}/duplicate/`,
  deleteRevision: (revisionId: string) => `${DJANGO_BASE}/api/screenplay/revisions/${revisionId}/delete/`,
  parseFountain: () => `${DJANGO_BASE}/api/screenplay/parse-fountain/`,
  createFromParsed: () => `${DJANGO_BASE}/api/screenplay/create-from-parsed/`,

  // Censor script operations
  getCensorScript: (screenplayId: string) => `${DJANGO_BASE}/api/screenplay/${screenplayId}/censor/`,
  getAllCensorRows: (screenplayId: string) => `${DJANGO_BASE}/api/screenplay/${screenplayId}/censor/all/`,
  initCensorScript: (screenplayId: string) => `${DJANGO_BASE}/api/screenplay/${screenplayId}/censor/init/`,
  saveCensorBatch: (screenplayId: string) => `${DJANGO_BASE}/api/screenplay/${screenplayId}/censor/batch/`,
  updateCensorRow: (screenplayId: string, rowId: string) => `${DJANGO_BASE}/api/screenplay/${screenplayId}/censor/${rowId}/`,
  deleteCensorRow: (screenplayId: string, rowId: string) => `${DJANGO_BASE}/api/screenplay/${screenplayId}/censor/${rowId}/delete/`,
};

export const DJANGO_BREAKDOWN = {
  // Location operations
  locations: () => `${DJANGO_BASE}/api/breakdown/locations/`,
  createLocation: () => `${DJANGO_BASE}/api/breakdown/locations/create/`,
  locationsByBreakdowns: () => `${DJANGO_BASE}/api/breakdown/locations/by-breakdowns/`,
  assignLocations: () => `${DJANGO_BASE}/api/breakdown/locations/assign/`,
  locationInfo: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/location-info/`,

  // Cast operations
  cast: () => `${DJANGO_BASE}/api/breakdown/cast/`,
  createCast: () => `${DJANGO_BASE}/api/breakdown/cast/create/`,
  castsByBreakdowns: () => `${DJANGO_BASE}/api/breakdown/cast/by-breakdowns/`,
  assignCasts: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/cast/assign/`,
  tagAllMentions: () => `${DJANGO_BASE}/api/breakdown/tag-all-mentions/`,

  // Breakdown operations
  createFromScreenplay: () => `${DJANGO_BASE}/api/breakdown/create-from-screenplay/`,
  exists: (screenplayId: string) => `${DJANGO_BASE}/api/breakdown/exists/${screenplayId}/`,
  byScreenplay: (screenplayId: string) => `${DJANGO_BASE}/api/breakdown/by-screenplay/${screenplayId}/`,
  existsForMovie: (movieId: string) => `${DJANGO_BASE}/api/breakdown/exists-for-movie/${movieId}/`,
  screenplayWithBreakdown: (movieId: string) => `${DJANGO_BASE}/api/breakdown/screenplay-with-breakdown/${movieId}/`,
  getById: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/`,
  preview: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/preview/`,
  content: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/content/`,
  saveNote: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/note/`,
  getNote: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/note/`,

  // Element category operations
  elementCategories: () => `${DJANGO_BASE}/api/breakdown/element-categories/`,
  createElementCategory: () => `${DJANGO_BASE}/api/breakdown/element-categories/create/`,
  updateElementCategory: (categoryId: string) => `${DJANGO_BASE}/api/breakdown/element-categories/${categoryId}/`,
  deleteElementCategory: (categoryId: string) => `${DJANGO_BASE}/api/breakdown/element-categories/${categoryId}/delete/`,

  // Element operations
  elementsByCategory: (categoryId: string) => `${DJANGO_BASE}/api/breakdown/elements/by-category/${categoryId}/`,
  createElement: () => `${DJANGO_BASE}/api/breakdown/elements/create/`,
  getOrCreateElement: () => `${DJANGO_BASE}/api/breakdown/elements/get-or-create/`,
  updateElement: (elementId: string) => `${DJANGO_BASE}/api/breakdown/elements/${elementId}/`,
  deleteElement: (elementId: string) => `${DJANGO_BASE}/api/breakdown/elements/${elementId}/delete/`,
  updateElementNotes: (elementId: string) => `${DJANGO_BASE}/api/breakdown/elements/${elementId}/notes/`,
  deleteElements: () => `${DJANGO_BASE}/api/breakdown/elements/delete-multiple/`,
  deleteElementTags: () => `${DJANGO_BASE}/api/breakdown/elements/delete-tags/`,
  elementsWithScenes: (screenplayId: string) => `${DJANGO_BASE}/api/breakdown/elements-with-scenes/${screenplayId}/`,

  // Tag operations
  tagsByElement: (elementId: string) => `${DJANGO_BASE}/api/breakdown/tags/by-element/${elementId}/`,
  createTag: () => `${DJANGO_BASE}/api/breakdown/tags/create/`,
  updateTag: (tagId: string) => `${DJANGO_BASE}/api/breakdown/tags/${tagId}/`,
  deleteTag: (tagId: string) => `${DJANGO_BASE}/api/breakdown/tags/${tagId}/delete/`,

  // Breakdown tag operations
  breakdownTags: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/tags/`,
  createBreakdownTag: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/tags/create/`,
  deleteBreakdownTag: (breakdownTagId: string) => `${DJANGO_BASE}/api/breakdown/breakdown-tags/${breakdownTagId}/delete/`,

  // Breakdown deletion
  deleteBreakdown: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/`,
  deleteBreakdownMultiple: () => `${DJANGO_BASE}/api/breakdown/delete-multiple/`,

  // Metadata & reports
  screenplayMetadata: (screenplayId: string) => `${DJANGO_BASE}/api/breakdown/screenplay-metadata/${screenplayId}/`,
  breakdownSummary: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/summary/`,
  elementList: (screenplayId: string) => `${DJANGO_BASE}/api/breakdown/element-list/${screenplayId}/`,
  elementListByScene: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/element-list/`,
};

export const NEXT = {
  movies: '/api/movies',
};

// Create the API routes object
const apiRoutes = {
  DJANGO,
  DJANGO_MOVIES,
  DJANGO_SCREENPLAY,
  DJANGO_BREAKDOWN,
  NEXT,
};

// Export as default
export default apiRoutes;
