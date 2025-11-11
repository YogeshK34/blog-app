"use client"

import type React from "react"
import useSWR from "swr"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import type { Blogs, Authors } from "@/types/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Pencil, Trash2, X, RefreshCw, BookOpen, Plus, LogOut, Settings, User, FileText } from "lucide-react"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/animate-ui/components/radix/sidebar"
import ThemeToggle from "@/components/theme-toggle"

const fetcher = (url: string) =>
  fetch(url, { credentials: "include" }).then((res) => {
    if (!res.ok) throw new Error("Failed to fetch")
    return res.json()
  })

export default function BlogManager() {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false)
  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(true)
  const [currentUser, setCurrentUser] = useState<Authors | null>(null)

  // blog states
  const [blogId, setBlogId] = useState<number | null>(null)
  const [creatingBlog, setCreatingBlog] = useState<boolean>(false)
  const [title, setTitle] = useState<string>("")
  const [context, setContext] = useState<string>("")
  const [loadingBlogs, setLoadingBlogs] = useState<boolean>(false)
  const [blogToDelete, setBlogToDelete] = useState<number | null>(null)

  // Fetch blogs only if authenticated with SWR
  const {
    data: blogsData,
    error: blogsError,
    mutate: refreshBlogs,
  } = useSWR<{ blogs: Blogs[] }>(isAuthenticated ? "/api/blogs" : null, fetcher)

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/me", { credentials: "include" })

        if (!res.ok) {
          router.push("/register")
          return;
        }

        const data = await res.json()
        setCurrentUser(data.author)
        setIsAuthenticated(true)
      } catch (error) {
        console.error("Auth check failed: ", error)
        toast.error("Auth check failed, redirecting you to login")
        setTimeout(() => {
          router.push("/login")
        }, 1000)
      } finally {
        setIsCheckingAuth(false)
      }
    }
    checkAuth() // cleanup function 
  }, [router])

  // Handle Logout
  const handleLogout = async () => {
    try {
      const res = await fetch("/api/logout", {
        method: "POST",
        credentials: "include",
      })

      if (res.ok) {
        toast.success("Logged out successfully!")
        router.push("/login")
      }
      /* eslint-disable */
    } catch (error: any) {
      toast.error("Logout failed")
    }
  }

  // Create blog (using current user's Id)
  const createBlog = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!currentUser) {
      toast.error("User not found!")
      return
    }

    try {
      const res = await fetch("/api/blogs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ authorId: currentUser.id, title, context }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Failed to create blog")
      }

      toast.success("Blog created successfully!")
      // Reset form fields
      setTitle("")
      setContext("")
      setCreatingBlog(false)
      refreshBlogs()

      /* eslint-disable */
    } catch (error: any) {
      toast.error(error.message || "Failed to create blog")
    }
  }

  // Edit blog
  const handleBlogEdit = (blog: Blogs) => {
    // Only allow editing own blogs
    if (blog.authorId !== currentUser?.id) {
      toast.error("You can only edit your own blogs!")
      return
    }
    setBlogId(blog.id)
    setTitle(blog.title)
    setContext(blog.context)
    setCreatingBlog(true) // Show the form
  }

  const editBlog = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!blogId) {
      toast.error("No blog selected!")
      return
    }

    try {
      const res = await fetch(`/api/blogs/${blogId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, context }),
        credentials: "include",
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Failed to update blog!")
      }

      toast.success("Blog updated successfully!")
      // Reset form fields & refresh blogs
      setTitle("")
      setContext("")
      setBlogId(null)
      setCreatingBlog(false)
      refreshBlogs()
    } catch (error: any) {
      toast.error(error.message || "Failed to update a blog")
    }
  }

  // Delete blog
  const deleteBlog = async (blog: Blogs) => {
    // Only allow deleting own blogs
    if (blog.authorId !== currentUser?.id) {
      toast.error("You can only delete your own blogs!")
      return
    }
    setBlogToDelete(blog.id)
  }

  const confirmDeleteBlog = async () => {
    if (blogToDelete === null) return

    try {
      const res = await fetch(`/api/blogs/${blogToDelete}`, {
        method: "DELETE",
        credentials: "include",
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Failed to delete the blog")
      }

      toast.success("Blog deleted successfully!")
      refreshBlogs()
    } catch (error: any) {
      toast.error(error.message || "Failed to delete blog!")
    } finally {
      setBlogToDelete(null)
    }
  }

  // Handles the spinning refresh button
  const handelBlogRefresh = async () => {
    setLoadingBlogs(true)
    await refreshBlogs()
    setLoadingBlogs(false)
  }

  // Handle errors
  if (blogsError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">Error</CardTitle>
            <CardDescription>Failed to load blogs. Please try again.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => refreshBlogs()}>Retry</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!blogsData)
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <RefreshCw className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading...</span>
        </div>
      </div>
    )

  const blogs = blogsData.blogs || []

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <RefreshCw className="h-5 w-5 animate-spin" />
          <span className="text-sm">Checking authentication...</span>
        </div>
      </div>
    )
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar variant="sidebar" collapsible="icon">
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarTrigger className="w-full h-full flex items-center justify-between px-2 py-2 hover:bg-accent transition-all">
                  <BookOpen className="h-5 w-5 text-primary" />
                </SidebarTrigger>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Navigation</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Dashboard">
                    <BookOpen className="h-4 w-4" />
                    <span>Dashboard</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="All Blogs" isActive>
                    <FileText className="h-4 w-4" />
                    <span>All Blogs</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    tooltip="Create New Blog"
                    onClick={() => {
                      setCreatingBlog(true)
                      setBlogId(null)
                      setTitle("")
                      setContext("")
                    }}
                  >
                    <Plus className="h-4 w-4" />
                    <span>Create New</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>Account</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Profile Settings">
                    <User className="h-4 w-4" />
                    <span onClick={() => {router.push("/profile")}}>Profile</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Application Settings">
                    <Settings className="h-4 w-4" />
                    <span onClick={()=> {router.push("/settings")}}>Settings</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>Statistics</SidebarGroupLabel>
              <div className="px-3 py-2 space-y-2 group-data-[collapsible=icon]:hidden">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Total Blogs</span>
                  <span className="font-semibold text-foreground">{blogs.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">My Blogs</span>
                  <span className="font-semibold text-foreground">
                    {blogs.filter((b) => b.authorId === currentUser?.id).length}
                  </span>
                </div>
              </div>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={handleLogout} tooltip="Logout from account">
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>

          <SidebarRail />
        </Sidebar>

        <SidebarInset>
          {/* Header with trigger button */}
          <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-background px-4">
            {/* Left side â€” title */}
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              <h1 className="text-lg font-semibold">Blog Management</h1>
            </div>

            {/* Right side â€” welcome + theme toggle */}
            <div className="flex items-center gap-4 text-muted-foreground">
              <span>Welcome back, {currentUser?.name || "User"}!</span>
              <ThemeToggle />
            </div>
          </header>


          {/* Main content */}
          <main className="flex-1 overflow-auto p-4 md:p-6">
            <div className="mx-auto max-w-5xl space-y-6">
              {/* Blog Form */}
              {creatingBlog && (
                <Card className="border-primary/20">
                  <CardHeader>
                    <CardTitle className="text-lg">{blogId ? "Edit Blog" : "Create New Blog"}</CardTitle>
                    <CardDescription>
                      {blogId ? "Update blog information" : "Fill in the details to create a blog"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={blogId ? editBlog : createBlog} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="blog-title">Title</Label>
                        <Input
                          id="blog-title"
                          type="text"
                          placeholder="Enter blog title"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="blog-context">Content</Label>
                        <Textarea
                          id="blog-context"
                          placeholder="Enter blog content"
                          value={context}
                          onChange={(e) => setContext(e.target.value)}
                          required
                          rows={4}
                        />
                      </div>

                      <div className="flex gap-2">
                        <Button type="submit" className="flex-1">
                          {blogId ? "Save Changes" : "Create Blog"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setCreatingBlog(false)
                            setTitle("")
                            setContext("")
                            setBlogId(null)
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              )}

              {/* Blogs List */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-semibold">My Blogs</h2>
                    <span className="text-sm text-muted-foreground">{blogs.length} total</span>
                  </div>
                </div>

                {blogs.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="pt-6">
                      <p className="text-center text-muted-foreground text-sm">No blogs yet. Create your first blog!</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {blogs.map((b) => (
                      <Card
                        key={b.id}
                        className={`hover:border-primary/50 transition-colors ${blogId === b.id ? "border-primary" : ""
                          }`}
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <CardTitle className="text-lg">{b.title}</CardTitle>
                              <CardDescription className="line-clamp-2">{b.context}</CardDescription>
                            </div>
                            {b.authorId === currentUser?.id && (
                              <div className="flex gap-1">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => handleBlogEdit(b)}
                                  className="h-8 w-8"
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => deleteBlog(b)}
                                  className="h-8 w-8 text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center gap-4 text-muted-foreground">
                            <span>Published: {new Date(b.publishedAt).toLocaleDateString()}</span>
                            <span>By: {b.author.name}</span>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handelBlogRefresh}
                  disabled={loadingBlogs}
                  className="flex-1 bg-transparent"
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${loadingBlogs ? "animate-spin" : ""}`} />
                  {loadingBlogs ? "Refreshing..." : "Refresh Blogs"}
                </Button>

                <Button
                  variant="default"
                  onClick={() => {
                    setCreatingBlog(!creatingBlog)
                    if (!creatingBlog) {
                      setBlogId(null)
                      setTitle("")
                      setContext("")
                    }
                  }}
                  className="flex-1"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {creatingBlog ? "Cancel" : "Add Blog"}
                </Button>
              </div>
            </div>
          </main>
        </SidebarInset>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={blogToDelete !== null} onOpenChange={() => setBlogToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this blog. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteBlog}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SidebarProvider>
  )
}