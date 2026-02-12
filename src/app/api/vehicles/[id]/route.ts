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
  const vehicle = await prisma.vehicle.update({
    where: { id },
    data: {
      ...(body.type != null && { type: body.type }),
      ...(body.name != null && { name: body.name }),
      ...(body.description != null && { description: body.description }),
      ...(body.imageUrl != null && { imageUrl: body.imageUrl }),
      ...(body.costPerDay != null && { costPerDay: Number(body.costPerDay) }),
      ...(body.costPerHour != null && { costPerHour: Number(body.costPerHour) }),
      ...(body.costPerSixHours != null && { costPerSixHours: Number(body.costPerSixHours) }),
      ...(body.costPerTwelveHours != null && { costPerTwelveHours: Number(body.costPerTwelveHours) }),
      ...(body.available != null && { available: body.available }),
    },
  })
  return NextResponse.json(vehicle)
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  // Allow both admins and operators to delete vehicles
  if (!session || (!isAdmin(session) && !isOperator(session))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const { id } = await params
  await prisma.vehicle.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
