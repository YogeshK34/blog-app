"use client"

import type React from "react"
import useSWR from "swr"
import { useState } from "react"
import type { Blogs, Authors } from "@/types/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Pencil, Trash2, X, RefreshCw, BookOpen, Users, Plus, Check } from "lucide-react"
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
const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function Home() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [authorId, setAuthorId] = useState<number | null>(null)
  const [blogId, setBlogId] = useState<number | null>(null)
  const [creatingBlog, setCreatingBlog] = useState<boolean>(false)
  const [title, setTitle] = useState<string>("")
  const [context, setContext] = useState<string>("")
  const [selectedAuthorId, setSelectedAuthorId] = useState<number | null>(null)
  const [loadingBlogs, setLoadingBlogs] = useState<boolean>(false)
  const [loadingAuthors, setLoadingAuthors] = useState<boolean>(false)
  const [authorsFormOpen, setAuthorsFormOpen] = useState<boolean>(false)
  const [authorToDelete, setAuthorToDelete] = useState<number | null>(null)
  const [blogToDelete, setBlogToDelete] = useState<number | null>(null)

  // ✅ Fetch blogs and authors with SWR
  const { data: blogsData, error: blogsError, mutate: refreshBlogs } = useSWR<{ blogs: Blogs[] }>("/api/blogs", fetcher)
  const {
    data: authorsData,
    error: authorsError,
    mutate: refreshAuthors,
  } = useSWR<{ author: Authors[] }>("/api/author", fetcher)

  // ✅ Create author and trigger a re-fetch automatically
  const createAuthor = async (e: React.FormEvent) => {
    e.preventDefault()

    await fetch("/api/author", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    })

    setAuthorsFormOpen(false)
    setName("")
    setEmail("")

    // revalidate author data instantly
    refreshAuthors()
  }

  // update authors
  const updateAuthor = async (e: React.FormEvent) => {
    e.preventDefault()

    // we would fetch the id of the author we are updating
    if (!authorId) {
      alert("Please select a author to continue editing!")
      return
    }

    await fetch(`/api/author/${authorId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    })

    // after updating clear the form fields & refresh the authors
    setAuthorsFormOpen(false)
    setName("")
    setEmail("")
    setAuthorId(null)
    refreshAuthors()
  }

  // handle edit function to get the editing author id and also prefill the data for better UX
  const handleEdit = async (author: Authors) => {
    // get the whole author as a function parameter
    // and the set the value by the state setter
    setAuthorId(author.id)
    setName(author.name)
    setEmail(author.email)
  }

  // delete author function
  // const [authorToDelete, setAuthorToDelete] = useState<number | null>(null);

  const deleteAuthor = async (id: number) => {
    setAuthorToDelete(id);
  };

  const confirmDeleteAuthor = async () => {
    if (authorToDelete === null) return;

    try {
      const res = await fetch(`/api/author/${authorToDelete}`, {
        method: "DELETE",
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        console.log("Throwing error:", data);
        throw data;
      }

      toast.success(data.message || "Author deleted successfully!");
      refreshAuthors();
      refreshBlogs();
    }
    /* eslint-disable */
    catch (error: any) {
      console.error("In catch block with error:", error);
      toast.error("Cannot delete author because they still have blogs. Delete their blogs first");
    } finally {
      setAuthorToDelete(null);
    }
  };

  const createBlog = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedAuthorId) {
      alert("No user selected to associate this blog with, selecting an Author is a necessary step")
      return
    }

    await fetch("/api/blogs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ authorId: selectedAuthorId, title, context }),
    })

    // Reset form fields, and close the form 
    setTitle("")
    setContext("")
    setSelectedAuthorId(null)
    setCreatingBlog(false)
    refreshBlogs()
  }

  const handleBlogEdit = (blog: Blogs) => {
    setBlogId(blog.id)
    setTitle(blog.title)
    setContext(blog.context)
    setCreatingBlog(true) // Show the form
  }

  const editBlog = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!blogId) {
      alert("Select a blog to edit, Blog not selected")
      return
    }

    await fetch(`/api/blogs/${blogId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, context }),
    })

    // Reset form fields & refresh blogs
    setTitle("")
    setContext("")
    setBlogId(null)
    setCreatingBlog(false)
    refreshBlogs()
  }

const deleteBlog = async (id: number) => {
  setBlogToDelete(id);
};

const confirmDeleteBlog = async () => {
  if (blogToDelete === null) return;

  try {
    const res = await fetch(`/api/blogs/${blogToDelete}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: blogToDelete }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      console.log("Throwing error:", data);
      throw data;
    }

    toast.success(data.message || "Blog deleted successfully!");
    refreshBlogs();
  } catch (error: any) {
    console.error("Error deleting blog:", error);
    toast.error(error.message || "Failed to delete blog");
  } finally {
    setBlogToDelete(null);
  }
};

  // Handle loading and error states
  if (blogsError || authorsError)
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">Error</CardTitle>
            <CardDescription>Failed to load data</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )

  if (!blogsData || !authorsData)
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <RefreshCw className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading...</span>
        </div>
      </div>
    )

  const blogs = blogsData.blogs
  const authors = authorsData.author

  // handles the spinning refresh button
  const handelBlogRefresh = async () => {
    setLoadingBlogs(true);
    await refreshBlogs();
    setLoadingBlogs(false);
  }

  const handelAuthorRefresh = async () => {
    setLoadingAuthors(true);
    await refreshAuthors();
    setLoadingAuthors(false);
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight mb-2">Blog Management</h1>
          <p className="text-muted-foreground">Manage your blogs and authors in one place</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Blogs Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="h-5 w-5 text-primary" />
              <h2 className="text-2xl font-semibold">Blogs</h2>
              <span className="ml-auto text-sm text-muted-foreground">{blogs.length} total</span>
            </div>

            {creatingBlog && (
              <Card className="border-primary/20">
                <CardHeader>
                  <CardTitle className="text-lg">{blogId ? "Edit Blog" : "Create New Blog"}</CardTitle>
                  <CardDescription>
                    {blogId ? "Update blog information" : "Fill in the details and select an author"}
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

                    {!blogId && (
                      <div className="space-y-2">
                        <Label>Select Author</Label>
                        {authors.length === 0 ? (
                          <p className="text-sm text-muted-foreground">No authors available. Create one first!</p>
                        ) : (
                          <div className="space-y-2 max-h-48 overflow-y-auto border rounded-md p-2">
                            {authors.map((author) => (
                              <button
                                key={author.id}
                                type="button"
                                onClick={() => setSelectedAuthorId(author.id)}
                                className={`w-full text-left p-3 rounded-md border transition-colors ${selectedAuthorId === author.id
                                  ? "border-primary bg-primary/10"
                                  : "border-border hover:border-primary/50"
                                  }`}
                              >
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="font-medium">{author.name}</p>
                                    <p className="text-xs text-muted-foreground">{author.email}</p>
                                  </div>
                                  {selectedAuthorId === author.id && <Check className="h-4 w-4 text-primary" />}
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button type="submit" className="flex-1" disabled={!blogId && !selectedAuthorId}>
                        {blogId ? "Save Changes" : "Create Blog"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setCreatingBlog(false)
                          setTitle("")
                          setContext("")
                          setSelectedAuthorId(null)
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

            <div className="space-y-3">
              {blogs.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="pt-6">
                    <p className="text-center text-muted-foreground text-sm">No blogs yet</p>
                  </CardContent>
                </Card>
              ) : (
                blogs.map((b) => (
                  <Card
                    key={b.id}
                    className={`hover:border-primary/50 transition-colors ${blogId === b.id ? "border-primary" : ""}`}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-lg">{b.title}</CardTitle>
                          <CardDescription className="line-clamp-2">{b.context}</CardDescription>
                        </div>
                        <div className="flex gap-1">
                          <Button size="icon" variant="ghost" onClick={() => handleBlogEdit(b)} className="h-8 w-8">
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => deleteBlog(b.id)}
                            className="h-8 w-8 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>Published: {new Date(b.publishedAt).toLocaleDateString()}</span>
                        <span>Author's Name: {b.author.name}</span>
                        <span>Author's Email: {b.author.email}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            <Button
              variant="outline"
              onClick={() => handelBlogRefresh()}
              disabled={loadingBlogs}
              className="w-full flex-1"
            >
              <RefreshCw className={`h-4 w-4 ${loadingBlogs ? "animate-spin" : ""}`}></RefreshCw>
              {loadingBlogs ? "Refreshing Blogs..." : "Refresh Blogs"}
            </Button>

            <Button
              variant="default"
              onClick={() => {
                setCreatingBlog(!creatingBlog)
                if (!creatingBlog) {
                  setBlogId(null)
                  setTitle("")
                  setContext("")
                  setSelectedAuthorId(null)
                }
              }}
              className="w-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Blog
            </Button>

          </div>

          {/* Authors Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <Users className="h-5 w-5 text-primary" />
              <h2 className="text-2xl font-semibold">Authors</h2>
              <span className="ml-auto text-sm text-muted-foreground">{authors.length} total</span>
            </div>

            {/* Authors List */}
            <div className="space-y-3">
              {authors.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="pt-6">
                    <p className="text-center text-muted-foreground text-sm">No authors yet. Create one above!</p>
                  </CardContent>
                </Card>
              ) : (
                authors.map((a) => (
                  <Card
                    key={a.id}
                    className={`hover:border-primary/50 transition-colors ${authorId === a.id ? "border-primary" : ""}`}
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold truncate">{a.name}</h3>
                          <p className="text-sm text-muted-foreground truncate">{a.email}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Created: {new Date(a.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => {
                              handleEdit(a)
                              setAuthorsFormOpen(true)
                            }}
                            className="h-8 w-8"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => deleteAuthor(a.id)}
                            className="h-8 w-8 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            <Button
              variant="outline"
              onClick={() => {
                handelAuthorRefresh()
              }}
              className="w-full"
              disabled={loadingAuthors}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loadingAuthors ? "animate-spin" : ""}`} />
              {loadingAuthors ? "Refreshing Authors..." : "Refresh Authors"}
            </Button>

            <Button className="w-full flex-1" onClick={() => { setAuthorsFormOpen(true) }}>
              <Plus className="h-4 w-4 mr-2" />
              Add Author
            </Button>
            <div>
              {authorsFormOpen && (
                <Card className="border-primary/20">
                  <CardHeader>
                    <CardTitle className="text-lg">{authorId ? "Edit Author" : "Create Author"}</CardTitle>
                    <CardDescription>
                      {authorId ? "Update author information" : "Add a new author to your blog"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={authorId ? updateAuthor : createAuthor} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input
                          id="name"
                          type="text"
                          placeholder="Enter author name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="Enter author email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                      </div>

                      <div className="flex gap-2">
                        <Button type="submit" className="flex-1">
                          {authorId ? "Save Changes" : "Create Author"}
                        </Button>
                        {/* {authorId && ( */}
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setAuthorId(null)
                            setName("")
                            setEmail("")
                            setAuthorsFormOpen(false)
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                        {/* // )} */}
                      </div>
                    </form>
                  </CardContent>
                </Card>
                // </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Author delete dialog */}
      <AlertDialog open={authorToDelete !== null} onOpenChange={() => setAuthorToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this author & associated data with it. This action cannot be undone.Do you want to proceed
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { confirmDeleteAuthor() }}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Blog delete dialog */}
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
            <AlertDialogAction onClick={() => { confirmDeleteBlog() }}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>

  )
}