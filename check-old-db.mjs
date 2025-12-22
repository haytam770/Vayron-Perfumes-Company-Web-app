import { PrismaClient } from '@prisma/client'
import { readFileSync, existsSync } from 'fs'
import path from 'path'

// Try to read the old database directly
const oldDbPath = path.resolve('./prisma/prisma/dev.db')
const currentDbPath = path.resolve('./prisma/dev.db')

console.log(`📁 Checking database files...`)
console.log(`   Old DB path: ${oldDbPath}`)
console.log(`   Current DB path: ${currentDbPath}`)
console.log(`   Old DB exists: ${existsSync(oldDbPath)}`)
console.log(`   Current DB exists: ${existsSync(currentDbPath)}`)

if (existsSync(oldDbPath)) {
  const oldStats = readFileSync(oldDbPath)
  console.log(`   Old DB size: ${oldStats.length} bytes`)
}

if (existsSync(currentDbPath)) {
  const currentStats = readFileSync(currentDbPath)
  console.log(`   Current DB size: ${currentStats.length} bytes`)
}

// Try with absolute path
try {
  const oldPrisma = new PrismaClient({
    datasources: {
      db: {
        url: `file:${oldDbPath.replace(/\\/g, '/')}`
      }
    }
  })
  
  console.log(`\n🔍 Attempting to query old database at: file:${oldDbPath.replace(/\\/g, '/')}`)
  const userCount = await oldPrisma.user.count()
  console.log(`✅ Old database accessible!`)
  console.log(`📊 Users in old database: ${userCount}`)
  
  if (userCount > 0) {
    const users = await oldPrisma.user.findMany({ 
      take: 10, 
      select: { 
        id: true,
        email: true, 
        name: true, 
        role: true,
        createdAt: true
      } 
    })
    console.log(`\n📋 Users found in old database:`)
    users.forEach(u => console.log(`   - ${u.email} (${u.name}) - ${u.role} - Created: ${u.createdAt}`))
    
    // Also check other tables
    const jobCount = await oldPrisma.job.count()
    const appCount = await oldPrisma.jobApplication.count()
    console.log(`\n📊 Other data:`)
    console.log(`   Jobs: ${jobCount}`)
    console.log(`   Applications: ${appCount}`)
  }
  
  await oldPrisma.$disconnect()
} catch (error) {
  console.error('\n❌ Error accessing old database:', error.message)
  
  // Try to check if it's a schema mismatch
  if (error.message.includes('Unable to open')) {
    console.log('\n💡 The database file might be locked, corrupted, or use a different schema.')
    console.log('   This could happen if:')
    console.log('   1. The database was created with an older Prisma schema')
    console.log('   2. The file is locked by another process')
    console.log('   3. The database structure changed significantly')
  }
}
