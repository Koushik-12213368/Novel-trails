import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions, isOperator, isAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || (!isOperator(session) && !isAdmin(session))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const users = await prisma.user.findMany({
    where: { role: 'USER', id: { not: 'system-operator' } },
    include: { rentals: { include: { vehicle: true } }, licenses: true },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(users)
}
