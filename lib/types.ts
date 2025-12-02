export interface User {
  name: string
  email: string
  branch: string
  cgpa: string
  duration: string
  subjects: string[]
  customCourses: CustomCourse[]
  dailyHours: number
  freeTimeSlots: TimeSlot[]
  timetablePreferences: TimetablePreferences
  profileImage?: string
}

export interface CustomCourse {
  id: string
  name: string
  icon: string
  frequency: "daily" | "alternate" | "weekdays" | "weekends" | "custom"
  customDays?: number[] // 0-6 for Sun-Sat
}

export interface TimetablePreferences {
  includeBreaks: boolean
  breakDuration: number // in minutes
  preferMorning: boolean
  preferEvening: boolean
  alternateSubjects: boolean
  revisionTime: boolean
  revisionDuration: number // in minutes
}

export interface TimeSlot {
  start: string
  end: string
}

export interface Topic {
  id: string
  name: string
  category: Category | string // Allow custom category names
  status: TopicStatus
}

export type Category = "DSA" | "OS" | "DBMS" | "CN" | "Aptitude" | "Projects"
export type TopicStatus = "not-started" | "in-progress" | "completed"

export interface TimetableEntry {
  id: string
  startTime: string
  endTime: string
  task: string
}

export interface DailyTimetable {
  date: string
  entries: TimetableEntry[]
}

export interface MonthlyPlan {
  id: string
  month: number
  year: number
  target: string
  topics: string[]
  progress: number
}

export interface Note {
  id: string
  title: string
  content: string
  category: Category | "General" | string // Allow custom category names
  createdAt: string
  updatedAt: string
}

export interface DailyCompletion {
  date: string
  completedTopics: string[]
  studyMinutes: number
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  earnedAt?: string
  requirement: {
    type: "streak" | "topics" | "hours" | "notes" | "category"
    value: number
    category?: string
  }
}

export const BADGES: Badge[] = [
  {
    id: "first-topic",
    name: "First Step",
    description: "Complete your first topic",
    icon: "🎯",
    requirement: { type: "topics", value: 1 },
  },
  {
    id: "streak-3",
    name: "Getting Started",
    description: "Maintain a 3-day streak",
    icon: "🔥",
    requirement: { type: "streak", value: 3 },
  },
  {
    id: "streak-7",
    name: "Week Warrior",
    description: "Maintain a 7-day streak",
    icon: "⚡",
    requirement: { type: "streak", value: 7 },
  },
  {
    id: "streak-30",
    name: "Consistency King",
    description: "Maintain a 30-day streak",
    icon: "👑",
    requirement: { type: "streak", value: 30 },
  },
  {
    id: "topics-10",
    name: "Topic Hunter",
    description: "Complete 10 topics",
    icon: "📚",
    requirement: { type: "topics", value: 10 },
  },
  {
    id: "topics-25",
    name: "Knowledge Seeker",
    description: "Complete 25 topics",
    icon: "🎓",
    requirement: { type: "topics", value: 25 },
  },
  {
    id: "topics-50",
    name: "Scholar",
    description: "Complete 50 topics",
    icon: "🏆",
    requirement: { type: "topics", value: 50 },
  },
  {
    id: "dsa-master",
    name: "DSA Master",
    description: "Complete all DSA topics",
    icon: "💻",
    requirement: { type: "category", value: 100, category: "DSA" },
  },
  {
    id: "notes-10",
    name: "Note Taker",
    description: "Create 10 notes",
    icon: "📝",
    requirement: { type: "notes", value: 10 },
  },
  {
    id: "hours-50",
    name: "Dedicated Learner",
    description: "Study for 50 hours",
    icon: "⏰",
    requirement: { type: "hours", value: 50 },
  },
]
