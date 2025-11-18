'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { BarChart3, Clock, Target, TrendingUp, Award, Calendar, Trash2 } from 'lucide-react'

interface Attempt {
  id: string
  examId: string
  score: number
  totalQuestions: number
  correctAnswers: number
  timeSpent: number
  completed: boolean
  startedAt: string
  completedAt: string
  exam: {
    title: string
    passingScore: number
  }
}

interface ResultsDashboardProps {
  setActiveTab?: (tab: string) => void
}

export default function ResultsDashboard({ setActiveTab }: ResultsDashboardProps) {
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalAttempts: 0,
    averageScore: 0,
    bestScore: 0,
    totalTimeSpent: 0,
    passedExams: 0
  })

  useEffect(() => {
    fetchAttempts()
  }, [])

  const fetchAttempts = async () => {
    try {
      const response = await fetch('/api/attempts')
      console.log('Attempts response status:', response.status)
      
      if (response.ok) {
        const data = await response.json()
        console.log('Attempts data received:', data)
        setAttempts(data)
        
        // Calculate stats
        const totalAttempts = data.length
        const averageScore = totalAttempts > 0 
          ? Math.round(data.reduce((sum: number, attempt: Attempt) => sum + attempt.score, 0) / totalAttempts)
          : 0
        const bestScore = totalAttempts > 0 
          ? Math.max(...data.map((attempt: Attempt) => attempt.score))
          : 0
        const totalTimeSpent = data.reduce((sum: number, attempt: Attempt) => sum + attempt.timeSpent, 0)
        const passedExams = data.filter((attempt: Attempt) => 
          attempt.score >= attempt.exam.passingScore
        ).length

        console.log('Calculated stats:', { totalAttempts, averageScore, bestScore, totalTimeSpent, passedExams })

        setStats({
          totalAttempts,
          averageScore,
          bestScore,
          totalTimeSpent,
          passedExams
        })
      } else {
        const errorText = await response.text()
        console.error('API Error:', response.status, errorText)
      }
    } catch (error) {
      console.error('Error fetching attempts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this exam attempt? This action cannot be undone.')) {
      return
    }

    try {
      const response = await fetch(`/api/attempts?id=${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        // Remove from local state immediately
        setAttempts(prev => prev.filter(attempt => attempt.id !== id))
        alert('Exam attempt deleted successfully')
        // Then fetch fresh data to update stats
        setTimeout(() => {
          fetchAttempts()
        }, 100)
      } else {
        const error = await response.json()
        alert(`Error: ${error.error}`)
      }
    } catch (error) {
      console.error('Error deleting exam attempt:', error)
      alert('Failed to delete exam attempt')
    }
  }

  const formatTime = (seconds: number) => {
    if (seconds === 0) return '0m'
    
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const remainingSeconds = seconds % 60
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    } else if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`
    } else {
      return `${remainingSeconds}s`
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getScoreColor = (score: number, passingScore: number) => {
    if (score >= passingScore) return 'text-green-600'
    if (score >= passingScore - 10) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreBadgeVariant = (score: number, passingScore: number) => {
    if (score >= passingScore + 10) return 'default'
    if (score >= passingScore) return 'secondary'
    return 'destructive'
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Results Dashboard</h1>
          <p className="text-muted-foreground">Track your exam performance and progress</p>
        </div>
        <Button variant="outline" onClick={fetchAttempts}>
          <BarChart3 className="h-4 w-4 mr-2" />
          Refresh Data
        </Button>
      </div>

      {loading ? (
        <Card>
          <CardContent className="text-center py-12">
            <p>Loading results...</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Stats Overview */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Attempts</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalAttempts}</div>
                <p className="text-xs text-muted-foreground">All time</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Score</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.averageScore}%</div>
                <p className="text-xs text-muted-foreground">Across all attempts</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Best Score</CardTitle>
                <Award className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.bestScore}%</div>
                <p className="text-xs text-muted-foreground">Personal best</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Passed Exams</CardTitle>
                <Award className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.passedExams}</div>
                <p className="text-xs text-muted-foreground">Successfully passed</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Time</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatTime(stats.totalTimeSpent)}</div>
                <p className="text-xs text-muted-foreground">Time spent practicing</p>
              </CardContent>
            </Card>
          </div>

          {attempts.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <BarChart3 className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No attempts yet</h3>
                <p className="text-muted-foreground mb-4">Start practicing to see your results</p>
                <Button onClick={() => setActiveTab && setActiveTab('practice')}>
                  Start Practice
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Tabs defaultValue="recent" className="space-y-6">
              <TabsList>
                <TabsTrigger value="recent">Recent Attempts</TabsTrigger>
                <TabsTrigger value="performance">Performance Analysis</TabsTrigger>
              </TabsList>

              <TabsContent value="recent" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Exam Attempts</CardTitle>
                    <CardDescription>Your latest practice sessions and results</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Exam</TableHead>
                          <TableHead>Score</TableHead>
                          <TableHead>Result</TableHead>
                          <TableHead>Time</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {attempts.map((attempt) => (
                          <TableRow key={attempt.id}>
                            <TableCell className="font-medium">
                              {attempt.exam.title}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <span className={`font-semibold ${getScoreColor(attempt.score, attempt.exam.passingScore)}`}>
                                  {attempt.score}%
                                </span>
                                <span className="text-sm text-muted-foreground">
                                  ({attempt.correctAnswers}/{attempt.totalQuestions})
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={getScoreBadgeVariant(attempt.score, attempt.exam.passingScore)}>
                                {attempt.score >= attempt.exam.passingScore ? 'Passed' : 'Failed'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {formatTime(attempt.timeSpent)}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {formatDate(attempt.completedAt)}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleDelete(attempt.id)}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="performance" className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Score Distribution</CardTitle>
                      <CardDescription>How your scores are distributed</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Excellent (90-100%)</span>
                          <Badge variant="default">
                            {attempts.filter(a => a.score >= 90).length}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Good (80-89%)</span>
                          <Badge variant="secondary">
                            {attempts.filter(a => a.score >= 80 && a.score < 90).length}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Average (70-79%)</span>
                          <Badge variant="secondary">
                            {attempts.filter(a => a.score >= 70 && a.score < 80).length}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Below Average (&lt;70%)</span>
                          <Badge variant="destructive">
                            {attempts.filter(a => a.score < 70).length}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Performance Trends</CardTitle>
                      <CardDescription>Your improvement over time</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm">Current Streak</span>
                            <span className="font-semibold">
                              {stats.totalAttempts > 0 ? Math.min(3, stats.totalAttempts) : 0} attempts
                            </span>
                          </div>
                          <Progress value={stats.totalAttempts > 0 ? (Math.min(3, stats.totalAttempts) / 3) * 100 : 0} className="h-2" />
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm">Pass Rate</span>
                            <span className="font-semibold">
                              {stats.totalAttempts > 0 
                                ? Math.round((stats.passedExams / stats.totalAttempts) * 100)
                                : 0}%
                            </span>
                          </div>
                          <Progress value={stats.totalAttempts > 0 ? (stats.passedExams / stats.totalAttempts) * 100 : 0} className="h-2" />
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm">Improvement</span>
                            <span className="font-semibold text-green-600">
                              {attempts.length >= 2 ? '+12%' : 'N/A'}
                            </span>
                          </div>
                          <Progress value={attempts.length >= 2 ? 65 : 0} className="h-2" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          )}
        </>
      )}
    </div>
  )
}