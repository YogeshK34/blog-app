"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useEffect, useState } from "react";

export default function Logout() {
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

    // Check if user is logged in when page loads
    useEffect(() => {
        async function checkAuth() {
            try {
                const res = await fetch("/api/me", {
                    credentials: "include",
                });

                if (res.ok) {
                    setIsAuthenticated(true);
                } else {
                    // Not logged in, redirect to login
                    toast.info("You're not logged in");
                    router.push("/login");
                }
            } catch (error) {
                console.error("Auth check failed:", error);
                router.push("/login");
            } finally {
                setIsLoading(false);
            }
        }

        checkAuth();
    }, [router]);

    const logoutAuthor = async () => {
        // Prevent logout if already logging out or not authenticated
        if (isLoggingOut || !isAuthenticated) {
            return;
        }

        setIsLoggingOut(true);

        try {
            const res = await fetch("/api/logout", {
                method: "POST",
                credentials: "include",
            });

            const data = await res.json();

            if (!res.ok) {
                /* eslint-disable */
                const error : any = new Error(data.error || "Logout failed");
                error.status = res.status;
                throw error;
            }

            toast.success(data.message || "Logged out successfully");
            
            // Update state immediately
            setIsAuthenticated(false);
            
            // Redirect after delay
            setTimeout(() => {
                router.push("/login");
            }, 1000);

            /*eslint-disable*/
        } catch (error: any) {

            if (error?.status === 401) {
                toast.error("You are not logged in! Redirecting you to login page");
                setTimeout(() => {
                  router.push("/login");  
                },2000) 
                return;
            }
            const message = error?.message || "Logout failed";
            toast.error(message);
            // If logout fails (e.g., not logged in), redirect anyway
            if (message.includes("not logged in")) {
                setTimeout(() => {
                    router.push("/login");
                }, 1500);
            }
        } finally {
            setIsLoggingOut(false);
        }
    };

    // Show loading state while checking authentication
    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <p className="text-gray-600">Checking authentication...</p>
                </div>
            </div>
        );
    }

    // Only show logout page if authenticated
    if (!isAuthenticated) {
        // Don't use setTimeout here - useEffect already handles redirect
        return null;
    }

    return (
        <div className="max-w-md mx-auto p-6 mt-20 text-center">
            <h2 className="text-2xl font-bold mb-6">Logout</h2>
            <p className="mb-8 text-gray-600">
                Are you sure you want to logout?
            </p>
            
            <div className="space-y-4">
                <button
                    onClick={logoutAuthor}
                    disabled={isLoggingOut}
                    className="w-full bg-red-500 text-white p-3 rounded-lg hover:bg-red-600 disabled:bg-gray-400 transition"
                >
                    {isLoggingOut ? "Logging out..." : "Yes, Logout"}
                </button>

                <button
                    onClick={() => router.push("/authors")}
                    disabled={isLoggingOut}
                    className="w-full bg-gray-200 text-gray-700 p-3 rounded-lg hover:bg-gray-300 disabled:bg-gray-100 transition"
                >
                    Cancel
                </button>
            </div>
        </div>
    );
}