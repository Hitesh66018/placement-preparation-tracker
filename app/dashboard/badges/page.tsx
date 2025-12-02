"use client"

import { useEffect, useState } from "react"
import { store } from "@/lib/store"
import { BADGES, type Badge, type Topic, type DailyCompletion } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Award, Lock, CheckCircle2, Calendar, Flame } from "lucide-react"
import { cn } from "@/lib/utils"

export default function BadgesPage() {
  const [earnedBadges, setEarnedBadges] = useState<string[]>([])
  const [topics, setTopics] = useState<Topic[]>([])
  const [completions, setCompletions] = useState<DailyCompletion[]>([])
  const [streak, setStreak] = useState(0)
  const [totalHours, setTotalHours] = useState(0)
  const [notesCount, setNotesCount] = useState(0)

  useEffect(() => {
    setEarnedBadges(store.getEarnedBadges())
    setTopics(store.getTopics())
    setCompletions(store.getDailyCompletions())
    setStreak(store.getStreak())
    setTotalHours(store.getTotalStudyHours())
    setNotesCount(store.getNotes().length)

    // Check and award new badges
    checkBadges()
  }, [])

  const checkBadges = () => {
    const completedTopics = store.getTopics().filter((t) => t.status === "completed").length
    const currentStreak = store.getStreak()
    const hours = store.getTotalStudyHours()
    const notes = store.getNotes().length
    const earned = store.getEarnedBadges()

    BADGES.forEach((badge) => {
      if (earned.includes(badge.id)) return

      let shouldEarn = false
      switch (badge.requirement.type) {
        case "topics":
          shouldEarn = completedTopics >= badge.requirement.value
          break
        case "streak":
          shouldEarn = currentStreak >= badge.requirement.value
          break
        case "hours":
          shouldEarn = hours >= badge.requirement.value
          break
        case "notes":
          shouldEarn = notes >= badge.requirement.value
          break
        case "category":
          const catTopics = store.getTopics().filter((t) => t.category === badge.requirement.category)
          const catCompleted = catTopics.filter((t) => t.status === "completed").length
          shouldEarn = catTopics.length > 0 && catCompleted === catTopics.length
          break
      }

      if (shouldEarn) {
        store.earnBadge(badge.id)
        setEarnedBadges((prev) => [...prev, badge.id])
      }
    })
  }

  const getBadgeProgress = (badge: Badge): number => {
    const completedTopics = topics.filter((t) => t.status === "completed").length

    switch (badge.requirement.type) {
      case "topics":
        return Math.min((completedTopics / badge.requirement.value) * 100, 100)
      case "streak":
        return Math.min((streak / badge.requirement.value) * 100, 100)
      case "hours":
        return Math.min((totalHours / badge.requirement.value) * 100, 100)
      case "notes":
        return Math.min((notesCount / badge.requirement.value) * 100, 100)
      case "category":
        const catTopics = topics.filter((t) => t.category === badge.requirement.category)
        const catCompleted = catTopics.filter((t) => t.status === "completed").length
        return catTopics.length > 0 ? (catCompleted / catTopics.length) * 100 : 0
      default:
        return 0
    }
  }

  // Get completions for calendar display (last 30 days)
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (29 - i))
    return date.toISOString().split("T")[0]
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Award className="w-7 h-7 text-primary" />
          Badges & Progress
        </h1>
        <p className="text-muted-foreground">Track your achievements and daily progress</p>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-3xl font-bold text-primary">{earnedBadges.length}</div>
            <div className="text-sm text-muted-foreground">Badges Earned</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-3xl font-bold text-orange-500 flex items-center justify-center gap-1">
              <Flame className="w-6 h-6" />
              {streak}
            </div>
            <div className="text-sm text-muted-foreground">Day Streak</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-3xl font-bold text-green-500">
              {topics.filter((t) => t.status === "completed").length}
            </div>
            <div className="text-sm text-muted-foreground">Topics Done</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-3xl font-bold text-blue-500">{totalHours}h</div>
            <div className="text-sm text-muted-foreground">Study Time</div>
          </CardContent>
        </Card>
      </div>

      {/* Daily Completion Calendar */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            30-Day Activity
          </CardTitle>
          <CardDescription>Your daily study activity at a glance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-10 gap-1 sm:gap-2">
            {last30Days.map((date) => {
              const dayCompletion = completions.find((c) => c.date === date)
              const hasActivity = dayCompletion && dayCompletion.completedTopics.length > 0
              const intensity = dayCompletion ? Math.min(dayCompletion.completedTopics.length / 3, 1) : 0

              return (
                <div
                  key={date}
                  className={cn(
                    "aspect-square rounded-sm transition-colors",
                    !hasActivity && "bg-secondary",
                    hasActivity && intensity < 0.33 && "bg-green-200 dark:bg-green-900",
                    hasActivity && intensity >= 0.33 && intensity < 0.66 && "bg-green-400 dark:bg-green-700",
                    hasActivity && intensity >= 0.66 && "bg-green-600 dark:bg-green-500",
                  )}
                  title={`${date}: ${dayCompletion?.completedTopics.length || 0} topics completed`}
                />
              )
            })}
          </div>
          <div className="flex items-center justify-end gap-2 mt-3 text-xs text-muted-foreground">
            <span>Less</span>
            <div className="flex gap-1">
              <div className="w-3 h-3 rounded-sm bg-secondary" />
              <div className="w-3 h-3 rounded-sm bg-green-200 dark:bg-green-900" />
              <div className="w-3 h-3 rounded-sm bg-green-400 dark:bg-green-700" />
              <div className="w-3 h-3 rounded-sm bg-green-600 dark:bg-green-500" />
            </div>
            <span>More</span>
          </div>
        </CardContent>
      </Card>

      {/* Badges Grid */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">All Badges</CardTitle>
          <CardDescription>Earn badges by completing milestones</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {BADGES.map((badge) => {
              const isEarned = earnedBadges.includes(badge.id)
              const progress = getBadgeProgress(badge)

              return (
                <div
                  key={badge.id}
                  className={cn(
                    "p-4 rounded-lg border transition-all",
                    isEarned ? "bg-primary/10 border-primary" : "bg-secondary/50 border-border opacity-75",
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        "w-12 h-12 rounded-full flex items-center justify-center text-2xl",
                        isEarned ? "bg-primary/20" : "bg-secondary",
                      )}
                    >
                      {isEarned ? badge.icon : <Lock className="w-5 h-5 text-muted-foreground" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">{badge.name}</span>
                        {isEarned && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                      </div>
                      <p className="text-sm text-muted-foreground">{badge.description}</p>
                      {!isEarned && (
                        <div className="mt-2">
                          <Progress value={progress} className="h-1.5" />
                          <span className="text-xs text-muted-foreground">{Math.round(progress)}%</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
