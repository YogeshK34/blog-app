// import { GET } from "../route";

import prisma from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";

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
    return NextResponse.json(
      { error: `Failed to fetch Author with id ${id}` },
      { status: 500 }
    );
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
    const { name, email, username, profileUrl, bio, github, twitter, linkedin, portfolio } = body;

    const updateAuthor = await prisma.author.update({
      where: { id: Number(id) },
      data: {
        // the spread syntax 
        ...(name !== undefined && { name }),
        ...(email !== undefined && { email }),
        ...(username !== undefined && { username }),
        ...(profileUrl !== undefined && { profileUrl }),
        ...(bio !== undefined && { bio }),
        ...(github !== undefined && { github }),
        ...(twitter !== undefined && { twitter }),
        ...(linkedin !== undefined && { linkedin }),
        ...(portfolio !== undefined && { portfolio }),
      }
    });
    return NextResponse.json({
      message: `Author with id ${id} updated successfully`,
      updateAuthor
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: `Failed to update Author with id ${id}` },
      { status: 500 }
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
      { code: "INVALID_ID", error: "Invalid author ID" },
      { status: 400 }
    );
  }

  try {
    const deletedAuthor = await prisma.author.delete({
      where: { id: numericId },
    });

    const response = NextResponse.json({
      message: `Author with id ${id} deleted successfully`,
      deletedAuthor,
    });

    // clear the cookie immediately
    response.cookies.set({
      name: "auth-token",
      value: "",
      httpOnly: true,      // Cannot be accessed by client-side JavaScript
      secure: process.env.NODE_ENV === "production", // HTTPS only in production
      sameSite: "lax",     // CSRF protection
      maxAge: 0,  // expire immediately
      path: "/"            // Available across the entire site
    });

    return response;


  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: `Internal server error: ,${error}` },
      { status: 500 }
    );
  }
}

// PATCH: Update user password 
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) { // when not destructuring the params, 
  // const id1 = await params; // when destructuring the params

  try {
    // parse the request body 
    const { id } = await params;
    const body = await request.json();

    // validate the inputs 
    const { currentPassword, newPassword } = await body;

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Enter Current Password & New Password! One of the fields is missing" },
        { status: 400 }
      );
    };

    // find the author with the currentPassword 
    const checkExistingAuthor = await prisma.author.findUnique({
      where: { id: Number(id) }
    });

    // if not found throw error;
    if (!checkExistingAuthor) {
      return NextResponse.json(
        { error: "Author not found!" },
        { status: 404 }
      );
    }

    // check is the entered password actually matches the current password 
    const isPasswordMatch = await bcrypt.compare(currentPassword, checkExistingAuthor.password);

    // if password doesn't match then return 
    if (!isPasswordMatch) {
      return NextResponse.json(
        { error: "Current password is not correct" },
        { status: 401 }
      );
    }

    // if the password is correct, first hash the password and then 
    // update in DB 
    const hashedNewPassword = await bcrypt.hash(newPassword, 10)

    // update in DB
    await prisma.author.update({
      where: { id: Number(id) },
      data: { password: hashedNewPassword }
    });


    // if all is successful then return the updated password and 
    // 200 status code 

    return NextResponse.json(
      { message: "Password updated successfully!" },
      { status: 200 }
    );

  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  };
};