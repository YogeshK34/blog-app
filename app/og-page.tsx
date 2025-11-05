"use client"

import { RefreshCw } from "lucide-react"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AuthorList } from "@/components/author-list"
import { BlogList } from "@/components/blog-list"
import { useAuthors } from "@/hooks/use-author"
import { useBlogs } from "@/hooks/use-blogs"

export default function Home() {
  const { authors, isLoading: authorsLoading, error: authorsError } = useAuthors()
  const { isLoading: blogsLoading, error: blogsError } = useBlogs()

  // Handle loading and error states
  if (blogsError || authorsError) {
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
  }

  if (authorsLoading || blogsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <RefreshCw className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading...</span>
        </div>
      </div>
    )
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
          <BlogList authors={authors} />
          <AuthorList />
        </div>
      </div>
    </div>
  )
}
