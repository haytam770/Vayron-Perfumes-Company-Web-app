const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function verify() {
  const users = await prisma.user.findMany({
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
  
  console.log(`\n🔍 Database Verification:`)
  console.log(`Found ${users.length} test users in database:\n`)
  
  users.forEach(u => {
    const profileType = u.adminProfile ? 'AdminProfile' : 
                       u.recruiterProfile ? 'RecruiterProfile' : 
                       'JobSeekerProfile'
    console.log(`✅ ${u.email}`)
    console.log(`   Role: ${u.role}`)
    console.log(`   Name: ${u.name}`)
    console.log(`   Profile: ${profileType}`)
    console.log(`   ID: ${u.id}`)
    console.log('')
  })
  
  await prisma.$disconnect()
}

verify().catch(console.error)







