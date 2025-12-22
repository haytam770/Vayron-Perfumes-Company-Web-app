const { PrismaClient } = require('@prisma/client')
const { readFileSync } = require('fs')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function migrateUsers() {
  console.log('🔄 Migrating users from data/users.json to database...\n')

  try {
    // Read the JSON file
    const usersData = JSON.parse(readFileSync('./data/users.json', 'utf-8'))
    
    console.log(`📊 Found ${usersData.length} users in JSON file\n`)
    
    // Map old userType to new role
    const roleMap = {
      'job-seeker': 'JOB_SEEKER',
      'recruiter': 'RECRUITER',
      'admin': 'ADMIN',
      'employer': 'RECRUITER'
    }
    
    let migrated = 0
    let skipped = 0
    let errors = 0
    
    for (const user of usersData) {
      try {
        // Check if user already exists
        const existing = await prisma.user.findUnique({
          where: { email: user.email.trim().toLowerCase() }
        })
        
        if (existing) {
          console.log(`⏭️  Skipping ${user.email} (already exists)`)
          skipped++
          continue
        }
        
        // Hash the password
        const passwordHash = await bcrypt.hash(user.password, 10)
        
        // Map userType to role
        const role = roleMap[user.userType?.toLowerCase()] || 'JOB_SEEKER'
        
        // Create user
        const newUser = await prisma.user.create({
          data: {
            email: user.email.trim().toLowerCase(),
            passwordHash: passwordHash,
            name: user.name,
            role: role,
            createdAt: user.registeredDate ? new Date(user.registeredDate) : new Date(),
            updatedAt: new Date()
          }
        })
        
        console.log(`✅ Migrated: ${user.email} (${user.name}) - ${role}`)
        migrated++
        
        // Create profile based on role
        if (role === 'RECRUITER') {
          await prisma.recruiterProfile.create({
            data: {
              userId: newUser.id,
              companyName: `${user.name}'s Company`,
              website: null,
              companySite: null,
              teamSize: null,
              about: null
            }
          })
          console.log(`   └─ Created RecruiterProfile`)
        } else if (role === 'JOB_SEEKER') {
          await prisma.jobSeekerProfile.create({
            data: {
              userId: newUser.id,
              headline: null,
              resumeUrl: null,
              experience: null,
              skills: null,
              socials: null
            }
          })
          console.log(`   └─ Created JobSeekerProfile`)
        } else if (role === 'ADMIN') {
          await prisma.adminProfile.create({
            data: {
              userId: newUser.id,
              permissions: null,
              logs: null
            }
          })
          console.log(`   └─ Created AdminProfile`)
        }
        
      } catch (error) {
        console.error(`❌ Error migrating ${user.email}: ${error.message}`)
        errors++
      }
    }
    
    console.log(`\n✅ Migration complete!`)
    console.log(`   Migrated: ${migrated} users`)
    console.log(`   Skipped: ${skipped} users (already exist)`)
    console.log(`   Errors: ${errors} users`)
    
    // Verify
    const totalUsers = await prisma.user.count()
    console.log(`\n📊 Total users in database: ${totalUsers}`)
    
  } catch (error) {
    console.error('❌ Error reading users.json:', error.message)
  } finally {
    await prisma.$disconnect()
  }
}

migrateUsers().catch(console.error)







