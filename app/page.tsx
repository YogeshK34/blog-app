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
import {
  Pencil,
  Trash2,
  X,
  RefreshCw,
  BookOpen,
  Plus,
  LogOut,
  Settings,
  User,
  FileText,
  Calendar,
  ImageIcon,
  Loader2,
} from "lucide-react"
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

  /* eslint-disable */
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
  const [imageUrl, setImageUrl] = useState<string>("")
  const [loadingBlogs, setLoadingBlogs] = useState<boolean>(false)
  const [blogToDelete, setBlogToDelete] = useState<number | null>(null)
  const [isPublishing, setIsPublishing] = useState(false) // Added publishing state for loading animation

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
          return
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
    checkAuth()
  }, [router])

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
    } catch (error: any) {
      toast.error("Logout failed")
    }
  }

  const createBlog = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!currentUser) {
      toast.error("User not found!")
      return
    }

    try {
      setIsPublishing(true) // Set publishing state
      const res = await fetch("/api/blogs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ authorId: currentUser.id, title, context, imageUrl: imageUrl || null }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Failed to create blog")
      }

      toast.success("Blog created successfully!")
      setTitle("")
      setContext("")
      setImageUrl("")
      setCreatingBlog(false)
      refreshBlogs()
    } catch (error: any) {
      toast.error(error.message || "Failed to create blog")
    } finally {
      setIsPublishing(false) // Reset publishing state
    }
  }

  const handleBlogEdit = (blog: Blogs) => {
    if (blog.authorId !== currentUser?.id) {
      toast.error("You can only edit your own blogs!")
      return
    }
    setBlogId(blog.id)
    setTitle(blog.title)
    setContext(blog.context)
    setImageUrl(blog.imageUrl || "")
    setCreatingBlog(true)
  }

  const editBlog = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!blogId) {
      toast.error("No blog selected!")
      return
    }

    try {
      setIsPublishing(true) // Set publishing state
      const res = await fetch(`/api/blogs/${blogId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, context, imageUrl: imageUrl || null }),
        credentials: "include",
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Failed to update blog!")
      }

      toast.success("Blog updated successfully!")
      setTitle("")
      setContext("")
      setImageUrl("")
      setBlogId(null)
      setCreatingBlog(false)
      refreshBlogs()
    } catch (error: any) {
      toast.error(error.message || "Failed to update a blog")
    } finally {
      setIsPublishing(false) // Reset publishing state
    }
  }

  const deleteBlog = async (blog: Blogs) => {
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

  const handelBlogRefresh = async () => {
    setLoadingBlogs(true)
    await refreshBlogs()
    setLoadingBlogs(false)
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid image file")
      return
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size should be less than 2MB")
      return
    }

    const reader = new FileReader()
    reader.onloadend = () => {
      setImageUrl(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  if (blogsError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="border-destructive max-w-md w-full">
          <CardHeader>
            <CardTitle className="text-destructive">Error Loading Blogs</CardTitle>
            <CardDescription>Failed to load blogs. Please try again.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => refreshBlogs()} className="w-full">
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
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
          <span className="text-sm font-medium">Loading blogs...</span>
        </div>
      </div>
    )

  const blogs = blogsData.blogs || []

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <RefreshCw className="h-5 w-5 animate-spin" />
          <span className="text-sm font-medium">Checking authentication...</span>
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
                <SidebarTrigger className="w-full h-full flex items-center justify-between px-2 py-2 hover:bg-accent transition-colors">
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
                      setImageUrl("")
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
                  <SidebarMenuButton tooltip="Profile Settings" onClick={() => router.push("/profile")}>
                    <User className="h-4 w-4" />
                    <span>Profile</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Application Settings" onClick={() => router.push("/settings")}>
                    <Settings className="h-4 w-4" />
                    <span>Settings</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>Statistics</SidebarGroupLabel>
              <div className="px-3 py-2 space-y-3 group-data-[collapsible=icon]:hidden">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Total Blogs</span>
                  <span className="font-semibold text-foreground">{blogs.length}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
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
          <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-6">
            <div className="flex items-center gap-3">
              <BookOpen className="h-6 w-6 text-primary" />
              <div>
                <h1 className="text-lg font-semibold leading-none">Blog Management</h1>
                <p className="text-sm text-muted-foreground mt-0.5">Manage and organize your content</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">
                Welcome back, <span className="font-medium text-foreground">{currentUser?.name || "User"}</span>
              </span>
              <ThemeToggle />
            </div>
          </header>

          <main className="flex-1 overflow-auto p-6 lg:p-8">
            <div className="mx-auto max-w-5xl space-y-8">
              {creatingBlog && (
                <Card className="border-primary/20 shadow-sm">
                  <CardHeader className="space-y-1">
                    <CardTitle className="text-xl font-semibold leading-tight">
                      {blogId ? "Edit Blog Post" : "Create New Blog Post"}
                    </CardTitle>
                    <CardDescription className="text-sm">
                      {blogId
                        ? "Update your blog content and save changes"
                        : "Share your thoughts and ideas with the world"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={blogId ? editBlog : createBlog} className="space-y-6">
                      <div className="space-y-2">
                        <Label htmlFor="blog-title" className="text-sm font-medium flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          Blog Title
                        </Label>
                        <Input
                          id="blog-title"
                          type="text"
                          placeholder="Enter a compelling title for your blog"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          required
                          className="h-10"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="blog-context" className="text-sm font-medium flex items-center gap-2">
                          <BookOpen className="h-4 w-4 text-muted-foreground" />
                          Blog Content
                        </Label>
                        <Textarea
                          id="blog-context"
                          placeholder="Write your blog content here..."
                          value={context}
                          onChange={(e) => setContext(e.target.value)}
                          required
                          rows={6}
                          className="resize-none"
                        />
                        <p className="text-xs text-muted-foreground">Share your knowledge, insights, and experiences</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="blog-image" className="text-sm font-medium flex items-center gap-2">
                          <ImageIcon className="h-4 w-4 text-muted-foreground" />
                          Cover Image (optional)
                        </Label>
                        <div className="space-y-3">
                          <Input
                            id="blog-image"
                            key={`image-upload-${blogId || "new"}`} // Added key to force input reset when switching between blogs
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="h-10"
                          />
                          <p className="text-xs text-muted-foreground">
                            Upload a cover image for your blog (max 2MB, JPG, PNG, GIF)
                          </p>
                          {imageUrl && (
                            <div className="relative rounded-lg border overflow-hidden">
                              <img
                                src={imageUrl || "/placeholder.svg"}
                                alt="Blog cover preview"
                                className="w-full h-48 object-cover"
                              />
                              <Button
                                type="button"
                                size="icon"
                                variant="destructive"
                                onClick={() => setImageUrl("")}
                                className="absolute top-2 right-2 h-8 w-8"
                                title="Remove image"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-3 pt-2">
                        <Button type="submit" disabled={isPublishing} className="flex-1 h-10">
                          {" "}
                          {/* Added disabled state */}
                          {isPublishing ? ( // Show spinner when publishing
                            <>
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                              {blogId ? "Saving..." : "Publishing..."}
                            </>
                          ) : blogId ? (
                            "Save Changes"
                          ) : (
                            "Publish Blog"
                          )}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setCreatingBlog(false)
                            setTitle("")
                            setContext("")
                            setImageUrl("")
                            setBlogId(null)
                          }}
                          className="h-10"
                          disabled={isPublishing} // Disable cancel during publishing
                        >
                          <X className="h-4 w-4 mr-2" />
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              )}

              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-semibold leading-tight tracking-tight">All Blog Posts</h2>
                    <p className="text-sm text-muted-foreground">
                      {blogs.length === 0
                        ? "No blogs yet"
                        : `${blogs.length} ${blogs.length === 1 ? "blog" : "blogs"} published`}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handelBlogRefresh} disabled={loadingBlogs}>
                      <RefreshCw
                        className={`h-4 w-4 mr-2 transition-transform ${loadingBlogs ? "animate-spin" : ""}`}
                      />
                      Refresh
                    </Button>
                    {!creatingBlog && (
                      <Button
                        size="sm"
                        onClick={() => {
                          setCreatingBlog(true)
                          setBlogId(null)
                          setTitle("")
                          setContext("")
                          setImageUrl("")
                        }}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        New Blog
                      </Button>
                    )}
                  </div>
                </div>

                {blogs.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-12">
                      <BookOpen className="h-12 w-12 text-muted-foreground/50 mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No blogs yet</h3>
                      <p className="text-sm text-muted-foreground text-center max-w-sm mb-6">
                        Get started by creating your first blog post and share your ideas with the world
                      </p>
                      <Button
                        onClick={() => {
                          setCreatingBlog(true)
                          setBlogId(null)
                          setTitle("")
                          setContext("")
                          setImageUrl("")
                        }}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Create Your First Blog
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4">
                    {blogs.map((b) => (
                      <Card
                        key={b.id}
                        className={`hover:border-primary/50 transition-all ${
                          blogId === b.id ? "border-primary shadow-sm" : ""
                        }`}
                      >
                        {b.imageUrl && (
                          <div className="w-full h-48 overflow-hidden rounded-t-lg">
                            <img
                              src={b.imageUrl || "/placeholder.svg"}
                              alt={b.title}
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        )}
                        <CardHeader className="pb-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0 space-y-2">
                              <CardTitle className="text-xl font-semibold leading-tight line-clamp-1">
                                {b.title}
                              </CardTitle>
                              <CardDescription className="line-clamp-2 text-sm leading-relaxed">
                                {b.context}
                              </CardDescription>
                            </div>
                            {b.authorId === currentUser?.id && (
                              <div className="flex gap-1">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => handleBlogEdit(b)}
                                  className="h-9 w-9 hover:bg-accent transition-colors"
                                  title="Edit blog"
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => deleteBlog(b)}
                                  className="h-9 w-9 text-destructive hover:text-destructive hover:bg-destructive/10 transition-colors"
                                  title="Delete blog"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center gap-6 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4" />
                              <span>
                                {new Date(b.publishedAt).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4" />
                              <span>{b.author.name}</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </main>
        </SidebarInset>
      </div>

      <AlertDialog open={blogToDelete !== null} onOpenChange={() => setBlogToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Blog Post</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this blog? This action cannot be undone and will permanently remove the
              blog post from your account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteBlog}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Blog
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SidebarProvider>
  )
}
