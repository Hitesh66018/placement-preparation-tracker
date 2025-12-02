"use client"

import { useEffect, useState } from "react"
import { store } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatsCard } from "@/components/dashboard/stats-card"
import { ProgressRing } from "@/components/dashboard/progress-ring"
import type { Topic, DailyTimetable, Note } from "@/lib/types"
import { Target, Clock, Flame, BookOpen, CheckCircle2, Calendar, ArrowRight, FileText } from "lucide-react"
import Link from "next/link"

export default function DashboardPage() {
  const [topics, setTopics] = useState<Topic[]>([])
  const [timetables, setTimetables] = useState<DailyTimetable[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  const [streak, setStreak] = useState(0)
  const [duration, setDuration] = useState(6)

  useEffect(() => {
    setTopics(store.getTopics())
    setTimetables(store.getTimetables())
    setNotes(store.getNotes())
    setStreak(store.getStreak())
    const user = store.getUser()
    if (user?.duration) {
      const parsedDuration = Number.parseInt(user.duration)
      setDuration(Number.isNaN(parsedDuration) ? 6 : parsedDuration)
    }
  }, [])

  const completedTopics = topics.filter((t) => t.status === "completed").length
  const inProgressTopics = topics.filter((t) => t.status === "in-progress").length
  const totalTopics = topics.length
  const overallProgress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0

  const today = new Date().toISOString().split("T")[0]
  const todayTimetable = timetables.find((t) => t.date === today)

  const daysLeft = duration > 0 ? duration * 30 : 180

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Topics Completed"
          value={completedTopics}
          subtitle={`of ${totalTopics} total`}
          icon={CheckCircle2}
        />
        <StatsCard title="In Progress" value={inProgressTopics} subtitle="topics being studied" icon={BookOpen} />
        <StatsCard title="Study Streak" value={`${streak} days`} subtitle="keep it going!" icon={Flame} />
        <StatsCard title="Days Left" value={daysLeft} subtitle="until placements" icon={Calendar} />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Overall Progress */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Overall Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <ProgressRing progress={overallProgress} size={160} strokeWidth={12}>
              <div className="text-center">
                <div className="text-3xl font-bold text-foreground">{overallProgress}%</div>
                <div className="text-sm text-muted-foreground">Complete</div>
              </div>
            </ProgressRing>
            <div className="mt-6 w-full space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Completed</span>
                <span className="font-medium text-success">{completedTopics}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">In Progress</span>
                <span className="font-medium text-warning">{inProgressTopics}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Not Started</span>
                <span className="font-medium text-muted-foreground">
                  {totalTopics - completedTopics - inProgressTopics}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Today's Timetable */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Today's Schedule
            </CardTitle>
            <Link href="/dashboard/timetable">
              <Button variant="ghost" size="sm">
                View All
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {todayTimetable && todayTimetable.entries.length > 0 ? (
              <div className="space-y-3">
                {todayTimetable.entries.slice(0, 5).map((entry) => (
                  <div key={entry.id} className="flex items-center gap-4 p-3 bg-secondary/50 rounded-lg">
                    <div className="text-sm font-mono text-muted-foreground w-28">
                      {entry.startTime} - {entry.endTime}
                    </div>
                    <div className="flex-1 font-medium text-foreground">{entry.task}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Clock className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground mb-4">No schedule for today</p>
                <Link href="/dashboard/timetable">
                  <Button>Create Timetable</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Topic Progress by Category */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" />
              Topics by Category
            </CardTitle>
            <Link href="/dashboard/topics">
              <Button variant="ghost" size="sm">
                View All
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {topics.length > 0 ? (
              <div className="space-y-4">
                {["DSA", "OS", "DBMS", "CN", "Aptitude", "Projects"].map((category) => {
                  const categoryTopics = topics.filter((t) => t.category === category)
                  const completed = categoryTopics.filter((t) => t.status === "completed").length
                  const total = categoryTopics.length
                  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0

                  if (total === 0) return null

                  return (
                    <div key={category}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-foreground">{category}</span>
                        <span className="text-muted-foreground">
                          {completed}/{total}
                        </span>
                      </div>
                      <div className="h-2 bg-secondary rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <BookOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground">No topics yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Notes */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              Recent Notes
            </CardTitle>
            <Link href="/dashboard/notes">
              <Button variant="ghost" size="sm">
                View All
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {notes.length > 0 ? (
              <div className="space-y-3">
                {notes.slice(0, 4).map((note) => (
                  <div key={note.id} className="p-3 bg-secondary/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-foreground">{note.title}</span>
                      <span className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full">
                        {note.category}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {note.content.replace(/<[^>]*>/g, "").slice(0, 80)}...
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground mb-4">No notes yet</p>
                <Link href="/dashboard/notes">
                  <Button>Add Notes</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
