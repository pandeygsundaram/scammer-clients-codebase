// middleware.ts
export { auth as middleware } from "@/auth";

export const config = {
  matcher: [
    // protect everything EXCEPT auth pages
    "/((?!api|_next|favicon.ico|auth).*)",
  ],
};
