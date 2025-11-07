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
import { Pencil, Trash2, X, RefreshCw, BookOpen, Plus, LogOut } from "lucide-react"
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


// A simple reusable fetcher function
// I think it now also checks the credentials as it had the field, 
// and also if that fails, it returns an error, I added a toast.error()
// for better UI
const fetcher = (url: string) => fetch(url, { credentials: 'include' }).then((res) => {
  if (!res.ok) throw new Error("Failed to fetch"),
    toast.error("Failed to Fetch!")
  return res.json();
});

export default function Home() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(true);
  const [currentUser, setCurrentUser] = useState<Authors | null>(null);

  // blog states
  const [blogId, setBlogId] = useState<number | null>(null)
  const [creatingBlog, setCreatingBlog] = useState<boolean>(false)
  const [title, setTitle] = useState<string>("")
  const [context, setContext] = useState<string>("")
  const [loadingBlogs, setLoadingBlogs] = useState<boolean>(false)
  const [blogToDelete, setBlogToDelete] = useState<number | null>(null)


  // check authentication on mount
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/me",
          { credentials: "include" });

        if (!res.ok) {
          router.push("/register");
          return;
        }

        const data = await res.json();
        setCurrentUser(data.author);
        setIsAuthenticated(true);
      } catch (error) {
        console.error("Auth check failed: ", error);
        toast.error("Auth check failed, redirecting you to login");
        setTimeout(() => {
          router.push("/login");
        }, 1000);
      } finally {
        setIsCheckingAuth(false);
      }
    }
    checkAuth();
  }, [router])

  // ✅ Fetch blogs only if authenticated with SWR
  const { data: blogsData, error: blogsError, mutate: refreshBlogs } = useSWR<{ blogs: Blogs[] }>(isAuthenticated ? "/api/blogs" : null, fetcher);

  // handle Logout
  const handleLogout = async () => {
    try {
      const res = await fetch ("/api/logout", {
        method: "POST",
        credentials: "include"
      });

      if(res.ok){
        toast.success("Logged out successfully!");
        router.push("/login");
      }
    } catch (error) {
      toast.error("Logout failed");
    }
  };


  // create blog (using current user's Id)
  const createBlog = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentUser) {
      toast.error("User not found!");
      return;
    }

    try {
      const res = await fetch("/api/blogs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ authorId: currentUser.id, title, context }),
    })

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Failed to create blog");
    }

    toast.success("Blog created successfully!");
    // Reset form fields 
    setTitle("")
    setContext("")
    setCreatingBlog(false)
    refreshBlogs()
    
    /* eslint-disable */
    } catch (error: any) {
      toast.error(error.message || "Failed to create blog");
    }
  };


  // edit blog
  const handleBlogEdit = (blog: Blogs) => {
    // only allow editing own blogs 
    if (blog.authorId !== currentUser?.id) {
      toast.error("You can only edit your own blogs!");
      return;
    }
    setBlogId(blog.id)
    setTitle(blog.title)
    setContext(blog.context)
    setCreatingBlog(true) // Show the form
  };

  const editBlog = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!blogId) {
      toast.error("No blog selected!");
      return;
    }
    
    try {
      const res =  await fetch(`/api/blogs/${blogId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, context }),
      credentials: "include"
    });

    const data = await res.json();
    
    if(!res.ok) {
      throw new Error(data.error || "Failed to update blog!")
    }

    toast.success("Blog updated successfully!");
    // Reset form fields & refresh blogs
    setTitle("")
    setContext("")
    setBlogId(null)
    setCreatingBlog(false)
    refreshBlogs()

    } catch (error : any) {
      toast.error(error.message || "Failed to update a blog");
    }
  };


  // delete blog 
  const deleteBlog = async(blog: Blogs) => {

    // only allow deleting own blogs 
    if(blog.authorId !== currentUser?.id) {
      toast.error("You can only delete your own blogs!");
      return;
    }
    setBlogToDelete(blog.id);
  };

  const confirmDeleteBlog = async() => {
    if(blogToDelete === null) return;

    try {
      const res = await fetch(`/api/blogs/${blogToDelete}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await res.json();

      if(!res.ok) {
        throw new Error(data.error || "Failed to delete the blog");
      };

      toast.success("Blog deleted successfully!")
      refreshBlogs();
    } catch(error: any) {
      toast.error(error.message || "Failed to delete blog!");
    } finally {
      setBlogToDelete(null);
    }
  };

  // // Handle loading and error states
  // if (blogsError || authorsError)
  //   return (
  //     <div className="min-h-screen bg-background flex items-center justify-center">
  //       <Card className="border-destructive">
  //         <CardHeader>
  //           <CardTitle className="text-destructive">Error</CardTitle>
  //           <CardDescription>Failed to load data</CardDescription>
  //         </CardHeader>
  //       </Card>
  //     </div>
  //   )

  if (!blogsData)
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <RefreshCw className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading...</span>
        </div>
      </div>
    )

  const blogs = blogsData.blogs || [];
  // const authors = authorsData.author

  // handles the spinning refresh button
  const handelBlogRefresh = async () => {
    setLoadingBlogs(true);
    await refreshBlogs();
    setLoadingBlogs(false);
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
    );
  }

 if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <RefreshCw className="h-5 w-5 animate-spin" />
          <span className="text-sm">Checking authentication...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header with user info and logout */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">Blog Management</h1>
            <p className="text-muted-foreground">
              Welcome back, {currentUser?.name || "User"}!
            </p>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">My Blogs</h2>
            <span className="ml-auto text-sm text-muted-foreground">
              {blogs.length} total
            </span>
          </div>

          {/* Blog Form */}
          {creatingBlog && (
            <Card className="border-primary/20">
              <CardHeader>
                <CardTitle className="text-lg">
                  {blogId ? "Edit Blog" : "Create New Blog"}
                </CardTitle>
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
                        setCreatingBlog(false);
                        setTitle("");
                        setContext("");
                        setBlogId(null);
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
          <div className="space-y-3">
            {blogs.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="pt-6">
                  <p className="text-center text-muted-foreground text-sm">
                    No blogs yet. Create your first blog!
                  </p>
                </CardContent>
              </Card>
            ) : (
              blogs.map((b) => (
                <Card
                  key={b.id}
                  className={`hover:border-primary/50 transition-colors ${
                    blogId === b.id ? "border-primary" : ""
                  }`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg">{b.title}</CardTitle>
                        <CardDescription className="line-clamp-2">
                          {b.context}
                        </CardDescription>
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
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>
                        Published: {new Date(b.publishedAt).toLocaleDateString()}
                      </span>
                      <span>By: {b.author.name}</span>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handelBlogRefresh}
              disabled={loadingBlogs}
              className="flex-1"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loadingBlogs ? "animate-spin" : ""}`} />
              {loadingBlogs ? "Refreshing..." : "Refresh Blogs"}
            </Button>

            <Button
              variant="default"
              onClick={() => {
                setCreatingBlog(!creatingBlog);
                if (!creatingBlog) {
                  setBlogId(null);
                  setTitle("");
                  setContext("");
                }
              }}
              className="flex-1"
            >
              <Plus className="h-4 w-4 mr-2" />
              {creatingBlog ? "Cancel" : "Add Blog"}
            </Button>
          </div>
        </div>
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
    </div>
  );
}