// in this file we'll only write GET & POST requests for blogs 

import prisma from "@/lib/prisma"
import { NextResponse } from "next/server"

// GET handler 
export async function GET() {
    try {
        const blogs = await prisma.blogs.findMany({
            orderBy : {publishedAt: "asc"},
            include: {author: true}
        })
        return NextResponse.json({
            message: "You're Blogs",
            blogs
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({
            message: "Failed to fetch Blogs!",
            status: 500
        });
    };
};


// POST handler 
export async function POST(request: Request) {
    try {
        const body = await request.json(); // destructure from json to js obj
        const {title, context, authorId} = body;

        // create a blog 
        const blog = await prisma.blogs.create({
            data: {
                title, context, authorId
            }
        })

        return NextResponse.json({
            message: "Blog created",
            blog
        });

    } catch (error) {
        console.error(error);
        return NextResponse.json({
            message: "Failed to create a blog",
            status: 500
        });
    };
};