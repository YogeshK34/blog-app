"use client";
import { Authors } from "@/types/types";
import { useEffect, useState } from "react"
import { toast } from "sonner";

export default function Profile() {
    const [editUsername, setEditUsername] = useState<string>("");
    const [editName, setEditName] = useState<string>("");
    const [editProfileUrl, setEditProfileUrl] = useState<string>("");
    const [editEmail, setEditEmail] = useState<string>("");
    const [isEditing, setIsEditing] = useState<boolean>(false);
    const [authorId, setAuthorId] = useState<number | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [authors, setAuthors] = useState<Authors[]>([]);


      // ✅ Fetch all authors on mount
  useEffect(() => {
    const fetchAuthors = async () => {
      try {
        const res = await fetch("/api/author");
        const data = await res.json();
        setAuthors(data.author);
      } catch (error) {
        console.error("Failed to fetch authors:", error);
      }
    };
    fetchAuthors();
  }, []);

    // pre-fill the data 
    const handleAuthorProfile = async(author: Authors) => {
        setAuthorId(author.id)
        setEditUsername(author.username);
        setEditName(author.name);
        setEditProfileUrl(author.profileUrl);
        setEditEmail(author.email);
        setIsEditing(true);
    };

    // edit Author profile 
    const editAuthorProfile = async(e: React.FormEvent) => {
        e.preventDefault();

        if(!authorId) {
            toast.error("No author selected, please select an Author!")
        };

        try {

        setLoading(true);

            const res = await fetch(`/api/author/${authorId}`, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    name : editName,
                    email: editEmail,
                    username: editUsername
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                toast.error(data.error || "Failed to update author!");
            }

            const data = await res.json();
            toast.success(data.message || "Author updated sucessfully!");
            setIsEditing(false);        // set the editing state as false 

            /* eslint-disable */
        } catch (error: any) {
            console.error("Error updating author: ",error);
            toast.error(error.error || "Something went wrong!")
        } finally {
            setLoading(false);
        }
    };
    
  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-semibold mb-6 text-center">
        Author Profiles
      </h1>

      {/* List of authors */}
      <div className="space-y-4 mb-8">
        {authors.map((author) => (
          <div
            key={author.id}
            className="p-4 border rounded-lg flex justify-between items-center"
          >
            <div>
              <p className="font-medium">{author.name}</p>
              <p className="text-gray-600">@{author.username}</p>
            </div>
            <button
              onClick={() => handleAuthorProfile(author)}
              className="bg-gray-700 text-white px-4 py-2 rounded hover:bg-gray-800"
            >
              Edit Profile
            </button>
          </div>
        ))}
      </div>

      {/* Edit Form */}
      {isEditing && (
        <form
          onSubmit={editAuthorProfile}
          className="p-6 border rounded-lg bg-gray-50 shadow-sm"
        >
          <h2 className="text-xl font-medium mb-4 text-center">
            Edit Author Profile
          </h2>

          <div className="space-y-4">
            <input
              type="text"
              value={editUsername}
              onChange={(e) => setEditUsername(e.target.value)}
              placeholder="Username"
              className="w-full p-2 border rounded"
            />
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Full name"
              className="w-full p-2 border rounded"
            />
            <input
              type="text"
              value={editProfileUrl}
              onChange={(e) => setEditProfileUrl(e.target.value)}
              placeholder="Profile Image URL"
              className="w-full p-2 border rounded"
            />

            <div className="flex justify-between">
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}