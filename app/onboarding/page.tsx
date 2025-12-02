"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Target, ArrowRight, ArrowLeft, Clock, BookOpen, Calendar, Sparkles, Plus, X, Settings2 } from "lucide-react"
import { store } from "@/lib/store"
import type { TimeSlot, User, MonthlyPlan, Topic, CustomCourse, TimetablePreferences } from "@/lib/types"

const SUBJECTS = [
  { id: "DSA", label: "Data Structures & Algorithms", icon: "🧮" },
  { id: "OS", label: "Operating Systems", icon: "💻" },
  { id: "DBMS", label: "Database Management", icon: "🗄️" },
  { id: "CN", label: "Computer Networks", icon: "🌐" },
  { id: "Aptitude", label: "Aptitude & Reasoning", icon: "🧠" },
  { id: "Projects", label: "Projects & System Design", icon: "🏗️" },
]

const DEFAULT_TOPICS: Record<string, string[]> = {
  DSA: [
    "Arrays",
    "Strings",
    "Linked List",
    "Stack & Queue",
    "Trees",
    "Graphs",
    "Dynamic Programming",
    "Recursion",
    "Sorting",
    "Searching",
  ],
  OS: ["Process Management", "CPU Scheduling", "Memory Management", "Deadlocks", "File Systems", "Virtualization"],
  DBMS: ["SQL Basics", "Normalization", "Transactions", "Indexing", "ER Diagrams", "NoSQL Concepts"],
  CN: ["OSI Model", "TCP/IP", "HTTP/HTTPS", "DNS", "Routing", "Subnetting"],
  Aptitude: ["Quantitative Aptitude", "Logical Reasoning", "Verbal Ability", "Data Interpretation"],
  Projects: ["System Design Basics", "LLD Patterns", "HLD Concepts", "API Design"],
}

const EMOJI_OPTIONS = ["📚", "🎯", "💡", "🔬", "📊", "🖥️", "🎨", "🔧", "📝", "🌟"]

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([])
  const [customCourses, setCustomCourses] = useState<CustomCourse[]>([])
  const [newCourseName, setNewCourseName] = useState("")
  const [newCourseIcon, setNewCourseIcon] = useState("📚")
  const [newCourseFrequency, setNewCourseFrequency] = useState<CustomCourse["frequency"]>("daily")
  const [newCourseCustomDays, setNewCourseCustomDays] = useState<number[]>([])

  const [dailyHours, setDailyHours] = useState(4)
  const [freeTimeSlots, setFreeTimeSlots] = useState<TimeSlot[]>([
    { start: "09:00", end: "12:00" },
    { start: "14:00", end: "17:00" },
  ])

  const [timetablePrefs, setTimetablePrefs] = useState<TimetablePreferences>({
    includeBreaks: true,
    breakDuration: 15,
    preferMorning: true,
    preferEvening: false,
    alternateSubjects: false,
    revisionTime: true,
    revisionDuration: 30,
  })

  const totalSteps = 5 // Increased steps to 5
  const progress = (step / totalSteps) * 100

  const toggleSubject = (subjectId: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subjectId) ? prev.filter((s) => s !== subjectId) : [...prev, subjectId],
    )
  }

  const addCustomCourse = () => {
    if (newCourseName.trim()) {
      const course: CustomCourse = {
        id: `custom-${Date.now()}`,
        name: newCourseName.trim(),
        icon: newCourseIcon,
        frequency: newCourseFrequency,
        customDays: newCourseFrequency === "custom" ? newCourseCustomDays : undefined,
      }
      setCustomCourses([...customCourses, course])
      setNewCourseName("")
      setNewCourseIcon("📚")
      setNewCourseFrequency("daily")
      setNewCourseCustomDays([])
    }
  }

  const removeCustomCourse = (id: string) => {
    setCustomCourses(customCourses.filter((c) => c.id !== id))
  }

  const toggleCustomDay = (day: number) => {
    setNewCourseCustomDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]))
  }

  const addTimeSlot = () => {
    setFreeTimeSlots([...freeTimeSlots, { start: "18:00", end: "21:00" }])
  }

  const removeTimeSlot = (index: number) => {
    setFreeTimeSlots(freeTimeSlots.filter((_, i) => i !== index))
  }

  const updateTimeSlot = (index: number, field: "start" | "end", value: string) => {
    const updated = [...freeTimeSlots]
    updated[index][field] = value
    setFreeTimeSlots(updated)
  }

  const generateStudyPlan = () => {
    const signupData = localStorage.getItem("userData")
    const userData = signupData ? JSON.parse(signupData) : {}

    const user: User = {
      name: userData.name || "Student",
      email: userData.email || "",
      branch: userData.branch || "",
      cgpa: userData.cgpa || "",
      duration: userData.duration || "6",
      subjects: selectedSubjects,
      customCourses, // Include custom courses
      dailyHours,
      freeTimeSlots,
      timetablePreferences: timetablePrefs, // Include timetable preferences
    }

    store.setUser(user)

    // Generate topics for selected subjects
    const topics: Topic[] = []
    selectedSubjects.forEach((subject) => {
      const subjectTopics = DEFAULT_TOPICS[subject] || []
      subjectTopics.forEach((topicName) => {
        topics.push({
          id: `${subject}-${topicName.toLowerCase().replace(/\s+/g, "-")}`,
          name: topicName,
          category: subject as any,
          status: "not-started",
        })
      })
    })

    customCourses.forEach((course) => {
      topics.push({
        id: `${course.id}-main`,
        name: `${course.name} - Getting Started`,
        category: course.name,
        status: "not-started",
      })
    })

    store.setTopics(topics)

    // Generate monthly plans
    const duration = Number.parseInt(user.duration) || 6
    const plans: MonthlyPlan[] = []
    const now = new Date()

    for (let i = 0; i < duration; i++) {
      const planDate = new Date(now.getFullYear(), now.getMonth() + i, 1)
      plans.push({
        id: `month-${i}`,
        month: planDate.getMonth(),
        year: planDate.getFullYear(),
        target: `Month ${i + 1} Goals`,
        topics: [],
        progress: 0,
      })
    }
    store.setMonthlyPlans(plans)
    store.setStreak(0)

    router.push("/dashboard")
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
            <Target className="w-6 h-6 text-primary-foreground" />
          </div>
          <span className="font-bold text-xl text-foreground">PrepTrack</span>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span>
              Step {step} of {totalSteps}
            </span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Step 1: Subject Selection */}
        {step === 1 && (
          <Card className="shadow-lg">
            <CardHeader className="text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">What do you want to prepare?</CardTitle>
              <CardDescription>Select the subjects you want to focus on</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {SUBJECTS.map((subject) => (
                  <div
                    key={subject.id}
                    onClick={() => toggleSubject(subject.id)}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      selectedSubjects.includes(subject.id)
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <Checkbox checked={selectedSubjects.includes(subject.id)} className="pointer-events-none" />
                    <span className="text-xl">{subject.icon}</span>
                    <span className="font-medium text-sm">{subject.label}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-4 mb-6">
                <Label className="text-sm font-medium mb-3 block">Add Custom Course</Label>
                <div className="flex flex-col gap-3">
                  <div className="flex gap-2">
                    <Select value={newCourseIcon} onValueChange={setNewCourseIcon}>
                      <SelectTrigger className="w-20">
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
                      placeholder="Course name (e.g., Machine Learning)"
                      value={newCourseName}
                      onChange={(e) => setNewCourseName(e.target.value)}
                      className="flex-1"
                    />
                  </div>

                  <div className="flex gap-2 items-end">
                    <div className="flex-1">
                      <Label className="text-xs text-muted-foreground mb-1 block">Frequency</Label>
                      <Select
                        value={newCourseFrequency}
                        onValueChange={(v) => setNewCourseFrequency(v as CustomCourse["frequency"])}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="daily">Daily</SelectItem>
                          <SelectItem value="alternate">Alternate Days</SelectItem>
                          <SelectItem value="weekdays">Weekdays Only</SelectItem>
                          <SelectItem value="weekends">Weekends Only</SelectItem>
                          <SelectItem value="custom">Custom Days</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button onClick={addCustomCourse} disabled={!newCourseName.trim()} size="sm">
                      <Plus className="w-4 h-4 mr-1" />
                      Add
                    </Button>
                  </div>

                  {newCourseFrequency === "custom" && (
                    <div className="flex gap-1 flex-wrap">
                      {DAYS.map((day, i) => (
                        <Button
                          key={day}
                          variant={newCourseCustomDays.includes(i) ? "default" : "outline"}
                          size="sm"
                          onClick={() => toggleCustomDay(i)}
                          className="w-10 h-8 text-xs"
                        >
                          {day}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Display added custom courses */}
                {customCourses.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <Label className="text-xs text-muted-foreground">Your Custom Courses</Label>
                    {customCourses.map((course) => (
                      <div key={course.id} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <span>{course.icon}</span>
                          <span className="font-medium text-sm">{course.name}</span>
                          <span className="text-xs text-muted-foreground px-2 py-0.5 bg-background rounded">
                            {course.frequency === "custom"
                              ? course.customDays?.map((d) => DAYS[d]).join(", ")
                              : course.frequency}
                          </span>
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => removeCustomCourse(course.id)}>
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Button
                onClick={() => setStep(2)}
                disabled={selectedSubjects.length === 0 && customCourses.length === 0}
                className="w-full"
              >
                Continue
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Daily Hours */}
        {step === 2 && (
          <Card className="shadow-lg">
            <CardHeader className="text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Clock className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">How much time can you dedicate?</CardTitle>
              <CardDescription>Tell us your daily study hours</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center mb-8">
                <div className="text-6xl font-bold text-primary mb-2">{dailyHours}</div>
                <div className="text-muted-foreground">hours per day</div>
              </div>
              <div className="flex items-center gap-4 mb-6">
                <span className="text-sm text-muted-foreground">1h</span>
                <input
                  type="range"
                  min="1"
                  max="12"
                  value={dailyHours}
                  onChange={(e) => setDailyHours(Number.parseInt(e.target.value))}
                  className="flex-1 h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <span className="text-sm text-muted-foreground">12h</span>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                <Button onClick={() => setStep(3)} className="flex-1">
                  Continue
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Free Time Slots */}
        {step === 3 && (
          <Card className="shadow-lg">
            <CardHeader className="text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">When are you available?</CardTitle>
              <CardDescription>Add your free time slots for studying</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 mb-6">
                {freeTimeSlots.map((slot, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="flex-1">
                      <Label className="text-xs text-muted-foreground">From</Label>
                      <Input
                        type="time"
                        value={slot.start}
                        onChange={(e) => updateTimeSlot(index, "start", e.target.value)}
                      />
                    </div>
                    <div className="flex-1">
                      <Label className="text-xs text-muted-foreground">To</Label>
                      <Input
                        type="time"
                        value={slot.end}
                        onChange={(e) => updateTimeSlot(index, "end", e.target.value)}
                      />
                    </div>
                    {freeTimeSlots.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeTimeSlot(index)}
                        className="mt-5 text-destructive hover:text-destructive"
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <Button variant="outline" onClick={addTimeSlot} className="w-full mb-6 bg-transparent">
                + Add Time Slot
              </Button>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                <Button onClick={() => setStep(4)} className="flex-1">
                  Continue
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 4 && (
          <Card className="shadow-lg">
            <CardHeader className="text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Settings2 className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">Customize Your Timetable</CardTitle>
              <CardDescription>Tell us how you want your schedule to be organized</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 mb-6">
                {/* Include Breaks */}
                <div className="flex items-center justify-between p-4 bg-secondary/30 rounded-xl">
                  <div>
                    <div className="font-medium">Include Breaks</div>
                    <div className="text-sm text-muted-foreground">Add short breaks between study sessions</div>
                  </div>
                  <Switch
                    checked={timetablePrefs.includeBreaks}
                    onCheckedChange={(v) => setTimetablePrefs({ ...timetablePrefs, includeBreaks: v })}
                  />
                </div>

                {timetablePrefs.includeBreaks && (
                  <div className="flex items-center justify-between px-4">
                    <Label className="text-sm">Break Duration</Label>
                    <Select
                      value={timetablePrefs.breakDuration.toString()}
                      onValueChange={(v) => setTimetablePrefs({ ...timetablePrefs, breakDuration: Number.parseInt(v) })}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5 minutes</SelectItem>
                        <SelectItem value="10">10 minutes</SelectItem>
                        <SelectItem value="15">15 minutes</SelectItem>
                        <SelectItem value="20">20 minutes</SelectItem>
                        <SelectItem value="30">30 minutes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Alternate Subjects */}
                <div className="flex items-center justify-between p-4 bg-secondary/30 rounded-xl">
                  <div>
                    <div className="font-medium">Alternate Subjects Daily</div>
                    <div className="text-sm text-muted-foreground">Study different subjects on alternate days</div>
                  </div>
                  <Switch
                    checked={timetablePrefs.alternateSubjects}
                    onCheckedChange={(v) => setTimetablePrefs({ ...timetablePrefs, alternateSubjects: v })}
                  />
                </div>

                {/* Include Revision */}
                <div className="flex items-center justify-between p-4 bg-secondary/30 rounded-xl">
                  <div>
                    <div className="font-medium">Daily Revision Time</div>
                    <div className="text-sm text-muted-foreground">Reserve time for revising previous topics</div>
                  </div>
                  <Switch
                    checked={timetablePrefs.revisionTime}
                    onCheckedChange={(v) => setTimetablePrefs({ ...timetablePrefs, revisionTime: v })}
                  />
                </div>

                {timetablePrefs.revisionTime && (
                  <div className="flex items-center justify-between px-4">
                    <Label className="text-sm">Revision Duration</Label>
                    <Select
                      value={timetablePrefs.revisionDuration.toString()}
                      onValueChange={(v) =>
                        setTimetablePrefs({ ...timetablePrefs, revisionDuration: Number.parseInt(v) })
                      }
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="15">15 minutes</SelectItem>
                        <SelectItem value="30">30 minutes</SelectItem>
                        <SelectItem value="45">45 minutes</SelectItem>
                        <SelectItem value="60">1 hour</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Preferred Time */}
                <div className="p-4 bg-secondary/30 rounded-xl">
                  <div className="font-medium mb-3">Preferred Study Time</div>
                  <div className="flex gap-3">
                    <Button
                      variant={timetablePrefs.preferMorning ? "default" : "outline"}
                      size="sm"
                      onClick={() =>
                        setTimetablePrefs({ ...timetablePrefs, preferMorning: true, preferEvening: false })
                      }
                      className="flex-1"
                    >
                      Morning Person
                    </Button>
                    <Button
                      variant={timetablePrefs.preferEvening ? "default" : "outline"}
                      size="sm"
                      onClick={() =>
                        setTimetablePrefs({ ...timetablePrefs, preferMorning: false, preferEvening: true })
                      }
                      className="flex-1"
                    >
                      Night Owl
                    </Button>
                    <Button
                      variant={!timetablePrefs.preferMorning && !timetablePrefs.preferEvening ? "default" : "outline"}
                      size="sm"
                      onClick={() =>
                        setTimetablePrefs({ ...timetablePrefs, preferMorning: false, preferEvening: false })
                      }
                      className="flex-1"
                    >
                      Flexible
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(3)} className="flex-1">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                <Button onClick={() => setStep(5)} className="flex-1">
                  Continue
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 5: Review & Generate */}
        {step === 5 && (
          <Card className="shadow-lg">
            <CardHeader className="text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">Ready to Start!</CardTitle>
              <CardDescription>Here's a summary of your preferences</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 mb-6">
                <div className="p-4 bg-secondary/50 rounded-xl">
                  <div className="text-sm text-muted-foreground mb-1">Selected Subjects</div>
                  <div className="flex flex-wrap gap-2">
                    {selectedSubjects.map((subject) => (
                      <span
                        key={subject}
                        className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium"
                      >
                        {subject}
                      </span>
                    ))}
                    {customCourses.map((course) => (
                      <span
                        key={course.id}
                        className="px-3 py-1 bg-chart-2/20 text-chart-2 rounded-full text-sm font-medium"
                      >
                        {course.icon} {course.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-secondary/50 rounded-xl">
                  <div className="text-sm text-muted-foreground mb-1">Daily Study Time</div>
                  <div className="font-semibold">{dailyHours} hours per day</div>
                </div>

                <div className="p-4 bg-secondary/50 rounded-xl">
                  <div className="text-sm text-muted-foreground mb-1">Available Time Slots</div>
                  <div className="space-y-1">
                    {freeTimeSlots.map((slot, index) => (
                      <div key={index} className="font-semibold">
                        {slot.start} - {slot.end}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-secondary/50 rounded-xl">
                  <div className="text-sm text-muted-foreground mb-1">Timetable Preferences</div>
                  <div className="space-y-1 text-sm">
                    {timetablePrefs.includeBreaks && (
                      <div>{timetablePrefs.breakDuration} min breaks between sessions</div>
                    )}
                    {timetablePrefs.alternateSubjects && <div>Alternating subjects daily</div>}
                    {timetablePrefs.revisionTime && <div>{timetablePrefs.revisionDuration} min daily revision</div>}
                    <div>
                      {timetablePrefs.preferMorning
                        ? "Morning study preference"
                        : timetablePrefs.preferEvening
                          ? "Evening study preference"
                          : "Flexible timing"}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(4)} className="flex-1">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                <Button onClick={generateStudyPlan} className="flex-1">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate My Plan
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
