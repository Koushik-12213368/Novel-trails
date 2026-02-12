import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const uid = session.user.id
  if (uid.startsWith('operator_') || uid.startsWith('admin_')) {
    const rental = await prisma.rental.findUnique({
      where: { id: (await params).id },
      include: { vehicle: true, user: true },
    })
    return rental ? NextResponse.json(rental) : NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  const rental = await prisma.rental.findFirst({
    where: { id: (await params).id, userId: uid },
    include: { vehicle: true },
  })
  return rental ? NextResponse.json(rental) : NextResponse.json({ error: 'Not found' }, { status: 404 })
}
