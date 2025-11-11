"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Authors } from "@/types/types"
import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner";

export default function Profile() {
  // the states would be 
  const [currentUser, setCurrentUser] = useState<Authors | null>(null)
  const router = useRouter();
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [profileUrl, setProfileUrl] = useState<string | null>(null);
  // const [authorId, setAuthorId] = useState<number | null>(null);

  // here we'll be checking the authentication 
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/me", {
          method: "GET", // optional
          credentials: "include"
        });

        if (!res.ok) {
          // Try to parse error message if there is one
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Failed to update author")
        }

        // parse the req body 
        const body = await res.json();

        // if sucessful set the user as the current user
        setCurrentUser(body.author);
      } catch (error) {
        console.error("Error while checking auth in Profile's page: ", error);
        toast.error("Auth checked failed, redirecting you to login!");
        setTimeout(() => {
          router.push("/login");
        }, 2000)
      };
    };

    // cleanup function 
    checkAuth();
  }, [router])

  // effect that stores the currentUser's data 
  useEffect(() => {
    if (currentUser) {
      // /* eslint-disable*/
      setName(currentUser.name || "");
      setEmail(currentUser.email || "");
      setUsername(currentUser.username || "");
      setProfileUrl(currentUser.profileUrl || null);
    }
  }, [currentUser])

  // edit the author's details

  // this function would actually edit the authors
  const editAuthor = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentUser?.id) {
      toast.error("Select the author to delete!")
    }

    try {
      const res = await fetch(`/api/author/${currentUser?.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, email, username, profileUrl })
      });

      // parse the response body 
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to update author")
      };

      toast.success("Author updated successfully");

      const userRes = await fetch("/api/me", { credentials: "include" });
      const userData = await userRes.json();
      setCurrentUser(userData.author);

    } catch (error) {
      console.error("Error while updating the author: ", error);
      toast.error("Error while updating the author!");
      return;
    }
  }


  if (!currentUser) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <RefreshCw className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading...</span>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div>
        <form onSubmit={editAuthor}>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter updated name" />
          <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter updated email" />
          <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Enter updated username" />

          <Button type="submit">Save Changes</Button>
        </form>
      </div>
    </div>
  )
}