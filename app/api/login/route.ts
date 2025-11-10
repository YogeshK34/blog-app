// after successful login, this route gives me the jwt / token / cookie

import prisma from "@/lib/prisma";
import bcrypt from "bcrypt";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export async function POST(request: NextRequest) {
    try {
        // destructure the request var 
        const { username, password } = await request.json();

        // Validate input
        if (!username || !password) {
            return NextResponse.json(
                { error: "Username and password are required" },
                { status: 400 }
            );
        }

        // find the author in the DB
        const author = await prisma.author.findUnique({ where: { username } });
        if (!author) {
            return NextResponse.json(
                { error: "We couldn’t find an account with that username. Try signing up first!" },
                { status: 401 }
            );
        }

        // check for valid password 
        const validPassword = await bcrypt.compare(password, author.password);
        if (!validPassword) {
            return NextResponse.json(
                { error: "Invalid credentials" }, // Don't specify which field is wrong for security
                { status: 401 }
            );
        }

        // Check if JWT_SECRET exists
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is not defined");
            return NextResponse.json(
                { error: "Server configuration error" },
                { status: 500 }
            );
        }

        // token initialization
        const token = jwt.sign(
            { authorId: author.id, username: author.username },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        // Create response
        const response = NextResponse.json(
            {
                message: "Login successful",
                author: {
                    id: author.id,
                    name: author.name,
                    username: author.username
                }
            },
            { status: 200 }
        );

        // Set HTTP-only cookie with the token
        response.cookies.set({
            name: "auth-token",
            value: token,
            httpOnly: true,      // Cannot be accessed by client-side JavaScript
            secure: process.env.NODE_ENV === "production", // HTTPS only in production
            sameSite: "lax",     // CSRF protection
            maxAge: 60 * 60 * 24, // 1 day in seconds
            path: "/"            // Available across the entire site
        });

        return response;

    } catch (error) {
        console.error("Login error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}