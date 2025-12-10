// prisma/prisma.client.js
import 'dotenv/config'
import { PrismaClient } from '../generated/prisma/index.js'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'

const { Pool } = pg

// Создание адаптера для PostgreSQL
const pool = new Pool({ connectionString: process.env.DB })
const adapter = new PrismaPg(pool)

export const prisma = new PrismaClient({ adapter })
