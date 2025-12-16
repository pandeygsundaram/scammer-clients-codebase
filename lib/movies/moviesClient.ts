"use client";

const API = process.env.NEXT_PUBLIC_API_URL || "https://api.dev.cineartery.com/api";

// change to "Bearer" only if postman uses Bearer
const AUTH_SCHEME = process.env.NEXT_PUBLIC_AUTH_SCHEME || "Token";

const headers = (token: string) => ({
  "Content-Type": "application/json",
  Authorization: `${AUTH_SCHEME} ${token}`,
});

export async function listMovies(token: string, search?: string) {
  const url = new URL(`${API}/movies/`);
  if (search) url.searchParams.set("search", search);

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: headers(token),
    cache: "no-store",
  });

  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data : data?.results || data?.data || [];
}

export async function createMovieProject(token: string, payload: any) {
  const res = await fetch(`${API}/movies/`, {
    method: "POST",
    headers: headers(token),
    body: JSON.stringify(payload),
  });

  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function updateMovieProject(token: string, id: string | number, payload: any) {
  const res = await fetch(`${API}/movies/${id}/`, {
    method: "PATCH",
    headers: headers(token),
    body: JSON.stringify(payload),
  });

  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function deleteMovieProject(token: string, id: string | number) {
  const res = await fetch(`${API}/movies/${id}/`, {
    method: "DELETE",
    headers: headers(token),
  });

  if (!res.ok) throw new Error(await res.text());
  return { success: true };
}
