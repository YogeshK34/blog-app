// import { GET } from "../route";

import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { PassThrough } from "stream";

// Dynamic route for GET, PUT & DELETE handlers 

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    try {
        const fetchUniqueAuthor = await prisma.author.findUnique({
            where: { id: Number(id) },
        });
        return NextResponse.json({
            message: `Details of Author with id ${id}`,
            fetchUniqueAuthor
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({
            message: `Faield to fetch Author with id ${id}`,
            status: 500
        });
    };
};


// PUT handler 
export async function PUT(
    request: Request,
    params: { params: Promise<{ id: string }> }
) {
    const { id } = await params.params;
    try {
        const body = await request.json();
        const { name, email, username, profileUrl, bio } = body;

        const updateAuthor = await prisma.author.update({
            where: { id: Number(id) },
            data: {
                // the spread syntax 
                ...(name !== undefined && { name }),
                ...(email !== undefined && { email }),
                ...(username !== undefined && {username}),
                ...(profileUrl !== undefined && {profileUrl}),
                ...(bio !== undefined && {bio})
            }
        });
        return NextResponse.json({
            message: `Author with id ${id} updated successfully`,
            updateAuthor
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
          {message: `Failed to update Author with id ${id}`},
          {status: 500}
          );
    };
};


// DELETE hanlder
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const numericId = Number(id);
  if (isNaN(numericId)) {
    return NextResponse.json(
      { code: "INVALID_ID", message: "Invalid author ID" },
      { status: 400 }
    );
  }

  try {
    const deletedAuthor = await prisma.author.delete({
      where: { id: numericId },
    });

    return NextResponse.json({
      message: `Author with id ${id} deleted successfully`,
      deletedAuthor,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Internal server error", error },
      { status: 500 }
    );
  }
}