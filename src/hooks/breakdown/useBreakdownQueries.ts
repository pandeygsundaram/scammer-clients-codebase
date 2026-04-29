'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getSceneContent,
  getElementCategories,
  getBreakdownTags,
  saveSceneNote,
  createElementCategory,
  getOrCreateElement,
  deleteElement,
} from '@/lib/breakdown/breakdown';

// ── Query keys ────────────────────────────────────────────────────────────────

export const breakdownKeys = {
  sceneContent: (breakdownId: string) =>
    ['breakdown', 'sceneContent', breakdownId] as const,
  elementCategories: (screenplayId: string) =>
    ['breakdown', 'elementCategories', screenplayId] as const,
  breakdownTags: (breakdownId: string, screenplayId: string) =>
    ['breakdown', 'tags', breakdownId, screenplayId] as const,
};

// ── Queries ───────────────────────────────────────────────────────────────────

export function useSceneContent(breakdownId: string, initialData?: any) {
  return useQuery({
    queryKey: breakdownKeys.sceneContent(breakdownId),
    queryFn: () => getSceneContent(breakdownId),
    // Only pass initialData when a real value exists; otherwise React Query fetches normally.
    // initialData: null would be treated as valid data, blocking queryFn from ever running.
    ...(initialData ? { initialData, staleTime: Infinity } : {}),
    select: (data: any) => {
      if (!data?.nodes) return data;
      const seenIds = new Set<string>();
      return {
        ...data,
        nodes: data.nodes.filter((node: { id: string }) => {
          if (seenIds.has(node.id)) return false;
          seenIds.add(node.id);
          return true;
        }),
      };
    },
  });
}

export function useElementCategories(screenplayId: string, initialData?: any[]) {
  return useQuery({
    queryKey: breakdownKeys.elementCategories(screenplayId),
    queryFn: () => getElementCategories(screenplayId),
    ...(initialData?.length ? { initialData: initialData as any } : {}),
  });
}

export function useBreakdownTags(
  breakdownId: string,
  screenplayId: string,
  initialData?: any[]
) {
  return useQuery({
    queryKey: breakdownKeys.breakdownTags(breakdownId, screenplayId),
    queryFn: () => getBreakdownTags(breakdownId, screenplayId),
    ...(initialData?.length ? { initialData: initialData as any } : {}),
  });
}

// ── Mutations ─────────────────────────────────────────────────────────────────

export function useSaveSceneNote(breakdownId: string) {
  return useMutation({
    mutationFn: (note: string) => saveSceneNote(breakdownId, note),
  });
}

export function useCreateElementCategory(screenplayId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ name, color }: { name: string; color: string }) =>
      createElementCategory(name, screenplayId, '', color),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: breakdownKeys.elementCategories(screenplayId),
      });
    },
  });
}

export function useGetOrCreateElement(screenplayId: string) {
  return useMutation({
    mutationFn: ({
      categoryId,
      name,
      color,
    }: {
      categoryId: string;
      name: string;
      color: string;
    }) => getOrCreateElement(categoryId, name, screenplayId, undefined, color),
  });
}

export function useDeleteElement(breakdownId: string, screenplayId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (elementId: string) => deleteElement(elementId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: breakdownKeys.elementCategories(screenplayId),
      });
      queryClient.invalidateQueries({
        queryKey: breakdownKeys.breakdownTags(breakdownId, screenplayId),
      });
    },
  });
}
