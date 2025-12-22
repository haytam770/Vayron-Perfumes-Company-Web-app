/**
 * Quick diagnostic script to check if a user exists and has a recruiter profile
 * Run: node check-recruiter-user.cjs <email>
 */

const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function checkUser(email) {
  if (!email) {
    console.log('Usage: node check-recruiter-user.cjs <email>')
    process.exit(1)
  }

  const normalizedEmail = email.trim().toLowerCase()
  console.log(`\n🔍 Checking user: ${normalizedEmail}\n`)

  try {
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        recruiterProfile: true,
        jobSeekerProfile: true,
        adminProfile: true,
      },
    })

    if (!user) {
      console.log('❌ User not found in database')
      console.log('\n📋 All users in database:')
      const allUsers = await prisma.user.findMany({
        select: { email: true, role: true, name: true },
      })
      allUsers.forEach((u) => {
        console.log(`  - ${u.email} (${u.role}) - ${u.name}`)
      })
      return
    }

    console.log('✅ User found:')
    console.log(`   ID: ${user.id}`)
    console.log(`   Email: ${user.email}`)
    console.log(`   Name: ${user.name}`)
    console.log(`   Role: ${user.role}`)

    if (user.role === 'RECRUITER') {
      if (user.recruiterProfile) {
        console.log('\n✅ Recruiter Profile exists:')
        console.log(`   Company: ${user.recruiterProfile.companyName}`)
        console.log(`   UserId: ${user.recruiterProfile.userId}`)
      } else {
        console.log('\n❌ Recruiter Profile MISSING!')
        console.log('   This user needs a RecruiterProfile to post jobs.')
      }
    } else {
      console.log(`\n⚠️  User role is "${user.role}", not RECRUITER`)
      console.log('   Only users with role "RECRUITER" can post jobs.')
    }

    if (user.jobSeekerProfile) {
      console.log('\n📝 Job Seeker Profile exists (but not needed for posting jobs)')
    }

    if (user.adminProfile) {
      console.log('\n👑 Admin Profile exists (but not needed for posting jobs)')
    }
  } catch (error) {
    console.error('❌ Error:', error.message)
  } finally {
    await prisma.$disconnect()
  }
}

const email = process.argv[2]
checkUser(email)





