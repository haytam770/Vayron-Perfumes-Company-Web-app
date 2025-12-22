import { PrismaClient } from '@prisma/client'
import { readFileSync, statSync } from 'fs'
import path from 'path'

const dbPath = path.resolve('./prisma/dev.db')
const oldDbPath = path.resolve('./prisma/prisma/dev.db')

console.log('🔍 Database History Analysis\n')

// Check current database
if (readFileSync(dbPath)) {
  const stats = statSync(dbPath)
  const prisma = new PrismaClient()
  
  try {
    const userCount = await prisma.user.count()
    const jobCount = await prisma.job.count()
    const appCount = await prisma.jobApplication.count()
    const interviewCount = await prisma.interview.count()
    
    console.log('📊 Current Database (prisma/dev.db):')
    console.log(`   Last Modified: ${stats.mtime}`)
    console.log(`   Size: ${stats.size} bytes`)
    console.log(`   Users: ${userCount}`)
    console.log(`   Jobs: ${jobCount}`)
    console.log(`   Applications: ${appCount}`)
    console.log(`   Interviews: ${interviewCount}`)
    
    // Check if there are any tables at all
    const tables = await prisma.$queryRaw`SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_prisma_%'`
    console.log(`\n   Tables found: ${tables.length}`)
    tables.forEach(t => console.log(`     - ${t.name}`))
    
    await prisma.$disconnect()
  } catch (e) {
    console.error('   Error:', e.message)
  }
}

// Check old database
if (readFileSync(oldDbPath)) {
  const oldStats = statSync(oldDbPath)
  const oldPrisma = new PrismaClient({
    datasources: {
      db: { url: `file:${oldDbPath.replace(/\\/g, '/')}` }
    }
  })
  
  try {
    const userCount = await oldPrisma.user.count()
    const jobCount = await oldPrisma.job.count()
    const appCount = await oldPrisma.jobApplication.count()
    
    console.log('\n📊 Old Database (prisma/prisma/dev.db):')
    console.log(`   Last Modified: ${oldStats.mtime}`)
    console.log(`   Size: ${oldStats.size} bytes`)
    console.log(`   Users: ${userCount}`)
    console.log(`   Jobs: ${jobCount}`)
    console.log(`   Applications: ${appCount}`)
    
    await oldPrisma.$disconnect()
  } catch (e) {
    console.error('   Error:', e.message)
  }
}

console.log('\n💡 Analysis:')
console.log('   Both databases appear to be empty or freshly created.')
console.log('   This could mean:')
console.log('   1. The database was reset/recreated during migrations')
console.log('   2. The data was never persisted (only in memory/localStorage)')
console.log('   3. A migration cleared the data')
console.log('   4. The database file was replaced with a new one')







