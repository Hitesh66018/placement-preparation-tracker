"use client"

import { useEffect, useState } from "react"
import { store } from "@/lib/store"
import type { Note, Category } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { FileText, Plus, Trash2, Edit2, Search, Filter } from "lucide-react"

const CATEGORIES: (Category | "General")[] = ["DSA", "OS", "DBMS", "CN", "Aptitude", "Projects", "General"]

const CATEGORY_COLORS: Record<string, string> = {
  DSA: "bg-blue-100 text-blue-700",
  OS: "bg-green-100 text-green-700",
  DBMS: "bg-orange-100 text-orange-700",
  CN: "bg-purple-100 text-purple-700",
  Aptitude: "bg-pink-100 text-pink-700",
  Projects: "bg-cyan-100 text-cyan-700",
  General: "bg-gray-100 text-gray-700",
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([])
  const [filterCategory, setFilterCategory] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingNote, setEditingNote] = useState<Note | null>(null)
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    category: "General" as Category | "General",
  })

  useEffect(() => {
    setNotes(store.getNotes())
  }, [])

  const saveNotes = (updatedNotes: Note[]) => {
    store.setNotes(updatedNotes)
    setNotes(updatedNotes)
  }

  const openNewNote = () => {
    setEditingNote(null)
    setFormData({ title: "", content: "", category: "General" })
    setIsDialogOpen(true)
  }

  const openEditNote = (note: Note) => {
    setEditingNote(note)
    setFormData({
      title: note.title,
      content: note.content,
      category: note.category,
    })
    setIsDialogOpen(true)
  }

  const saveNote = () => {
    if (!formData.title.trim() || !formData.content.trim()) return

    const now = new Date().toISOString()

    if (editingNote) {
      const updatedNotes = notes.map((n) => (n.id === editingNote.id ? { ...n, ...formData, updatedAt: now } : n))
      saveNotes(updatedNotes)
    } else {
      const newNote: Note = {
        id: Date.now().toString(),
        ...formData,
        createdAt: now,
        updatedAt: now,
      }
      saveNotes([newNote, ...notes])
    }

    setIsDialogOpen(false)
    setEditingNote(null)
    setFormData({ title: "", content: "", category: "General" })
  }

  const deleteNote = (id: string) => {
    saveNotes(notes.filter((n) => n.id !== id))
  }

  const filteredNotes = notes.filter((note) => {
    const matchesCategory = filterCategory === "all" || note.category === filterCategory
    const matchesSearch =
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notes</h1>
          <p className="text-muted-foreground">Organize your study notes by category</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNewNote}>
              <Plus className="w-4 h-4 mr-2" />
              New Note
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingNote ? "Edit Note" : "Create New Note"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input
                    placeholder="Note title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value as Category | "General" })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Content</Label>
                <Textarea
                  placeholder="Write your notes here..."
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  rows={10}
                  className="resize-none"
                />
              </div>
              <Button onClick={saveNote} className="w-full">
                {editingNote ? "Update Note" : "Save Note"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Notes Grid */}
      {filteredNotes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredNotes.map((note) => (
            <Card key={note.id} className="flex flex-col hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-base truncate">{note.title}</CardTitle>
                    <div className="flex items-center gap-2 mt-2">
                      <span
                        className={cn("text-xs px-2 py-0.5 rounded-full font-medium", CATEGORY_COLORS[note.category])}
                      >
                        {note.category}
                      </span>
                      <span className="text-xs text-muted-foreground">{formatDate(note.updatedAt)}</span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditNote(note)}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => deleteNote(note.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm text-muted-foreground line-clamp-4 whitespace-pre-wrap">{note.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground mb-4">
                {searchQuery || filterCategory !== "all"
                  ? "No notes match your search"
                  : "No notes yet. Create your first note!"}
              </p>
              {!searchQuery && filterCategory === "all" && (
                <Button onClick={openNewNote}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Note
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
