"use client"

import { useEffect, useState } from "react"
import { store } from "@/lib/store"
import type { MonthlyPlan } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Calendar, Plus, Trash2, Target, Edit2 } from "lucide-react"

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

export default function MonthlyPlanPage() {
  const [plans, setPlans] = useState<MonthlyPlan[]>([])
  const [editingPlan, setEditingPlan] = useState<MonthlyPlan | null>(null)
  const [newTopic, setNewTopic] = useState("")
  const [newTarget, setNewTarget] = useState("")

  useEffect(() => {
    const storedPlans = store.getMonthlyPlans()
    if (storedPlans.length === 0) {
      // Generate default plans if none exist
      const user = store.getUser()
      const duration = Number.parseInt(user?.duration || "6")
      const now = new Date()
      const defaultPlans: MonthlyPlan[] = []

      for (let i = 0; i < duration; i++) {
        const planDate = new Date(now.getFullYear(), now.getMonth() + i, 1)
        defaultPlans.push({
          id: `month-${i}`,
          month: planDate.getMonth(),
          year: planDate.getFullYear(),
          target: `Complete core topics for Month ${i + 1}`,
          topics: [],
          progress: 0,
        })
      }
      store.setMonthlyPlans(defaultPlans)
      setPlans(defaultPlans)
    } else {
      setPlans(storedPlans)
    }
  }, [])

  const savePlans = (updatedPlans: MonthlyPlan[]) => {
    store.setMonthlyPlans(updatedPlans)
    setPlans(updatedPlans)
  }

  const addTopic = (planId: string) => {
    if (!newTopic.trim()) return
    const updatedPlans = plans.map((plan) =>
      plan.id === planId ? { ...plan, topics: [...plan.topics, newTopic.trim()] } : plan,
    )
    savePlans(updatedPlans)
    setNewTopic("")
  }

  const removeTopic = (planId: string, topicIndex: number) => {
    const updatedPlans = plans.map((plan) =>
      plan.id === planId ? { ...plan, topics: plan.topics.filter((_, i) => i !== topicIndex) } : plan,
    )
    savePlans(updatedPlans)
  }

  const updateTarget = (planId: string) => {
    if (!newTarget.trim()) return
    const updatedPlans = plans.map((plan) => (plan.id === planId ? { ...plan, target: newTarget.trim() } : plan))
    savePlans(updatedPlans)
    setNewTarget("")
    setEditingPlan(null)
  }

  const updateProgress = (planId: string, progress: number) => {
    const updatedPlans = plans.map((plan) =>
      plan.id === planId ? { ...plan, progress: Math.min(100, Math.max(0, progress)) } : plan,
    )
    savePlans(updatedPlans)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Monthly Plan</h1>
          <p className="text-muted-foreground">Plan and track your monthly preparation goals</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <Card key={plan.id} className="flex flex-col">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  {MONTH_NAMES[plan.month]} {plan.year}
                </CardTitle>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => {
                        setEditingPlan(plan)
                        setNewTarget(plan.target)
                      }}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Edit Monthly Target</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Target Goal</Label>
                        <Input
                          value={newTarget}
                          onChange={(e) => setNewTarget(e.target.value)}
                          placeholder="Enter your target for this month"
                        />
                      </div>
                      <Button onClick={() => updateTarget(plan.id)} className="w-full">
                        Save Target
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              {/* Target */}
              <div className="p-3 bg-primary/5 rounded-lg mb-4">
                <div className="flex items-center gap-2 mb-1">
                  <Target className="w-4 h-4 text-primary" />
                  <span className="text-xs font-medium text-primary">Monthly Target</span>
                </div>
                <p className="text-sm text-foreground">{plan.target}</p>
              </div>

              {/* Progress */}
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium text-foreground">{plan.progress}%</span>
                </div>
                <Progress value={plan.progress} className="h-2" />
                <div className="flex gap-2 mt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 bg-transparent"
                    onClick={() => updateProgress(plan.id, plan.progress - 10)}
                  >
                    -10%
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 bg-transparent"
                    onClick={() => updateProgress(plan.id, plan.progress + 10)}
                  >
                    +10%
                  </Button>
                </div>
              </div>

              {/* Topics */}
              <div className="flex-1">
                <div className="text-sm font-medium text-foreground mb-2">Topics</div>
                {plan.topics.length > 0 ? (
                  <ul className="space-y-1 mb-3">
                    {plan.topics.map((topic, index) => (
                      <li
                        key={index}
                        className="flex items-center justify-between text-sm p-2 bg-secondary/50 rounded-lg"
                      >
                        <span className="text-foreground">{topic}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-muted-foreground hover:text-destructive"
                          onClick={() => removeTopic(plan.id, index)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground mb-3">No topics added yet</p>
                )}

                {/* Add Topic */}
                <div className="flex gap-2">
                  <Input
                    placeholder="Add a topic..."
                    value={newTopic}
                    onChange={(e) => setNewTopic(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addTopic(plan.id)}
                    className="flex-1"
                  />
                  <Button size="icon" onClick={() => addTopic(plan.id)}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
