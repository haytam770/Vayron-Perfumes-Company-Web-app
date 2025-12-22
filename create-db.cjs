const { PrismaClient } = require('@prisma/client')
const fs = require('fs')
const path = require('path')

// Force the correct database path
process.env.DATABASE_URL = 'file:./prisma/dev.db'

const prisma = new PrismaClient()

async function createDatabase() {
  console.log('🔧 Creating database at correct location...\n')
  
  try {
    // Create a test user to force database creation
    const testUser = await prisma.user.create({
      data: {
        email: 'temp@temp.com',
        passwordHash: 'temp',
        name: 'Temp',
        role: 'JOB_SEEKER'
      }
    })
    
    // Delete the temp user
    await prisma.user.delete({
      where: { id: testUser.id }
    })
    
    const dbPath = path.resolve('./prisma/dev.db')
    const exists = fs.existsSync(dbPath)
    
    console.log(`✅ Database created at: ${dbPath}`)
    console.log(`   File exists: ${exists}`)
    
    if (exists) {
      const stats = fs.statSync(dbPath)
      console.log(`   Size: ${(stats.size / 1024).toFixed(2)} KB`)
    }
    
    await prisma.$disconnect()
  } catch (error) {
    console.error('❌ Error:', error.message)
    await prisma.$disconnect()
  }
}

createDatabase()







