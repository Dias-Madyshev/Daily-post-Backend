// prisma/prisma.client.js
import 'dotenv/config'
import { PrismaClient } from '../generated/prisma/index.js'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'

const { Pool } = pg

// Отладочная информация для Prisma
console.log('=== Prisma Client Debug ===')
console.log('DATABASE_URL available:', !!process.env.DATABASE_URL)
console.log('DB variable:', process.env.DB || 'not set')

// Создание адаптера для PostgreSQL
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)

export const prisma = new PrismaClient({ adapter })
