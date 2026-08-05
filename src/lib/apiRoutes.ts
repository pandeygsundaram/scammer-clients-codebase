// Centralized API route helpers and constants

export const DJANGO_BASE = (
  process.env.NEXT_PUBLIC_DJANGO_BASE_URL ||
  process.env.DJANGO_BASE_URL ||
  ""
).replace(/\/+$/, "");

/**
 * Sort values accepted by the movies-list endpoint. Drives the `?sort=` param.
 */
export type MoviesListSort =
  | "recent_view"
  | "oldest"
  | "recently_edited"
  | "alphabetical"
  | "reverse_alphabetical";

/**
 * Status filter values accepted by the movies-list endpoint. Drives the
 * `?status=` param. This is the project's completion state — NOT the same
 * thing as subscription/plan state.
 */
export type MoviesListStatus = "in_progress" | "completed";

export interface MoviesListParams {
  page?: number;
  search?: string;
  sort?: MoviesListSort;
  status?: MoviesListStatus;
}

export const DJANGO = {
  /**
   * Movies list. Backend infers production house from the user token; no
   * production_house_id is sent. Supports server-side `search`, `sort`,
   * `status` filter, and pagination via `?page=<n>`.
   */
  moviesList: (params?: MoviesListParams) => {
    const qs = new URLSearchParams();
    if (params?.page) qs.set("page", String(params.page));
    if (params?.search) qs.set("search", params.search);
    if (params?.sort) qs.set("sort", params.sort);
    if (params?.status) qs.set("status", params.status);
    const query = qs.toString();
    return `${DJANGO_BASE}/api/movies/movies-list/${query ? `?${query}` : ""}`;
  },
};

export const DJANGO_MOVIES = {
  list: (params?: MoviesListParams) => DJANGO.moviesList(params),
  create: () => `${DJANGO_BASE}/api/movies/create/`,
  getById: (id: string) => `${DJANGO_BASE}/api/movies/${id}/`,
  edit: (id: string) => `${DJANGO_BASE}/api/movies/${id}/edit/`,
  delete: (id: string) => `${DJANGO_BASE}/api/movies/${id}/delete/`,
};

/**
 * Collaboration endpoints (list + delete). The list / delete shapes are
 * the same on the backend — they take `content`, `object` (the target id),
 * `scope` (`module` vs `instance`), and (for delete) `collaborator_id`.
 *
 * `content` accepts: "screenplay" | "breakdown" | "budget" | "movietimeline"
 *                  | "audition"  (matches the backend's content-type registry)
 */
export type CollaborationContent =
  | "screenplay"
  | "breakdown"
  | "budget"
  | "movietimeline"
  | "audition";
export type CollaborationScope = "module" | "instance";

export interface CollaboratorListParams {
  content: CollaborationContent;
  object: string;
  scope: CollaborationScope;
}
export interface CollaboratorDeleteParams extends CollaboratorListParams {
  collaborator_id: string;
}

export const DJANGO_COLLABORATIONS = {
  list: (p: CollaboratorListParams) => {
    const qs = new URLSearchParams({
      content: p.content,
      object: p.object,
      scope: p.scope,
    });
    return `${DJANGO_BASE}/api/collaborations/collaborators/?${qs.toString()}`;
  },
  delete: (p: CollaboratorDeleteParams) => {
    const qs = new URLSearchParams({
      content: p.content,
      object: p.object,
      collaborator_id: p.collaborator_id,
      scope: p.scope,
    });
    return `${DJANGO_BASE}/api/collaborations/collaborators/delete/?${qs.toString()}`;
  },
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

/**
 * Screenplay Docs + Folders (StudioBinder-style document workspace).
 *
 * The list endpoints officially document only `search`/`page`/`page_count`,
 * but documents and folders are scoped to a screenplay — we pass
 * `?screenplay=<id>` and fall back to client-side filtering if the backend
 * ignores it (see docs/backend-api-gaps.md).
 */
export interface DocsListParams {
  screenplayId?: string;
  search?: string;
  page?: number;
  pageCount?: number;
}

const docsListQuery = (p?: DocsListParams) => {
  const qs = new URLSearchParams();
  if (p?.screenplayId) qs.set("screenplay", p.screenplayId);
  if (p?.search) qs.set("search", p.search);
  if (p?.page) qs.set("page", String(p.page));
  if (p?.pageCount) qs.set("page_count", String(p.pageCount));
  const query = qs.toString();
  return query ? `?${query}` : "";
};

export const DJANGO_SCREENPLAY_DOCS = {
  // Documents
  docsList: (p?: DocsListParams) =>
    `${DJANGO_BASE}/api/screenplay/screenplay-docs/${docsListQuery(p)}`,
  docCreate: () => `${DJANGO_BASE}/api/screenplay/screenplay-docs/`,
  doc: (id: string) => `${DJANGO_BASE}/api/screenplay/screenplay-docs/${id}/`,

  // Folders
  foldersList: (p?: DocsListParams) =>
    `${DJANGO_BASE}/api/screenplay/screenplay-folder/${docsListQuery(p)}`,
  folderCreate: () => `${DJANGO_BASE}/api/screenplay/screenplay-folder/`,
  folder: (id: string) => `${DJANGO_BASE}/api/screenplay/screenplay-folder/${id}/`,
};

export const DJANGO_BREAKDOWN = {
  // Location operations
  locations: () => `${DJANGO_BASE}/api/breakdown/locations/`,
  createLocation: () => `${DJANGO_BASE}/api/breakdown/locations/create/`,
  updateLocation: (locationId: string) => `${DJANGO_BASE}/api/breakdown/locations/${locationId}/`,
  deleteLocation: (locationId: string) => `${DJANGO_BASE}/api/breakdown/locations/${locationId}/`,
  updateLocationAlt: (locationId: string) => `${DJANGO_BASE}/api/breakdown/locations/${locationId}/update/`,
  deleteLocationAlt: (locationId: string) => `${DJANGO_BASE}/api/breakdown/locations/${locationId}/delete/`,
  locationsByBreakdowns: () => `${DJANGO_BASE}/api/breakdown/locations/by-breakdowns/`,
  assignLocations: () => `${DJANGO_BASE}/api/breakdown/locations/assign/`,
  locationInfo: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/location-info/`,

  // Cast operations
  cast: () => `${DJANGO_BASE}/api/breakdown/cast/`,
  createCast: () => `${DJANGO_BASE}/api/breakdown/cast/create/`,
  castsByBreakdowns: () => `${DJANGO_BASE}/api/breakdown/cast/by-breakdowns/`,
  assignCasts: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/cast/assign/`,
  tagAllMentions: () => `${DJANGO_BASE}/api/breakdown/tag-all-mentions/`,
  elementCastList: (screenplayId: string) => `${DJANGO_BASE}/api/breakdown/element-cast-list/?screenplay=${screenplayId}`,
  userListing: (screenplayId: string, userType?: string) => `${DJANGO_BASE}/api/breakdown/user-listing/?screenplay=${screenplayId}${userType ? `&user_type=${userType}` : ''}`,
  moveElement: () => `${DJANGO_BASE}/api/breakdown/move-element/`,
  connectElementToTalent: () => `${DJANGO_BASE}/api/breakdown/connect-element-to-talent/`,

  // Breakdown operations
  createFromScreenplay: () => `${DJANGO_BASE}/api/breakdown/create-from-screenplay/`,
  newScene: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/new-scene/`,
  duplicateScene: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/duplicate/`,
  subscene: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/subscene/`,
  exists: (screenplayId: string) => `${DJANGO_BASE}/api/breakdown/exists/${screenplayId}/`,
  byScreenplay: (screenplayId: string) => `${DJANGO_BASE}/api/breakdown/by-screenplay/${screenplayId}/`,
  byScreenplayV2: (screenplayId: string) => `${DJANGO_BASE}/api/breakdown/by-screenplay-v2/${screenplayId}/`,
  columnPreferences: (screenplayId: string) => `${DJANGO_BASE}/api/breakdown/breakdown/by-screenplay/${screenplayId}/column-preferences/`,
  existsForMovie: (movieId: string) => `${DJANGO_BASE}/api/breakdown/exists-for-movie/${movieId}/`,
  screenplayWithBreakdown: (movieId: string) => `${DJANGO_BASE}/api/breakdown/screenplay-with-breakdown/${movieId}/`,
  getById: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/`,
  updateDetails: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/details/`,
  preview: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/preview/`,
  content: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/content/`,
  saveNote: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/note/`,
  getNote: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/note/`,

  // Element category operations
  elementCategories: () => `${DJANGO_BASE}/api/breakdown/element-categories/`,
  createElementCategory: () => `${DJANGO_BASE}/api/breakdown/element-categories/create/`,
  updateElementCategory: (categoryId: string) => `${DJANGO_BASE}/api/breakdown/element-categories/${categoryId}/`,
  deleteElementCategory: (categoryId: string) => `${DJANGO_BASE}/api/breakdown/element-categories/${categoryId}/delete/`,

  // Element image
  elementImage: (elementId: string) => `${DJANGO_BASE}/api/breakdown/elements/${elementId}/image/`,

  // Element operations
  elementsByCategory: (categoryId: string) => `${DJANGO_BASE}/api/breakdown/elements/by-category/${categoryId}/`,
  getOrCreateElement: () => `${DJANGO_BASE}/api/breakdown/elements/get-or-create/`,
  updateElement: (elementId: string) => `${DJANGO_BASE}/api/breakdown/elements/${elementId}/`,
  deleteElement: (elementId: string) => `${DJANGO_BASE}/api/breakdown/elements/${elementId}/delete/`,
  updateElementNotes: (elementId: string) => `${DJANGO_BASE}/api/breakdown/elements/${elementId}/notes/`,
  deleteElements: () => `${DJANGO_BASE}/api/breakdown/elements/delete-multiple/`,
  mergeElements: () => `${DJANGO_BASE}/api/breakdown/elements/merge/`,
  deleteElementTags: () => `${DJANGO_BASE}/api/breakdown/elements/delete-tags/`,
  allElementListing: (screenplayId: string, params?: { search?: string; page?: number; category?: string; breakdown_id?: string }) => {
    const q = new URLSearchParams({ screenplay: screenplayId });
    if (params?.search) q.set('search', params.search);
    if (params?.page) q.set('page', String(params.page));
    if (params?.category) q.set('category', params.category);
    if (params?.breakdown_id) q.set('breakdown_id', params.breakdown_id);
    return `${DJANGO_BASE}/api/breakdown/all-element-listing/?${q.toString()}`;
  },
  screenplayElements: (screenplayId: string, category?: string, search?: string) => {
    const q = new URLSearchParams();
    if (category) q.set('category', category);
    if (search) q.set('search', search);
    const query = q.toString();
    return `${DJANGO_BASE}/api/breakdown/screenplay/${screenplayId}/elements/${query ? `?${query}` : ''}`;
  },
  connectElementsToBreakdowns: () => `${DJANGO_BASE}/api/breakdown/elements/connect-breakdowns/`,
  subdepartmentList: () => `${DJANGO_BASE}/api/subdepartment-list?paginate=false`,

  // Tag operations
  tagsByElement: (elementId: string) => `${DJANGO_BASE}/api/breakdown/tags/by-element/${elementId}/`,
  createTag: () => `${DJANGO_BASE}/api/breakdown/tags/create/`,
  updateTag: (tagId: string) => `${DJANGO_BASE}/api/breakdown/tags/${tagId}/`,
  deleteTag: (tagId: string) => `${DJANGO_BASE}/api/breakdown/tags/${tagId}/delete/`,

  // Breakdown tag operations
  breakdownTags: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/tags/`,
  createBreakdownTag: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/tags/create-v2/`,
  deleteBreakdownTag: (breakdownTagId: string) => `${DJANGO_BASE}/api/breakdown/breakdown-tags/${breakdownTagId}/delete/`,

  // Sync breakdowns to screenplay
  syncToScreenplay: () => `${DJANGO_BASE}/api/breakdown/breakdowns/sync-to-screenplay/`,

  // Breakdown deletion
  deleteBreakdown: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/`,
  deleteBreakdownMultiple: () => `${DJANGO_BASE}/api/breakdown/delete-multiple/`,

  // Metadata & reports
  screenplayMetadata: (screenplayId: string) => `${DJANGO_BASE}/api/breakdown/screenplay-metadata/${screenplayId}/`,
  breakdownSummary: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/summary/`,
  elementList: (screenplayId: string) => `${DJANGO_BASE}/api/breakdown/element-list/${screenplayId}/`,
  elementListByScene: (breakdownId: string) => `${DJANGO_BASE}/api/breakdown/${breakdownId}/element-list/`,
};

export const DJANGO_SCHEDULE = {
  // Timelines
  timelines: () => `${DJANGO_BASE}/api/movie-schedule/timeline/`,
  timeline: (id: string) => `${DJANGO_BASE}/api/movie-schedule/timeline/${id}/`,

  // Phases
  phases: () => `${DJANGO_BASE}/api/movie-schedule/phases/`,
  phase: (id: string) => `${DJANGO_BASE}/api/movie-schedule/phases/${id}/`,
  phaseCategories: () => `${DJANGO_BASE}/api/movie-schedule/phase-list/`,

  // Categories
  categories: () => `${DJANGO_BASE}/api/movie-schedule/category/`,
  category: (id: string) => `${DJANGO_BASE}/api/movie-schedule/category/${id}/`,

  // Events
  events: () => `${DJANGO_BASE}/api/movie-schedule/events/`,
  event: (id: string) => `${DJANGO_BASE}/api/movie-schedule/events/${id}/`,
  deleteEventTask: (id: string, taskId: string) => `${DJANGO_BASE}/api/movie-schedule/events/${id}/delete-task/${taskId}/`,
  deleteEventMember: (id: string, memberId: string) => `${DJANGO_BASE}/api/movie-schedule/events/${id}/delete-member/${memberId}/`,

  // Stripboard event creation (from schedule)
  stripBoardEvents: () => `${DJANGO_BASE}/api/movie-schedule/strip-board-events/`,
  unpublishedEvents: (timelineId: string) =>
    `${DJANGO_BASE}/api/movie-schedule/unpublished-events/?timeline=${encodeURIComponent(timelineId)}`,
};

export const DJANGO_STRIPBOARD = {
  // Stripboard master CRUD
  boards: () => `${DJANGO_BASE}/api/stripboard/stripboard/`,
  board: (id: string) => `${DJANGO_BASE}/api/stripboard/stripboard/${id}/`,
  resetMasterBreakdowns: () =>
    `${DJANGO_BASE}/api/stripboard/reset-master-breakdowns/`,
  // Scene drag-drop
  dragScene: () => `${DJANGO_BASE}/api/stripboard/drag-scene/`,
  dragSceneDelete: (id: string, fromPlanned = false) => {
  const query = fromPlanned ? "?from_planned=true" : "";

  return `${DJANGO_BASE}/api/stripboard/drag-scene/${id}/${query}`;
},
  switchScene: () => `${DJANGO_BASE}/api/stripboard/switch-scene/`,

  // Preview / publish
  preview: () => `${DJANGO_BASE}/api/stripboard/schedule-preview/`,
  previewV2: () => `${DJANGO_BASE}/api/stripboard/schedule-preview/v2/`,
  previewV2ByStripboard: (stripboardMasterId: string) =>
    `${DJANGO_BASE}/api/stripboard/schedule-preview/v2/?stripboard=${stripboardMasterId}`,
  publish: () => `${DJANGO_BASE}/api/stripboard/striboard/publish/`,

  // Shooting days
  shootingDays: () => `${DJANGO_BASE}/api/stripboard/shooting-days/`,
  shootingDaysV2: (movieId: string) => `${DJANGO_BASE}/api/stripboard/shooting-days/v2/?movie=${movieId}`,
  cancelSchedule: () => `${DJANGO_BASE}/api/stripboard/cancel-schedule/`,
  shootingDay: (id: string) => `${DJANGO_BASE}/api/stripboard/shooting-day/${id}/`,
  shootingDayRemoveRelated: (id: string) => `${DJANGO_BASE}/api/stripboard/shooting-day/${id}/remove-related/`,

  // Location
  location: () => `${DJANGO_BASE}/api/stripboard/stripboard-location/`,
  locationById: (id: string | number) => `${DJANGO_BASE}/api/stripboard/stripboard-location/${id}/`,

  // Cast, crew, and talent
  userList: (userType: string, departmentId?: string) =>
    `${DJANGO_BASE}/api/stripboard/user-list/?${departmentId ? `&department=${departmentId}` : ""}`,
  departmentList: () => `${DJANGO_BASE}/api/department-list/?paginate=false`,
  stripboardCast: () => `${DJANGO_BASE}/api/stripboard/striboard-cast/`,
  crewElements: (callSheetId: string) => `${DJANGO_BASE}/api/stripboard/crew-elements/?callsheet=${callSheetId}`,
  castElements: (callSheetId: string) => `${DJANGO_BASE}/api/stripboard/cast-elements/?callsheet=${callSheetId}`,
  stripboardCrew: () => `${DJANGO_BASE}/api/stripboard/striboard-crew/`,

  // Budget import
  budgetListing: (movieId: string) => `${DJANGO_BASE}/api/stripboard/budget-listing/?movie=${movieId}`,
  budgetStripboard: () => `${DJANGO_BASE}/api/stripboard/budget-stripboard/`,

  // Rentals, attachments, notes, and departments
  agencyListing: () => `${DJANGO_BASE}/api/accounts/agency-listing/`,
  // Master rent categories for a rental type (e.g. `equipment` -> Camera,
  // Lighting, Sound...). Used to populate the breakdown Rental grouping.
  rentCategory: (category: string) =>
    `${DJANGO_BASE}/api/rental/rent-category/?category=${encodeURIComponent(category)}`,
  stripboardRental: () => `${DJANGO_BASE}/api/stripboard/striboard-rental/`,
  stripboardRentalDelete: (id: string) => `${DJANGO_BASE}/api/stripboard/striboard-rental/?id=${id}`,
  stripboardRentalItemDelete: (id: string) => `${DJANGO_BASE}/api/stripboard/rental/item/delete/?id=${id}`,
  locationDelete: (callsheetId: string, locationId: string, source: string) =>
    `${DJANGO_BASE}/api/stripboard/stripboard-location/?callsheet_id=${callsheetId}&location_id=${locationId}&source=${source}`,
  stripboardAttachment: () => `${DJANGO_BASE}/api/stripboard/striboard-attachment/`,
  stripboardDepartments: () => `${DJANGO_BASE}/api/stripboard/striboard-departments/`,
  stripboardDepartmentsDeleteFile: () => `${DJANGO_BASE}/api/stripboard/striboard-departments/delete/`,

  // Tracking
  track: () => `${DJANGO_BASE}/api/stripboard/track-stripboards/`,

  // Screenplay + breakdown listing (for import dialog)
  screenplayListing: () => `${DJANGO_BASE}/api/stripboard/screenplay-listinig/`,
  breakdownListing: () => `${DJANGO_BASE}/api/stripboard/breakdown-listing/`,

  // Cast & crew budget listing
  castCrewListing: () => `${DJANGO_BASE}/api/stripboard/cast-crew-listing/`,

  // Call sheets
  callSheets: () => `${DJANGO_BASE}/api/call-sheet/`,

  // Delete stripboard
  removeStripboard: (masterId: string, stripboardId: string) =>
    `${DJANGO_BASE}/api/stripboard/stripboard/${masterId}/remove-stripboard/?stripboard_id=${stripboardId}`,
  // Remove a specific call sheet instance from a day
  removeCallSheet: (masterId: string, callsheetId: string) =>
    `${DJANGO_BASE}/api/stripboard/stripboard/${masterId}/remove-callsheet/?callsheet_id=${callsheetId}`,
};

export const DJANGO_BUDGET_V2 = {
  // Budget CRUD
  budgets: () => `${DJANGO_BASE}/api/budget/`,
  budget: (id: string) => `${DJANGO_BASE}/api/budget/${id}/`,
  budgetCreate: () => `${DJANGO_BASE}/api/budget-v2/`,
  budgetUpdate: (id: string) => `${DJANGO_BASE}/api/budget-v2/${id}/`,
  budgetDelete: (id: string) => `${DJANGO_BASE}/api/budget-v2/${id}/`,
  budgetItems: (id: string) => `${DJANGO_BASE}/api/budget-v2/${id}/fetch/items/`,

  // Day-wise scheduling
  days: () => `${DJANGO_BASE}/api/day-wise-schedule/`,
  day: (id: string) => `${DJANGO_BASE}/api/day-wise-schedule/${id}/`,
  dayGetItems: (id: string) => `${DJANGO_BASE}/api/day-wise-schedule/${id}/get-items/`,
  dayAddItems: (id: string) => `${DJANGO_BASE}/api/day-wise-schedule/${id}/add-items/`,
  dayAddCustom: (id: string) => `${DJANGO_BASE}/api/day-wise-schedule/${id}/add-custom/`,
  dayRemoveItem: (id: string, itemId: string) => `${DJANGO_BASE}/api/day-wise-schedule/${id}/remove-item/${itemId}/`,
  dayRemoveLocation: (id: string, locationId: string) => `${DJANGO_BASE}/api/day-wise-schedule/${id}/remove-location/${locationId}/`,
  dayUpdateLocation: (id: string) => `${DJANGO_BASE}/api/day-wise-schedule/${id}/update-location/`,

  // Breakdown listing (for sync dialog)
  breakdowns: () => `${DJANGO_BASE}/api/breakdowns/`,

  // Call sheets
  callSheets: () => `${DJANGO_BASE}/api/call-sheet/`,

  // Compare
  compareLineItems: (id1: string, id2: string) => `${DJANGO_BASE}/api/budget-v2/compare/?budget=${id1}&budget=${id2}`,
  compareDayWise: (id1: string, id2: string) => `${DJANGO_BASE}/api/day-wise-schedule/compare-daywise/?budget=${id1}&budget=${id2}`,

  // Reports
  report: (budgetId: string) => `${DJANGO_BASE}/api/budget-report/?budget=${budgetId}`,
  lineItemReport: (budgetId: string) => `${DJANGO_BASE}/api/lineitem-report/?budget=${budgetId}`,

  // Marketing budget (add cart item to budget, also used for cast/crew direct add)
  marketingBudget: () => `${DJANGO_BASE}/api/marketing-budget/`,

  // Cart
  cart: () => `${DJANGO_BASE}/api/cart/producer/cart/`,

  // Rental marketplace
  rentalListing: () => `${DJANGO_BASE}/api/rental/producer/rental-listing/`,
  rentalDetail: (id: string) => `${DJANGO_BASE}/api/rental/producer/rental/${id}/`,

  // SEO / marketing marketplace
  seoListing: () => `${DJANGO_BASE}/api/seo/producer/listing/`,

  // Talent database (cast & crew)
  talentDatabase: () => `${DJANGO_BASE}/api/audition-projects/talent-database/`,
  talentProfile: (id: string) => `${DJANGO_BASE}/api/audition-projects/talent-database/?user=${id}`,
};

export const NEXT = {
  movies: '/api/movies',
};

// Create the API routes object
const apiRoutes = {
  DJANGO,
  DJANGO_MOVIES,
  DJANGO_COLLABORATIONS,
  DJANGO_SCREENPLAY,
  DJANGO_BREAKDOWN,
  NEXT,
};

// Export as default
export default apiRoutes;