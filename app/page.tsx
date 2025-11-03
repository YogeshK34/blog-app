"use client";
import { useEffect, useState } from "react";

type Blogs = {
  title: string;
  context: string;
  publishedAt: number;
  authorId: number;
};

export default function Home() {
  const [blogs, setBlogs] = useState<Blogs[]>([]);

  useEffect(() => {
    const fetchBlogs = async () => {
      const res = await fetch("/api/blogs");
      const data = await res.json();
      setBlogs(data.blogs);
    };
    fetchBlogs();
  }, []);



  return (
    <div>
      {blogs.map((b) => (
        <div key={b.title}>
          <h2>{b.title}</h2>
          <p>{b.context}</p>
          <p>{b.authorId}</p>
          <p>{b.publishedAt}</p>
        </div>
      ))}
      {/* <button onClick={}>Refresh Blogs</button> */}
    </div>
  );
}
