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


/* eslint-disable */
// POST handler (protected)
export async function POST(request: NextRequest) {
  try {
    const decoded = verifyToken(request)

    if (!decoded) {
      return NextResponse.json({ error: "Unauthorized - Please Login" }, { status: 401 })
    }

    const body = await request.json()
    const { title, context, authorId, imageUrl } = body

    // Validate input
    if (!title || !context || !authorId) {
      return NextResponse.json({ error: "Title, content, and authorId are required" }, { status: 400 })
    }

    // verify that author exists and is authorized to create the blog
    if (decoded.authorId !== authorId) {
      return NextResponse.json({ error: "You can only create blogs for yourself!" }, { status: 403 })
    }

    // create a blog
    const blog = await prisma.blogs.create({
      data: {
        title,
        context,
        authorId,
        imageUrl,
      },
      include: {
        author: true,
      },
    })

    return NextResponse.json(
      {
        message: "Blog created successfully",
        blog,
      },
      { status: 200 },
    )
  } catch (error: any) {
    console.error(error)

    if (error.code === "P2002" && error.meta?.target?.includes("title")) {
      return NextResponse.json(
        { error: "A blog with this title already exists. Please choose a different title." },
        { status: 409 },
      )
    }

    return NextResponse.json({ error: "Failed to create a blog" }, { status: 500 })
  }
}
