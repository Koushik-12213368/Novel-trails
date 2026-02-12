import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions, isOperator, isAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const rentalId = searchParams.get('rentalId')
  if (!rentalId) return NextResponse.json({ error: 'rentalId required' }, { status: 400 })

  const rental = await prisma.rental.findUnique({
    where: { id: rentalId },
    include: { user: true },
  })
  if (!rental) return NextResponse.json({ error: 'Rental not found' }, { status: 404 })

  const uid = session.user?.id
  if (!uid) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const isOp = isOperator(session) || isAdmin(session)
  if (!isOp && rental.userId !== uid)
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const messages = await prisma.message.findMany({
    where: { rentalId },
    include: { sender: { select: { id: true, name: true, image: true } } },
    orderBy: { createdAt: 'asc' },
  })
  return NextResponse.json(messages.map(m => ({
    ...m,
    senderName: m.sender?.name ?? (m.senderType === 'operator' ? 'Operator' : m.senderType === 'admin' ? 'Admin' : 'User'),
  })))
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { rentalId, receiverId, content } = body
  if (!rentalId || !receiverId || !content)
    return NextResponse.json({ error: 'rentalId, receiverId, content required' }, { status: 400 })

  const rental = await prisma.rental.findUnique({
    where: { id: rentalId },
    include: { user: true },
  })
  if (!rental) return NextResponse.json({ error: 'Rental not found' }, { status: 404 })

  const uid = session.user.id
  const isOp = isOperator(session) || isAdmin(session)

  if (!isOp && rental.userId !== uid) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  if (isOp && rental.userId !== receiverId) return NextResponse.json({ error: 'Invalid receiver' }, { status: 400 })
  if (!isOp && rental.userId === uid && receiverId !== rental.userId) return NextResponse.json({ error: 'Invalid receiver' }, { status: 400 })

  const msg = await prisma.message.create({
    data: {
      rentalId,
      senderId: isOp ? null : uid,
      senderType: isOp ? (isAdmin(session) ? 'admin' : 'operator') : null,
      receiverId,
      content,
    },
    include: { sender: { select: { id: true, name: true } } },
  })
  return NextResponse.json({ ...msg, senderName: isOp ? (isAdmin(session) ? 'Admin' : 'Operator') : msg.sender?.name })
}
