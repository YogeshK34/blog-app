"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Pencil, Trash2 } from "lucide-react"
import type { Blogs } from "@/types/types"

interface BlogCardProps {
  blog: Blogs
  isEditing: boolean
  onEdit: (blog: Blogs) => void
  onDelete: (id: number) => void
}

export function BlogCard({ blog, isEditing, onEdit, onDelete }: BlogCardProps) {
  return (
    <Card className={`hover:border-primary/50 transition-colors ${isEditing ? "border-primary" : ""}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg">{blog.title}</CardTitle>
            <CardDescription className="line-clamp-2">{blog.context}</CardDescription>
          </div>
          <div className="flex gap-1">
            <Button size="icon" variant="ghost" onClick={() => onEdit(blog)} className="h-8 w-8">
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onDelete(blog.id)}
              className="h-8 w-8 text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span>Published: {new Date(blog.publishedAt).toLocaleDateString()}</span>
          <span>Author ID: {blog.authorId}</span>
        </div>
      </CardContent>
    </Card>
  )
}
