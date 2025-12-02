"use client"

import type React from "react"

import { useEffect, useState, useRef } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { store } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { Brain, Send, Sparkles, RefreshCw, Lightbulb, Target, Clock, BookOpen, User, CalendarPlus } from "lucide-react"

const QUICK_PROMPTS = [
  {
    icon: Lightbulb,
    text: "What should I study today?",
    prompt: "Based on my progress, what topics should I focus on today?",
  },
  {
    icon: Target,
    text: "Identify weak areas",
    prompt: "Analyze my progress and identify my weak areas that need more attention.",
  },
  {
    icon: Clock,
    text: "Optimize my schedule",
    prompt: "How can I optimize my daily study schedule for better results?",
  },
  {
    icon: BookOpen,
    text: "Generate study plan",
    prompt: "Generate a detailed study plan for the next week based on my free time and remaining topics.",
  },
  {
    icon: CalendarPlus,
    text: "Create flexible timetable",
    prompt:
      "I want to create a flexible study timetable. Please ask me about my preferences like available time, preferred subjects, break duration, and which subjects I want on alternate days.",
  },
]

export default function AIAssistantPage() {
  const [context, setContext] = useState("")
  const [inputValue, setInputValue] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
      body: { context },
    }),
  })

  const isLoading = status === "streaming" || status === "submitted" || status === "in_progress"

  useEffect(() => {
    // Build context from stored data
    const user = store.getUser()
    const topics = store.getTopics()
    const timetables = store.getTimetables()
    const notes = store.getNotes()
    const streak = store.getStreak()
    const totalHours = store.getTotalStudyHours()

    const completedTopics = topics.filter((t) => t.status === "completed")
    const inProgressTopics = topics.filter((t) => t.status === "in-progress")
    const notStartedTopics = topics.filter((t) => t.status === "not-started")

    const subjectList = user?.subjects && Array.isArray(user.subjects) ? user.subjects.join(", ") : "DSA, OS, DBMS, CN"

    const customCourses = user?.customCourses?.map((c) => `${c.name} (${c.frequency})`).join(", ") || "None"
    const preferences = user?.timetablePreferences

    const contextStr = `
Student Profile:
- Name: ${user?.name || "Student"}
- Branch: ${user?.branch || "Not specified"}
- CGPA: ${user?.cgpa || "Not specified"}
- Preparation Duration: ${user?.duration || 6} months
- Daily Study Hours: ${user?.dailyHours || 4} hours
- Current Streak: ${streak} days
- Total Study Hours: ${totalHours} hours

Subject Focus: ${subjectList}
Custom Courses: ${customCourses}

Timetable Preferences:
- Include Breaks: ${preferences?.includeBreaks ? "Yes" : "No"}
- Break Duration: ${preferences?.breakDuration || 10} minutes
- Prefer Morning: ${preferences?.preferMorning ? "Yes" : "No"}
- Prefer Evening: ${preferences?.preferEvening ? "Yes" : "No"}
- Alternate Subjects Daily: ${preferences?.alternateSubjects ? "Yes" : "No"}
- Include Revision Time: ${preferences?.revisionTime ? "Yes" : "No"}
- Revision Duration: ${preferences?.revisionDuration || 30} minutes

Topic Progress:
- Completed: ${completedTopics.length} topics (${completedTopics
      .map((t) => t.name)
      .slice(0, 5)
      .join(", ")}${completedTopics.length > 5 ? "..." : ""})
- In Progress: ${inProgressTopics.length} topics (${inProgressTopics
      .map((t) => t.name)
      .slice(0, 5)
      .join(", ")}${inProgressTopics.length > 5 ? "..." : ""})
- Not Started: ${notStartedTopics.length} topics (${notStartedTopics
      .map((t) => t.name)
      .slice(0, 5)
      .join(", ")}${notStartedTopics.length > 5 ? "..." : ""})

By Category:
${["DSA", "OS", "DBMS", "CN", "Aptitude", "Projects"]
  .map((cat) => {
    const catTopics = topics.filter((t) => t.category === cat)
    const completed = catTopics.filter((t) => t.status === "completed").length
    return `- ${cat}: ${completed}/${catTopics.length} completed`
  })
  .join("\n")}

Recent Notes: ${
      notes
        .slice(0, 3)
        .map((n) => `${n.title} (${n.category})`)
        .join(", ") || "None"
    }

Scheduled Study Sessions: ${timetables.length} days with timetables
    `

    setContext(contextStr)
  }, [])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleQuickPrompt = (prompt: string) => {
    setInputValue(prompt)
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputValue.trim() || isLoading) return

    const message = inputValue.trim()
    setInputValue("")
    sendMessage({ text: message })
  }

  const hasInput = inputValue.trim().length > 0

  const getMessageContent = (message: (typeof messages)[0]) => {
    if (!message.parts || !Array.isArray(message.parts)) {
      return typeof message.content === "string" ? message.content : ""
    }
    return message.parts
      .filter((part): part is { type: "text"; text: string } => part.type === "text")
      .map((part) => part.text)
      .join("")
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Brain className="w-7 h-7 text-primary" />
            AI Study Assistant
          </h1>
          <p className="text-muted-foreground">Get personalized study recommendations & flexible timetables</p>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        {/* Chat Panel */}
        <Card className="flex-1 flex flex-col min-h-0">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Chat with AI
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col p-0 min-h-0">
            {/* Messages */}
            <ScrollArea className="flex-1 p-4" ref={scrollRef}>
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center text-center p-8">
                  <div>
                    <Brain className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">How can I help you today?</h3>
                    <p className="text-muted-foreground text-sm max-w-md">
                      I can analyze your progress, suggest topics to study, identify weak areas, create flexible
                      timetables, and help optimize your preparation strategy.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={cn("flex gap-3", message.role === "user" ? "justify-end" : "justify-start")}
                    >
                      {message.role === "assistant" && (
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Brain className="w-4 h-4 text-primary" />
                        </div>
                      )}
                      <div
                        className={cn(
                          "max-w-[80%] rounded-2xl px-4 py-3",
                          message.role === "user"
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary text-foreground",
                        )}
                      >
                        <p className="text-sm whitespace-pre-wrap">{getMessageContent(message)}</p>
                      </div>
                      {message.role === "user" && (
                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                          <User className="w-4 h-4 text-primary-foreground" />
                        </div>
                      )}
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Brain className="w-4 h-4 text-primary" />
                      </div>
                      <div className="bg-secondary rounded-2xl px-4 py-3">
                        <div className="flex gap-1">
                          <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" />
                          <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce delay-100" />
                          <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce delay-200" />
                        </div>
                      </div>
                    </div>
                  )}
                  {error && (
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-destructive/10 flex items-center justify-center">
                        <Brain className="w-4 h-4 text-destructive" />
                      </div>
                      <div className="bg-destructive/10 text-destructive rounded-2xl px-4 py-3">
                        <p className="text-sm">Error: {error.message}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </ScrollArea>

            {/* Input */}
            <div className="p-4 border-t">
              <form onSubmit={onSubmit} className="flex gap-2">
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask about your preparation or request a timetable..."
                  className="flex-1"
                  disabled={isLoading}
                />
                <Button type="submit" disabled={isLoading || !hasInput}>
                  {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions Panel */}
        <div className="lg:w-80 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {QUICK_PROMPTS.map((item, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="w-full justify-start text-left h-auto py-3 bg-transparent"
                  onClick={() => handleQuickPrompt(item.prompt)}
                >
                  <item.icon className="w-4 h-4 mr-3 text-primary flex-shrink-0" />
                  <span className="text-sm">{item.text}</span>
                </Button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">AI Capabilities</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  Personalized topic recommendations
                </li>
                <li className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  Weak area identification
                </li>
                <li className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  Flexible timetable generation
                </li>
                <li className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  Alternate day scheduling
                </li>
                <li className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  Interview preparation tips
                </li>
                <li className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  Progress analysis & insights
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
