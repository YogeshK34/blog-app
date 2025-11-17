// this route with throw the authenticated user 

import { verifyToken } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    try {
        const decoded = verifyToken(request);

        if (!decoded) {
            return NextResponse.json(
                { error: "Author is not authenticated" },
                { status: 401 }
            );
        };

        // fetch the user from the DB 
        const author = await prisma.author.findUnique({
            where: { id: decoded.authorId },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
                username: true,
                profileUrl: true,
                bio: true,
                github: true,
                linkedin: true,
                twitter: true,
                portfolio: true
            }
        });

        // if author not found then return as author not authenticated 
        if (!author) {
            return NextResponse.json(
                { error: "Author not found" },
                { status: 404 });
        }

        // on successful login
        return NextResponse.json(
            { message: "Author is authenticated", author },
            { status: 200 });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: `Encountered error ${error}` },
            { status: 500 });
    };
};