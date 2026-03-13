"use server";

import { cookies } from "next/headers";
import { signOut } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";

export async function handleSignOut() {
  const cookieStore = await cookies();

  cookieStore.delete("last_visited_route__agency");
  cookieStore.delete("last_visited_route__producer");
  cookieStore.delete("last_visited_route__default");

  await signOut();

  redirect("/auth/login");
}