const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

// Force the correct database path
process.env.DATABASE_URL = process.env.DATABASE_URL || 'file:./prisma/dev.db'

const prisma = new PrismaClient()

async function checkAdmin() {
  console.log('🔍 Checking for admin accounts in database...\n')

  try {
    const admins = await prisma.user.findMany({
      where: { role: 'ADMIN' },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
      },
    })

    if (admins.length === 0) {
      console.log('✅ No admin accounts found. You can create one at /register/admin\n')
    } else {
      console.log(`📊 Found ${admins.length} admin account(s):\n`)
      admins.forEach((admin, index) => {
        console.log(`${index + 1}. Email: ${admin.email}`)
        console.log(`   Name: ${admin.name}`)
        console.log(`   Created: ${admin.createdAt}`)
        console.log(`   ID: ${admin.id}\n`)
      })
      
      console.log('💡 To log in, use the admin email above.')
      console.log('   If you don\'t know the password, you may need to reset it.\n')
    }

    await prisma.$disconnect()
  } catch (error) {
    console.error('❌ Error:', error.message)
    await prisma.$disconnect()
    process.exit(1)
  }
}

checkAdmin()



