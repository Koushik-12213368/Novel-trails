import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions, isOperator, isAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { RentalStatus } from '@prisma/client'

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const userId = searchParams.get('userId')
  const status = searchParams.get('status')

  if (isOperator(session) || isAdmin(session)) {
    const rentals = await prisma.rental.findMany({
      where: {
        ...(userId && { userId }),
        ...(status && { status: status as RentalStatus }),
      },
      include: { user: true, vehicle: true },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(rentals)
  }

  const uid = session.user?.id
  if (!uid || uid.startsWith('operator_') || uid.startsWith('admin_'))
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const rentals = await prisma.rental.findMany({
    where: { userId: uid },
    include: { vehicle: true },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(rentals)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const uid = session.user.id
  if (uid.startsWith('operator_') || uid.startsWith('admin_'))
    return NextResponse.json({ error: 'Only users can create rentals' }, { status: 403 })

  const body = await req.json()
  const { vehicleId, lpuRegistration, licenseId } = body
  if (!vehicleId) return NextResponse.json({ error: 'vehicleId required' }, { status: 400 })

  const rental = await prisma.rental.create({
    data: {
      userId: uid,
      vehicleId,
      status: 'WAITING_ACCEPTANCE',
      lpuRegistration: lpuRegistration ?? null,
      licenseId: licenseId ?? null,
    },
    include: { vehicle: true, user: true },
  })
  return NextResponse.json(rental)
}
