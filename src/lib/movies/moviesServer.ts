// lib/movies/moviesServer.ts

"use server";

import { DJANGO_MOVIES } from "../apiRoutes";

/**
 * Helper to safely parse JSON response
 */
async function safeJsonParse(res: Response) {
  const text = await res.text();
  if (!text || text.trim() === "") {
    return null;
  }
  try {
    return JSON.parse(text);
  } catch {
    console.error("Failed to parse JSON:", text);
    throw new Error("Invalid JSON response from server");
  }
}

export async function getMovies(productionHouseId: string, token: string) {
  const prodId = productionHouseId;
  const res = await fetch(
    `${process.env.DJANGO_BASE_URL || "http://localhost:8080"}/api/movies/list/?production_house_id=${encodeURIComponent(prodId)}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    },
  );
  if (!res.ok) throw new Error(`Failed to fetch movies: ${res.status}`);
  return res.json();
}

export async function createMovie({
  title,
  image,
  token,
}: {
  title: string;
  image: string;
  token: string;
}) {
  const url = DJANGO_MOVIES.create();
  const body = { title, display_picture: image };

  console.log("Creating movie with:", {
    url,
    body,
    token: token?.substring(0, 20) + "...",
  });

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const responseText = await res.text();
  console.log("Django response:", { status: res.status, body: responseText });

  if (!res.ok)
    throw new Error(`Failed to create movie: ${res.status} - ${responseText}`);
  return JSON.parse(responseText);
}

export async function getMovieById(id: string, token: string) {
  try {
    const res = await fetch(DJANGO_MOVIES.getById(id), {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    console.log("RES", res);
    if (!res.ok) {
      const error = await res.text();
      console.error(`Failed to fetch movie: ${res.status} - ${error}`);
      throw new Error(`Failed to fetch movie: ${res.status}`);
    }
    const data = await safeJsonParse(res);
    console.log("getMovieById raw response:", data);
    return data;
  } catch (error) {
    console.error("Error fetching movie by id:", error);
    throw error;
  }
}

export async function editMovie({
  id,
  updates,
  token,
}: {
  id: string;
  updates: Record<string, string | number | boolean | null>;
  token: string;
}) {
  const url = DJANGO_MOVIES.edit(id);
  console.log("Editing movie with:", {
    url,
    updates,
    token: token?.substring(0, 20) + "...",
  });

  const res = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(updates),
  });

  const responseText = await res.text();
  console.log("Django edit response:", {
    status: res.status,
    body: responseText,
  });

  if (!res.ok)
    throw new Error(`Failed to edit movie: ${res.status} - ${responseText}`);
  return JSON.parse(responseText);
}

export async function deleteMovie(id: string, token: string) {
  const res = await fetch(DJANGO_MOVIES.delete(id), {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Failed to delete movie: ${res.status}`);
  return { success: res.status === 204 };
}
