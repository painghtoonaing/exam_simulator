import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const exams = await db.exam.findMany({
      include: {
        examQuestions: {
          include: {
            question: {
              include: {
                options: true
              }
            }
          }
        },
        examAttempts: {
          orderBy: {
            startedAt: 'desc'
          },
          take: 1
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(exams)
  } catch (error) {
    console.error('Error fetching exams:', error)
    return NextResponse.json({ error: 'Failed to fetch exams' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, timeLimit, passingScore, questionIds } = body

    // Validate required fields
    if (!title || !questionIds || questionIds.length === 0) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Create exam with questions
    const exam = await db.exam.create({
      data: {
        title,
        description: description || null,
        timeLimit: timeLimit || null,
        passingScore: passingScore || 70,
        isPublished: false,
        examQuestions: {
          create: questionIds.map((questionId: string, index: number) => ({
            questionId,
            order: index + 1
          }))
        }
      },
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

    return NextResponse.json(exam, { status: 201 })
  } catch (error) {
    console.error('Error creating exam:', error)
    return NextResponse.json({ error: 'Failed to create exam' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    console.log('PUT request received for exam')
    
    const body = await request.json()
    console.log('PUT request body:', body)
    
    const { id, title, description, timeLimit, passingScore, questionIds } = body

    if (!id) {
      console.log('PUT error: Exam ID is required')
      return NextResponse.json({ error: 'Exam ID is required' }, { status: 400 })
    }

    console.log('PUT updating exam with ID:', id)

    // Validate required fields
    if (!title || !questionIds || questionIds.length === 0) {
      console.log('PUT error: Missing required fields')
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    console.log('PUT validation passed, deleting existing exam questions')

    // Delete existing exam questions and create new ones
    await db.examQuestion.deleteMany({
      where: { examId: id }
    })

    console.log('PUT deleted existing exam questions, creating new ones')

    // Update exam with new questions
    const exam = await db.exam.update({
      where: { id },
      data: {
        title,
        description: description || null,
        timeLimit: timeLimit || null,
        passingScore: passingScore || 70,
        examQuestions: {
          create: questionIds.map((questionId: string, index: number) => ({
            questionId,
            order: index + 1
          }))
        }
      },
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

    console.log('PUT exam updated successfully:', exam)

    return NextResponse.json(exam)
  } catch (error) {
    console.error('PUT error updating exam:', error)
    return NextResponse.json({ error: 'Failed to update exam' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Exam ID is required' }, { status: 400 })
    }

    // Delete the exam (examQuestions and examAnswers will be deleted due to cascade)
    await db.exam.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Exam deleted successfully' })
  } catch (error) {
    console.error('Error deleting exam:', error)
    return NextResponse.json({ error: 'Failed to delete exam' }, { status: 500 })
  }
}