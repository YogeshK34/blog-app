// import { GET } from "../route";

import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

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
        const { name, email } = body;

        const updateAuthor = await prisma.author.update({
            where: { id: Number(id) },
            data: {
                // the spread syntax 
                ...(name !== undefined && { name }),
                ...(email !== undefined && { email })
            }
        });
        return NextResponse.json({
            message: `Author with id ${id} updated successfully`,
            updateAuthor
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({
            message: `Failed to update Author with id ${id}`,
            status: 500
        });
    };
};

// DELETE handler 
export async function DELETE(
    request: Request,
    params: { params: Promise<{ id: string }> }
) {
    const { id } = await params.params;
    try {
        const deleteAuthor = await prisma.author.delete({
            where: { id: Number(id) }
        });
        return NextResponse.json({
            message: `Author with id ${id} deleted successfully`,
            deleteAuthor
        });
    } catch (error) {
        console.error(error);
        if (error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2003") {
            return NextResponse.json({
                "message": "Cannot delete author because they still have blogs. Delete their blogs first."
            }
            )
        }
        return NextResponse.json({
            message: `Failed to delete Author with id ${id}`,
            status: 500
        });
    };
};