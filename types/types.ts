export interface Authors {
  id: number
  name: string
  email: string
  createdAt: string
  username: string
  profileUrl: string
  bio?: string | null
  github?: string
  twitter?: string
  linkedin?: string
  portfolio?: string
}

export interface Blogs {
  id: number
  title: string
  context: string
  publishedAt: string
  authorId: number
  author: Authors
  imageUrl: string
} 


{/**
  export interface Authors {
  id: number
  name: string
  email: string
  username: string
  profileUrl: string | null
  bio?: string | null
  createdAt: string | Date
}

export interface Blogs {
  id: number
  title: string
  context: string
  authorId: number
  author: Authors
  publishedAt: string | Date
  createdAt?: string | Date
}
  
  */}
