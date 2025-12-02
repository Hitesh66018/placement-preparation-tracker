import { streamText, convertToModelMessages, tool } from "ai"
import { z } from "zod"

export async function POST(req: Request) {
  const { messages, context } = await req.json()

  const systemPrompt = `You are PrepTrack AI, an intelligent study assistant for placement preparation. 
You help students prepare for campus placements by providing personalized study recommendations.

Here is the student's current preparation context:
${context || "No context provided"}

Based on this context, you should:
1. Suggest what topics to study next based on their progress
2. Identify weak areas that need more attention
3. Recommend daily study plan improvements
4. Provide tips for interview preparation
5. Answer questions about DSA, OS, DBMS, CN, Aptitude, and System Design
6. Generate flexible timetables based on user preferences

When generating a timetable:
- Ask about their available time slots if not provided
- Consider breaks between sessions (10-15 min recommended)
- Alternate between theoretical and practical subjects
- Include revision time
- Account for energy levels (complex topics in morning/peak hours)
- Support alternate day schedules for certain subjects
- Be flexible with timing based on user constraints

Format timetables clearly with:
- Time slots (e.g., 9:00 AM - 10:30 AM)
- Subject/Topic
- Activity type (Study/Practice/Revision)
- Break indicators

Be encouraging, specific, and actionable in your responses. Keep responses concise but helpful.
When users ask for a timetable, ask clarifying questions first if needed:
- What time do they wake up / start studying?
- Do they prefer morning or evening study?
- Any fixed commitments to work around?
- Which subjects should be on alternate days?
- How long should each session be?`

  const modelMessages = messages ? convertToModelMessages(messages) : []

  const result = streamText({
    model: "openai/gpt-4o-mini",
    system: systemPrompt,
    messages: modelMessages,
    tools: {
      generateTimetable: tool({
        description: "Generate a flexible study timetable based on user preferences",
        parameters: z.object({
          startTime: z.string().describe("Start time for study (e.g., '9:00 AM')"),
          endTime: z.string().describe("End time for study (e.g., '6:00 PM')"),
          subjects: z.array(z.string()).describe("List of subjects to include"),
          sessionDuration: z.number().describe("Duration of each session in minutes"),
          breakDuration: z.number().describe("Break duration between sessions in minutes"),
          alternateSubjects: z.array(z.string()).optional().describe("Subjects to schedule on alternate days"),
          includeRevision: z.boolean().describe("Whether to include revision time"),
        }),
        execute: async ({
          startTime,
          endTime,
          subjects,
          sessionDuration,
          breakDuration,
          alternateSubjects,
          includeRevision,
        }) => {
          // Generate timetable logic
          const schedule = []
          const currentTime = startTime

          const parseTime = (time: string) => {
            const [timePart, period] = time.split(" ")
            const [hours, minutes] = timePart.split(":").map(Number)
            let hour24 = hours
            if (period === "PM" && hours !== 12) hour24 += 12
            if (period === "AM" && hours === 12) hour24 = 0
            return hour24 * 60 + minutes
          }

          const formatTime = (minutes: number) => {
            const hours = Math.floor(minutes / 60)
            const mins = minutes % 60
            const period = hours >= 12 ? "PM" : "AM"
            const hour12 = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours
            return `${hour12}:${mins.toString().padStart(2, "0")} ${period}`
          }

          let currentMinutes = parseTime(startTime)
          const endMinutes = parseTime(endTime)
          let subjectIndex = 0

          while (currentMinutes + sessionDuration <= endMinutes) {
            const sessionEnd = currentMinutes + sessionDuration
            const subject = subjects[subjectIndex % subjects.length]
            const isAlternate = alternateSubjects?.includes(subject)

            schedule.push({
              time: `${formatTime(currentMinutes)} - ${formatTime(sessionEnd)}`,
              subject,
              type: isAlternate ? "Alternate Day" : "Daily",
              activity: subjectIndex % 3 === 2 && includeRevision ? "Revision" : "Study",
            })

            currentMinutes = sessionEnd + breakDuration
            subjectIndex++
          }

          return { schedule, totalSessions: schedule.length }
        },
      }),
    },
  })

  return result.toUIMessageStreamResponse()
}
