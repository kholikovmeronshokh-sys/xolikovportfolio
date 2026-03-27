import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { getProjects, saveProjects, StorageConfigError } from '@/lib/projectStore'

function verifyToken(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) return false

  const token = authHeader.split(' ')[1]
  try {
    jwt.verify(token, process.env.JWT_SECRET || 'secret')
    return true
  } catch {
    return false
  }
}

export async function GET() {
  try {
    return NextResponse.json(await getProjects())
  } catch (error) {
    console.error('GET Error:', error)
    return NextResponse.json([])
  }
}

export async function POST(request: NextRequest) {
  if (!verifyToken(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  try {
    const body = await request.json()
    
    const newProject = {
      id: Date.now().toString(),
      title: body.title,
      description: body.description,
      category: body.category || '',
      link: body.link || '',
      images: body.images || [],
      video: body.video || '',
      createdAt: new Date().toISOString()
    }
    
    const projects = await getProjects()
    projects.unshift(newProject)
    await saveProjects(projects)
    
    return NextResponse.json(newProject)
  } catch (error) {
    console.error('POST Error:', error)
    if (error instanceof StorageConfigError) {
      return NextResponse.json({ error: error.message }, { status: 503 })
    }
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  if (!verifyToken(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  try {
    const body = await request.json()
    const { id, ...updates } = body
    
    const projects = await getProjects()
    const index = projects.findIndex((p: any) => p.id === id)

    if (index !== -1) {
      projects[index] = { ...projects[index], ...updates }
      await saveProjects(projects)
      return NextResponse.json(projects[index])
    }
    
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  } catch (error) {
    console.error('PUT Error:', error)
    if (error instanceof StorageConfigError) {
      return NextResponse.json({ error: error.message }, { status: 503 })
    }
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  if (!verifyToken(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    const projects = await getProjects()
    const filtered = projects.filter((p: any) => p.id !== id)
    await saveProjects(filtered)
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('DELETE Error:', error)
    if (error instanceof StorageConfigError) {
      return NextResponse.json({ error: error.message }, { status: 503 })
    }
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
