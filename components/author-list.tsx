"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { RefreshCw, Users } from "lucide-react"
import { useAuthors } from "@/hooks/use-author"
import { AuthorForm } from "./author-form"
import { AuthorCard } from "./author-card"

export function AuthorList() {
  const {
    authors,
    isRefreshing,
    name,
    setName,
    email,
    setEmail,
    authorId,
    handleCreate,
    handleUpdate,
    handleEdit,
    handleDelete,
    handleRefresh,
    cancelEdit,
  } = useAuthors()

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Users className="h-5 w-5 text-primary" />
        <h2 className="text-2xl font-semibold">Authors</h2>
        <span className="ml-auto text-sm text-muted-foreground">{authors.length} total</span>
      </div>

      <AuthorForm
        name={name}
        setName={setName}
        email={email}
        setEmail={setEmail}
        authorId={authorId}
        onSubmit={authorId ? handleUpdate : handleCreate}
        onCancel={cancelEdit}
      />

      <div className="space-y-3">
        {authors.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground text-sm">No authors yet. Create one above!</p>
            </CardContent>
          </Card>
        ) : (
          authors.map((author) => (
            <AuthorCard
              key={author.id}
              author={author}
              isEditing={authorId === author.id}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>

      <Button variant="outline" onClick={handleRefresh} className="w-full bg-transparent" disabled={isRefreshing}>
        <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
        {isRefreshing ? "Refreshing..." : "Refresh Authors"}
      </Button>
    </div>
  )
}
