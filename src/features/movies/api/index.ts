import apiClient from "@/lib/api-client";
import { DJANGO_MOVIES, type MoviesListParams } from "@/lib/apiRoutes";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

/**
 * Movie API Service
 */
export const movieApi = {
  getMovies: async (opts?: MoviesListParams) => {
    return apiClient.get(DJANGO_MOVIES.list(opts));
  },

  getById: async (id: string) => {
    return apiClient.get(DJANGO_MOVIES.getById(id));
  },

  create: async ({ title, image }: { title: string; image: string }) => {
    return apiClient.post(DJANGO_MOVIES.create(), { title, display_image: image });
  },

  update: async ({ id, updates }: { id: string; updates: any }) => {
    return apiClient.put(DJANGO_MOVIES.edit(id), updates);
  },

  delete: async (id: string) => {
    return apiClient.delete(DJANGO_MOVIES.delete(id));
  },
};

/**
 * React Query hooks for Movie API
 */
export const useMovies = (opts?: MoviesListParams) => {
  return useQuery({
    queryKey: [
      "movies",
      opts?.page ?? 1,
      opts?.search ?? "",
      opts?.sort ?? "",
      opts?.status ?? "",
    ],
    queryFn: () => movieApi.getMovies(opts),
  });
};

export const useMovie = (id: string) => {
  return useQuery({
    queryKey: ["movie", id],
    queryFn: () => movieApi.getById(id),
    enabled: !!id,
  });
};

export const useCreateMovieMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: movieApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["movies"] });
    },
  });
};

export const useUpdateMovieMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: movieApi.update,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["movie", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["movies"] });
    },
  });
};

export const useDeleteMovieMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: movieApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["movies"] });
    },
  });
};
