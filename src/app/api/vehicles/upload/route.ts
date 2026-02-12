import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions, isOperator, isAdmin } from '@/lib/auth'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || (!isOperator(session) && !isAdmin(session))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const formData = await req.formData()
  const file = formData.get('file') as File | null
  if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 })

  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)
  const ext = path.extname(file.name) || '.jpg'
  const filename = `vehicle_${Date.now()}${ext}`
  const dir = path.join(process.cwd(), 'public', 'uploads')
  await mkdir(dir, { recursive: true })
  const filepath = path.join(dir, filename)
  await writeFile(filepath, buffer)
  const imageUrl = `/uploads/${filename}`

  return NextResponse.json({ imageUrl })
}

