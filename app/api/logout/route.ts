// this will logout the author 

import { verifyToken } from "@/lib/auth";
// import { routerServerGlobal } from "next/dist/server/lib/router-utils/router-server-context";
// import { useRouter } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    
    try {
        // check if user is authenticated 
        const user = verifyToken(request);

        if (!user) {
            return NextResponse.json(
                { error: "Author is not logged-in" },
                { status: 401 }
            );
        }

        // user is authenticated, proceed with logout 
        const response = NextResponse.json(
            { message: "Author logged out successfully!" },
            { status: 200 }
        );

        // delete the auth cookie 
        response.cookies.delete("auth-token");

        return response;
    } catch (error) {
        console.error("Logout Error: ", error);
        return NextResponse.json(
            {error: "Logout Failed"},
            {status: 500}
        );
    }
}