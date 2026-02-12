import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions, isOperator, isAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const vehicles = await prisma.vehicle.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json(vehicles)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || (!isOperator(session) && !isAdmin(session))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const body = await req.json()
  const { type, name, description, imageUrl, costPerDay, costPerHour, costPerSixHours, costPerTwelveHours } = body
  const vehicle = await prisma.vehicle.create({
    data: {
      type,
      name,
      description: description ?? null,
      imageUrl: imageUrl ?? null,
      costPerDay: Number(costPerDay) || 0,
      costPerHour: Number(costPerHour) || 0,
      costPerSixHours: Number(costPerSixHours) || 0,
      costPerTwelveHours: Number(costPerTwelveHours) || 0,
    },
  })
  return NextResponse.json(vehicle)
}
