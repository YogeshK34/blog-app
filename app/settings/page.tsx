"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import type { Authors } from "@/types/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import {
  RefreshCw,
  BookOpen,
  LogOut,
  SettingsIcon,
  User,
  FileText,
  Plus,
  Lock,
  Shield,
  AlertTriangle,
  Trash2,
} from "lucide-react"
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

/*eslint-disable */
export default function Settings() {
  const router = useRouter()

  const [currentUser, setCurrentUser] = useState<Authors | null>(null)
  const [isChangingPassword, setIsChangingPassword] = useState(false)

  // Password form states
  const [currentPassword, setCurrentPassword] = useState<string>("")
  const [newPassword, setNewPassword] = useState<string>("")
  const [confirmPassword, setConfirmPassword] = useState<string>("")

  // Blog count
  const [blogCount, setBlogCount] = useState<number>(0)

  // Danger zone dialog states
  const [showDeleteBlogsDialog, setShowDeleteBlogsDialog] = useState(false)
  const [showDeleteAccountDialog, setShowDeleteAccountDialog] = useState(false)
  const [isDeletingBlogs, setIsDeletingBlogs] = useState(false)
  const [isDeletingAccount, setIsDeletingAccount] = useState(false)
  const [deleteConfirmPassword, setDeleteConfirmPassword] = useState("")


  // Check authentication
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/me", {
          credentials: "include",
        })

        if (!res.ok) {
          toast.error("Please log in to access settings")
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
    } catch (error) {
      toast.error("Logout failed")
    }
  }

  // Handle password change
  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match")
      return
    }

    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters long")
      return
    }

    setIsChangingPassword(true)

    try {
      const res = await fetch(`/api/author/${currentUser?.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      })

      // Simulate API call for now
      await new Promise((resolve) => setTimeout(resolve, 1000))

      toast.success("Password updated successfully")
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
    } catch (error) {
      console.error("Error changing password:", error)
      toast.error("Failed to change password")
    } finally {
      setIsChangingPassword(false)
    }
  }

  // Delete all blogs handler
  const handleDeleteAllBlogs = async () => {
    setIsDeletingBlogs(true)

    try {
      // Fetch all user's blogs
      const blogsRes = await fetch("/api/blogs", { credentials: "include" })
      if (!blogsRes.ok) throw new Error("Failed to fetch blogs")

      const blogsData = await blogsRes.json()
      const userBlogs = blogsData.blogs.filter((blog: { authorId: number }) => blog.authorId === currentUser?.id)

      // Delete each blog
      const deletePromises = userBlogs.map((blog: { id: number }) =>
        fetch(`/api/blogs/${blog.id}`, {
          method: "DELETE",
          credentials: "include",
        }),
      )

      await Promise.all(deletePromises)

      toast.success(`Successfully deleted ${userBlogs.length} blog(s)`)
      setBlogCount(0)
      setShowDeleteBlogsDialog(false)
    } catch (error) {
      console.error("Error deleting blogs:", error)
      toast.error("Failed to delete all blogs")
    } finally {
      setIsDeletingBlogs(false)
    }
  }

  // Delete account handler (placeholder)
  const handleDeleteAccount = async () => {
    if (deleteConfirmPassword !== currentUser?.email) {
      toast.error("Email confirmation does not match")
      return
    }

    setIsDeletingAccount(true)

    try {
      // TODO: Implement account deletion API endpoint
      const res = await fetch(`/api/author/${currentUser?.id}`, {
        method: "DELETE",
        credentials: "include",
      })

      if(!res.ok) {
        toast.error("Failed to delete account!")
      }

      toast.success("Account deleted successfully!");
      setShowDeleteAccountDialog(false)

      // Log out and redirect after a short delay
      setTimeout(() => {
        // handleLogout()
        router.push("/register")
      }, 1500);
    } catch (error) {
      console.error("Error deleting account:", error)
      toast.error("Failed to delete account")
    } finally {
      setIsDeletingAccount(false)
      setDeleteConfirmPassword("")
    }
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <RefreshCw className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading settings...</span>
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
                  <SidebarMenuButton tooltip="Profile Settings" onClick={() => router.push("/profile")}>
                    <User className="h-4 w-4" />
                    <span>Profile</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Application Settings" isActive>
                    <SettingsIcon className="h-4 w-4" />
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
              <SettingsIcon className="h-5 w-5 text-primary" />
              <h1 className="text-lg font-semibold">Settings</h1>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">Welcome, {currentUser.name}!</span>
              <ThemeToggle />
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 overflow-auto p-4 md:p-6">
            <div className="mx-auto max-w-4xl space-y-8">
              {/* Page Title */}
              <div className="space-y-2">
                <h2 className="text-3xl font-bold leading-tight tracking-tight text-balance">Account Settings</h2>
                <p className="text-base text-muted-foreground leading-relaxed">
                  Manage your account security and preferences
                </p>
              </div>

              {/* Security Section */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" />
                    <CardTitle>Security</CardTitle>
                  </div>
                  <CardDescription>Manage your password and account security</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handlePasswordChange} className="space-y-6">
                    {/* Current Password */}
                    <div className="space-y-2">
                      <Label htmlFor="current-password" className="flex items-center gap-2">
                        <Lock className="h-4 w-4 text-muted-foreground" />
                        Current Password
                      </Label>
                      <Input
                        id="current-password"
                        type="password"
                        placeholder="Enter your current password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                        className="h-10"
                      />
                    </div>

                    <Separator />

                    {/* New Password */}
                    <div className="space-y-2">
                      <Label htmlFor="new-password" className="flex items-center gap-2">
                        <Lock className="h-4 w-4 text-muted-foreground" />
                        New Password
                      </Label>
                      <Input
                        id="new-password"
                        type="password"
                        placeholder="Enter your new password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        className="h-10"
                      />
                      <p className="text-xs text-muted-foreground">Password must be at least 8 characters long</p>
                    </div>

                    {/* Confirm New Password */}
                    <div className="space-y-2">
                      <Label htmlFor="confirm-password" className="flex items-center gap-2">
                        <Lock className="h-4 w-4 text-muted-foreground" />
                        Confirm New Password
                      </Label>
                      <Input
                        id="confirm-password"
                        type="password"
                        placeholder="Confirm your new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        className="h-10"
                      />
                    </div>

                    {/* Submit Button */}
                    <Button type="submit" disabled={isChangingPassword} className="w-full sm:w-auto">
                      {isChangingPassword ? (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          Updating Password...
                        </>
                      ) : (
                        "Update Password"
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Account Information */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <User className="h-5 w-5 text-primary" />
                    <CardTitle>Account Information</CardTitle>
                  </div>
                  <CardDescription>Your current account details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Full Name</Label>
                      <p className="text-sm font-medium">{currentUser.name}</p>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Username</Label>
                      <p className="text-sm font-medium">@{currentUser.username}</p>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Email Address</Label>
                      <p className="text-sm font-medium">{currentUser.email}</p>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Member Since</Label>
                      <p className="text-sm font-medium">
                        {new Date(currentUser.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-start gap-3 rounded-lg border border-border p-4 bg-muted/30">
                    <AlertTriangle className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Need to update your information?</p>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Visit your profile page to edit your name, username, email, and bio.
                      </p>
                      <Button variant="link" className="h-auto p-0 text-sm" onClick={() => router.push("/profile")}>
                        Go to Profile Settings →
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Danger Zone Section */}
              <Card className="border-destructive/50">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                    <CardTitle className="text-destructive">Danger Zone</CardTitle>
                  </div>
                  <CardDescription>Irreversible actions that permanently affect your account</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Delete All Blogs */}
                  <div className="flex items-center justify-between rounded-lg border border-destructive/30 p-4 bg-destructive/5">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Delete All Blogs</p>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Permanently delete all {blogCount} blog post{blogCount !== 1 ? "s" : ""} from your account. This
                        action cannot be undone.
                      </p>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setShowDeleteBlogsDialog(true)}
                      disabled={blogCount === 0}
                      className="flex-shrink-0"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete Blogs
                    </Button>
                  </div>

                  {/* Delete Account */}
                  <div className="flex items-center justify-between rounded-lg border border-destructive/30 p-4 bg-destructive/5">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Delete Account</p>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Permanently delete your account and all associated data. This action cannot be undone.
                      </p>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setShowDeleteAccountDialog(true)}
                      className="flex-shrink-0"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete Account
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </main>
        </SidebarInset>
      </div>

      {/* Delete Blogs Dialog */}
      <AlertDialog open={showDeleteBlogsDialog} onOpenChange={setShowDeleteBlogsDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete All Blogs
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>
                You are about to permanently delete <strong>{blogCount}</strong> blog post
                {blogCount !== 1 ? "s" : ""}.
              </p>
              <p className="text-destructive font-medium">This action cannot be undone.</p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeletingBlogs}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAllBlogs}
              disabled={isDeletingBlogs}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeletingBlogs ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete All Blogs
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Account Dialog */}
      <AlertDialog open={showDeleteAccountDialog} onOpenChange={setShowDeleteAccountDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Account
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <p>This will permanently delete your account and all associated data including:</p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Your profile and personal information</li>
                <li>
                  All {blogCount} blog post{blogCount !== 1 ? "s" : ""}
                </li>
                <li>Account settings and preferences</li>
              </ul>
              <p className="text-destructive font-medium">This action cannot be undone.</p>
              <div className="pt-2">
                <Label htmlFor="confirm-email" className="text-sm">
                  Type <strong>{currentUser?.email}</strong> to confirm
                </Label>
                <Input
                  id="confirm-email"
                  type="text"
                  placeholder="Enter your email"
                  value={deleteConfirmPassword}
                  onChange={(e) => setDeleteConfirmPassword(e.target.value)}
                  className="mt-2"
                />
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={isDeletingAccount}
              onClick={() => {
                setDeleteConfirmPassword("")
                setShowDeleteAccountDialog(false)
              }}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAccount}
              disabled={isDeletingAccount || deleteConfirmPassword !== currentUser?.email}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeletingAccount ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete My Account
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SidebarProvider>
  )
}
