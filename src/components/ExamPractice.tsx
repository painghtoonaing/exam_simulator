'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Clock, ArrowLeft, ArrowRight, CheckCircle, XCircle, Play, BookOpen } from 'lucide-react'

interface Exam {
  id: string
  title: string
  description?: string
  timeLimit?: number
  passingScore: number
  isPublished: boolean
  createdAt: string
  examQuestions: Array<{
    id: string
    order: number
    question: Question
  }>
}

interface Option {
  id: string
  text: string
  isCorrect: boolean
}

interface Question {
  id: string
  title: string
  content: string
  type: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE'
  difficulty: 'EASY' | 'MEDIUM' | 'HARD'
  category: string
  options: Option[]
  explanations?: string
}

interface ExamAttempt {
  id: string
  examId: string
  questionId: string
  selectedOptions: string[]
  isCorrect: boolean
  timeSpent: number
}

interface ExamPracticeProps {
  setActiveTab?: (tab: string) => void
}

export default function ExamPractice({ setActiveTab }: ExamPracticeProps) {
  const [exams, setExams] = useState<Exam[]>([])
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string[]>>({})
  const [showResults, setShowResults] = useState(false)
  const [timeSpent, setTimeSpent] = useState(0)
  const [startTime, setStartTime] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  // Memoize current answers to prevent unnecessary re-renders
  const currentQuestion = questions[currentQuestionIndex]
  const currentAnswers = currentQuestion ? answers[currentQuestion.id] || [] : []
  const memoizedCurrentAnswers = useMemo(() => currentAnswers, [answers, currentQuestion?.id])
  const progress = questions.length > 0 ? ((currentQuestionIndex + 1) / questions.length) * 100 : 0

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

  const startExam = (exam: Exam) => {
    const examQuestions = exam.examQuestions
      .sort((a, b) => a.order - b.order)
      .map(eq => eq.question)
    
    setQuestions(examQuestions)
    setSelectedExam(exam)
    setCurrentQuestionIndex(0)
    setAnswers({})
    setShowResults(false)
    setTimeSpent(0)
    setStartTime(Date.now())
  }

  const goBackToExamList = () => {
    setSelectedExam(null)
    setQuestions([])
    setCurrentQuestionIndex(0)
    setAnswers({})
    setShowResults(false)
    setTimeSpent(0)
    setStartTime(null)
  }

  useEffect(() => {
    if (startTime && !showResults) {
      const interval = setInterval(() => {
        setTimeSpent(Math.floor((Date.now() - startTime) / 1000))
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [startTime, showResults])

  const handleAnswerChange = useCallback((questionId: string, optionId: string, isSelected: boolean) => {
    setAnswers(prev => {
      const currentAnswers = prev[questionId] || []
      
      // Use the current question directly instead of searching
      const currentQuestion = questions[currentQuestionIndex]
      
      if (!currentQuestion) {
        return prev // Return previous state if no current question
      }
      
      if (currentQuestion.type === 'SINGLE_CHOICE') {
        return {
          ...prev,
          [questionId]: isSelected ? [optionId] : []
        }
      } else {
        if (isSelected) {
          return {
            ...prev,
            [questionId]: [...currentAnswers, optionId]
          }
        } else {
          return {
            ...prev,
            [questionId]: currentAnswers.filter(id => id !== optionId)
          }
        }
      }
    })
  }, [currentQuestionIndex, questions])

  const goToNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1)
    }
  }

  const goToPreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1)
    }
  }

  const submitExam = async () => {
    try {
      const response = await fetch('/api/attempts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          examId: selectedExam?.id,
          answers,
          timeSpent
        }),
      })

      if (response.ok) {
        const result = await response.json()
        console.log('Exam submitted successfully:', result)
      }
    } catch (error) {
      console.error('Error submitting exam:', error)
    }
    
    setShowResults(true)
  }

  const calculateScore = () => {
    let correct = 0
    questions.forEach(question => {
      const userAnswers = answers[question.id] || []
      const correctAnswers = question.options.filter(opt => opt.isCorrect).map(opt => opt.id)
      
      if (question.type === 'SINGLE_CHOICE') {
        if (userAnswers.length === 1 && correctAnswers.includes(userAnswers[0])) {
          correct++
        }
      } else {
        // For multiple choice, all correct answers must be selected and no incorrect ones
        const allCorrectSelected = correctAnswers.every(id => userAnswers.includes(id))
        const noIncorrectSelected = userAnswers.every(id => correctAnswers.includes(id))
        if (allCorrectSelected && noIncorrectSelected && userAnswers.length > 0) {
          correct++
        }
      }
    })
    return correct
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const renderMarkdown = (text: string) => {
    return text
      .replace(/\n\n/g, '<br><br>')
      .replace(/\n/g, '<br>')
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
      .replace(/`(.*?)`/g, '<code class="bg-muted px-1 py-0.5 rounded text-sm font-mono">$1</code>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">$1</a>')
      .replace(/^### (.*$)/gm, '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>')
      .replace(/^## (.*$)/gm, '<h2 class="text-xl font-bold mt-4 mb-2">$1</h2>')
      .replace(/^# (.*$)/gm, '<h1 class="text-2xl font-bold mt-4 mb-2">$1</h1>')
      .replace(/^\* (.*$)/gm, '<li class="ml-6">• $1</li>')
      .replace(/(<li.*<\/li>)(\s*<li.*<\/li>)*/gs, '<ul class="list-disc ml-6 space-y-1">$1$2</ul>')
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Card>
          <CardContent className="text-center py-12">
            <p>Loading exams...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!selectedExam) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight mb-4">Practice Mode</h2>
          <p className="text-muted-foreground mb-8">Choose an exam to start practicing</p>
        </div>

        {exams.length === 0 ? (
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>Ready to Practice?</CardTitle>
              <CardDescription>No exams available yet. Create some exams first!</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center py-8 text-muted-foreground">
                <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No available exams</h3>
                <p className="mb-4">Create an exam first to start practicing</p>
                <Button onClick={() => setActiveTab('exams')}>
                  Create Exam
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {exams.map((exam) => (
              <Card key={exam.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{exam.title}</CardTitle>
                    <Badge variant={exam.isPublished ? 'default' : 'secondary'}>
                      {exam.isPublished ? 'Published' : 'Draft'}
                    </Badge>
                  </div>
                  {exam.description && (
                    <CardDescription>{exam.description}</CardDescription>
                  )}
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex justify-between">
                      <span>Questions:</span>
                      <span className="font-medium">{exam.examQuestions.length}</span>
                    </div>
                    {exam.timeLimit && (
                      <div className="flex justify-between">
                        <span>Time Limit:</span>
                        <span className="font-medium">{exam.timeLimit} min</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Passing Score:</span>
                      <span className="font-medium">{exam.passingScore}%</span>
                    </div>
                  </div>
                  
                  <Button 
                    className="w-full" 
                    onClick={() => startExam(exam)}
                    disabled={exam.examQuestions.length === 0}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Start Practice
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    )
  }

  if (showResults) {
    const score = calculateScore()
    const percentage = Math.round((score / questions.length) * 100)

    return (
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Exam Results</CardTitle>
            <CardDescription>Your performance summary</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">{score}/{questions.length}</div>
              <div className="text-xl text-muted-foreground mb-4">{percentage}% Score</div>
              <Progress value={percentage} className="w-full max-w-md mx-auto" />
            </div>

            <div className="grid gap-4 md:grid-cols-3 text-center">
              <div>
                <div className="text-2xl font-bold text-green-600">{score}</div>
                <div className="text-sm text-muted-foreground">Correct</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-red-600">{questions.length - score}</div>
                <div className="text-sm text-muted-foreground">Incorrect</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{formatTime(timeSpent)}</div>
                <div className="text-sm text-muted-foreground">Time Spent</div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Question Review</h3>
              {questions.map((question, index) => {
                const userAnswers = answers[question.id] || []
                const correctAnswers = question.options.filter(opt => opt.isCorrect).map(opt => opt.id)
                const isCorrect = question.type === 'SINGLE_CHOICE' 
                  ? (userAnswers.length === 1 && correctAnswers.includes(userAnswers[0]))
                  : (correctAnswers.every(id => userAnswers.includes(id)) && 
                     userAnswers.every(id => correctAnswers.includes(id)) && 
                     userAnswers.length > 0)

                return (
                  <Card key={question.id} className={isCorrect ? 'border-green-200' : 'border-red-200'}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">Question {index + 1}</CardTitle>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">{question.difficulty}</Badge>
                          {isCorrect ? (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          ) : (
                            <XCircle className="h-5 w-5 text-red-600" />
                          )}
                        </div>
                      </div>
                      <div 
                        className="text-muted-foreground space-y-2"
                        dangerouslySetInnerHTML={{
                          __html: renderMarkdown(question.content)
                        }}
                      />
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {question.options.map(option => (
                        <div 
                          key={option.id} 
                          className={`p-2 rounded ${
                            option.isCorrect ? 'bg-green-500/20 text-green-400 border border-green-800' : 
                            userAnswers.includes(option.id) ? 'bg-red-500/20 text-red-400 border border-red-800' : 
                            'bg-muted text-muted-foreground'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {option.isCorrect && <CheckCircle className="h-4 w-4" />}
                            {!option.isCorrect && userAnswers.includes(option.id) && <XCircle className="h-4 w-4" />}
                            <span className="text-sm">{option.text}</span>
                          </div>
                        </div>
                      ))}
                      {question.explanations && (
                        <div className="mt-3 p-3 bg-muted rounded-lg">
                          <p className="text-sm font-medium mb-1">Explanation:</p>
                          <div 
                                    className="text-sm text-muted-foreground whitespace-pre-wrap"
                                    dangerouslySetInnerHTML={{
                                      __html: question.explanations
                                        .replace(/\n/g, '<br>')
                                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                                        .replace(/\*(.*?)\*/g, '<em>$1</em>')
                                        .replace(/`(.*?)`/g, '<code>$1</code>')
                                    }}
                                  />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            <div className="flex justify-center gap-4">
              <Button variant="outline" onClick={goBackToExamList}>
                Back to Exams
              </Button>
              <Button onClick={() => startExam(selectedExam)}>
                Practice Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Guard against rendering when no current question
  if (!currentQuestion || questions.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-muted-foreground">No question available</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{selectedExam?.title}</h2>
          <p className="text-muted-foreground">Question {currentQuestionIndex + 1} of {questions.length}</p>
        </div>
        <Button variant="outline" onClick={goBackToExamList}>
          Exit Exam
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">Question {currentQuestionIndex + 1} of {questions.length}</CardTitle>
              <CardDescription>{currentQuestion.category}</CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="secondary">{currentQuestion.difficulty}</Badge>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                {formatTime(timeSpent)}
              </div>
            </div>
          </div>
          <Progress value={progress} className="w-full" />
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-2">{currentQuestion.title}</h3>
            <div 
              className="text-muted-foreground mb-6 space-y-2"
              dangerouslySetInnerHTML={{
                __html: renderMarkdown(currentQuestion.content)
              }}
            />
          </div>

          <div className="space-y-3">
            {currentQuestion.type === 'SINGLE_CHOICE' ? (
              <form>
                <RadioGroup
                  value={memoizedCurrentAnswers[0] || ''}
                  onValueChange={(value) => handleAnswerChange(currentQuestion.id, value, true)}
                >
                  {currentQuestion.options.map((option) => (
                    <div key={option.id} className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
                      <RadioGroupItem value={option.id} id={option.id} />
                      <Label htmlFor={option.id} className="flex-1 cursor-pointer select-none">
                        {option.text}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </form>
            ) : (
              <form>
                <div className="space-y-2">
                  {currentQuestion.options.map((option) => (
                    <div key={option.id} className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
                      <Checkbox
                        id={option.id}
                        checked={memoizedCurrentAnswers.includes(option.id)}
                        onCheckedChange={(checked) => handleAnswerChange(currentQuestion.id, option.id, checked as boolean)}
                      />
                      <Label htmlFor={option.id} className="flex-1 cursor-pointer select-none">
                        {option.text}
                      </Label>
                    </div>
                  ))}
                </div>
              </form>
            )}
          </div>

          <div className="flex items-center justify-between pt-6">
            <Button
              variant="outline"
              onClick={goToPreviousQuestion}
              disabled={currentQuestionIndex === 0}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>

            <div className="text-sm text-muted-foreground">
              {currentAnswers.length > 0 
                ? `${currentAnswers.length} answer${currentAnswers.length > 1 ? 's' : ''} selected`
                : 'No answer selected'
              }
            </div>

            {currentQuestionIndex === questions.length - 1 ? (
              <Button onClick={submitExam}>
                Submit Exam
              </Button>
            ) : (
              <Button onClick={goToNextQuestion}>
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}