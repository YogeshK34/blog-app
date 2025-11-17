"use client"

import type React from "react"
import { useEffect, useState, useRef } from "react"
import { useRouter } from 'next/navigation'
import type { Authors } from "@/types/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { RefreshCw, BookOpen, LogOut, Settings, User, FileText, Mail, AtSign, Calendar, Pencil, X, Plus, Camera, Github, Twitter, Linkedin, Globe } from 'lucide-react'
import { toast } from "sonner"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/animate-ui/components/radix/sidebar"
import ThemeToggle from "@/components/theme-toggle"
import Image from "next/image"

export default function Profile() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [currentUser, setCurrentUser] = useState<Authors | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploadingImage, setIsUploadingImage] = useState(false)

  const [isViewingImage, setIsViewingImage] = useState(false)
  const [isPreviewingNewImage, setIsPreviewingNewImage] = useState(false)
  const [newImagePreview, setNewImagePreview] = useState<string | null>(null)

  const [currentPage, setCurrentPage] = useState(1)
  const totalPages = 2

  // Form states
  const [name, setName] = useState<string>("")
  const [email, setEmail] = useState<string>("")
  const [username, setUsername] = useState<string>("")
  const [bio, setBio] = useState<string>("")
  const [profileUrl, setProfileUrl] = useState<string | null>(null)

  const [github, setGithub] = useState<string>("")
  const [twitter, setTwitter] = useState<string>("")
  const [linkedin, setLinkedin] = useState<string>("")
  const [portfolio, setPortfolio] = useState<string>("")

  // Blog count
  const [blogCount, setBlogCount] = useState<number>(0)

  // Check authentication
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/me", {
          credentials: "include",
        })

        if (!res.ok) {
          toast.error("Please log in to view your profile")
          router.push("/login")
          return
        }

        const data = await res.json()
        setCurrentUser(data.author)

        // Fetch blog count
        const blogsRes = await fetch("/api/blogs", { credentials: "include" })
        if (blogsRes.ok) {
          const blogsData = await blogsRes.json()
          const userBlogs = blogsData.blogs.filter((blog: { authorId: number }) => blog.authorId === data.author.id)
          setBlogCount(userBlogs.length)
        }
      } catch (error) {
        console.error("Auth check failed:", error)
        toast.error("Authentication failed")
        router.push("/login")
      }
    }

    checkAuth()
  }, [router])

  // Populate form when user data loads
  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || "")
      setEmail(currentUser.email || "")
      setUsername(currentUser.username || "")
      setBio(currentUser.bio || "")
      setProfileUrl(currentUser.profileUrl || null)
      setGithub(currentUser.github || "")
      setTwitter(currentUser.twitter || "")
      setLinkedin(currentUser.linkedin || "")
      setPortfolio(currentUser.portfolio || "")
    }
  }, [currentUser])

  // Handle logout
  const handleLogout = async () => {
    try {
      const res = await fetch("/api/logout", {
        method: "POST",
        credentials: "include",
      })

      if (res.ok) {
        toast.success("Logged out successfully")
        router.push("/login")
      }
      /*eslint-disable */
    } catch (error: any) {
      toast.error("Logout failed")
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file")
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should be less than 5MB")
      return
    }

    const reader = new FileReader()
    reader.onloadend = () => {
      const base64String = reader.result as string
      setNewImagePreview(base64String)
      setIsPreviewingNewImage(true)
    }
    reader.readAsDataURL(file)

    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleConfirmNewImage = async () => {
    if (!newImagePreview || !currentUser?.id) return

    setIsUploadingImage(true)
    setIsPreviewingNewImage(false)

    try {
      const res = await fetch(`/api/author/${currentUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name,
          email,
          username,
          bio,
          profileUrl: newImagePreview,
          github,
          twitter,
          linkedin,
          portfolio,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Failed to upload image")
      }

      setProfileUrl(newImagePreview)
      toast.success("Profile picture updated successfully")

      const userRes = await fetch("/api/me", { credentials: "include" })
      const userData = await userRes.json()
      setCurrentUser(userData.author)
    } catch (error) {
      console.error("Error uploading image:", error)
      toast.error("Failed to upload image")
    } finally {
      setIsUploadingImage(false)
      setNewImagePreview(null)
    }
  }

  const handleCancelNewImage = () => {
    setNewImagePreview(null)
    setIsPreviewingNewImage(false)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      const res = await fetch(`/api/author/${currentUser?.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name,
          email,
          username,
          bio,
          profileUrl,
          github: extractUsername(github),
          twitter: extractUsername(twitter),
          linkedin: extractUsername(linkedin),
          portfolio,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Failed to save profile")
      }

      toast.success("Profile updated successfully")
      const userRes = await fetch("/api/me", { credentials: "include" })
      const userData = await userRes.json()
      setCurrentUser(userData.author)
    } catch (error) {
      console.error("Error saving profile:", error)
      toast.error("Failed to save profile")
    } finally {
      setIsSaving(false)
      setIsEditing(false)
    }
  }

  const handleCancel = () => {
    setIsEditing(false)
    setName(currentUser?.name || "")
    setEmail(currentUser?.email || "")
    setUsername(currentUser?.username || "")
    setBio(currentUser?.bio || "")
    setProfileUrl(currentUser?.profileUrl || null)
    setGithub(currentUser?.github || "")
    setTwitter(currentUser?.twitter || "")
    setLinkedin(currentUser?.linkedin || "")
    setPortfolio(currentUser?.portfolio || "")
  }

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1)
    }
  }

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1)
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  // helper functions for better user profile display 
  const extractUsername = (input: string | null | undefined): string => {
    // will check if input is provided or if provided that returns an empty string 
    if(!input || input?.trim() === '') {
      return '';
    }

    // store the trimmed (whitespaced removed) input in a variable
    const trimmed = input.trim();

    // remove protocol (http or https) if present 
    let cleaned = trimmed.replace(/^https?:\/\//,'');
    
    // remove www if present 
    cleaned = trimmed.replace(/^www\./,'');

    // extract the username based on platforms 
    // 1. GitHub: github.com/username or just username
    if(cleaned.includes('github.com/')) {

      // check for trailing slashes first
      cleaned = cleaned.replace(/\/+$/,'');
      
      const parts = cleaned.split('/');
      return parts[parts.length - 1] || '';
    }

    // 2. Twitter || X: twitter.com/username || x.com/username or just @username || username
    if(cleaned.includes('x.com/') || ('twitter.com/')) {

      // check for trailing slashes 
      cleaned = cleaned.replace(/\/+$/,'');

      const parts = cleaned.split('/');
      return parts[parts.length - 1]?.replace('@', '') || '';
    };

    // 3. LinkedIn : linkedin.com/in/username or just username
    if(cleaned.includes('linkedin.com/in/')) {

       // check for trailing slashes 
      cleaned = cleaned.replace(/\/+$/,'');

      const parts = cleaned.split('linkedin.com/in/');
      return parts[1] || '';
    }

    // 4. Portfolio: 
    if(cleaned.includes('/')) {
      const parts = cleaned.split('/');
      return parts[parts.length - 1] || '';
    };

    // remove @ symbol is present (for X || Twitter handles)
    return cleaned.replace('@', '');
  };


  // function to build full URL from username 
  const buildSocialUrl = (username: string | null | undefined, platform: 'github' | 'twitter' | 'linkedin' | 'portfolio'):string | null => {

    // if username is not provided, return emtpy string  OR
    // after trimming username is emtpy string return emtpy string
    if(!username || username.trim() === '') {
      return '';
    };


    const trimmed = username.trim();

    // we'll be using the swtich syntax as we have multiple cases 
    switch (platform) {
      case "github": 
      return `https://github.com/${trimmed}`;
      case "twitter":
        return `https://x.com/${trimmed.replace('@', '')}`;
      case "linkedin":
        return `https://linkedin.com/in/${trimmed}`
      case "portfolio":
        // if it looks like a URL, use as it as otherwisde add https://
        if(trimmed.includes('.')) {
          return trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
        }
        return null;
      default: 
      return null;
    }
  };


// Function to display username in a user-friendly format
const formatUsername = (username: string | null | undefined, platform: 'github' | 'twitter' | 'linkedin' | 'portfolio'): string => {
  if (!username || username.trim() === '') return '';
  
  const trimmed = username.trim();
  
  switch (platform) {
    case 'github':
      return trimmed;
    case 'twitter':
      return `@${trimmed.replace('@', '')}`;
    case 'linkedin':
      return trimmed;
    case 'portfolio':
      return trimmed;
    default:
      return trimmed;
  }
};

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <RefreshCw className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading profile...</span>
        </div>
      </div>
    )
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar variant="sidebar" collapsible="icon">
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarTrigger className="w-full h-full flex items-center justify-between px-2 py-2 hover:bg-accent transition-all">
                  <BookOpen className="h-5 w-5 text-primary" />
                </SidebarTrigger>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Navigation</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Dashboard" onClick={() => router.push("/")}>
                    <BookOpen className="h-4 w-4" />
                    <span>Dashboard</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="All Blogs" onClick={() => router.push("/")}>
                    <FileText className="h-4 w-4" />
                    <span>All Blogs</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Create New Blog" onClick={() => router.push("/")}>
                    <Plus className="h-4 w-4" />
                    <span>Create New</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>Account</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Profile Settings" isActive>
                    <User className="h-4 w-4" />
                    <span>Profile</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Application Settings" onClick={() => router.push("/settings")}>
                    <Settings className="h-4 w-4" />
                    <span>Settings</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>Statistics</SidebarGroupLabel>
              <div className="px-3 py-2 space-y-2 group-data-[collapsible=icon]:hidden">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Blogs Published</span>
                  <span className="text-sm font-semibold text-foreground">{blogCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Member Since</span>
                  <span className="text-sm font-semibold text-foreground">
                    {new Date(currentUser.createdAt).getFullYear()}
                  </span>
                </div>
              </div>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={handleLogout} tooltip="Logout from account">
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>

          <SidebarRail />
        </Sidebar>

        <SidebarInset>
          {/* Header */}
          <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-background px-4">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              <h1 className="text-lg font-semibold">
                {currentPage === 1 ? "Profile Settings" : "Statistics & Social Links"}
              </h1>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">Welcome, {currentUser.name}!</span>
              <ThemeToggle />
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 overflow-auto p-4 md:p-6">
            <div className="mx-auto max-w-4xl space-y-6">
              {currentPage === 1 ? (
                <>
                  {/* PAGE 1: Profile Information */}
                  {/* Profile Header Card */}
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                        {/* Profile Picture */}
                        <div className="relative">
                          <Avatar
                            className="h-24 w-24 border-2 border-border cursor-pointer hover:opacity-80 transition-opacity"
                            onClick={() => !isEditing && profileUrl && setIsViewingImage(true)}
                          >
                            <AvatarImage src={profileUrl || undefined} alt={currentUser.name} />
                            <AvatarFallback className="text-2xl font-semibold">
                              {getInitials(currentUser.name)}
                            </AvatarFallback>
                          </Avatar>

                          {isEditing && (
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              disabled={isUploadingImage}
                              className="absolute bottom-0 right-0 p-2 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors disabled:opacity-50"
                            >
                              {isUploadingImage ? (
                                <RefreshCw className="h-4 w-4 animate-spin" />
                              ) : (
                                <Camera className="h-4 w-4" />
                              )}
                            </button>
                          )}

                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </div>

                        {/* User Info */}
                        <div className="flex-1 space-y-1">
                          <h2 className="text-2xl font-bold text-balance">{currentUser.name}</h2>
                          <p className="text-muted-foreground">@{currentUser.username}</p>
                          <div className="flex flex-wrap items-center gap-4 pt-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="h-4 w-4" />
                              <span>Member since {formatDate(currentUser.createdAt)}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <FileText className="h-4 w-4" />
                              <span>
                                {blogCount} {blogCount === 1 ? "blog" : "blogs"} published
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Edit Button */}
                        {!isEditing && (
                          <Button onClick={() => setIsEditing(true)} className="gap-2">
                            <Pencil className="h-4 w-4" />
                            Edit Profile
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Profile Details */}
                  {isEditing ? (
                    // Edit Mode
                    <form onSubmit={handleSave}>
                      <Card>
                        <CardHeader>
                          <CardTitle>Edit Profile Information</CardTitle>
                          <CardDescription>Update your personal information and profile details</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                          {/* Name */}
                          <div className="space-y-2">
                            <Label htmlFor="name" className="flex items-center gap-2">
                              <User className="h-4 w-4 text-muted-foreground" />
                              Full Name
                            </Label>
                            <Input
                              id="name"
                              type="text"
                              placeholder="Enter your name"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              required
                            />
                          </div>

                          {/* Username */}
                          <div className="space-y-2">
                            <Label htmlFor="username" className="flex items-center gap-2">
                              <AtSign className="h-4 w-4 text-muted-foreground" />
                              Username
                            </Label>
                            <Input
                              id="username"
                              type="text"
                              placeholder="Enter your username"
                              value={username}
                              onChange={(e) => setUsername(e.target.value)}
                              required
                            />
                          </div>

                          {/* Email */}
                          <div className="space-y-2">
                            <Label htmlFor="email" className="flex items-center gap-2">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                              Email Address
                            </Label>
                            <Input
                              id="email"
                              type="email"
                              placeholder="Enter your email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              required
                            />
                          </div>

                          {/* Bio */}
                          <div className="space-y-2">
                            <Label htmlFor="bio" className="flex items-center gap-2">
                              <FileText className="h-4 w-4 text-muted-foreground" />
                              Bio
                            </Label>
                            <Textarea
                              id="bio"
                              placeholder="Tell us about yourself..."
                              value={bio}
                              onChange={(e) => setBio(e.target.value)}
                              rows={4}
                              className="resize-none"
                            />
                            <p className="text-xs text-muted-foreground">{bio.length}/500 characters</p>
                          </div>

                          <Separator />

                          {/* Action Buttons */}
                          <div className="flex gap-3">
                            <Button type="submit" disabled={isSaving} className="flex-1">
                              {isSaving ? (
                                <>
                                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                  Saving...
                                </>
                              ) : (
                                "Save Changes"
                              )}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={handleCancel}
                              disabled={isSaving}
                              className="flex-1 bg-transparent"
                            >
                              <X className="h-4 w-4 mr-2" />
                              Cancel
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </form>
                  ) : (
                    // View Mode
                    <Card>
                      <CardHeader>
                        <CardTitle>Profile Information</CardTitle>
                        <CardDescription>Your personal information and account details</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Name */}
                        <div className="space-y-1">
                          <Label className="flex items-center gap-2 text-muted-foreground">
                            <User className="h-4 w-4" />
                            Full Name
                          </Label>
                          <p className="text-base font-medium">{currentUser.name}</p>
                        </div>

                        <Separator />

                        {/* Username */}
                        <div className="space-y-1">
                          <Label className="flex items-center gap-2 text-muted-foreground">
                            <AtSign className="h-4 w-4" />
                            Username
                          </Label>
                          <p className="text-base font-medium">@{currentUser.username}</p>
                        </div>

                        <Separator />

                        {/* Email */}
                        <div className="space-y-1">
                          <Label className="flex items-center gap-2 text-muted-foreground">
                            <Mail className="h-4 w-4" />
                            Email Address
                          </Label>
                          <p className="text-base font-medium">{currentUser.email}</p>
                        </div>

                        <Separator />

                        {/* Bio */}
                        <div className="space-y-1">
                          <Label className="flex items-center gap-2 text-muted-foreground">
                            <FileText className="h-4 w-4" />
                            Bio
                          </Label>
                          <p className="text-base italic text-forkeground">
                            {currentUser.bio || <span className="text-muted-foreground italic">No bio added yet</span>}
                          </p>
                        </div>

                        <Separator />

                        {/* Member Since */}
                        <div className="space-y-1">
                          <Label className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            Member Since
                          </Label>
                          <p className="text-base font-medium">{formatDate(currentUser.createdAt)}</p>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </>
              ) : (
                <>
                  {/* PAGE 2: Statistics & Social Links */}
                  {/* Stats Card */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Activity Statistics</CardTitle>
                      <CardDescription>Your contribution to the blog platform</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="flex flex-col items-center p-3 bg-muted/50 rounded-md">
                          <FileText className="h-6 w-6 text-primary mb-1" />
                          <p className="text-xl font-semibold">{blogCount}</p>
                          <p className="text-xs text-muted-foreground">Blogs Published</p>
                        </div>

                        <div className="flex flex-col items-center p-3 bg-muted/50 rounded-md">
                          <Calendar className="h-6 w-6 text-primary mb-1" />
                          <p className="text-xl font-semibold">
                            {Math.floor(
                              (Date.now() - new Date(currentUser.createdAt).getTime()) /
                              (1000 * 60 * 60 * 24)
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground">Days Active</p>
                        </div>

                        <div className="flex flex-col items-center p-3 bg-muted/50 rounded-md">
                          <User className="h-6 w-6 text-primary mb-1" />
                          <p className="text-xl font-semibold">Active</p>
                          <p className="text-xs text-muted-foreground">Account Status</p>
                        </div>
                      </div>
                    </CardContent>

                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Social Links</CardTitle>
                      <CardDescription>Connect your social profiles and portfolio</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {isEditing ? (
                        <form onSubmit={handleSave} className="space-y-4">
                          {/* GitHub */}
                          <div className="space-y-2">
                            <Label htmlFor="github" className="flex items-center gap-2">
                              <Github className="h-4 w-4 text-muted-foreground" />
                              GitHub Username
                            </Label>
                            <Input
                              id="github"
                              type="text"
                              placeholder="YogeshK34"
                              value={github}
                              onChange={(e) => setGithub(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">Enter your GitHub username</p>
                          </div>

                          {/* Twitter/X */}
                          <div className="space-y-2">
                            <Label htmlFor="twitter" className="flex items-center gap-2">
                              <Twitter className="h-4 w-4 text-muted-foreground" />
                              Twitter/X Username
                            </Label>
                            <Input
                              id="twitter"
                              type="text"
                              placeholder="yogeshkhutwad34 or @yogeshkhutwad34"
                              value={twitter}
                              onChange={(e) => setTwitter(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">Enter your Twitter/X username</p>
                          </div>

                          {/* LinkedIn */}
                          <div className="space-y-2">
                            <Label htmlFor="linkedin" className="flex items-center gap-2">
                              <Linkedin className="h-4 w-4 text-muted-foreground" />
                              LinkedIn Username
                            </Label>
                            <Input
                              id="linkedin"
                              type="text"
                              placeholder="yogesh-khutwad-0178b3250"
                              value={linkedin}
                              onChange={(e) => setLinkedin(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">Enter your LinkedIn username</p>
                          </div>

                          {/* Portfolio */}
                          <div className="space-y-2">
                            <Label htmlFor="portfolio" className="flex items-center gap-2">
                              <Globe className="h-4 w-4 text-muted-foreground" />
                              Portfolio/Website
                            </Label>
                            <Input
                              id="portfolio"
                              type="text"
                              placeholder="https://yourwebsite.com"
                              value={portfolio}
                              onChange={(e) => setPortfolio(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">Enter your website URL</p>
                          </div>

                          <Separator />

                          {/* Action Buttons */}
                          <div className="flex gap-3">
                            <Button type="submit" disabled={isSaving} className="flex-1">
                              {isSaving ? (
                                <>
                                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                  Saving...
                                </>
                              ) : (
                                "Save Changes"
                              )}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={handleCancel}
                              disabled={isSaving}
                              className="flex-1 bg-transparent"
                            >
                              <X className="h-4 w-4 mr-2" />
                              Cancel
                            </Button>
                          </div>
                        </form>
                      ) : (
                        <>
                          {/* View Mode */}
                          {/* GitHub */}
                          <div className="space-y-1">
                            <Label className="flex items-center gap-2 text-muted-foreground">
                              <Github className="h-4 w-4" />
                              GitHub
                            </Label>
                            {github ? (
                              <a
                                href={buildSocialUrl(github, 'github') || '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-base font-medium text-primary hover:underline"
                              >
                                {formatUsername(github, 'github')}
                              </a>
                            ) : (
                              <p className="text-base text-muted-foreground italic">Not added</p>
                            )}
                          </div>

                          <Separator />

                          {/* Twitter/X */}
                          <div className="space-y-1">
                            <Label className="flex items-center gap-2 text-muted-foreground">
                              <Twitter className="h-4 w-4" />
                              Twitter/X
                            </Label>
                            {twitter ? (
                              <a
                                href={buildSocialUrl(twitter, 'twitter') || '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-base font-medium text-primary hover:underline"
                              >
                                {formatUsername(twitter, 'twitter')}
                              </a>
                            ) : (
                              <p className="text-base text-muted-foreground italic">Not added</p>
                            )}
                          </div>

                          <Separator />

                          {/* LinkedIn */}
                          <div className="space-y-1">
                            <Label className="flex items-center gap-2 text-muted-foreground">
                              <Linkedin className="h-4 w-4" />
                              LinkedIn
                            </Label>
                            {linkedin ? (
                              <a
                                href={buildSocialUrl(linkedin, 'linkedin') || '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-base font-medium text-primary hover:underline"
                              >
                                {formatUsername(linkedin, 'linkedin')}
                              </a>
                            ) : (
                              <p className="text-base text-muted-foreground italic">Not added</p>
                            )}
                          </div>

                          <Separator />

                          {/* Portfolio */}
                          <div className="space-y-1">
                            <Label className="flex items-center gap-2 text-muted-foreground">
                              <Globe className="h-4 w-4" />
                              Portfolio/Website
                            </Label>
                            {portfolio ? (
                              <a
                                href={buildSocialUrl(portfolio, 'portfolio') || '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-base font-medium text-primary hover:underline"
                              >
                                {portfolio}
                              </a>
                            ) : (
                              <p className="text-base text-muted-foreground italic">Not added</p>
                            )}
                          </div>

                          {!isEditing && (
                            <>
                              <Separator />
                              <Button onClick={() => setIsEditing(true)} className="w-full gap-2">
                                <Pencil className="h-4 w-4" />
                                Edit Social Links
                              </Button>
                            </>
                          )}
                        </>
                      )}
                    </CardContent>
                  </Card>
                </>
              )}

              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault()
                        handlePreviousPage()
                      }}
                      aria-disabled={currentPage === 1}
                      className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>

                  {/* Page number buttons */}
                  {Array.from({ length: totalPages }).map((_, index) => (
                    <PaginationItem key={index + 1}>
                      <PaginationLink
                        href="#"
                        onClick={(e) => {
                          e.preventDefault()
                          setCurrentPage(index + 1)
                        }}
                        isActive={currentPage === index + 1}
                      >
                        {index + 1}
                      </PaginationLink>
                    </PaginationItem>
                  ))}

                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={(e) => {
                        e.preventDefault()
                        handleNextPage()
                      }}
                      aria-disabled={currentPage === totalPages}
                      className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          </main>
        </SidebarInset>
      </div>

      <Dialog open={isViewingImage} onOpenChange={setIsViewingImage}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Profile Picture</DialogTitle>
            <DialogDescription>{currentUser?.name}</DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-center p-4">
            <Image
              src={profileUrl! || "/placeholder.svg"}
              alt={currentUser?.name}
              className="max-h-[60vh] max-w-full rounded-lg object-contain"
              height={500}
              width={500}
            />
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isPreviewingNewImage} onOpenChange={setIsPreviewingNewImage}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Preview New Profile Picture</DialogTitle>
            <DialogDescription>Review your new profile picture before saving</DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-center p-4">
            {newImagePreview ? (
              <Image
                src={newImagePreview || "/placeholder.svg"}
                alt="New profile preview"
                className="max-h-[60vh] max-w-full rounded-lg object-contain"
                height={500}
                width={500}
              />
            ) : (
              <div className="text-sm text-muted-foreground">No preview available</div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCancelNewImage}>
              Cancel
            </Button>
            <Button onClick={handleConfirmNewImage} disabled={isUploadingImage}>
              {isUploadingImage ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Picture"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  )
}
