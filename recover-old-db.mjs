import Database from 'better-sqlite3'
import { existsSync } from 'fs'
import path from 'path'
import bcrypt from 'bcryptjs'

const oldDbPath = path.resolve('./prisma/prisma/dev.db')
const currentDbPath = path.resolve('./prisma/dev.db')

console.log('🔍 Attempting to recover old database...\n')

if (!existsSync(oldDbPath)) {
  console.log('❌ Old database file not found at:', oldDbPath)
  process.exit(1)
}

try {
  // Try to open the old database with better-sqlite3 (more flexible than Prisma)
  const oldDb = new Database(oldDbPath, { readonly: true })
  
  console.log('✅ Old database opened successfully!\n')
  
  // Check what tables exist
  const tables = oldDb.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='table' 
    AND name NOT LIKE 'sqlite_%' 
    AND name NOT LIKE '_prisma_%'
    ORDER BY name
  `).all()
  
  console.log('📊 Tables found in old database:')
  tables.forEach(t => console.log(`   - ${t.name}`))
  
  // Try to read User table with old schema
  let users = []
  let schemaType = 'unknown'
  
  try {
    // Try old schema first (with password, userType, registeredDate)
    users = oldDb.prepare(`
      SELECT id, email, password, name, userType, registeredDate, createdAt, updatedAt
      FROM User
    `).all()
    schemaType = 'old'
    console.log(`\n✅ Found ${users.length} users with OLD schema (password, userType)`)
  } catch (e) {
    // Try new schema (with passwordHash, role)
    try {
      users = oldDb.prepare(`
        SELECT id, email, passwordHash, name, role, createdAt, updatedAt
        FROM User
      `).all()
      schemaType = 'new'
      console.log(`\n✅ Found ${users.length} users with NEW schema (passwordHash, role)`)
    } catch (e2) {
      console.log(`\n❌ Could not read User table: ${e.message}`)
      oldDb.close()
      process.exit(1)
    }
  }
  
  if (users.length > 0) {
    console.log('\n📋 Users found:')
    users.forEach((u, i) => {
      console.log(`   ${i + 1}. ${u.email} (${u.name || 'No name'})`)
      if (u.userType) console.log(`      Type: ${u.userType}`)
      if (u.role) console.log(`      Role: ${u.role}`)
    })
    
    // Try to read other tables
    try {
      const jobRows = oldDb.prepare('SELECT COUNT(*) as count FROM Job').get()
      console.log(`\n📊 Jobs found: ${jobRows.count}`)
    } catch (e) {
      console.log(`\n⚠️  Could not read Job table`)
    }
    
    try {
      const appRows = oldDb.prepare('SELECT COUNT(*) as count FROM JobApplication').get()
      console.log(`📊 Applications found: ${appRows.count}`)
    } catch (e) {
      console.log(`⚠️  Could not read JobApplication table`)
    }
    
    console.log('\n💡 Data recovery possible!')
    console.log(`   Found ${users.length} users to migrate`)
    console.log(`   Schema type: ${schemaType}`)
    
    // Now migrate the data
    console.log('\n🔄 Starting data migration...')
    
    const newDb = new Database(currentDbPath)
    
    // Map old userType to new role
    const roleMap = {
      'job-seeker': 'JOB_SEEKER',
      'recruiter': 'RECRUITER',
      'admin': 'ADMIN',
      'employer': 'RECRUITER'
    }
    
    let migrated = 0
    let errors = 0
    
    for (const user of users) {
      try {
        // Convert old schema to new schema
        let passwordHash = user.passwordHash
        let role = user.role || roleMap[user.userType?.toLowerCase()] || 'JOB_SEEKER'
        
        // If old schema, hash the password synchronously
        if (schemaType === 'old' && user.password && !passwordHash) {
          passwordHash = bcrypt.hashSync(user.password, 10)
        }
        
        // Insert into new database
        newDb.prepare(`
          INSERT OR REPLACE INTO User (id, email, passwordHash, name, role, createdAt, updatedAt)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
          user.id,
          user.email,
          passwordHash || 'TEMPORARY_PASSWORD_NEEDS_RESET',
          user.name,
          role,
          user.createdAt || new Date().toISOString(),
          user.updatedAt || new Date().toISOString()
        )
        
        migrated++
        if (migrated % 10 === 0) {
          console.log(`   Migrated ${migrated}/${users.length} users...`)
        }
      } catch (e) {
        console.error(`   ❌ Error migrating user ${user.email}: ${e.message}`)
        errors++
      }
    }
    
    console.log(`\n✅ Migration complete!`)
    console.log(`   Migrated: ${migrated} users`)
    console.log(`   Errors: ${errors}`)
    
    // Verify migration
    const verifyCount = newDb.prepare('SELECT COUNT(*) as count FROM User').get()
    console.log(`\n✅ Verification: ${verifyCount.count} users now in new database`)
    
    oldDb.close()
    newDb.close()
    
  } else {
    console.log('\n❌ No users found in old database')
    oldDb.close()
  }
  
} catch (error) {
  console.error('❌ Error reading old database:', error.message)
  console.error(error.stack)
}
