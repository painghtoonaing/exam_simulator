import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { examId, answers, timeSpent } = body

    // Validate required fields
    if (!examId || !answers) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Get exam with questions
    const exam = await db.exam.findUnique({
      where: { id: examId },
      include: {
        examQuestions: {
          include: {
            question: {
              include: {
                options: true
              }
            }
          }
        }
      }
    })

    if (!exam) {
      return NextResponse.json({ error: 'Exam not found' }, { status: 404 })
    }

    // Calculate score
    let correctAnswers = 0
    const totalQuestions = exam.examQuestions.length

    exam.examQuestions.forEach((examQuestion) => {
      const userAnswer = answers[examQuestion.questionId] || []
      const correctOptions = examQuestion.question.options
        .filter(opt => opt.isCorrect)
        .map(opt => opt.id)

      const questionType = examQuestion.question.type

      if (questionType === 'SINGLE_CHOICE') {
        if (userAnswer.length === 1 && correctOptions.includes(userAnswer[0])) {
          correctAnswers++
        }
      } else {
        // For multiple choice, all correct answers must be selected and no incorrect ones
        const allCorrectSelected = correctOptions.every(id => userAnswer.includes(id))
        const noIncorrectSelected = userAnswer.every(id => correctOptions.includes(id))
        if (allCorrectSelected && noIncorrectSelected && userAnswer.length > 0) {
          correctAnswers++
        }
      }
    })

    const score = Math.round((correctAnswers / totalQuestions) * 100)

    // Create exam attempt
    const attempt = await db.examAttempt.create({
      data: {
        examId,
        score,
        totalQuestions,
        correctAnswers,
        timeSpent: timeSpent || 0,
        completed: true,
        completedAt: new Date(),
        answers: {
          create: Object.entries(answers).map(([questionId, selectedOptions]) => {
            const examQuestion = exam.examQuestions.find(eq => eq.questionId === questionId)
            if (!examQuestion) return null

            return (selectedOptions as string[]).map((optionId, index) => ({
              examQuestionId: examQuestion.id,
              optionId,
              // Note: In a real app, you'd need to handle multiple answers per question differently
              // This is a simplified version
            })).filter(Boolean)
          }).flat()
        }
      },
      include: {
        answers: {
          include: {
            examQuestion: {
              include: {
                question: true
              }
            },
            option: true
          }
        }
      }
    })

    return NextResponse.json({
      attempt,
      score,
      correctAnswers,
      totalQuestions,
      passed: score >= exam.passingScore
    })
  } catch (error) {
    console.error('Error submitting exam attempt:', error)
    return NextResponse.json({ error: 'Failed to submit exam attempt' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const examId = searchParams.get('examId')

    const where = examId ? { examId } : {}

    const attempts = await db.examAttempt.findMany({
      where,
      include: {
        exam: {
          select: {
            title: true,
            passingScore: true
          }
        }
      },
      orderBy: {
        startedAt: 'desc'
      }
    })

    return NextResponse.json(attempts)
  } catch (error) {
    console.error('Error fetching attempts:', error)
    return NextResponse.json({ error: 'Failed to fetch attempts' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Attempt ID is required' }, { status: 400 })
    }

    // Delete the exam attempt (answers will be deleted due to cascade)
    await db.examAttempt.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Exam attempt deleted successfully' })
  } catch (error) {
    console.error('Error deleting exam attempt:', error)
    return NextResponse.json({ error: 'Failed to delete exam attempt' }, { status: 500 })
  }
}