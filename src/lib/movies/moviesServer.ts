'use server';

import { DJANGO_MOVIES, type MoviesListParams } from "../apiRoutes";
import serverApiClient from '../server-api-client';

export async function getMovies(opts?: MoviesListParams) {
  try {
    // Backend derives the production house from the user token. Optional
    // `page`, `search`, `sort`, `status` query params are supported.
    return await serverApiClient.get(DJANGO_MOVIES.list(opts));
  } catch (error: any) {
    console.error("Failed to fetch movies:", error.response?.data || error.message);
    throw new Error(`Failed to fetch movies: ${error.message}`);
  }
}

export async function createMovie({
  formData,
}: {
  formData: FormData;
  token?: string; // Kept for backward compatibility but not used
}) {
  try {
    // Override the instance's default `Content-Type: application/json` so
    // axios sends multipart/form-data with the right boundary — otherwise
    // Django's parser silently drops the `display_image` File field.
    return await serverApiClient.post(DJANGO_MOVIES.create(), formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  } catch (error: any) {
    console.error("Failed to create movie:", error.response?.data || error.message);
    throw new Error(`Failed to create movie: ${error.message}`);
  }
}

export async function getMovieById(id: string, token?: string) {
  try {
    return await serverApiClient.get(DJANGO_MOVIES.getById(id));
  } catch (error: any) {
    console.error("Error fetching movie by id:", error.response?.data || error.message);
    throw error;
  }
}

export async function editMovie({
  id,
  formData,
}: {
  id: string;
  formData: FormData;
  token?: string;
}) {
  try {
    // Same multipart override as createMovie — see comment above.
    return await serverApiClient.put(DJANGO_MOVIES.edit(id), formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  } catch (error: any) {
    console.error("Failed to edit movie:", error.response?.data || error.message);
    throw new Error(`Failed to edit movie: ${error.message}`);
  }
}

export async function deleteMovie(id: string, token?: string) {
  try {
    await serverApiClient.delete(DJANGO_MOVIES.delete(id));
    return { success: true };
  } catch (error: any) {
    console.error("Failed to delete movie:", error.response?.data || error.message);
    throw new Error(`Failed to delete movie: ${error.message}`);
  }
}
