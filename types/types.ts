// type definitions for Blogs and Authors 
type Author = {
    id: number;
    name: string;
    email: string;
    createdAt: number;
}

type Blog = {
    id: number;
    title: string;
    context: string;
    publishedAt: number;
    authorId: number;
    author: Authors
}

// fetch the Authors with their blogs, efficient for separate Authors page
type AuthorWithBlogs = {
    id: number;
    name: string;
    email: string;
    createdAt: number;
    blog: Blog[]
}

export type Blogs = Blog;
export type Authors = Author;