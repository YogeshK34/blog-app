"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { X, Check } from "lucide-react"
import type { Authors } from "@/types/types"

interface BlogFormProps {
  title: string
  setTitle: (title: string) => void
  context: string
  setContext: (context: string) => void
  blogId: number | null
  selectedAuthorId: number | null
  setSelectedAuthorId: (id: number | null) => void
  authors: Authors[]
  onSubmit: (e: React.FormEvent) => void
  onCancel: () => void
}

export function BlogForm({
  title,
  setTitle,
  context,
  setContext,
  blogId,
  selectedAuthorId,
  setSelectedAuthorId,
  authors,
  onSubmit,
  onCancel,
}: BlogFormProps) {
  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="text-lg">{blogId ? "Edit Blog" : "Create New Blog"}</CardTitle>
        <CardDescription>
          {blogId ? "Update blog information" : "Fill in the details and select an author"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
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
                      className={`w-full text-left p-3 rounded-md border transition-colors ${
                        selectedAuthorId === author.id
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
            <Button type="button" variant="outline" onClick={onCancel}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
