const { PrismaClient } = require('@prisma/client')
const fs = require('fs')
const path = require('path')

async function checkDatabase(dbPath) {
  const fullPath = path.resolve(dbPath)
  const relativePath = path.relative(process.cwd(), fullPath)
  
  if (!fs.existsSync(fullPath)) {
    return null
  }
  
  const stats = fs.statSync(fullPath)
  const sizeKB = (stats.size / 1024).toFixed(2)
  
  try {
    const prisma = new PrismaClient({
      datasources: {
        db: {
          url: `file:${fullPath.replace(/\\/g, '/')}`
        }
      }
    })
    
    const userCount = await prisma.user.count()
    const allUsers = await prisma.user.findMany({
      select: { email: true, name: true, role: true },
      take: 10
    })
    
    await prisma.$disconnect()
    
    return {
      path: relativePath,
      fullPath: fullPath,
      size: stats.size,
      sizeKB: sizeKB,
      userCount: userCount,
      users: allUsers,
      modified: stats.mtime
    }
  } catch (error) {
    return {
      path: relativePath,
      fullPath: fullPath,
      size: stats.size,
      sizeKB: sizeKB,
      userCount: 0,
      error: error.message,
      modified: stats.mtime
    }
  }
}

async function main() {
  console.log('🔍 Scanning for ALL .db files in project...\n')
  
  const dbFiles = []
  const searchPaths = [
    './prisma/dev.db',
    './prisma/prisma/dev.db',
    './dev.db',
    './prisma/dev.db.backup'
  ]
  
  // Also search recursively
  const { execSync } = require('child_process')
  try {
    const found = execSync('powershell -Command "Get-ChildItem -Path . -Recurse -Filter *.db -ErrorAction SilentlyContinue | Where-Object { $_.FullName -notlike \'*node_modules*\' -and $_.FullName -notlike \'*.next*\' } | Select-Object -ExpandProperty FullName"', { encoding: 'utf-8' })
    const lines = found.trim().split('\n').filter(l => l.trim())
    lines.forEach(line => {
      const cleanPath = line.trim().replace(process.cwd() + '\\', '').replace(process.cwd() + '/', '')
      if (cleanPath && !searchPaths.includes(cleanPath)) {
        searchPaths.push(cleanPath)
      }
    })
  } catch (e) {
    // Ignore
  }
  
  console.log('📁 Checking databases...\n')
  
  for (const dbPath of searchPaths) {
    const result = await checkDatabase(dbPath)
    if (result) {
      dbFiles.push(result)
    }
  }
  
  // Sort by size (largest first)
  dbFiles.sort((a, b) => b.size - a.size)
  
  console.log('='.repeat(80))
  console.log('📊 DATABASE FILES FOUND:\n')
  
  dbFiles.forEach((db, index) => {
    console.log(`${index + 1}. ${db.path}`)
    console.log(`   Size: ${db.sizeKB} KB (${db.size} bytes)`)
    console.log(`   Modified: ${db.modified}`)
    console.log(`   Users: ${db.userCount}`)
    if (db.error) {
      console.log(`   ❌ Error: ${db.error}`)
    } else if (db.userCount > 0) {
      console.log(`   ✅ HAS DATA - Users found:`)
      db.users.forEach(u => {
        console.log(`      - ${u.email} (${u.name}) - ${u.role}`)
      })
    } else {
      console.log(`   ⚠️  EMPTY - No users`)
    }
    console.log('')
  })
  
  console.log('='.repeat(80))
  
  // Find the database with the most users
  const dbWithData = dbFiles.find(db => db.userCount > 0 && !db.error)
  
  if (dbWithData) {
    console.log('\n✅ DATABASE WITH DATA FOUND:')
    console.log(`   Path: ${dbWithData.path}`)
    console.log(`   Full Path: ${dbWithData.fullPath}`)
    console.log(`   Users: ${dbWithData.userCount}`)
    console.log(`   Size: ${dbWithData.sizeKB} KB`)
    
    console.log('\n🔧 COMMAND TO OPEN PRISMA STUDIO WITH THIS DATABASE:')
    const dbUrl = `file:${dbWithData.fullPath.replace(/\\/g, '/')}`
    console.log(`\n   $env:DATABASE_URL="${dbUrl}"; npx prisma studio\n`)
    console.log('   Or in CMD:')
    console.log(`   set DATABASE_URL="${dbUrl}" && npx prisma studio\n`)
  } else {
    console.log('\n❌ NO DATABASE WITH USERS FOUND!')
    console.log('   All databases appear to be empty.')
  }
}

main().catch(console.error)







