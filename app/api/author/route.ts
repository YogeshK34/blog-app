// GET handler 

import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

// GET handler
export async function GET() {
    try {
        const author = await prisma.author.findMany({
            orderBy: {createdAt: "asc"},
            include: {blog: true}
        });
        return NextResponse.json({
            message: "All authors",
            author
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({
            error: "Failed to fetch Authors",
            status: 500
        });
    };
};