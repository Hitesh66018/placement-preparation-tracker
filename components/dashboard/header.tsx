"use client"

import type React from "react"

import { useEffect, useState, useRef } from "react"
import { store } from "@/lib/store"
import { MobileNav } from "./mobile-nav"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Bell, Camera } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"

export function Header() {
  const [userName, setUserName] = useState("Student")
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const user = store.getUser()
    if (user?.name) {
      setUserName(user.name)
    }
    if (user?.profileImage) {
      setProfileImage(user.profileImage)
    }
  }, [])

  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const base64 = reader.result as string
        setProfileImage(base64)
        const user = store.getUser()
        if (user) {
          store.setUser({ ...user, profileImage: base64 })
        }
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
      <div className="h-full px-4 lg:px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <MobileNav />
          <div>
            <h1 className="text-lg font-semibold text-foreground">Welcome back, {userName.split(" ")[0]}!</h1>
            <p className="text-sm text-muted-foreground hidden sm:block">Let's continue your preparation journey</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full" />
          </Button>
          <div className="relative group">
            <Avatar className="w-9 h-9 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              {profileImage && <AvatarImage src={profileImage || "/placeholder.svg"} alt={userName} />}
              <AvatarFallback className="bg-primary text-primary-foreground text-sm">{initials}</AvatarFallback>
            </Avatar>
            <div
              className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera className="w-4 h-4 text-white" />
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </div>
        </div>
      </div>
    </header>
  )
}
