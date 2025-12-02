"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { store } from "@/lib/store"
import type { Topic, Category, TopicStatus } from "@/lib/types"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ProgressRing } from "@/components/dashboard/progress-ring"
import { cn } from "@/lib/utils"
import { Target, Plus, Search, CheckCircle2, Clock, Circle } from "lucide-react"

const CATEGORIES: Category[] = ["DSA", "OS", "DBMS", "CN", "Aptitude", "Projects"]

const STATUS_CONFIG: Record<TopicStatus, { label: string; icon: React.ElementType; color: string }> = {
  "not-started": { label: "Not Started", icon: Circle, color: "text-muted-foreground" },
  "in-progress": { label: "In Progress", icon: Clock, color: "text-warning" },
  completed: { label: "Completed", icon: CheckCircle2, color: "text-success" },
}

export default function TopicsPage() {
  const [topics, setTopics] = useState<Topic[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState<string>("all")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [newTopic, setNewTopic] = useState({ name: "", category: "DSA" as Category })

  useEffect(() => {
    setTopics(store.getTopics())
  }, [])

  const saveTopics = (updatedTopics: Topic[]) => {
    store.setTopics(updatedTopics)
    setTopics(updatedTopics)
  }

  const addTopic = () => {
    if (!newTopic.name.trim()) return

    const topic: Topic = {
      id: `${newTopic.category}-${Date.now()}`,
      name: newTopic.name.trim(),
      category: newTopic.category,
      status: "not-started",
    }

    saveTopics([...topics, topic])
    setNewTopic({ name: "", category: "DSA" })
    setIsDialogOpen(false)
  }

  const updateTopicStatus = (topicId: string, status: TopicStatus) => {
    saveTopics(topics.map((t) => (t.id === topicId ? { ...t, status } : t)))
  }

  const deleteTopic = (topicId: string) => {
    saveTopics(topics.filter((t) => t.id !== topicId))
  }

  const filteredTopics = topics.filter((topic) => {
    const matchesCategory = activeCategory === "all" || topic.category === activeCategory
    const matchesSearch = topic.name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const getCategoryStats = (category: string) => {
    const categoryTopics = category === "all" ? topics : topics.filter((t) => t.category === category)
    const completed = categoryTopics.filter((t) => t.status === "completed").length
    const total = categoryTopics.length
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0
    return { completed, total, percentage }
  }

  const overallStats = getCategoryStats("all")

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Topic Tracker</h1>
          <p className="text-muted-foreground">Track your progress across all subjects</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Topic
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Topic</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Topic Name</Label>
                <Input
                  placeholder="e.g., Binary Search Trees"
                  value={newTopic.name}
                  onChange={(e) => setNewTopic({ ...newTopic, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={newTopic.category}
                  onValueChange={(value) => setNewTopic({ ...newTopic, category: value as Category })}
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
              <Button onClick={addTopic} className="w-full">
                Add Topic
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <Card
          className={cn(
            "cursor-pointer transition-all",
            activeCategory === "all" ? "ring-2 ring-primary" : "hover:shadow-md",
          )}
          onClick={() => setActiveCategory("all")}
        >
          <CardContent className="p-4 text-center">
            <ProgressRing progress={overallStats.percentage} size={60} strokeWidth={6}>
              <span className="text-xs font-bold">{overallStats.percentage}%</span>
            </ProgressRing>
            <div className="mt-2">
              <div className="text-sm font-medium text-foreground">All</div>
              <div className="text-xs text-muted-foreground">
                {overallStats.completed}/{overallStats.total}
              </div>
            </div>
          </CardContent>
        </Card>
        {CATEGORIES.map((category) => {
          const stats = getCategoryStats(category)
          if (stats.total === 0) return null
          return (
            <Card
              key={category}
              className={cn(
                "cursor-pointer transition-all",
                activeCategory === category ? "ring-2 ring-primary" : "hover:shadow-md",
              )}
              onClick={() => setActiveCategory(category)}
            >
              <CardContent className="p-4 text-center">
                <ProgressRing progress={stats.percentage} size={60} strokeWidth={6}>
                  <span className="text-xs font-bold">{stats.percentage}%</span>
                </ProgressRing>
                <div className="mt-2">
                  <div className="text-sm font-medium text-foreground">{category}</div>
                  <div className="text-xs text-muted-foreground">
                    {stats.completed}/{stats.total}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search topics..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Topics List */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="not-started">Not Started</TabsTrigger>
          <TabsTrigger value="in-progress">In Progress</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>
        {["all", "not-started", "in-progress", "completed"].map((statusFilter) => (
          <TabsContent key={statusFilter} value={statusFilter}>
            <Card>
              <CardContent className="p-4">
                {filteredTopics.filter((t) => statusFilter === "all" || t.status === statusFilter).length > 0 ? (
                  <div className="space-y-2">
                    {filteredTopics
                      .filter((t) => statusFilter === "all" || t.status === statusFilter)
                      .map((topic) => {
                        const StatusIcon = STATUS_CONFIG[topic.status].icon
                        return (
                          <div
                            key={topic.id}
                            className="flex items-center gap-4 p-3 bg-secondary/50 rounded-lg hover:bg-secondary transition-colors"
                          >
                            <StatusIcon className={cn("w-5 h-5", STATUS_CONFIG[topic.status].color)} />
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-foreground truncate">{topic.name}</div>
                              <div className="text-xs text-muted-foreground">{topic.category}</div>
                            </div>
                            <Select
                              value={topic.status}
                              onValueChange={(value) => updateTopicStatus(topic.id, value as TopicStatus)}
                            >
                              <SelectTrigger className="w-[140px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {Object.entries(STATUS_CONFIG).map(([status, config]) => (
                                  <SelectItem key={status} value={status}>
                                    <div className="flex items-center gap-2">
                                      <config.icon className={cn("w-4 h-4", config.color)} />
                                      {config.label}
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-muted-foreground hover:text-destructive"
                              onClick={() => deleteTopic(topic.id)}
                            >
                              Remove
                            </Button>
                          </div>
                        )
                      })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Target className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-muted-foreground">
                      {searchQuery
                        ? "No topics match your search"
                        : statusFilter === "all"
                          ? "No topics yet. Add your first topic!"
                          : `No ${STATUS_CONFIG[statusFilter as TopicStatus]?.label.toLowerCase()} topics`}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
