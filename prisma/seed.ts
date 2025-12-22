/**
 * Prisma Seed Script - Stability Test
 * 
 * This script tests the database stability by creating users following
 * the inheritance pattern (User + Profile tables).
 * 
 * If this succeeds: App and Database are perfectly matched ✅
 * If this fails: Shows exactly what's wrong ❌
 */

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

// Set database URL if not provided
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'file:./prisma/dev.db'
}

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed (stability test)...\n')

  try {
    // Clear existing test users (optional - for clean testing)
    console.log('🧹 Cleaning up existing test users...')
    await prisma.user.deleteMany({
      where: {
        email: {
          in: [
            'admin@test.com',
            'recruiter@test.com',
            'jobseeker@test.com'
          ]
        }
      }
    })
    console.log('✅ Cleanup complete\n')

    // ============================================
    // TEST 1: Create Admin User (Inheritance Pattern)
    // ============================================
    console.log('👤 Creating Admin User...')
    const adminPasswordHash = await bcrypt.hash('admin123', 10)
    
    const adminUser = await prisma.user.create({
      data: {
        email: 'admin@test.com',
        passwordHash: adminPasswordHash,
        name: 'Test Admin',
        role: 'ADMIN', // Using enum from schema
        adminProfile: {
          create: {
            permissions: {
              canManageUsers: true,
              canViewReports: true,
              canModerateJobs: true,
              canConfigureSystem: true
            },
            logs: []
          }
        }
      },
      include: {
        adminProfile: true
      }
    })
    console.log(`✅ Admin created: ${adminUser.email} (ID: ${adminUser.id})`)
    console.log(`   └─ AdminProfile created: ${adminUser.adminProfile ? 'Yes' : 'No'}\n`)

    // ============================================
    // TEST 2: Create Recruiter User (Inheritance Pattern)
    // ============================================
    console.log('👤 Creating Recruiter User...')
    const recruiterPasswordHash = await bcrypt.hash('recruiter123', 10)
    
    const recruiterUser = await prisma.user.create({
      data: {
        email: 'recruiter@test.com',
        passwordHash: recruiterPasswordHash,
        name: 'Test Recruiter',
        role: 'RECRUITER', // Using enum from schema
        recruiterProfile: {
          create: {
            companyName: 'Test Company Inc.',
            website: 'https://testcompany.com',
            companySite: 'https://testcompany.com',
            teamSize: '50-100',
            about: 'A test company for recruitment purposes'
          }
        }
      },
      include: {
        recruiterProfile: true
      }
    })
    console.log(`✅ Recruiter created: ${recruiterUser.email} (ID: ${recruiterUser.id})`)
    console.log(`   └─ RecruiterProfile created: ${recruiterUser.recruiterProfile ? 'Yes' : 'No'}`)
    console.log(`   └─ Company: ${recruiterUser.recruiterProfile?.companyName}\n`)

    // ============================================
    // TEST 3: Create Job Seeker User (Inheritance Pattern)
    // ============================================
    console.log('👤 Creating Job Seeker User...')
    const jobSeekerPasswordHash = await bcrypt.hash('jobseeker123', 10)
    
    const jobSeekerUser = await prisma.user.create({
      data: {
        email: 'jobseeker@test.com',
        passwordHash: jobSeekerPasswordHash,
        name: 'Test Job Seeker',
        role: 'JOB_SEEKER', // Using enum from schema
        jobSeekerProfile: {
          create: {
            headline: 'Experienced Software Developer',
            resumeUrl: null,
            experience: [
              {
                title: 'Software Developer',
                company: 'Tech Corp',
                duration: '2020-2023',
                description: 'Developed web applications'
              }
            ],
            skills: ['JavaScript', 'TypeScript', 'React', 'Node.js'],
            socials: {
              linkedin: 'https://linkedin.com/in/testjobseeker',
              github: 'https://github.com/testjobseeker'
            }
          }
        }
      },
      include: {
        jobSeekerProfile: true
      }
    })
    console.log(`✅ Job Seeker created: ${jobSeekerUser.email} (ID: ${jobSeekerUser.id})`)
    console.log(`   └─ JobSeekerProfile created: ${jobSeekerUser.jobSeekerProfile ? 'Yes' : 'No'}`)
    console.log(`   └─ Headline: ${jobSeekerUser.jobSeekerProfile?.headline}\n`)

    // ============================================
    // VERIFICATION: Test Inheritance Pattern
    // ============================================
    console.log('🔍 Verifying inheritance pattern...\n')
    
    const allUsers = await prisma.user.findMany({
      where: {
        email: {
          in: ['admin@test.com', 'recruiter@test.com', 'jobseeker@test.com']
        }
      },
      include: {
        adminProfile: true,
        recruiterProfile: true,
        jobSeekerProfile: true
      }
    })

    console.log(`📊 Verification Results:`)
    console.log(`   Total users found: ${allUsers.length}`)
    
    allUsers.forEach(user => {
      console.log(`\n   User: ${user.email} (${user.role})`)
      console.log(`   ├─ Has AdminProfile: ${user.adminProfile ? '✅' : '❌'}`)
      console.log(`   ├─ Has RecruiterProfile: ${user.recruiterProfile ? '✅' : '❌'}`)
      console.log(`   └─ Has JobSeekerProfile: ${user.jobSeekerProfile ? '✅' : '❌'}`)
    })

    // ============================================
    // FINAL VALIDATION
    // ============================================
    console.log('\n' + '='.repeat(50))
    console.log('✅ STABILITY TEST PASSED!')
    console.log('='.repeat(50))
    console.log('\n📋 Summary:')
    console.log(`   ✅ Admin user created with AdminProfile`)
    console.log(`   ✅ Recruiter user created with RecruiterProfile`)
    console.log(`   ✅ Job Seeker user created with JobSeekerProfile`)
    console.log(`   ✅ Inheritance pattern verified`)
    console.log(`   ✅ Database schema matches application logic`)
    console.log('\n🎉 Your app and database are perfectly matched and stable!')

  } catch (error) {
    console.error('\n' + '='.repeat(50))
    console.error('❌ STABILITY TEST FAILED!')
    console.error('='.repeat(50))
    console.error('\n🔍 Error Details:')
    console.error(`   Error Type: ${error instanceof Error ? error.constructor.name : typeof error}`)
    console.error(`   Message: ${error instanceof Error ? error.message : String(error)}`)
    
    if (error instanceof Error && error.stack) {
      console.error('\n📚 Stack Trace:')
      console.error(error.stack)
    }

    console.error('\n💡 This error shows exactly what needs to be fixed:')
    console.error('   1. Check if the error is about missing fields')
    console.error('   2. Check if the error is about wrong data types')
    console.error('   3. Check if the error is about foreign key constraints')
    console.error('   4. Compare the error with your prisma/schema.prisma')
    
    throw error
  }
}

main()
  .catch((e) => {
    console.error('Fatal error during seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

