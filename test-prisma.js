import 'dotenv/config'
import { prisma } from './prisma/prisma.client.js'

async function testPrisma() {
  try {
    console.log('Testing Prisma connection...')

    // Тест простого запроса
    const result = await prisma.$queryRaw`SELECT NOW() as current_time`
    console.log('✅ Prisma raw query successful:', result)

    // Тест count запроса
    const userCount = await prisma.auth.count()
    console.log('✅ Prisma count query successful, users count:', userCount)

    console.log('✅ Prisma test completed successfully')
  } catch (error) {
    console.error('❌ Prisma test failed:')
    console.error('Error message:', error.message)
    console.error('Error code:', error.code)
    console.error('Full error:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

testPrisma()
