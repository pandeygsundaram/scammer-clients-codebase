'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getSceneContent,
  getSceneNote,
  saveSceneNote,
  getElementCategories,
  createElementCategory,
  getOrCreateElement,
  getBreakdownTags,
  createBreakdownTag,
  deleteBreakdownTag,
  deleteElement,
  updateElement,
} from '@/lib/breakdown/breakdown';
import type { TagItem, ElementItem, BreakdownTag, CustomElement } from '@/types/breakdown';

type SceneContent = { nodes: CustomElement[]; characters: string[] };

export const breakdownKeys = {
  sceneContent: (breakdownId: string) => ['breakdown-scene-content', breakdownId] as const,
  sceneNote: (breakdownId: string) => ['breakdown-scene-note', breakdownId] as const,
  elementCategories: (screenplayId: string) => ['element-categories', screenplayId] as const,
  breakdownTags: (breakdownId: string, screenplayId: string) =>
    ['breakdown-tags', breakdownId, screenplayId] as const,
};

const dedupeNodes = (data: SceneContent | null): SceneContent | null => {
  if (!data?.nodes) return data;
  const seenIds = new Set<string>();
  return {
    ...data,
    nodes: data.nodes.filter(node => {
      if (seenIds.has(node.id)) return false;
      seenIds.add(node.id);
      return true;
    }),
  };
};

export const useSceneContent = (breakdownId: string, initialData?: SceneContent) =>
  useQuery<SceneContent | null>({
    queryKey: breakdownKeys.sceneContent(breakdownId),
    queryFn: () => getSceneContent(breakdownId) as Promise<SceneContent | null>,
    enabled: !!breakdownId,
    ...(initialData !== undefined ? { initialData: dedupeNodes(initialData) } : {}),
    select: dedupeNodes,
    staleTime: 5 * 60 * 1000,
  });

export const useSceneNote = (breakdownId: string, initialNote?: string) =>
  useQuery<string>({
    queryKey: breakdownKeys.sceneNote(breakdownId),
    queryFn: async () => (await getSceneNote(breakdownId)) ?? '',
    enabled: !!breakdownId,
    ...(initialNote !== undefined ? { initialData: initialNote } : {}),
  });

export const useElementCategories = (screenplayId: string, initialData?: ElementItem[]) =>
  useQuery<ElementItem[]>({
    queryKey: breakdownKeys.elementCategories(screenplayId),
    queryFn: () => getElementCategories(screenplayId) as Promise<ElementItem[]>,
    enabled: !!screenplayId,
    ...(initialData !== undefined ? { initialData } : {}),
    staleTime: 5 * 60 * 1000,
  });

export const useBreakdownTags = (
  breakdownId: string,
  screenplayId: string,
  initialData?: BreakdownTag[]
) =>
  useQuery<BreakdownTag[]>({
    queryKey: breakdownKeys.breakdownTags(breakdownId, screenplayId),
    queryFn: () => getBreakdownTags(breakdownId) as Promise<BreakdownTag[]>,
    enabled: !!breakdownId && !!screenplayId,
    ...(initialData !== undefined ? { initialData } : {}),
  });

export const useSaveSceneNote = (breakdownId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (note: string) => saveSceneNote(breakdownId, note),
    onSuccess: (_, note) => {
      queryClient.setQueryData(breakdownKeys.sceneNote(breakdownId), note);
    },
  });
};

export const useCreateElementCategory = (screenplayId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ name, color, icon }: { name: string; color: string; icon?: string | null }) =>
      createElementCategory(name, screenplayId, '', color, icon ?? undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: breakdownKeys.elementCategories(screenplayId) });
    },
  });
};

export const useGetOrCreateElement = (screenplayId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      categoryId,
      name,
      color,
      qty,
    }: {
      categoryId: string;
      name: string;
      color: string;
      qty?: number;
    }): Promise<TagItem> => getOrCreateElement(categoryId, name, screenplayId, undefined, color, qty),
    onSuccess: (result: TagItem, { categoryId, color }) => {
      queryClient.setQueryData(
        breakdownKeys.elementCategories(screenplayId),
        (old: ElementItem[] | undefined) => {
          if (!old) return old;
          return old.map(cat => {
            if (cat.id !== categoryId) return cat;
            const existing: TagItem[] = cat.elements || [];
            if (existing.some(t => t.id === result.id)) return cat;
            return {
              ...cat,
              elements: [
                ...existing,
                {
                  id: result.id,
                  name: result.name,
                  default_color: result.default_color || color,
                  category_id: categoryId,
                },
              ],
            };
          });
        }
      );
    },
  });
};

export const useCreateBreakdownTag = (breakdownId: string, screenplayId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      elementId,
      tagId,
      start,
      end,
      text,
      occurrenceIndex,
      applyToScene,
      applyToScreenplay,
    }: {
      elementId: string;
      tagId: string;
      start?: number;
      end?: number;
      text?: string;
      occurrenceIndex?: number;
      applyToScene?: boolean;
      applyToScreenplay?: boolean;
    }) =>
      createBreakdownTag(breakdownId, elementId, screenplayId, tagId, start, end, text, occurrenceIndex, applyToScene, applyToScreenplay),
    onSuccess: (_, variables) => {
      if (variables.applyToScreenplay) {
        queryClient.invalidateQueries({
          queryKey: ['breakdown-tags'],
        });
      } else {
        queryClient.invalidateQueries({
          queryKey: breakdownKeys.breakdownTags(breakdownId, screenplayId),
        });
      }
    },
  });
};

export const useCreateBreakdownTagBulk = (breakdownId: string, screenplayId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (
      tags: Array<{
        elementId: string;
        tagId: string;
        start?: number;
        end?: number;
        text?: string;
        occurrenceIndex?: number;
      }>
    ) =>
      Promise.all(
        tags.map(({ elementId, tagId, start, end, text, occurrenceIndex }) =>
          createBreakdownTag(breakdownId, elementId, screenplayId, tagId, start, end, text, occurrenceIndex)
        )
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: breakdownKeys.breakdownTags(breakdownId, screenplayId),
      });
    },
  });
};

export const useDeleteBreakdownTag = (breakdownId: string, screenplayId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (tagId: string) => deleteBreakdownTag(tagId),
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: breakdownKeys.breakdownTags(breakdownId, screenplayId),
      });
    },
  });
};

export const useDeleteElement = (screenplayId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (elementId: string) => deleteElement(elementId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: breakdownKeys.elementCategories(screenplayId) });
    },
  });
};

export const useUpdateElement = (screenplayId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ elementId, name }: { elementId: string; name: string }) =>
      updateElement(elementId, name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: breakdownKeys.elementCategories(screenplayId) });
    },
  });
};
