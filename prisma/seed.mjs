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

  const count = await prisma.vehicle.count()
  if (count === 0) {
    const vehicles = [
      {
        type: 'CAR',
        name: 'Honda City',
        description: 'Sedan, 5 seats',
        costPerDay: 1500,
        costPerHour: 200,
        costPerSixHours: 900,
        costPerTwelveHours: 1300,
      },
      {
        type: 'CAR',
        name: 'Maruti Swift',
        description: 'Hatchback',
        costPerDay: 1200,
        costPerHour: 150,
        costPerSixHours: 750,
        costPerTwelveHours: 1050,
      },
      {
        type: 'BIKE',
        name: 'Honda Activa',
        description: 'Scooter',
        costPerDay: 400,
        costPerHour: 50,
        costPerSixHours: 250,
        costPerTwelveHours: 325,
      },
    ]
    for (const v of vehicles) {
      await prisma.vehicle.create({ data: v })
    }
  }

  console.log('Done! Log in with:')
  console.log('  User: test@test.com / test123')
  console.log('  Operator: operator / operator123')
  console.log('  Admin: admin / admin123')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
