import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions, isOperator, isAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session || (!isOperator(session) && !isAdmin(session))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const { id } = await params
  const body = await req.json()

  if (body.accept === true) {
    const rental = await prisma.rental.update({
      where: { id },
      data: {
        status: 'ACCEPTED',
        dispatchTimerEnd: new Date(),
      },
      include: { vehicle: true, user: true },
    })
    return NextResponse.json(rental)
  }

  const data: Record<string, unknown> = {}
  if (body.dispatchTimerEnd) data.dispatchTimerEnd = new Date(body.dispatchTimerEnd)
  if (body.status) data.status = body.status
  if (body.totalCost != null) data.totalCost = Number(body.totalCost)
  if (body.notes != null) data.notes = body.notes

  const rental = await prisma.rental.update({
    where: { id },
    data,
    include: { vehicle: true, user: true },
  })
  return NextResponse.json(rental)
}
