"use client"

import type React from "react"

import useSWR from "swr"
import { useState } from "react"
import type { Blogs } from "@/types/types"
import * as api from "@/lib/api"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function useBlogs() {
  const [title, setTitle] = useState("")
  const [context, setContext] = useState("")
  const [blogId, setBlogId] = useState<number | null>(null)
  const [selectedAuthorId, setSelectedAuthorId] = useState<number | null>(null)
  const [creatingBlog, setCreatingBlog] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const { data, error, mutate } = useSWR<{ blogs: Blogs[] }>("/api/blogs", fetcher)

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedAuthorId) {
      alert("No user selected to associate this blog with, selecting an Author is a necessary step")
      return
    }
    await api.createBlog(selectedAuthorId, title, context)
    setTitle("")
    setContext("")
    setSelectedAuthorId(null)
    setCreatingBlog(false)
    mutate()
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!blogId) {
      alert("Select a blog to edit, Blog not selected")
      return
    }
    await api.updateBlog(blogId, title, context)
    setTitle("")
    setContext("")
    setBlogId(null)
    setCreatingBlog(false)
    mutate()
  }

  const handleEdit = (blog: Blogs) => {
    setBlogId(blog.id)
    setTitle(blog.title)
    setContext(blog.context)
    setCreatingBlog(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this blog?")) return
    await api.deleteBlog(id)
    mutate()
  }

  const handleRefresh = async () => {
    setIsLoading(true)
    await mutate()
    setIsLoading(false)
  }

  const toggleForm = () => {
    setCreatingBlog(!creatingBlog)
    if (!creatingBlog) {
      setBlogId(null)
      setTitle("")
      setContext("")
      setSelectedAuthorId(null)
    }
  }

  const cancelEdit = () => {
    setCreatingBlog(false)
    setTitle("")
    setContext("")
    setSelectedAuthorId(null)
    setBlogId(null)
  }

  return {
    blogs: data?.blogs || [],
    isLoading: !data && !error,
    isRefreshing: isLoading,
    error,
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
  }
}
