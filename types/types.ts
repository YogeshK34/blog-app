export interface Authors {
  id: number
  name: string
  email: string
  createdAt: string
  username: string
  profileUrl: string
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
