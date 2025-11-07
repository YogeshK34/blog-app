// in this file we'll only write GET & POST requests for blogs 

import { verifyToken } from "@/lib/auth";
import prisma from "@/lib/prisma"
import { NextRequest, NextResponse } from "next/server"

// GET handler (protected)
export async function GET(request: NextRequest) {
    try {

        const decoded = verifyToken(request);

        if (!decoded) {
            return NextResponse.json(
                { error: "Unauthorized - Please Login" },
                { status: 401 }
            );
        }

        const blogs = await prisma.blogs.findMany({
            orderBy: { publishedAt: "asc" },
            include: { author: true }
        })
        return NextResponse.json(
            { blogs },
            { status: 200 }
        );
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: "Failed to fetch Blogs!" },
            { status: 500 }
        );
    };
};


// POST handler (protected)
export async function POST(request: NextRequest) {
    try {

        const decoded = verifyToken(request);

        if (!decoded) {
            return NextResponse.json(
                { error: "Unauthorized - Please Login" },
                { status: 401 }
            );
        }

        const body = await request.json(); // destructure from json to js obj
        const { title, context, authorId } = body;

        // Validate input
        if (!title || !context || !authorId) {
            return NextResponse.json(
                { error: "Title, content, and authorId are required" },
                { status: 400 }
            );
        }

        // verify that author exists and is authorized to create the blog 
        if (decoded.authorId !== authorId) {
            return NextResponse.json(
                { error: "You can only create blogs for yourself!" },
                { status: 403 }
            );
        }

        // create a blog 
        const blog = await prisma.blogs.create({
            data: {
                title, context, authorId
            },
            include: {
                author: true
            }
        });

        return NextResponse.json(
            {
                message: "Blog created successfully",
                blog
            },
            { status: 200 });

    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { message: "Failed to create a blog" },
            { status: 500 }
        );
    };
};