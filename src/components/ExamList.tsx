'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Plus, Edit, Trash2, Eye, BookOpen, Clock, Target } from 'lucide-react'
import ExamForm from '@/components/ExamForm'

interface Exam {
  id: string
  title: string
  description: string
  timeLimit: number
  passingScore: number
  isPublished: boolean
  createdAt: string
  examQuestions: Array<{
    id: string
    order: number
    question: {
      title: string
      type: string
      difficulty: string
    }
  }>
}

interface ExamListProps {
  setActiveTab?: (tab: string) => void
}

export default function ExamList({ setActiveTab }: ExamListProps) {
  const [exams, setExams] = useState<Exam[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingExam, setEditingExam] = useState<Exam | null>(null)

  useEffect(() => {
    fetchExams()
  }, [])

  const fetchExams = async () => {
    try {
      const response = await fetch('/api/exams')
      if (response.ok) {
        const data = await response.json()
        setExams(data)
      }
    } catch (error) {
      console.error('Error fetching exams:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this exam? This action cannot be undone.')) {
      return
    }

    try {
      const response = await fetch(`/api/exams?id=${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setExams(prev => prev.filter(e => e.id !== id))
        alert('Exam deleted successfully')
      } else {
        const error = await response.json()
        alert(`Error: ${error.error}`)
      }
    } catch (error) {
      console.error('Error deleting exam:', error)
      alert('Failed to delete exam')
    }
  }

  const handleExamSaved = () => {
    setShowCreateForm(false)
    setEditingExam(null)
    fetchExams()
  }

  if (showCreateForm || editingExam) {
    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {editingExam ? 'Edit Exam' : 'Create Exam'}
            </h1>
            <p className="text-muted-foreground">
              {editingExam ? 'Update exam details' : 'Create a new practice exam'}
            </p>
          </div>
          <Button variant="outline" onClick={() => {
            setShowCreateForm(false)
            setEditingExam(null)
          }}>
            Back to List
          </Button>
        </div>
        <ExamForm 
          initialData={editingExam}
          onSave={handleExamSaved}
        />
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Exams</h1>
          <p className="text-muted-foreground">Manage your practice exams</p>
        </div>
        <Button onClick={() => setShowCreateForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create Exam
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Exams ({exams.length})</CardTitle>
          <CardDescription>Your collection of practice exams</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-12">
              <p>Loading exams...</p>
            </div>
          ) : exams.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <BookOpen className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No exams yet</h3>
              <p className="mb-4">Create your first exam to get started</p>
              <Button onClick={() => setShowCreateForm(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Exam
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Questions</TableHead>
                  <TableHead>Time Limit</TableHead>
                  <TableHead>Passing Score</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {exams.map((exam) => (
                  <TableRow key={exam.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{exam.title}</div>
                        {exam.description && (
                          <div className="text-sm text-muted-foreground line-clamp-2">
                            {exam.description}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Target className="h-4 w-4" />
                        <span className="text-sm">{exam.examQuestions.length}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {exam.timeLimit ? (
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          <span className="text-sm">{exam.timeLimit} min</span>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">No limit</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{exam.passingScore}%</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={exam.isPublished ? 'default' : 'secondary'}>
                        {exam.isPublished ? 'Published' : 'Draft'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {new Date(exam.createdAt).toLocaleDateString()}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>{exam.title}</DialogTitle>
                              <DialogDescription>Exam Preview</DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              {exam.description && (
                                <p className="text-muted-foreground">{exam.description}</p>
                              )}
                              <div className="grid gap-2 text-sm">
                                <div className="flex justify-between">
                                  <span>Questions:</span>
                                  <span className="font-medium">{exam.examQuestions.length}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span>Time Limit:</span>
                                  <span className="font-medium">
                                    {exam.timeLimit ? `${exam.timeLimit} minutes` : 'No limit'}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span>Passing Score:</span>
                                  <span className="font-medium">{exam.passingScore}%</span>
                                </div>
                              </div>
                              <div className="space-y-3">
                                <h4 className="font-medium">Questions:</h4>
                                {exam.examQuestions
                                  .sort((a, b) => a.order - b.order)
                                  .map((eq, index) => (
                                    <Card key={eq.id} className="p-3">
                                      <div className="flex items-center justify-between mb-2">
                                        <span className="font-medium">Q{index + 1}: {eq.question.title}</span>
                                        <div className="flex items-center gap-2">
                                          <Badge variant="outline" className="text-xs">
                                            {eq.question.type === 'SINGLE_CHOICE' ? 'Single' : 'Multiple'}
                                          </Badge>
                                          <Badge variant="outline" className="text-xs">
                                            {eq.question.difficulty}
                                          </Badge>
                                        </div>
                                      </div>
                                    </Card>
                                  ))}
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setEditingExam(exam)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDelete(exam.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}