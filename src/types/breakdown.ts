export type BlockType = 'scene' | 'action' | 'character' | 'parenthetical' | 'dialogue' | 'transition' | 'general';

export type CustomElement = {
  type: BlockType;
  id: string;
  sceneIndex?: number;
  sceneLabel?: string;
  children: { text: string }[];
};

export type TagItem = {
  id: string;
  category_id: string;
  name: string;
  icon?: string | null;
  default_color?: string | null;
  default_qty?: number | null;
};

export type ElementItem = {
  id: string;
  name: string;
  description?: string | null;
  default_color: string | null;
  elements?: TagItem[];
};

export type BreakdownTag = {
  id: string;
  elementId: string;
  tagId: string | null;
  anchorStart: number | null;
  anchorEnd: number | null;
  contextText: string | null;
  occurrenceIndex: number | null;
  notes: string | null;
  elementName: string | null;
  elementColor: string | null;
};

export type SceneContent = {
  heading: string;
  nodes: CustomElement[];
  characters: string[];
};

export type PreviewCache = Record<string, {
  heading?: string;
  nodes?: CustomElement[];
  characters?: string[];
}>;
