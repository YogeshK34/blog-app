import { verifyToken } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// we can also write a GET request here to fetch details of a single Blog

export async function GET(
    // expects 2 function signatures
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params; // defined globally, so both try and catch can use this
    try {

        const fetchUniqueBlog = await prisma.blogs.findUnique({
            where: { id: Number(id) }
        })
        return NextResponse.json({
            message: `Details of Blog with id ${id}`,
            fetchUniqueBlog
        },
            {
                status: 200
            });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: `Failed to fetch Blog with id ${id}`},
            { status: 500 }
        );
    };
};

// here I'll write PUT & DELETE route 
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {

        const decoded = verifyToken(request);

        if (!decoded) {
            return NextResponse.json(
                { error: "Unauthorized - Please Login" },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { id } = await params;
        // const blogId = parseInt((await params).id)
        const { title, context, imageUrl } = body;

        // check if blog exists 
        const existingBlog = await prisma.blogs.findUnique({
            where: { id: Number(id) }
        });

        if (!existingBlog) {
            return NextResponse.json(
                { error: "Blog not found!" },
                { status: 404 }
            );
        }

        // check if user owns that blog 
        if (existingBlog.authorId !== decoded.authorId) {
            return NextResponse.json(
                { error: "You can only edit your own blogs!" },
                { status: 403 }
            );
        }

        const updateBlog = await prisma.blogs.update({
            where: { id: Number(id) },
            data: {
                // here the actual updates will happen
                ...(title !== undefined && { title }),
                ...(context !== undefined && { context }),
                ...(imageUrl !== undefined && {imageUrl})
            },
            include: { author: true }
        });
        return NextResponse.json({
            message: "Blog updated successfully",
            updateBlog
        }, {
            status: 200
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: "Failed to update the Blog!" },
            { status: 500 }
        );
    };
};

// DELETE Blog (protected)
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params; // ✅ guaranteed to exist if route is correct

        const decoded = verifyToken(request);

        if (!decoded) {
            return NextResponse.json(
                { error: "Unauthorized - Please Login" },
                { status: 401 }
            );
        }
        // check if blog exists 
        const existingBlog = await prisma.blogs.findUnique({
            where: { id: Number(id) }
        });

        if (!existingBlog) {
            return NextResponse.json(
                { error: "Blog not found!" },
                { status: 404 }
            );
        }

        // check if user owns that blog 
        if (existingBlog.authorId !== decoded.authorId) {
            return NextResponse.json(
                { error: "You can only edit your own blogs!" },
                { status: 403 }
            );
        }

        const deleteBlog = await prisma.blogs.delete({
            where: { id: Number(id) },
        });

        return NextResponse.json({
            message: "Blog deleted successfully",
            deleteBlog,
        }, { status: 200 });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: "Failed to delete Blog!" },
            { status: 500, });
    }
};