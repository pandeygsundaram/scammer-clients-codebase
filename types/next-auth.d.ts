import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
    } & DefaultSession["user"];
    accessToken?: string;
    refreshToken?: string;
    userProfile?: any;
    mobile?: string;
  }

  interface User {
    id: string;
    role?: string;
    mobile?: string;
    accessToken?: string;
    refreshToken?: string;
    profile?: any;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpires?: number;
    user?: any;
    mobile?: string;
    provider?: string;
    providerAccountId?: string;
  }
}