"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import Link from "next/link"
import { LogIn, AtSign, Lock, BookOpen, RefreshCw } from "lucide-react"

export default function Login() {
  const [identifier, setIdentifier] = useState<string>("");
  const [password, setPassword] = useState<string>("")
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const router = useRouter()

  // Check if the user is already logged-in
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/me", { credentials: "include" })

        if (res.ok) {
          // User is already logged-in, redirect to home page
          router.push("/")
        }
        /*eslint-disable */
      } catch (error) {
        // User is not logged, stay on login page
      }
    }
    checkAuth()
  }, [router])

  const loginAuthor = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!identifier || !password) {
      toast.error("Please fill in all fields")
      return
    }

    setIsLoading(true)

    try {
      // Detect if identifier is email or username
      const isEmail = identifier.includes('@')

      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isEmail ? { email: identifier } : { username: identifier }),
          password
        }),
        credentials: "include",
      })

      const data = await res.json()

      if (!res.ok) {
        if (res.status === 401) {
          // Wrong username/email or password - don't redirect
          toast.error(data.error || "Invalid username/email or password")
          return;
        } else if (res.status === 400) {
          // Bad request - validation error
          toast.error(data.error || "Please check your input")
          return;
        } else if (res.status === 404) {
          toast.error(data.error || "Account with entered credentails not found!")
          setTimeout(()=> {
            router.push("/register");
          },1500) 
          return;
        } else {
          // Server errors or other issues - maybe suggest registration
          toast.error(data.error || "Something went wrong");
          setTimeout(() => {
            router.push("/register")
          }, 1500)
          return;
        }
      }

      toast.success(`Login successful for ${identifier}`)

      // Clear the form fields
      setIdentifier("")
      setPassword("")

      setTimeout(() => {
        router.push("/")
      }, 500)
      /*eslint-disable */
    } catch (error: any) {
      const message = error?.message || "Something went wrong"
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <BookOpen className="h-8 w-8 text-primary" />
            </div>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-balance">Welcome back</h1>
          <p className="text-muted-foreground text-pretty">Sign in to your account to continue</p>
        </div>

        {/* Login Card */}
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl font-semibold">Sign in</CardTitle>
            <CardDescription className="text-sm">Enter your credentials to access your account</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={loginAuthor} className="space-y-5">
              {/* Username */}
              <div className="space-y-2">
                <Label htmlFor="identifier" className="text-sm font-medium flex items-center gap-2">
                  <AtSign className="h-4 w-4 text-muted-foreground" />
                  Username or Email
                </Label>
                <Input
                  id="identifier"
                  type="text"
                  placeholder="Enter your username or email"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  disabled={isLoading}
                  required
                  className="h-10"
                />
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium flex items-center gap-2">
                  <Lock className="h-4 w-4 text-muted-foreground" />
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  required
                  className="h-10"
                />
              </div>

              {/* Submit Button */}
              <Button type="submit" className="w-full h-10 gap-2" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" />
                    Sign in
                  </>
                )}
              </Button>
            </form>

            <Separator className="my-6" />

            {/* Register Link */}
            <div className="text-center text-sm">
              <span className="text-muted-foreground">Don&apos;t have an account? </span>
              <Link href="/register" className="text-primary hover:underline font-medium underline-offset-4">
                Create account
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground text-balance">
          By signing in, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  )
}
