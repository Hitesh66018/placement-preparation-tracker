"use client"

import type React from "react"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { store } from "@/lib/store"
import type { User, CustomCourse } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { UserIcon, Clock, Trash2, Save, Palette, Plus, X, BookOpen, Camera } from "lucide-react"

const EMOJI_OPTIONS = ["📚", "🎯", "💡", "🔬", "📊", "🖥️", "🎨", "🔧", "📝", "🌟"]

export default function SettingsPage() {
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const [user, setUser] = useState<User | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    branch: "",
    cgpa: "",
    duration: "",
    dailyHours: 4,
  })
  const [saved, setSaved] = useState(false)
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [customCourses, setCustomCourses] = useState<CustomCourse[]>([])
  const [newCourseName, setNewCourseName] = useState("")
  const [newCourseIcon, setNewCourseIcon] = useState("📚")
  const [newCourseFrequency, setNewCourseFrequency] = useState<CustomCourse["frequency"]>("daily")

  useEffect(() => {
    const storedUser = store.getUser()
    if (storedUser) {
      setUser(storedUser)
      setFormData({
        name: storedUser.name,
        email: storedUser.email,
        branch: storedUser.branch,
        cgpa: storedUser.cgpa,
        duration: storedUser.duration,
        dailyHours: storedUser.dailyHours,
      })
      setCustomCourses(storedUser.customCourses || [])
      setProfileImage(storedUser.profileImage || null)
    }
  }, [])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const base64 = reader.result as string
        setProfileImage(base64)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSave = () => {
    if (user) {
      const updatedUser = { ...user, ...formData, customCourses, profileImage: profileImage || undefined }
      store.setUser(updatedUser)
      setUser(updatedUser)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }
  }

  const addCustomCourse = () => {
    if (newCourseName.trim()) {
      const course: CustomCourse = {
        id: `custom-${Date.now()}`,
        name: newCourseName.trim(),
        icon: newCourseIcon,
        frequency: newCourseFrequency,
      }
      setCustomCourses([...customCourses, course])
      setNewCourseName("")
      setNewCourseIcon("📚")
      setNewCourseFrequency("daily")
    }
  }

  const removeCustomCourse = (id: string) => {
    setCustomCourses(customCourses.filter((c) => c.id !== id))
  }

  const handleClearData = () => {
    if (confirm("Are you sure you want to clear all data? This action cannot be undone.")) {
      localStorage.clear()
      router.push("/")
    }
  }

  const initials =
    formData.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U"

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage your profile and preferences</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Palette className="w-5 h-5 text-primary" />
            Appearance
          </CardTitle>
          <CardDescription>Customize how PrepTrack looks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>Theme</Label>
            <Select value={theme} onValueChange={setTheme}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Select theme" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Light</SelectItem>
                <SelectItem value="dark">Dark</SelectItem>
                <SelectItem value="system">System</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Camera className="w-5 h-5 text-primary" />
            Profile Picture
          </CardTitle>
          <CardDescription>Upload your profile image</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <div className="relative group">
              <Avatar className="w-24 h-24">
                {profileImage && <AvatarImage src={profileImage || "/placeholder.svg"} alt={formData.name} />}
                <AvatarFallback className="bg-primary text-primary-foreground text-2xl">{initials}</AvatarFallback>
              </Avatar>
              <div
                className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="space-y-2">
              <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                <Camera className="w-4 h-4 mr-2" />
                Upload Image
              </Button>
              {profileImage && (
                <Button variant="ghost" size="sm" onClick={() => setProfileImage(null)} className="text-destructive">
                  Remove
                </Button>
              )}
              <p className="text-xs text-muted-foreground">JPG, PNG or GIF. Max 2MB.</p>
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </div>
        </CardContent>
      </Card>

      {/* Profile Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-primary" />
            Profile Information
          </CardTitle>
          <CardDescription>Update your personal details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Branch</Label>
              <Select value={formData.branch} onValueChange={(value) => setFormData({ ...formData, branch: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select branch" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cse">CSE</SelectItem>
                  <SelectItem value="it">IT</SelectItem>
                  <SelectItem value="ece">ECE</SelectItem>
                  <SelectItem value="ee">EE</SelectItem>
                  <SelectItem value="me">ME</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>CGPA</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                max="10"
                value={formData.cgpa}
                onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            Custom Courses
          </CardTitle>
          <CardDescription>Add and manage your custom subjects</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Add new course */}
          <div className="flex flex-wrap gap-2">
            <Select value={newCourseIcon} onValueChange={setNewCourseIcon}>
              <SelectTrigger className="w-16">
                <SelectValue>{newCourseIcon}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {EMOJI_OPTIONS.map((emoji) => (
                  <SelectItem key={emoji} value={emoji}>
                    {emoji}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              placeholder="Course name"
              value={newCourseName}
              onChange={(e) => setNewCourseName(e.target.value)}
              className="flex-1 min-w-[120px]"
            />
            <Select
              value={newCourseFrequency}
              onValueChange={(v) => setNewCourseFrequency(v as CustomCourse["frequency"])}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="alternate">Alternate</SelectItem>
                <SelectItem value="weekdays">Weekdays</SelectItem>
                <SelectItem value="weekends">Weekends</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={addCustomCourse} disabled={!newCourseName.trim()} size="icon">
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          {/* List of custom courses */}
          {customCourses.length > 0 ? (
            <div className="space-y-2">
              {customCourses.map((course) => (
                <div key={course.id} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <span>{course.icon}</span>
                    <span className="font-medium">{course.name}</span>
                    <span className="text-xs text-muted-foreground px-2 py-0.5 bg-background rounded">
                      {course.frequency}
                    </span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => removeCustomCourse(course.id)}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No custom courses added yet</p>
          )}
        </CardContent>
      </Card>

      {/* Study Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            Study Preferences
          </CardTitle>
          <CardDescription>Customize your preparation settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Preparation Duration</Label>
              <Select
                value={formData.duration}
                onValueChange={(value) => setFormData({ ...formData, duration: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 Months</SelectItem>
                  <SelectItem value="6">6 Months</SelectItem>
                  <SelectItem value="9">9 Months</SelectItem>
                  <SelectItem value="12">1 Year</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Daily Study Hours</Label>
              <Input
                type="number"
                min="1"
                max="12"
                value={formData.dailyHours}
                onChange={(e) => setFormData({ ...formData, dailyHours: Number.parseInt(e.target.value) || 4 })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <Button onClick={handleSave} className="w-full sm:w-auto">
        <Save className="w-4 h-4 mr-2" />
        {saved ? "Saved!" : "Save Changes"}
      </Button>

      {/* Danger Zone */}
      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2 text-destructive">
            <Trash2 className="w-5 h-5" />
            Danger Zone
          </CardTitle>
          <CardDescription>Irreversible actions</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={handleClearData}>
            <Trash2 className="w-4 h-4 mr-2" />
            Clear All Data & Logout
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
