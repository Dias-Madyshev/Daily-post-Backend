import pkg from 'pg'
const { Pool } = pkg

// Отладочная информация
console.log('=== DB Configuration Debug ===')
console.log('DATABASE_URL available:', !!process.env.DATABASE_URL)
if (process.env.DATABASE_URL) {
  // Логируем только часть строки подключения для безопасности
  const urlParts = process.env.DATABASE_URL.split('@')
  const host = urlParts[1] ? urlParts[1].split('/')[0] : 'unknown'
  console.log('Database host:', host)
  console.log('Connection string length:', process.env.DATABASE_URL.length)
} else {
  console.error('❌ DATABASE_URL is not defined!')
}

const poolConfig = {
  connectionString: process.env.DATABASE_URL,
  ssl:
    process.env.NODE_ENV === 'production'
      ? { rejectUnauthorized: false }
      : false,
}

console.log('Pool configuration:', {
  hasConnectionString: !!poolConfig.connectionString,
  ssl: poolConfig.ssl,
  nodeEnv: process.env.NODE_ENV,
})

const pool = new Pool(poolConfig)

// Тестируем подключение
pool.on('connect', () => {
  console.log('✅ Connected to PostgreSQL database')
})

pool.on('error', err => {
  console.error('❌ PostgreSQL connection error:', err.message)
  console.error('Error code:', err.code)
  console.error('Error stack:', err.stack)
})

export default pool
