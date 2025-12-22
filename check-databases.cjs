const { PrismaClient } = require('@prisma/client')
const fs = require('fs')
const path = require('path')

async function checkDatabase(dbPath, label) {
  console.log(`\n📁 Checking: ${label}`)
  console.log(`   Path: ${dbPath}`)
  
  if (!fs.existsSync(dbPath)) {
    console.log(`   ❌ File does not exist`)
    return { exists: false, count: 0 }
  }
  
  const stats = fs.statSync(dbPath)
  console.log(`   ✅ File exists`)
  console.log(`   Size: ${stats.size} bytes`)
  console.log(`   Modified: ${stats.mtime}`)
  
  try {
    const prisma = new PrismaClient({
      datasources: {
        db: {
          url: `file:${path.resolve(dbPath).replace(/\\/g, '/')}`
        }
      }
    })
    
    const userCount = await prisma.user.count()
    const testUserCount = await prisma.user.count({
      where: {
        email: {
          in: ['admin@test.com', 'recruiter@test.com', 'jobseeker@test.com']
        }
      }
    })
    
    const allUsers = await prisma.user.findMany({
      select: { email: true, name: true, role: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      take: 5
    })
    
    console.log(`   Users: ${userCount} total`)
    console.log(`   Test users: ${testUserCount}`)
    console.log(`   Recent users:`)
    allUsers.forEach(u => {
      console.log(`     - ${u.email} (${u.name}) - ${u.role}`)
    })
    
    await prisma.$disconnect()
    return { exists: true, count: userCount, users: allUsers }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`)
    return { exists: true, count: 0, error: error.message }
  }
}

async function main() {
  console.log('🔍 Database Configuration Check\n')
  console.log('='.repeat(60))
  
  // Check what the app is configured to use
  console.log('\n📋 App Configuration:')
  console.log('   lib/prisma.ts sets: file:./prisma/dev.db')
  console.log('   prisma/schema.prisma uses: env("DATABASE_URL")')
  
  // Check both databases
  const db1 = await checkDatabase('./prisma/dev.db', 'Database 1 (prisma/dev.db)')
  const db2 = await checkDatabase('./prisma/prisma/dev.db', 'Database 2 (prisma/prisma/dev.db)')
  
  console.log('\n' + '='.repeat(60))
  console.log('\n💡 Analysis:')
  
  if (db1.count > db2.count) {
    console.log('   ✅ Database 1 (prisma/dev.db) has MORE users')
    console.log('   ⚠️  Database 2 (prisma/prisma/dev.db) is OLDER/EMPTY')
    console.log('   📌 Your app is using Database 1 (CORRECT)')
    console.log('   📌 Prisma Studio might be using Database 2 (WRONG)')
  } else if (db2.count > db1.count) {
    console.log('   ⚠️  Database 2 (prisma/prisma/dev.db) has MORE users')
    console.log('   ❌ Your app is using Database 1 (WRONG - empty)')
    console.log('   📌 Your new user is in Database 2')
    console.log('   🔧 FIX: Move Database 2 to Database 1 location')
  } else {
    console.log('   ⚠️  Both databases have the same number of users')
    console.log('   📌 They might be duplicates or both empty')
  }
}

main().catch(console.error)







