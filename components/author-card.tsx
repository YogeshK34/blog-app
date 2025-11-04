"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Pencil, Trash2 } from "lucide-react"
import type { Authors } from "@/types/types"

interface AuthorCardProps {
  author: Authors
  isEditing: boolean
  onEdit: (author: Authors) => void
  onDelete: (id: number) => void
}

export function AuthorCard({ author, isEditing, onEdit, onDelete }: AuthorCardProps) {
  return (
    <Card className={`hover:border-primary/50 transition-colors ${isEditing ? "border-primary" : ""}`}>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate">{author.name}</h3>
            <p className="text-sm text-muted-foreground truncate">{author.email}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Created: {new Date(author.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div className="flex gap-1">
            <Button size="icon" variant="ghost" onClick={() => onEdit(author)} className="h-8 w-8">
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onDelete(author.id)}
              className="h-8 w-8 text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
