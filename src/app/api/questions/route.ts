import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const questions = await db.question.findMany({
      include: {
        options: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(questions)
  } catch (error) {
    console.error('Error fetching questions:', error)
    return NextResponse.json({ error: 'Failed to fetch questions' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, content, type, difficulty, category, tags, explanations, options } = body

    // Validate required fields
    if (!title || !content || !type || !options || options.length < 2) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Validate that at least one option is correct
    const hasCorrectAnswer = options.some((opt: any) => opt.isCorrect)
    if (!hasCorrectAnswer) {
      return NextResponse.json({ error: 'At least one option must be correct' }, { status: 400 })
    }

    // Create question with options
    const question = await db.question.create({
      data: {
        title,
        content,
        type,
        difficulty: difficulty || 'MEDIUM',
        category: category || null,
        tags: tags || null,
        explanations: explanations || null,
        options: {
          create: options.map((opt: any) => ({
            text: opt.text,
            isCorrect: opt.isCorrect
          }))
        }
      },
      include: {
        options: true
      }
    })

    return NextResponse.json(question, { status: 201 })
  } catch (error) {
    console.error('Error creating question:', error)
    return NextResponse.json({ error: 'Failed to create question' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    console.log('PUT request received')
    
    const body = await request.json()
    console.log('PUT request body:', body)
    
    const { id, title, content, type, difficulty, category, tags, explanations, options } = body

    if (!id) {
      console.log('PUT error: Question ID is required')
      return NextResponse.json({ error: 'Question ID is required' }, { status: 400 })
    }

    console.log('PUT updating question with ID:', id)

    // Validate required fields
    if (!title || !content || !type || !options || options.length < 2) {
      console.log('PUT error: Missing required fields')
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Validate that at least one option is correct
    const hasCorrectAnswer = options.some((opt: any) => opt.isCorrect)
    if (!hasCorrectAnswer) {
      console.log('PUT error: At least one option must be correct')
      return NextResponse.json({ error: 'At least one option must be correct' }, { status: 400 })
    }

    console.log('PUT validation passed, updating question and options')

    // First, update the question
    const updatedQuestion = await db.question.update({
      where: { id },
      data: {
        title,
        content,
        type,
        difficulty: difficulty || 'MEDIUM',
        category: category || null,
        tags: tags || null,
        explanations: explanations || null,
      },
      include: {
        options: true
      }
    })

    console.log('PUT question updated, now handling options')

    // Get existing options
    const existingOptions = updatedQuestion.options
    const incomingOptionIds = options.map((opt: any) => opt.id).filter(Boolean)
    
    // Delete options that are not in the incoming request (only if they're not referenced by exam answers)
    const optionsToDelete = existingOptions.filter(opt => !incomingOptionIds.includes(opt.id))
    
    for (const optionToDelete of optionsToDelete) {
      try {
        // Check if option is referenced by any exam answers
        const examAnswersCount = await db.examAnswer.count({
          where: { optionId: optionToDelete.id }
        })
        
        if (examAnswersCount === 0) {
          await db.option.delete({
            where: { id: optionToDelete.id }
          })
          console.log('PUT deleted option:', optionToDelete.id)
        } else {
          console.log('PUT skipping option deletion due to exam answers reference:', optionToDelete.id)
        }
      } catch (error) {
        console.log('PUT error deleting option:', optionToDelete.id, error)
        // Continue with other options if one fails
      }
    }

    // Update or create options
    for (const optionData of options) {
      if (optionData.id && existingOptions.some(opt => opt.id === optionData.id)) {
        // Update existing option
        await db.option.update({
          where: { id: optionData.id },
          data: {
            text: optionData.text,
            isCorrect: optionData.isCorrect
          }
        })
        console.log('PUT updated option:', optionData.id)
      } else {
        // Create new option
        await db.option.create({
          data: {
            text: optionData.text,
            isCorrect: optionData.isCorrect,
            questionId: id
          }
        })
        console.log('PUT created new option for question:', id)
      }
    }

    // Get the final updated question with all options
    const finalQuestion = await db.question.findUnique({
      where: { id },
      include: {
        options: true
      }
    })

    console.log('PUT question updated successfully:', finalQuestion)

    return NextResponse.json(finalQuestion)
  } catch (error) {
    console.error('PUT error updating question:', error)
    return NextResponse.json({ error: 'Failed to update question' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Question ID is required' }, { status: 400 })
    }

    // Delete the question (options will be deleted due to cascade)
    await db.question.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Question deleted successfully' })
  } catch (error) {
    console.error('Error deleting question:', error)
    return NextResponse.json({ error: 'Failed to delete question' }, { status: 500 })
  }
}