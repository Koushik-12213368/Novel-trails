import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(req: Request) {
  const body = await req.json()
  const { email, mobile, password, name } = body
  if ((!email && !mobile) || !password) {
    return NextResponse.json({ error: 'Email or mobile and password required' }, { status: 400 })
  }
  const existing = await prisma.user.findFirst({
    where: {
      OR: [
        ...(email ? [{ email }] : []),
        ...(mobile ? [{ mobile }] : []),
      ],
    },
  })
  if (existing) return NextResponse.json({ error: 'User already exists' }, { status: 409 })
  const hash = await bcrypt.hash(password, 12)
  const user = await prisma.user.create({
    data: {
      email: email || null,
      mobile: mobile || null,
      password: hash,
      name: name || null,
      role: 'USER',
    },
  })
  return NextResponse.json({ id: user.id, email: user.email, mobile: user.mobile })
}
