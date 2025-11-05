// this would register an Author 

import prisma from "@/lib/prisma";
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const body = await req.json();

    // fields expected in the request body
    const {name, email, password} = await body;

    // validate fields 
    if (!name || !email || !password) {
        return NextResponse.json({
            message: "Missing required fields",
            status: 400
        });
    };

    // check if the user is an existing user 
    const existing = await prisma.author.findUnique({where: {email}})

    if (existing) {
        return NextResponse.json({
            message: "Email is already registered, try logging in or with a new email address"
        });
    };

    // hash the password 
    const hashedPassword = await bcrypt.hash(password,10);

    // finally register the author 
    const author = await prisma.author.create({
        data: ({
            name, email, password:hashedPassword
        })
    });

    // do not return the hashed password in the response
    /* eslint-disable @typescript-eslint/no-unused-vars */
    const {password: _, ...authorWithoutPassword} = author;

    return NextResponse.json({
        message: "Author registered successfully!",
        status: 200,
        author: authorWithoutPassword
    });

    } catch (error) {
        console.error("Registration Error: ",error);
        return NextResponse.json({
            message: "Failed to registered the user",
            status: 500
        });
    };
};