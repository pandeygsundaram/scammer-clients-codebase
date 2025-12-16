// src/auth.ts
import NextAuth from "next-auth";

export const { auth } = NextAuth({
  trustHost: true,
  providers: [],
  secret: process.env.AUTH_SECRET, // 👈 REQUIRED
});
