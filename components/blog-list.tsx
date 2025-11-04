"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { RefreshCw, BookOpen, Plus } from "lucide-react"
import { useBlogs } from "@/hooks/use-blogs"
import type { Authors } from "@/types/types"
import { BlogForm } from "./blog-form"
import { BlogCard } from "./blog-card"

interface BlogListProps {
  authors: Authors[]
}

export function BlogList({ authors }: BlogListProps) {
  const {
    blogs,
    isRefreshing,
    title,
    setTitle,
    context,
    setContext,
    blogId,
    selectedAuthorId,
    setSelectedAuthorId,
    creatingBlog,
    handleCreate,
    handleUpdate,
    handleEdit,
    handleDelete,
    handleRefresh,
    toggleForm,
    cancelEdit,
  } = useBlogs()

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <BookOpen className="h-5 w-5 text-primary" />
        <h2 className="text-2xl font-semibold">Blogs</h2>
        <span className="ml-auto text-sm text-muted-foreground">{blogs.length} total</span>
      </div>

      {creatingBlog && (
        <BlogForm
          title={title}
          setTitle={setTitle}
          context={context}
          setContext={setContext}
          blogId={blogId}
          selectedAuthorId={selectedAuthorId}
          setSelectedAuthorId={setSelectedAuthorId}
          authors={authors}
          onSubmit={blogId ? handleUpdate : handleCreate}
          onCancel={cancelEdit}
        />
      )}

      <div className="space-y-3">
        {blogs.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground text-sm">No blogs yet</p>
            </CardContent>
          </Card>
        ) : (
          blogs.map((blog) => (
            <BlogCard
              key={blog.id}
              blog={blog}
              isEditing={blogId === blog.id}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>

      <div className="flex gap-2">
        <Button variant="default" onClick={toggleForm} className="flex-1">
          <Plus className="h-4 w-4 mr-2" />
          {creatingBlog ? "Cancel" : "Add Blog"}
        </Button>
        <Button variant="outline" onClick={handleRefresh} disabled={isRefreshing}>
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
        </Button>
      </div>
    </div>
  )
}
