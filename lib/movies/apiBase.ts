export const MOVIES_API =
  process.env.NEXT_PUBLIC_API_URL || "https://api.dev.cineartery.com/api";

export const AUTH_SCHEME =
  process.env.NEXT_PUBLIC_AUTH_SCHEME || "Token";

export const authHeaders = (token: string) => ({
  "Content-Type": "application/json",
  Authorization: `${AUTH_SCHEME} ${token}`,
});
