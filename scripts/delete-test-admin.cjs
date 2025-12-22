const { PrismaClient } = require('@prisma/client')

// Force the correct database path
process.env.DATABASE_URL = process.env.DATABASE_URL || 'file:./prisma/dev.db'

const prisma = new PrismaClient()

async function deleteTestAdmin() {
  console.log('🗑️  Deleting test admin account (admin@test.com)...\n')

  try {
    const admin = await prisma.user.findUnique({
      where: { email: 'admin@test.com' },
    })

    if (!admin) {
      console.log('ℹ️  No test admin account found (admin@test.com)\n')
      await prisma.$disconnect()
      return
    }

    // Delete the admin (cascade will delete AdminProfile)
    await prisma.user.delete({
      where: { id: admin.id },
    })

    console.log('✅ Test admin account deleted successfully!')
    console.log('   You can now create a new admin account at /register/admin\n')

    await prisma.$disconnect()
  } catch (error) {
    console.error('❌ Error:', error.message)
    await prisma.$disconnect()
    process.exit(1)
  }
}

deleteTestAdmin()



