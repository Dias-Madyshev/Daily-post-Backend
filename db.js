import pkg from 'pg'
const { Pool } = pkg

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl:
    process.env.NODE_ENV === 'production'
      ? { rejectUnauthorized: false }
      : false,
})

// Тестируем подключение
pool.on('connect', () => {
  console.log('✅ Connected to PostgreSQL database')
})

pool.on('error', err => {
  console.error('❌ PostgreSQL connection error:', err)
})

export default pool
