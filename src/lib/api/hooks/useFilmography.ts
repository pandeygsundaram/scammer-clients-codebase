/**
 * TanStack Query hooks for filmography (My Project) data
 * 
 * Features:
 * - Caches filmography data for 5 minutes
 * - Provides CRUD mutations with automatic cache invalidation
 * - Handles search and filtering
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getFilmography,
  createFilmography,
  updateFilmography,
  deleteFilmography,
  getProjectTypes,
  type FilmographyFilters,
  type FilmographyDetail,
  type ProjectType,
} from '../services/filmographyService';

// Query key factory
export const filmographyKeys = {
  all: ['filmography'] as const,
  lists: () => [...filmographyKeys.all, 'list'] as const,
  list: (filters?: FilmographyFilters) => [...filmographyKeys.lists(), filters] as const,
  detail: (id: string) => [...filmographyKeys.all, 'detail', id] as const,
};

/**
 * Hook to fetch and cache filmography list
 * 
 * @param filters - Optional filters (search, status, year, etc.)
 * @returns Query result with filmography list, loading state, and error
 * 
 * @example
 * ```tsx
 * const { data, isLoading } = useFilmography({ search: 'Matrix', status: 'production' });
 * 
 * if (isLoading) return <Spinner />;
 * 
 * return (
 *   <div>
 *     {data?.results.map(film => (
 *       <div key={film.id}>{film.project_title}</div>
 *     ))}
 *   </div>
 * );
 * ```
 */
export function useFilmography(filters?: FilmographyFilters) {
  return useQuery({
    queryKey: filmographyKeys.list(filters),
    queryFn: () => getFilmography(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000,   // 10 minutes
    retry: 2,
  });
}

/**
 * Hook to create a new filmography entry
 * 
 * @returns Mutation object with mutate function
 * 
 * @example
 * ```tsx
 * const { mutate, isPending } = useCreateFilmography();
 * 
 * const handleCreate = (formData: FormData) => {
 *   mutate(formData, {
 *     onSuccess: () => toast.success('Project created!'),
 *     onError: (error) => toast.error(error.message),
 *   });
 * };
 * ```
 */
export function useCreateFilmography() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createFilmography,
    onSuccess: () => {
      // Invalidate all filmography lists to trigger refetch
      queryClient.invalidateQueries({ queryKey: filmographyKeys.lists() });
    },
    onError: (error) => {
      // Error will be handled by the component
    },
  });
}

/**
 * Hook to update a filmography entry
 * 
 * @returns Mutation object with mutate function
 * 
 * @example
 * ```tsx
 * const { mutate } = useUpdateFilmography();
 * 
 * const handleUpdate = (id: string, formData: FormData) => {
 *   mutate({ id, data: formData }, {
 *     onSuccess: () => toast.success('Project updated!'),
 *   });
 * };
 * ```
 */
export function useUpdateFilmography() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: FormData }) => updateFilmography(id, data),
    onSuccess: (updatedFilm) => {
      // Safely handle response - check if updatedFilm exists and has id
      if (updatedFilm && updatedFilm.id) {
        // Update the specific item in cache
        queryClient.setQueryData(
          filmographyKeys.detail(updatedFilm.id),
          updatedFilm
        );
      }
      
      // Always invalidate lists to trigger refetch
      queryClient.invalidateQueries({ queryKey: filmographyKeys.lists() });
    },
    onError: (error) => {
      // Error will be handled by the component
    },
  });
}

/**
 * Hook to delete a filmography entry
 * 
 * @returns Mutation object with mutate function
 * 
 * @example
 * ```tsx
 * const { mutate } = useDeleteFilmography();
 * 
 * const handleDelete = (id: string) => {
 *   if (confirm('Delete this project?')) {
 *     mutate(id, {
 *       onSuccess: () => toast.success('Project deleted!'),
 *     });
 *   }
 * };
 * ```
 */
export function useDeleteFilmography() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteFilmography,
    onSuccess: () => {
      // Invalidate all filmography lists
      queryClient.invalidateQueries({ queryKey: filmographyKeys.lists() });
    },
    onError: (error) => {
      // Error will be handled by the component
    },
  });
}

/**
 * Hook to fetch project types for the category dropdown
 */
export function useProjectTypes() {
  return useQuery<ProjectType[]>({
    queryKey: ['project-types'],
    queryFn: getProjectTypes,
    staleTime: 30 * 60 * 1000, // 30 min — rarely changes
    gcTime: 60 * 60 * 1000,
  });
}
