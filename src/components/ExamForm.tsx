'use client'

import { useState, useEffect, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Plus, Trash2, Save, Eye, BookOpen, Filter } from 'lucide-react'

interface Question {
  id: string
  title: string
  content: string
  type: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE'
  difficulty: 'EASY' | 'MEDIUM' | 'HARD'
  category: string
  options: Array<{
    id: string
    text: string
    isCorrect: boolean
  }>
}

interface Exam {
  id?: string
  title: string
  description: string
  timeLimit: number
  passingScore: number
  isPublished?: boolean
  questionIds: string[]
  examQuestions?: Array<{
    id: string
    order: number
    question: {
      id: string
      title: string
      type: string
      difficulty: string
    }
  }>
}

interface ExamFormProps {
  initialData?: Exam | null
  onSave?: () => void
}

export default function ExamForm({ initialData, onSave }: ExamFormProps) {
  const [exam, setExam] = useState<Exam>({
    title: '',
    description: '',
    timeLimit: 60,
    passingScore: 70,
    questionIds: []
  })
  
  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(true)
  const [isPreview, setIsPreview] = useState(false)
  const [isEditing, setIsEditing] = useState(!!initialData)
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [filterType, setFilterType] = useState<string>('all')

  useEffect(() => {
    fetchQuestions()
  }, [])

  useEffect(() => {
    if (initialData) {
      setExam({
        id: initialData.id,
        title: initialData.title,
        description: initialData.description || '',
        timeLimit: initialData.timeLimit || 60,
        passingScore: initialData.passingScore,
        questionIds: initialData.examQuestions?.map(eq => eq.question.id) || []
      })
    }
  }, [initialData])

  const fetchQuestions = async () => {
    try {
      const response = await fetch('/api/questions')
      if (response.ok) {
        const data = await response.json()
        setQuestions(data)
      }
    } catch (error) {
      console.error('Error fetching questions:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleQuestionToggle = (questionId: string, checked: boolean) => {
    setExam(prev => ({
      ...prev,
      questionIds: checked 
        ? [...prev.questionIds, questionId]
        : prev.questionIds.filter(id => id !== questionId)
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (exam.questionIds.length === 0) {
      alert('Please select at least one question for the exam')
      return
    }

    try {
      const requestBody = {
        ...exam,
        ...(isEditing && exam.id && { id: exam.id })
      }
      
      const url = isEditing && exam.id ? `/api/exams?id=${exam.id}` : '/api/exams'
      const method = isEditing && exam.id ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      })

      console.log('Request URL:', url)
      console.log('Request method:', method)
      console.log('Request body:', requestBody)

      if (!response.ok) {
        const error = await response.json()
        console.error('API Error Response:', error)
        throw new Error(error.error || 'Failed to create exam')
      }

      const savedExam = await response.json()
      console.log('API Response Status:', response.status)
      console.log('Saved Exam:', savedExam)
      
      // Reset form or show success message
      alert(isEditing ? 'Exam updated successfully!' : 'Exam created successfully!')
      
      if (onSave) {
        onSave()
      }
      
      // Reset form to initial state if not editing
      if (!isEditing) {
        setExam({
          title: '',
          description: '',
          timeLimit: 60,
          passingScore: 70,
          questionIds: []
        })
      }
    } catch (error) {
      console.error('Error creating exam:', error)
      alert(`Error: ${error instanceof Error ? error.message : 'Failed to create exam'}`)
    }
  }

  const getSelectedQuestions = () => {
    return questions.filter(q => exam.questionIds.includes(q.id))
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'EASY': return 'bg-green-500/20 text-green-400 border-green-800'
      case 'MEDIUM': return 'bg-yellow-500/20 text-yellow-400 border-yellow-800'
      case 'HARD': return 'bg-red-500/20 text-red-400 border-red-800'
      default: return 'bg-muted text-muted-foreground'
    }
  }

  // Get unique values for filters
  const categories = useMemo(() => {
    const uniqueCategories = [...new Set(questions.map(q => q.category).filter(Boolean))]
    return uniqueCategories
  }, [questions])

  // Filter questions based on selected criteria
  const filteredQuestions = useMemo(() => {
    return questions.filter(question => {
      if (filterCategory !== 'all' && question.category !== filterCategory) return false
      if (filterType !== 'all' && question.type !== filterType) return false
      return true
    })
  }, [questions, filterCategory, filterType])

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Card>
          <CardContent className="text-center py-12">
            <p>Loading questions...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Create Exam</h1>
          <p className="text-muted-foreground">Create a new practice exam from your question bank</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isPreview} onOpenChange={setIsPreview}>
            <DialogTrigger asChild>
              <Button variant="outline" disabled={exam.questionIds.length === 0}>
                <Eye className="h-4 w-4 mr-2" />
                Preview ({exam.questionIds.length} questions)
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Exam Preview</DialogTitle>
                <DialogDescription>Review your exam before creating it</DialogDescription>
              </DialogHeader>
              <ExamPreview exam={exam} questions={getSelectedQuestions()} />
            </DialogContent>
          </Dialog>
          <Button 
            onClick={handleSubmit} 
            disabled={!exam.title || exam.questionIds.length === 0}
          >
            <Save className="h-4 w-4 mr-2" />
            {isEditing ? 'Update Exam' : 'Create Exam'}
          </Button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Exam Details</CardTitle>
              <CardDescription>Basic information about your exam</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Exam Title *</Label>
                <Input
                  id="title"
                  value={exam.title}
                  onChange={(e) => setExam(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter exam title"
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={exam.description}
                  onChange={(e) => setExam(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe what this exam covers..."
                  rows={3}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="timeLimit">Time Limit (minutes)</Label>
                  <Input
                    id="timeLimit"
                    type="number"
                    min="1"
                    value={exam.timeLimit}
                    onChange={(e) => setExam(prev => ({ ...prev, timeLimit: parseInt(e.target.value) || 0 }))}
                  />
                </div>

                <div>
                  <Label htmlFor="passingScore">Passing Score (%)</Label>
                  <Input
                    id="passingScore"
                    type="number"
                    min="0"
                    max="100"
                    value={exam.passingScore}
                    onChange={(e) => setExam(prev => ({ ...prev, passingScore: parseInt(e.target.value) || 0 }))}
                  />
                </div>
              </div>

              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium mb-2">Exam Summary</h4>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>• {exam.questionIds.length} questions selected</p>
                  <p>• {exam.timeLimit} minutes time limit</p>
                  <p>• {exam.passingScore}% required to pass</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Question Selection</CardTitle>
              <CardDescription>Choose questions for your exam</CardDescription>
            </CardHeader>
            <CardContent>
              {questions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">No Questions Available</h3>
                  <p className="mb-4">Create some questions first to build your exam</p>
                  <Button variant="outline" onClick={() => window.location.href = '/?tab=questions'}>
                    Create Questions
                  </Button>
                </div>
              ) : (
                <>
                  {/* Filters */}
                  <div className="mb-4 p-4 bg-muted rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <Filter className="h-4 w-4" />
                      <span className="font-medium text-sm">Filter Questions</span>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      <div>
                        <label className="text-xs font-medium mb-1 block">Category</label>
                        <Select value={filterCategory} onValueChange={setFilterCategory}>
                          <SelectTrigger className="h-8 text-sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Categories</SelectItem>
                            {categories.map(category => (
                              <SelectItem key={category} value={category}>{category}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="text-xs font-medium mb-1 block">Type</label>
                        <Select value={filterType} onValueChange={setFilterType}>
                          <SelectTrigger className="h-8 text-sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Types</SelectItem>
                            <SelectItem value="SINGLE_CHOICE">Single Choice</SelectItem>
                            <SelectItem value="MULTIPLE_CHOICE">Multiple Choice</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    {filteredQuestions.length !== questions.length && (
                      <div className="mt-2 text-xs text-muted-foreground">
                        Showing {filteredQuestions.length} of {questions.length} questions
                      </div>
                    )}
                  </div>

                  {/* Question List */}
                  <div className="space-y-3 max-h-80 overflow-y-auto">
                    {filteredQuestions.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <p>No questions match the selected filters</p>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="mt-2"
                          onClick={() => {
                            setFilterCategory('all')
                            setFilterType('all')
                          }}
                        >
                          Clear Filters
                        </Button>
                      </div>
                    ) : (
                      filteredQuestions.map((question) => (
                        <div key={question.id} className="flex items-start gap-3 p-3 border rounded-lg">
                          <Checkbox
                            id={question.id}
                            checked={exam.questionIds.includes(question.id)}
                            onCheckedChange={(checked) => handleQuestionToggle(question.id, checked as boolean)}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <Label htmlFor={question.id} className="font-medium truncate">
                                {question.title}
                              </Label>
                              <Badge variant="outline" className={getDifficultyColor(question.difficulty)}>
                                {question.difficulty}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {question.content}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs text-muted-foreground">
                                {question.type === 'SINGLE_CHOICE' ? 'Single Choice' : 'Multiple Choice'}
                              </span>
                              {question.category && (
                                <>
                                  <span className="text-xs text-muted-foreground">•</span>
                                  <span className="text-xs text-muted-foreground">{question.category}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  )
}

function ExamPreview({ exam, questions }: { exam: Exam; questions: Question[] }) {
  return (
    <div className="space-y-4">
      <div className="p-4 bg-muted rounded-lg">
        <h3 className="font-semibold text-lg mb-2">{exam.title}</h3>
        {exam.description && <p className="text-muted-foreground mb-3">{exam.description}</p>}
        <div className="grid gap-2 text-sm">
          <div className="flex justify-between">
            <span>Total Questions:</span>
            <span className="font-medium">{questions.length}</span>
          </div>
          <div className="flex justify-between">
            <span>Time Limit:</span>
            <span className="font-medium">{exam.timeLimit} minutes</span>
          </div>
          <div className="flex justify-between">
            <span>Passing Score:</span>
            <span className="font-medium">{exam.passingScore}%</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="font-medium">Questions Preview:</h4>
        {questions.map((question, index) => (
          <Card key={question.id}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Q{index + 1}: {question.title}</CardTitle>
                <Badge variant="outline" className="text-xs">
                  {question.type === 'SINGLE_CHOICE' ? 'Single' : 'Multiple'}
                </Badge>
              </div>
              <CardDescription className="line-clamp-2">{question.content}</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-1">
                {question.options.slice(0, 2).map((option) => (
                  <div key={option.id} className="text-sm text-muted-foreground">
                    • {option.text}
                  </div>
                ))}
                {question.options.length > 2 && (
                  <div className="text-sm text-muted-foreground">
                    • ... and {question.options.length - 2} more options
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}