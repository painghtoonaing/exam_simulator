'use client'

import { useState, useEffect } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { BookOpen, PlusCircle, BarChart3, Clock, Users, Target } from 'lucide-react'
import QuestionList from '@/components/QuestionList'
import ExamList from '@/components/ExamList'
import ExamPractice from '@/components/ExamPractice'
import ResultsDashboard from '@/components/ResultsDashboard'

interface DashboardStats {
  totalQuestions: number
  totalExams: number
  totalAttempts: number
  averageScore: number
}

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [stats, setStats] = useState<DashboardStats>({
    totalQuestions: 0,
    totalExams: 0,
    totalAttempts: 0,
    averageScore: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  useEffect(() => {
    if (activeTab === 'dashboard') {
      fetchDashboardStats()
    }
  }, [activeTab])

  const fetchDashboardStats = async () => {
    try {
      // Fetch questions count
      const questionsResponse = await fetch('/api/questions')
      const questions = questionsResponse.ok ? await questionsResponse.json() : []
      
      // Fetch exams count
      const examsResponse = await fetch('/api/exams')
      const exams = examsResponse.ok ? await examsResponse.json() : []
      
      // Fetch attempts count and calculate average score
      const attemptsResponse = await fetch('/api/attempts')
      const attempts = attemptsResponse.ok ? await attemptsResponse.json() : []
      
      const averageScore = attempts.length > 0 
        ? Math.round(attempts.reduce((sum: number, attempt: any) => sum + attempt.score, 0) / attempts.length)
        : 0

      console.log('Dashboard stats:', { questions: questions.length, exams: exams.length, attempts: attempts.length, averageScore })

      setStats({
        totalQuestions: questions.length,
        totalExams: exams.length,
        totalAttempts: attempts.length,
        averageScore
      })
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BookOpen className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">Exam Practice Simulator</h1>
            </div>
            <Badge variant="secondary">Beta</Badge>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="questions">Questions</TabsTrigger>
            <TabsTrigger value="exams">Exams</TabsTrigger>
            <TabsTrigger value="practice">Practice</TabsTrigger>
            <TabsTrigger value="results">Results</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Questions</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{loading ? '...' : stats.totalQuestions}</div>
                  <p className="text-xs text-muted-foreground">Across all categories</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Exams Created</CardTitle>
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{loading ? '...' : stats.totalExams}</div>
                  <p className="text-xs text-muted-foreground">Ready to practice</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Practice Sessions</CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{loading ? '...' : stats.totalAttempts}</div>
                  <p className="text-xs text-muted-foreground">Completed attempts</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Average Score</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{loading ? '...' : `${stats.averageScore}%`}</div>
                  <p className="text-xs text-muted-foreground">Across all attempts</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="questions" className="space-y-6">
            <QuestionList setActiveTab={setActiveTab} />
          </TabsContent>

          <TabsContent value="exams" className="space-y-6">
            <ExamList setActiveTab={setActiveTab} />
          </TabsContent>

          <TabsContent value="practice" className="space-y-6">
            <ExamPractice setActiveTab={setActiveTab} />
          </TabsContent>

          <TabsContent value="results" className="space-y-6">
            <ResultsDashboard />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}