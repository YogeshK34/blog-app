// GET handler 

import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

// GET handler
export async function GET() {
    try {
        const author = await prisma.author.findMany({
            orderBy: {createdAt: "asc"},
            include: {blog: true}
        });
        return NextResponse.json({
            message: "All authors",
            author
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({
            message: "Failed to fetch Authors",
            status: 500
        });
    };
};


// POST handler
// export async function POST(request: Request) {
//     try {
//         const body = await request.json();
//         const {name, email} = body;

//         const author = await prisma.author.create({
//             data: {
//                 name, email, password
//             }
//         })
//         return NextResponse.json({
//             message: "Author created",
//             author
//         }); 
        
//     } catch (error) {
//         console.error(error);
//         return NextResponse.json({
//             message: "Failed to create Author",
//             status: 500
//         });
//     };
// };
