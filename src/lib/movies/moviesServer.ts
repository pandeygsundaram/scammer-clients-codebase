'use server';

import { DJANGO_MOVIES } from "../apiRoutes";
import serverApiClient from '../server-api-client';

export async function getMovies(productionHouseId: string, token?: string) {
  try {
    return await serverApiClient.get(
      `/movies/list/?production_house_id=${encodeURIComponent(productionHouseId)}`
    );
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
    // FormData → axios sends multipart/form-data with the right boundary.
    // Backend receives: `title` and `display_picture` (file or string fallback).
    return await serverApiClient.post(DJANGO_MOVIES.create(), formData);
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
    // FormData → multipart/form-data; backend reads `title`, `poster_url`
    // (file when replaced), `production_house_id` from the parts.
    return await serverApiClient.put(DJANGO_MOVIES.edit(id), formData);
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
