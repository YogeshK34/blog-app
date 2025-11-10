"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react"
import { toast } from "sonner";

export default function Login() {
  // login has to do following things 
  // 1: it doesn't itself sets the cookies
  // 2: backend sets the cookies and we just have to call 
  // the api 
  // 3: render a form to send the email & password to backend
  const [username, setUsername] = useState<string>("")
  const [password, setPassword] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const router = useRouter();

  // check if the user is already logged-in 
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/me", { credentials: "include" });

        if (res.ok) {
          // user is already logged-in, redirect to home page
          router.push("/");
        }
        /* eslint-disable */
      } catch (error) {
        // user is not logged, stay on login page
      }
    }
    checkAuth()
  }, [router])


  // create the login function
  const loginAuthor = async (e: React.FormEvent) => {
    e.preventDefault();

    if(!username || !password) {
      toast.error("Please fill in all fields!");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
        credentials: "include"
      });

      // parse the res obj  
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to authenticate Author!");
        setTimeout(() => {
          router.push("/register")
        },1500)
        return;
      };

      // if there's no error cookie is set by the backend 
      toast.success(`Login successful for ${username}`)

      // clear the form fields 
      setUsername("");
      setPassword("");

      setTimeout(() => {
        router.push("/");
      }, 500)

      /*eslint-disable*/
    } catch (error: any) {
      const message = error?.message || "Something went wrong!";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="w-full max-w-md">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="text-2xl">Welcome Back</CardTitle>
            <CardDescription>
              Login to access your blog dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={loginAuthor} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="username"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={isLoading}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  required
                />
              </div>

              <div className="flex gap-2">
                <Button 
                  type="submit" 
                  className="flex-1"
                  disabled={isLoading}
                >
                  {isLoading ? "Logging in..." : "Login"}
                </Button>
              </div>
            </form>

            <div className="mt-4 text-center text-sm">
              <span className="text-muted-foreground">Don't have an account? </span>
              <Link 
                href="/register" 
                className="text-primary hover:underline font-medium"
              >
                Register here
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}