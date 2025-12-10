import { SignJWT, jwtVerify } from "jose";
import { authenticator } from "otplib";

// Validate and encode the JWT secret
const secret = process.env.EXT_TOKEN_SECRET;
if (!secret) {
    throw new Error("EXT_TOKEN_SECRET is not defined in environment variables");
}
const JWT_SECRET = new TextEncoder().encode(secret);

export type ExtTokenPayload = {
    sub: string; // user id
    role: "ADMIN" | "USER";
    typ: "ext"; // token type marker
};

export async function signExtToken(payload: ExtTokenPayload, expiresIn = "1h") {
    return await new SignJWT(payload)
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime(expiresIn)
        .sign(JWT_SECRET);
}

export async function verifyExtToken(token: string) {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as ExtTokenPayload & { exp: number; iat: number };
}

export function verifyTOTP(token: string, secret: string) {
    return authenticator.verify({ token, secret });
}

import { NextRequest, NextResponse } from "next/server";

export function json(data: any, init?: ResponseInit) {
    return NextResponse.json(data, init);
}

export async function requireBearerCandidate(req: NextRequest) {
    const auth = req.headers.get("authorization") || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : undefined;
    if (!token) return { error: json({ error: "Missing Bearer token" }, { status: 401 }) } as const;
    try {
        const payload = await verifyExtToken(token);
        if (payload.typ !== "ext" || payload.role !== "USER") {
            return { error: json({ error: "Invalid token scope" }, { status: 403 }) } as const;
        }
        return { userId: payload.sub } as const;
    } catch (e) {
        return { error: json({ error: "Invalid or expired token" }, { status: 401 }) } as const;
    }
}

export function requireNodeRuntime() {
    // Helper to ensure we're on the Node.js runtime (not Edge) for binary/base64 work
    // Add this to each route file: export const runtime = "nodejs";
    return "nodejs" as const;
}