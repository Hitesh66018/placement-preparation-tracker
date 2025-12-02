import type { User, Topic, DailyTimetable, MonthlyPlan, Note, DailyCompletion } from "./types"

// Simple localStorage-based store for demo purposes
export const store = {
  getUser: (): User | null => {
    if (typeof window === "undefined") return null
    const data = localStorage.getItem("preptrack_user")
    return data ? JSON.parse(data) : null
  },

  setUser: (user: User) => {
    if (typeof window === "undefined") return
    localStorage.setItem("preptrack_user", JSON.stringify(user))
  },

  getTopics: (): Topic[] => {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem("preptrack_topics")
    return data ? JSON.parse(data) : []
  },

  setTopics: (topics: Topic[]) => {
    if (typeof window === "undefined") return
    localStorage.setItem("preptrack_topics", JSON.stringify(topics))
  },

  getTimetables: (): DailyTimetable[] => {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem("preptrack_timetables")
    return data ? JSON.parse(data) : []
  },

  setTimetables: (timetables: DailyTimetable[]) => {
    if (typeof window === "undefined") return
    localStorage.setItem("preptrack_timetables", JSON.stringify(timetables))
  },

  getMonthlyPlans: (): MonthlyPlan[] => {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem("preptrack_monthly_plans")
    return data ? JSON.parse(data) : []
  },

  setMonthlyPlans: (plans: MonthlyPlan[]) => {
    if (typeof window === "undefined") return
    localStorage.setItem("preptrack_monthly_plans", JSON.stringify(plans))
  },

  getNotes: (): Note[] => {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem("preptrack_notes")
    return data ? JSON.parse(data) : []
  },

  setNotes: (notes: Note[]) => {
    if (typeof window === "undefined") return
    localStorage.setItem("preptrack_notes", JSON.stringify(notes))
  },

  getStreak: (): number => {
    if (typeof window === "undefined") return 0
    const data = localStorage.getItem("preptrack_streak")
    return data ? Number.parseInt(data) : 0
  },

  setStreak: (streak: number) => {
    if (typeof window === "undefined") return
    localStorage.setItem("preptrack_streak", streak.toString())
  },

  getDailyCompletions: (): DailyCompletion[] => {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem("preptrack_daily_completions")
    return data ? JSON.parse(data) : []
  },

  setDailyCompletions: (completions: DailyCompletion[]) => {
    if (typeof window === "undefined") return
    localStorage.setItem("preptrack_daily_completions", JSON.stringify(completions))
  },

  addDailyCompletion: (topicId: string, minutes = 30) => {
    const completions = store.getDailyCompletions()
    const today = new Date().toISOString().split("T")[0]
    const todayIndex = completions.findIndex((c) => c.date === today)

    if (todayIndex >= 0) {
      if (!completions[todayIndex].completedTopics.includes(topicId)) {
        completions[todayIndex].completedTopics.push(topicId)
      }
      completions[todayIndex].studyMinutes += minutes
    } else {
      completions.push({
        date: today,
        completedTopics: [topicId],
        studyMinutes: minutes,
      })
    }
    store.setDailyCompletions(completions)
  },

  getEarnedBadges: (): string[] => {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem("preptrack_earned_badges")
    return data ? JSON.parse(data) : []
  },

  setEarnedBadges: (badges: string[]) => {
    if (typeof window === "undefined") return
    localStorage.setItem("preptrack_earned_badges", JSON.stringify(badges))
  },

  earnBadge: (badgeId: string) => {
    const earned = store.getEarnedBadges()
    if (!earned.includes(badgeId)) {
      earned.push(badgeId)
      store.setEarnedBadges(earned)
    }
  },

  getTotalStudyHours: (): number => {
    const completions = store.getDailyCompletions()
    const totalMinutes = completions.reduce((acc, c) => acc + c.studyMinutes, 0)
    return Math.round(totalMinutes / 60)
  },
}
