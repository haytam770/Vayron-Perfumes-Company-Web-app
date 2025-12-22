import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

try {
  const userCount = await prisma.user.count()
  console.log(`✅ Database connection successful!`)
  console.log(`📊 Users in database: ${userCount}`)
  
  if (userCount > 0) {
    const users = await prisma.user.findMany({ take: 5, select: { email: true, name: true, role: true } })
    console.log(`\n📋 Sample users:`)
    users.forEach(u => console.log(`   - ${u.email} (${u.name}) - ${u.role}`))
  }
} catch (error) {
  console.error('❌ Database connection failed:', error.message)
} finally {
  await prisma.$disconnect()
}







