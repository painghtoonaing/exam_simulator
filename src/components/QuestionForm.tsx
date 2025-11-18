'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Plus, Trash2, X, Save, Eye } from 'lucide-react'

interface Option {
  id: string
  text: string
  isCorrect: boolean
}

interface Question {
  id?: string
  title: string
  content: string
  type: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE'
  difficulty: 'EASY' | 'MEDIUM' | 'HARD'
  category: string
  tags: string
  explanations: string
  options: Option[]
}

interface QuestionFormProps {
  initialData?: Question | null
  onSave?: () => void
}

export default function QuestionForm({ initialData, onSave }: QuestionFormProps) {
  const [question, setQuestion] = useState<Question>({
    title: '',
    content: '',
    type: 'SINGLE_CHOICE',
    difficulty: 'MEDIUM',
    category: '',
    tags: '',
    explanations: '',
    options: [
      { id: '1', text: '', isCorrect: false },
      { id: '2', text: '', isCorrect: false },
      { id: '3', text: '', isCorrect: false },
      { id: '4', text: '', isCorrect: false }
    ]
  })

  const [isPreview, setIsPreview] = useState(false)
  const [isEditing, setIsEditing] = useState(!!initialData)

  useEffect(() => {
    if (initialData) {
      setQuestion(initialData)
    }
  }, [initialData])

  const addOption = () => {
    const newOption: Option = {
      id: Date.now().toString(),
      text: '',
      isCorrect: false
    }
    setQuestion(prev => ({
      ...prev,
      options: [...prev.options, newOption]
    }))
  }

  const removeOption = (id: string) => {
    if (question.options.length > 2) {
      setQuestion(prev => ({
        ...prev,
        options: prev.options.filter(opt => opt.id !== id)
      }))
    }
  }

  const updateOption = (id: string, field: keyof Option, value: string | boolean) => {
    setQuestion(prev => ({
      ...prev,
      options: prev.options.map(opt => 
        opt.id === id ? { ...opt, [field]: value } : opt
      )
    }))
  }

  const handleCorrectAnswerChange = (optionId: string, isCorrect: boolean) => {
    if (question.type === 'SINGLE_CHOICE') {
      // For single choice, only one option can be correct
      setQuestion(prev => ({
        ...prev,
        options: prev.options.map(opt => ({
          ...opt,
          isCorrect: opt.id === optionId ? isCorrect : false
        }))
      }))
    } else {
      // For multiple choice, toggle the selected option
      setQuestion(prev => ({
        ...prev,
        options: prev.options.map(opt => 
          opt.id === optionId ? { ...opt, isCorrect } : opt
        )
      }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const requestBody = {
        ...question,
        ...(isEditing && question.id && { id: question.id })
      }
      
      const url = isEditing && question.id ? `/api/questions?id=${question.id}` : '/api/questions'
      const method = isEditing && question.id ? 'PUT' : 'POST'
      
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
        throw new Error(error.error || 'Failed to save question')
      }

      const savedQuestion = await response.json()
      console.log('API Response Status:', response.status)
      console.log('Saved Question:', savedQuestion)
      
      // Reset form or show success message
      alert(isEditing ? 'Question updated successfully!' : 'Question saved successfully!')
      
      if (onSave) {
        onSave()
      }
      
      // Reset form to initial state if not editing
      if (!isEditing) {
        setQuestion({
          title: '',
          content: '',
          type: 'SINGLE_CHOICE',
          difficulty: 'MEDIUM',
          category: '',
          tags: '',
          explanations: '',
          options: [
            { id: '1', text: '', isCorrect: false },
            { id: '2', text: '', isCorrect: false },
            { id: '3', text: '', isCorrect: false },
            { id: '4', text: '', isCorrect: false }
          ]
        })
      }
    } catch (error) {
      console.error('Error saving question:', error)
      alert(`Error: ${error instanceof Error ? error.message : 'Failed to save question'}`)
    }
  }

  const hasCorrectAnswers = question.options.some(opt => opt.isCorrect)
  const allOptionsFilled = question.options.every(opt => opt.text.trim() !== '')

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Create Question</h1>
          <p className="text-muted-foreground">Add a new question to your question bank</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isPreview} onOpenChange={setIsPreview}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Question Preview</DialogTitle>
                <DialogDescription>See how your question will appear to students</DialogDescription>
              </DialogHeader>
              <QuestionPreview question={question} />
            </DialogContent>
          </Dialog>
          <Button 
            onClick={handleSubmit} 
            disabled={!question.title || !question.content || !allOptionsFilled || !hasCorrectAnswers}
          >
            <Save className="h-4 w-4 mr-2" />
            {isEditing ? 'Update Question' : 'Save Question'}
          </Button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Core details about your question</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="title">Question Title *</Label>
                <Input
                  id="title"
                  value={question.title}
                  onChange={(e) => setQuestion(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter a brief title for the question"
                  className="h-12"
                  required
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="type">Question Type</Label>
                  <Select 
                    value={question.type} 
                    onValueChange={(value: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE') => 
                      setQuestion(prev => ({ ...prev, type: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SINGLE_CHOICE">Single Choice</SelectItem>
                      <SelectItem value="MULTIPLE_CHOICE">Multiple Choice</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="difficulty">Difficulty</Label>
                  <Select 
                    value={question.difficulty} 
                    onValueChange={(value: 'EASY' | 'MEDIUM' | 'HARD') => 
                      setQuestion(prev => ({ ...prev, difficulty: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EASY">Easy</SelectItem>
                      <SelectItem value="MEDIUM">Medium</SelectItem>
                      <SelectItem value="HARD">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  value={question.category}
                  onChange={(e) => setQuestion(prev => ({ ...prev, category: e.target.value }))}
                  placeholder="e.g., Mathematics, Science, History"
                  className="h-12"
                />
              </div>

              <div>
                <Label htmlFor="tags">Tags (comma-separated)</Label>
                <Input
                  id="tags"
                  value={question.tags}
                  onChange={(e) => setQuestion(prev => ({ ...prev, tags: e.target.value }))}
                  placeholder="algebra, equations, problem-solving"
                  className="h-12"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="h-full">
            <CardHeader>
              <CardTitle>Answer Options</CardTitle>
              <CardDescription>
                {question.type === 'SINGLE_CHOICE' 
                  ? 'Select one correct answer' 
                  : 'Select one or more correct answers'
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 flex flex-col">
              {question.options.map((option, index) => (
                <div key={option.id} className="flex items-start gap-3 p-3 border rounded-lg">
                  <div className="flex items-center gap-2 mt-1">
                    {question.type === 'SINGLE_CHOICE' ? (
                      <RadioGroup
                        value={question.options.find(opt => opt.isCorrect)?.id || ''}
                        onValueChange={(value) => handleCorrectAnswerChange(value, true)}
                      >
                        <RadioGroupItem value={option.id} />
                      </RadioGroup>
                    ) : (
                      <Checkbox
                        checked={option.isCorrect}
                        onCheckedChange={(checked) => handleCorrectAnswerChange(option.id, checked as boolean)}
                      />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <Input
                      value={option.text}
                      onChange={(e) => updateOption(option.id, 'text', e.target.value)}
                      placeholder={`Option ${index + 1}`}
                      className={`h-12 ${option.isCorrect ? 'border-green-500' : ''}`}
                    />
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeOption(option.id)}
                    disabled={question.options.length <= 2}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}

              <div className="mt-auto space-y-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={addOption}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Option
                </Button>

                {!hasCorrectAnswers && allOptionsFilled && (
                  <div className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">
                    Please select at least one correct answer.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Question Content *</CardTitle>
            <CardDescription>Write detailed question text with scenarios, examples, or multiple paragraphs</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              id="content"
              value={question.content}
              onChange={(e) => setQuestion(prev => ({ ...prev, content: e.target.value }))}
              placeholder="Enter the full question text. You can use markdown formatting: **bold**, *italic*, `code`, [links](url), lists, etc. This is where you can provide context, background information, or detailed instructions for the question."
              rows={12}
              className="min-h-[300px] resize-y font-mono"
              required
            />
            <p className="text-xs text-muted-foreground">
              Supports markdown formatting (bold, italic, code, links, lists, etc.)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Explanation (Optional)</CardTitle>
            <CardDescription>Provide an explanation for the correct answer</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={question.explanations}
              onChange={(e) => setQuestion(prev => ({ ...prev, explanations: e.target.value }))}
              placeholder="Provide a detailed explanation for the correct answer(s). You can explain why they are right and why other options are incorrect. This helps students understand the concept better."
              rows={6}
              className="min-h-[150px] resize-y"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Supports markdown formatting
            </p>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}

function QuestionPreview({ question }: { question: Question }) {
  return (
    <div className="space-y-4">
      <div>
        <Badge variant="secondary" className="mb-2">
          {question.difficulty}
        </Badge>
        <h3 className="text-lg font-semibold mb-2">{question.title}</h3>
        <p className="text-muted-foreground mb-4">{question.content}</p>
      </div>

      <div className="space-y-2">
        {question.type === 'SINGLE_CHOICE' ? (
          <RadioGroup>
            {question.options.map((option) => (
              <div key={option.id} className="flex items-center space-x-2">
                <RadioGroupItem value={option.id} />
                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  {option.text || `Option ${question.options.indexOf(option) + 1}`}
                </label>
              </div>
            ))}
          </RadioGroup>
        ) : (
          <div className="space-y-2">
            {question.options.map((option) => (
              <div key={option.id} className="flex items-center space-x-2">
                <Checkbox />
                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  {option.text || `Option ${question.options.indexOf(option) + 1}`}
                </label>
              </div>
            ))}
          </div>
        )}
      </div>

      {question.explanations && (
        <div className="mt-4 p-3 bg-muted rounded-lg">
          <p className="text-sm font-medium mb-1">Explanation:</p>
          <p className="text-sm text-muted-foreground">{question.explanations}</p>
        </div>
      )}
    </div>
  )
}