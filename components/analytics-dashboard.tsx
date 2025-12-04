"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { calculateTaskAnalytics, getPriorityDistribution, getStatusDistribution } from "@/lib/analytics"
import type { Task } from "@/lib/types"
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { CheckCircle2, Clock, AlertCircle, TrendingUp } from "lucide-react"

interface AnalyticsDashboardProps {
  tasks: Task[]
}

export function AnalyticsDashboard({ tasks }: AnalyticsDashboardProps) {
  const analytics = calculateTaskAnalytics(tasks)
  const priorityDist = getPriorityDistribution(tasks)
  const statusDist = getStatusDistribution(tasks)

  const priorityData = [
    { name: "High", value: priorityDist.high, fill: "oklch(0.58 0.25 27)" },
    { name: "Medium", value: priorityDist.medium, fill: "oklch(0.65 0.2 280)" },
    { name: "Low", value: priorityDist.low, fill: "oklch(0.6 0.15 200)" },
  ]

  const statusData = [
    { name: "To Do", value: statusDist.todo, fill: "oklch(0.6 0.15 200)" },
    { name: "In Progress", value: statusDist.inProgress, fill: "oklch(0.65 0.2 280)" },
    { name: "Completed", value: statusDist.completed, fill: "oklch(0.7 0.15 150)" },
  ]

  const stats = [
    {
      label: "Completion Rate",
      value: `${analytics.completionRate.toFixed(1)}%`,
      icon: TrendingUp,
      color: "text-blue-500",
    },
    {
      label: "Completed Today",
      value: analytics.tasksCompletedToday,
      icon: CheckCircle2,
      color: "text-green-500",
    },
    {
      label: "In Progress",
      value: analytics.inProgressTasks,
      icon: Clock,
      color: "text-yellow-500",
    },
    {
      label: "Avg. Completion",
      value: `${analytics.averageCompletionTime.toFixed(1)}d`,
      icon: AlertCircle,
      color: "text-purple-500",
    },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  </div>
                  <Icon className={`w-8 h-8 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Priority Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Task Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#8884d8">
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Weekly Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Total Tasks</p>
              <p className="text-3xl font-bold mt-1">{analytics.totalTasks}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Completed This Week</p>
              <p className="text-3xl font-bold mt-1">{analytics.tasksCompletedThisWeek}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Completed Today</p>
              <p className="text-3xl font-bold mt-1">{analytics.tasksCompletedToday}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Avg. Time to Complete</p>
              <p className="text-3xl font-bold mt-1">{analytics.averageCompletionTime.toFixed(1)}d</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
