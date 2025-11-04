"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { X } from "lucide-react"

interface AuthorFormProps {
  name: string
  setName: (name: string) => void
  email: string
  setEmail: (email: string) => void
  authorId: number | null
  onSubmit: (e: React.FormEvent) => void
  onCancel: () => void
}

export function AuthorForm({ name, setName, email, setEmail, authorId, onSubmit, onCancel }: AuthorFormProps) {
  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="text-lg">{authorId ? "Edit Author" : "Create Author"}</CardTitle>
        <CardDescription>{authorId ? "Update author information" : "Add a new author to your blog"}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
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
            {authorId && (
              <Button type="button" variant="outline" onClick={onCancel}>
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
