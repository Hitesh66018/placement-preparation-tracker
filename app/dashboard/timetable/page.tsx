"use client"

import { useEffect, useState } from "react"
import { store } from "@/lib/store"
import type { DailyTimetable, TimetableEntry } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { CalendarIcon, Plus, Trash2, Save, Copy, Clock } from "lucide-react"

export default function TimetablePage() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [timetables, setTimetables] = useState<DailyTimetable[]>([])
  const [entries, setEntries] = useState<TimetableEntry[]>([])
  const [copyDialogOpen, setCopyDialogOpen] = useState(false)

  useEffect(() => {
    setTimetables(store.getTimetables())
  }, [])

  useEffect(() => {
    const dateStr = format(selectedDate, "yyyy-MM-dd")
    const existing = timetables.find((t) => t.date === dateStr)
    setEntries(existing?.entries || [])
  }, [selectedDate, timetables])

  const addEntry = () => {
    const newEntry: TimetableEntry = {
      id: Date.now().toString(),
      startTime: "09:00",
      endTime: "10:00",
      task: "",
    }
    setEntries([...entries, newEntry])
  }

  const updateEntry = (id: string, field: keyof TimetableEntry, value: string) => {
    setEntries(entries.map((entry) => (entry.id === id ? { ...entry, [field]: value } : entry)))
  }

  const deleteEntry = (id: string) => {
    setEntries(entries.filter((entry) => entry.id !== id))
  }

  const saveTimetable = () => {
    const dateStr = format(selectedDate, "yyyy-MM-dd")
    const existingIndex = timetables.findIndex((t) => t.date === dateStr)

    let updatedTimetables: DailyTimetable[]
    if (existingIndex >= 0) {
      updatedTimetables = timetables.map((t, i) => (i === existingIndex ? { ...t, entries } : t))
    } else {
      updatedTimetables = [...timetables, { date: dateStr, entries }]
    }

    store.setTimetables(updatedTimetables)
    setTimetables(updatedTimetables)

    // Update streak
    const today = format(new Date(), "yyyy-MM-dd")
    if (dateStr === today && entries.length > 0) {
      store.setStreak(store.getStreak() + 1)
    }
  }

  const copyToAllDays = () => {
    const currentMonth = selectedDate.getMonth()
    const currentYear = selectedDate.getFullYear()
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()

    const updatedTimetables = [...timetables]

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentYear, currentMonth, day)
      const dateStr = format(date, "yyyy-MM-dd")
      const existingIndex = updatedTimetables.findIndex((t) => t.date === dateStr)

      const newEntries = entries.map((e) => ({ ...e, id: `${dateStr}-${e.id}` }))

      if (existingIndex >= 0) {
        updatedTimetables[existingIndex] = { date: dateStr, entries: newEntries }
      } else {
        updatedTimetables.push({ date: dateStr, entries: newEntries })
      }
    }

    store.setTimetables(updatedTimetables)
    setTimetables(updatedTimetables)
    setCopyDialogOpen(false)
  }

  const formatTime12Hour = (time24: string) => {
    const [hours, minutes] = time24.split(":")
    const hour = Number.parseInt(hours)
    const ampm = hour >= 12 ? "PM" : "AM"
    const hour12 = hour % 12 || 12
    return `${hour12}:${minutes} ${ampm}`
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Daily Timetable</h1>
          <p className="text-muted-foreground">Plan your study schedule for each day</p>
        </div>

        {/* Date Picker */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-full sm:w-[240px] justify-start text-left font-normal",
                !selectedDate && "text-muted-foreground",
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => date && setSelectedDate(date)}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            Schedule for {format(selectedDate, "EEEE, MMMM d, yyyy")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {entries.length > 0 ? (
            <div className="space-y-3">
              {/* Table Header */}
              <div className="hidden sm:grid grid-cols-12 gap-4 px-3 py-2 bg-secondary/50 rounded-lg text-sm font-medium text-muted-foreground">
                <div className="col-span-3">Start Time</div>
                <div className="col-span-3">End Time</div>
                <div className="col-span-5">Task</div>
                <div className="col-span-1"></div>
              </div>

              {/* Entries */}
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 p-3 bg-card border border-border rounded-lg"
                >
                  <div className="sm:col-span-3">
                    <Label className="sm:hidden text-xs text-muted-foreground">Start Time</Label>
                    <Input
                      type="time"
                      value={entry.startTime}
                      onChange={(e) => updateEntry(entry.id, "startTime", e.target.value)}
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <Label className="sm:hidden text-xs text-muted-foreground">End Time</Label>
                    <Input
                      type="time"
                      value={entry.endTime}
                      onChange={(e) => updateEntry(entry.id, "endTime", e.target.value)}
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <Label className="sm:hidden text-xs text-muted-foreground">Task</Label>
                    <Input
                      placeholder="What will you study?"
                      value={entry.task}
                      onChange={(e) => updateEntry(entry.id, "task", e.target.value)}
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => deleteEntry(entry.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Clock className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground mb-4">No entries for this day</p>
              <Button onClick={addEntry}>
                <Plus className="w-4 h-4 mr-2" />
                Add First Entry
              </Button>
            </div>
          )}

          {/* Actions */}
          {entries.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-6 border-t border-border">
              <Button variant="outline" onClick={addEntry}>
                <Plus className="w-4 h-4 mr-2" />
                Add Row
              </Button>
              <Button onClick={saveTimetable}>
                <Save className="w-4 h-4 mr-2" />
                Save Timetable
              </Button>
              <Dialog open={copyDialogOpen} onOpenChange={setCopyDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="secondary">
                    <Copy className="w-4 h-4 mr-2" />
                    Copy to All Days of Month
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Copy Timetable to Entire Month?</DialogTitle>
                  </DialogHeader>
                  <p className="text-muted-foreground">
                    This will copy the current timetable to all days in {format(selectedDate, "MMMM yyyy")}. Existing
                    timetables will be overwritten.
                  </p>
                  <div className="flex gap-3 mt-4">
                    <Button variant="outline" onClick={() => setCopyDialogOpen(false)} className="flex-1">
                      Cancel
                    </Button>
                    <Button onClick={copyToAllDays} className="flex-1">
                      Copy to All Days
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Preview */}
      {entries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Schedule Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {entries
                .filter((e) => e.task)
                .sort((a, b) => a.startTime.localeCompare(b.startTime))
                .map((entry) => (
                  <div key={entry.id} className="flex items-center gap-4 p-3 bg-secondary/50 rounded-lg">
                    <div className="text-sm font-mono text-primary min-w-[140px]">
                      {formatTime12Hour(entry.startTime)} - {formatTime12Hour(entry.endTime)}
                    </div>
                    <div className="font-medium text-foreground">{entry.task}</div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
