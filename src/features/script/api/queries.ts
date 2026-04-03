import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { screenplayApi } from './screenplay';

/**
 * React Query hooks for Screenplay API
 */
export const useScreenplay = (id: string) => {
  return useQuery({
    queryKey: ['screenplay', id],
    queryFn: () => screenplayApi.getById(id),
    enabled: !!id,
  });
};

export const useAllScreenplays = (movieId?: string) => {
  return useQuery({
    queryKey: ['screenplays', movieId],
    queryFn: () => screenplayApi.getAll({ movieId }),
  });
};

export const useScreenplayRevisions = (screenplayId: string) => {
  return useQuery({
    queryKey: ['screenplay-revisions', screenplayId],
    queryFn: () => screenplayApi.getRevisions(screenplayId),
    enabled: !!screenplayId,
  });
};

export const useCreateScreenplayMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: screenplayApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['screenplays'] });
    },
  });
};

export const useUpdateScreenplayMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: screenplayApi.save,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['screenplay', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['screenplays'] });
    },
  });
};

export const useCreateRevisionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: { screenplayId: string; content?: string; content_json?: any; note?: string }) =>
      screenplayApi.createRevision(variables.screenplayId, variables.content, variables.content_json, variables.note),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['screenplay-revisions', variables.screenplayId] });
    },
  });
};

export const useDuplicateRevisionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: screenplayApi.duplicateRevision,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['screenplay-revisions'] });
    },
  });
};

export const useRemoveRevisionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: screenplayApi.removeRevision,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['screenplay-revisions'] });
    },
  });
};
