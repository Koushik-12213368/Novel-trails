import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const operatorUser = process.env.DEFAULT_OPERATOR_USER || 'operator'
  const operatorPass = process.env.DEFAULT_OPERATOR_PASS || 'operator123'
  const adminUser = process.env.DEFAULT_ADMIN_USER || 'admin'
  const adminPass = process.env.DEFAULT_ADMIN_PASS || 'admin123'

  const opHash = await bcrypt.hash(operatorPass, 12)
  const adminHash = await bcrypt.hash(adminPass, 12)

  await prisma.operator.upsert({
    where: { username: operatorUser },
    create: { username: operatorUser, password: opHash, name: 'Operator' },
    update: { password: opHash },
  })

  await prisma.admin.upsert({
    where: { username: adminUser },
    create: { username: adminUser, password: adminHash, name: 'Admin' },
    update: { password: adminHash },
  })

  // System operator user for receiving messages from customers
  await prisma.user.upsert({
    where: { id: 'system-operator' },
    create: {
      id: 'system-operator',
      email: 'operator@drivehub.local',
      name: 'Operator',
      role: 'OPERATOR',
    },
    update: {},
  })

  // Test user for development (email: test@test.com, password: test123)
  const testUserHash = await bcrypt.hash('test123', 12)
  await prisma.user.upsert({
    where: { email: 'test@test.com' },
    create: {
      email: 'test@test.com',
      name: 'Test User',
      password: testUserHash,
      role: 'USER',
    },
    update: { password: testUserHash },
  })

  const count = await prisma.vehicle.count()
  if (count === 0) {
    const vehicles = [
      { type: 'CAR' as const, name: 'Honda City', description: 'Sedan, 5 seats', costPerDay: 1500, costPerHour: 200 },
      { type: 'CAR' as const, name: 'Maruti Swift', description: 'Hatchback', costPerDay: 1200, costPerHour: 150 },
      { type: 'BIKE' as const, name: 'Honda Activa', description: 'Scooter', costPerDay: 400, costPerHour: 50 },
    ]
    for (const v of vehicles) {
      await prisma.vehicle.create({ data: v })
    }
  }

  console.log('Seeded operator:', operatorUser, '/ pass:', operatorPass)
  console.log('Seeded admin:', adminUser, '/ pass:', adminPass)
  console.log('Seeded test user: test@test.com / pass: test123')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
