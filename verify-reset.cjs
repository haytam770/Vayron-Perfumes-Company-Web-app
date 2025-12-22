const { PrismaClient } = require('@prisma/client')
const fs = require('fs')
const path = require('path')

const prisma = new PrismaClient()

async function verify() {
  console.log('🔍 Final Database Verification\n')
  
  // Check database file location
  const dbPath = path.resolve('./prisma/dev.db')
  const dbExists = fs.existsSync(dbPath)
  
  console.log(`📁 Database Location: ${dbPath}`)
  console.log(`   Exists: ${dbExists ? '✅ Yes' : '❌ No'}`)
  
  if (dbExists) {
    const stats = fs.statSync(dbPath)
    console.log(`   Size: ${(stats.size / 1024).toFixed(2)} KB`)
    console.log(`   Modified: ${stats.mtime}\n`)
  }
  
  // Check users
  const userCount = await prisma.user.count()
  const users = await prisma.user.findMany({
    select: { email: true, name: true, role: true },
    orderBy: { createdAt: 'desc' }
  })
  
  console.log(`📊 Database Contents:`)
  console.log(`   Total Users: ${userCount}\n`)
  
  if (users.length > 0) {
    console.log('   Users:')
    users.forEach((u, i) => {
      console.log(`   ${i + 1}. ${u.email} (${u.name}) - ${u.role}`)
    })
  }
  
  // Check for nested database
  const nestedPath = path.resolve('./prisma/prisma/dev.db')
  const nestedExists = fs.existsSync(nestedPath)
  
  console.log(`\n📁 Nested Database: ${nestedPath}`)
  console.log(`   Exists: ${nestedExists ? '⚠️  Yes (should be deleted)' : '✅ No (good)'}`)
  
  await prisma.$disconnect()
  
  console.log('\n' + '='.repeat(60))
  if (dbExists && userCount > 0) {
    console.log('✅ RESET COMPLETE!')
    console.log('   Database is at correct location: prisma/dev.db')
    console.log('   Users are present in database')
    if (nestedExists) {
      console.log('   ⚠️  Note: Nested database still exists (locked file)')
      console.log('      You can delete it manually when no processes are using it')
    }
  } else {
    console.log('❌ RESET INCOMPLETE')
    if (!dbExists) console.log('   Database file not found at prisma/dev.db')
    if (userCount === 0) console.log('   No users in database')
  }
  console.log('='.repeat(60))
}

verify().catch(console.error)







