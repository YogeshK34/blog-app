// app/api/register/route.ts
import prisma from "@/lib/prisma";
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const body = await req.json();

        // fields expected in the request body
        const { name, email, password, username, github, twitter, linkedin, portfolio } = body;

        // validate fields 
        if (!name || !email || !password) {
            return NextResponse.json(
                { error: "Missing required fields" }, // Changed to 'error'
                { status: 400 } // ✅ Proper status code
            );
        }

        // check if the user is an existing user 
        const existing = await prisma.author.findUnique({ where: { email } });

        if (existing) {
            return NextResponse.json(
                { error: "Email is already registered, try logging in or with a new email address" },
                { status: 400 } // ✅ Proper status code
            );
        }

        // hash the password 
        const hashedPassword = await bcrypt.hash(password, 10);

        // finally register the author 
        const author = await prisma.author.create({
            data: {
                name,
                email,
                username,
                password: hashedPassword,
                github,
                twitter,
                linkedin,
                portfolio
            }
        });

        // do not return the hashed password in the response
        /* eslint-disable */
        const { password: _, ...authorWithoutPassword } = author;

        return NextResponse.json(
            {
                message: "Author registered successfully!",
                author: authorWithoutPassword
            },
            { status: 201 }
        );

    } catch (error: any) {
        console.error("Registration Error: ", error);

        if (error.code === "P2002") {
            if (error.meta?.target?.includes("username")) {
                return NextResponse.json(
                    { error: "Username already taken, try with a different username!" },
                    { status: 409 }
                );
            } else if (error.meta?.target?.includes("email")) {
                return NextResponse.json(
                    { error: "Email is already taken, try with a different email!" },
                    { status: 409 }
                );
            } else if (error.meta?.target?.includes("name")) {
                return NextResponse.json(
                    { error: "Name already taken, try with a different name!" },
                    { status: 409 }
                );
            }
        }

        return NextResponse.json(
            { error: "Failed to register the user" },
            { status: 500 } // ✅ Proper status code
        );
    }
}