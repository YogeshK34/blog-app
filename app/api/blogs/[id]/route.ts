import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

// we can also write a GET request here to fetch details of a single Blog

export async function GET(
    // expects 2 function signatures
    request: Request,
    {params}: {params: Promise<{id: string}> }
) {
    const {id} = await params; // defined globally, so both try and catch can use this
    try {
        
        const fetchUniqueBlog = await prisma.blogs.findUnique({
            where: {id: Number(id)}
        })
        return NextResponse.json({
            message: `Details of Blog with id ${id}`,
            fetchUniqueBlog
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({
            message: `Failed to fetch Blog with id ${id}`,
            status: 500
        });
    };
};

// here I'll write PUT & DELETE route 
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const body = await request.json();
        const { id } = await params;
        const { title, context } = body;

        const updateBlog = await prisma.blogs.update({
            where: { id: Number(id) },
            data: {
                // here the actual updates will happen
                ...(title !== undefined && { title }),
                ...(context !== undefined && { context })
            }
        });
        return NextResponse.json({
            message: "Blog updated successfully",
            updateBlog
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({
            message: "Failed to update the Blog!",
            status: 500
        });
    };
};


export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }>}
) {
  try {
    const { id } = await params; // ✅ guaranteed to exist if route is correct

    const deleteBlog = await prisma.blogs.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({
      message: "Blog deleted successfully",
      deleteBlog,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({
      message: "Failed to delete Blog!",
      status: 500,
    });
  }
}
