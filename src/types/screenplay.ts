import type { InferSelectModel } from "drizzle-orm";
import { screenplay, censor_script, movies_movie } from "@/lib/db/schema";

// Infer types from Drizzle schema
export type Screenplay = InferSelectModel<typeof screenplay>;
export interface CensorScript {
  id: string;
  screenplay_id: string;
  line_number: number;
  tcr: string;
  description?: string;
  dialogue?: string;
  subtitle?: string;
  comment?: string;
}

export interface CensorScriptRow {
  id: string;
  line_number: number;
  tcrStart: string;
  tcrEnd: string;
  description: string;
  dialogue: string;
  subtitle: string;
  comment: string;
}
export type MovieRow = InferSelectModel<typeof movies_movie>;

export interface MovieQueryResult {
  image: string;
  projectName: string;
  id: string;
  productionHouseId: string;
  productionHouseName: string | null;
  created: string;
  active_movie_plans: any;
}

// Extended types for parsed/formatted data
export type ParsedScene = {
  heading?: string;
  lines?: string[];
  [key: string]: any;
};

export type ContentNode = {
  id?: string;
  type:
    | "scene"
    | "character"
    | "parenthetical"
    | "dialogue"
    | "transition"
    | "action";
  children?: Array<{ text: string }>;
  sceneLabel?: string;
  [key: string]: any;
};

export type SceneGroup = {
  heading: string;
  lines: string[];
};

// Screenplay Docs workspace (StudioBinder-style documents + folders)

/** Generic DRF paginated response shape. */
export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ScreenplayDoc {
  id: string;
  screenplay: string;
  folder: string | null;
  title: string;
  content: string | null;
  order_index: number;
  is_pinned: boolean;
}

export interface ScreenplayDocFolder {
  id: string;
  screenplay: string;
  parent: string | null;
  name: string;
  order_index: number;
}

/** Folder enriched with its children for recursive tree rendering. */
export interface FolderNode extends ScreenplayDocFolder {
  children: FolderNode[];
  docs: ScreenplayDoc[];
}

export type ExtendedSession = {
  user: {
    id: string;
    role: string;
    productionHouseId?: string;
    email?: string | null;
    name?: string | null;
    image?: string | null;
  };
};
