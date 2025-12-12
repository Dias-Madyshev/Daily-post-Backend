// prisma/prisma.client.js
import 'dotenv/config'
import { PrismaClient } from '../generated/prisma/index.js'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'

const { Pool } = pg

// Функция для обработки DATABASE_URL
function parseConnectionString(url) {
  if (!url) return null

  // Если URL содержит 'psql ', извлекаем строку подключения
  if (url.includes('psql ')) {
    const match = url.match(/psql\s+'([^']+)'/)
    if (match) {
      console.log('Extracted PostgreSQL URL from psql command')
      return match[1]
    }
  }

  // Если URL уже в правильном формате
  if (url.startsWith('postgresql://') || url.startsWith('postgres://')) {
    return url
  }

  console.warn('Unknown DATABASE_URL format:', url)
  return url
}

const connectionString = parseConnectionString(process.env.DATABASE_URL)

console.log('=== Prisma Client Debug ===')
console.log('Raw DATABASE_URL available:', !!process.env.DATABASE_URL)
console.log('Processed connection string available:', !!connectionString)
console.log(
  'Connection string starts with postgresql://',
  connectionString?.startsWith('postgresql://'),
)

// Создание адаптера для PostgreSQL
const pool = new Pool({ connectionString: connectionString })
const adapter = new PrismaPg(pool)

export const prisma = new PrismaClient({ adapter })
