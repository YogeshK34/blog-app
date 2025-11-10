// lib/auth.ts
import jwt from "jsonwebtoken";
import { NextRequest } from "next/server";

// Define the token payload type
export type TokenPayload = {
    authorId: number;
    username: string;
};

export function verifyToken(request: NextRequest): TokenPayload | null {
    try {
        // Get token from cookie
        const token = request.cookies.get("auth-token")?.value;
        
        if (!token) {
            return null;
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET not configured");
        }

        // Verify and decode the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET) as TokenPayload;

        return decoded;
    } catch (error) {
        console.error("Token verification failed:", error);
        return null;
    }
}