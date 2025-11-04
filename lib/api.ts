// Author API functions
export const createAuthor = async (name: string, email: string) => {
  const response = await fetch("/api/author", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email }),
  })
  return response.json()
}

export const updateAuthor = async (id: number, name: string, email: string) => {
  const response = await fetch(`/api/author/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email }),
  })
  return response.json()
}

export const deleteAuthor = async (id: number) => {
  const response = await fetch(`/api/author/${id}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  })
  return response.json()
}

// Blog API functions
export const createBlog = async (authorId: number, title: string, context: string) => {
  const response = await fetch("/api/blogs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ authorId, title, context }),
  })
  return response.json()
}

export const updateBlog = async (id: number, title: string, context: string) => {
  const response = await fetch(`/api/blogs/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, context }),
  })
  return response.json()
}

export const deleteBlog = async (id: number) => {
  const response = await fetch(`/api/blogs/${id}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  })
  return response.json()
}
