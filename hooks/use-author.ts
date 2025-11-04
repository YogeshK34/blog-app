"use client"

import type React from "react"

import useSWR from "swr"
import { useState } from "react"
import type { Authors } from "@/types/types"
import * as api from "@/lib/api"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function useAuthors() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [authorId, setAuthorId] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const { data, error, mutate } = useSWR<{ author: Authors[] }>("/api/author", fetcher)

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    await api.createAuthor(name, email)
    setName("")
    setEmail("")
    mutate()
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!authorId) {
      alert("Please select an author to continue editing!")
      return
    }
    await api.updateAuthor(authorId, name, email)
    setName("")
    setEmail("")
    setAuthorId(null)
    mutate()
  }

  const handleEdit = (author: Authors) => {
    setAuthorId(author.id)
    setName(author.name)
    setEmail(author.email)
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this author?")) return
    await api.deleteAuthor(id)
    mutate()
  }

  const handleRefresh = async () => {
    setIsLoading(true)
    await mutate()
    setIsLoading(false)
  }

  const cancelEdit = () => {
    setAuthorId(null)
    setName("")
    setEmail("")
  }

  return {
    authors: data?.author || [],
    isLoading: !data && !error,
    isRefreshing: isLoading,
    error,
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
  }
}
