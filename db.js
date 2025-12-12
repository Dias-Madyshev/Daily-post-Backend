import pkg from 'pg'
const { Pool } = pkg

// Отладочная информация
console.log('=== DB Configuration Debug ===')
console.log('DATABASE_URL available:', !!process.env.DATABASE_URL)

let connectionString = process.env.DATABASE_URL

if (process.env.DATABASE_URL) {
  // Проверяем, содержит ли URL команду psql
  if (
    process.env.DATABASE_URL.includes("psql '") &&
    process.env.DATABASE_URL.includes("'")
  ) {
    // Извлекаем URL из команды psql
    const match = process.env.DATABASE_URL.match(/psql '([^']+)'/)
    if (match && match[1]) {
      connectionString = match[1]
      console.log('📝 Extracted connection string from psql command')
    }
  }

  // Полное логирование с маскированием пароля для отладки
  const maskedUrl = connectionString.replace(/:[^@]*@/, ':****@')
  console.log('Full DATABASE_URL (masked):', maskedUrl)

  // Логируем только часть строки подключения для безопасности
  const urlParts = connectionString.split('@')
  const host = urlParts[1] ? urlParts[1].split('/')[0] : 'unknown'
  console.log('Database host:', host)
  console.log('Connection string length:', connectionString.length)

  // Проверяем, есть ли проблемные символы
  console.log(
    'URL starts with postgresql://?',
    connectionString.startsWith('postgresql://'),
  )
} else {
  console.error('❌ DATABASE_URL is not defined!')
}

const poolConfig = {
  connectionString: connectionString,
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
  console.error('Error detail:', err.detail)
  console.error('Error hint:', err.hint)
  if (err.hostname) {
    console.error('Failed hostname:', err.hostname)
  }
  console.error('Full error:', JSON.stringify(err, null, 2))
})

// Тестируем соединение при инициализации
const testConnection = async () => {
  try {
    console.log('🔍 Testing database connection...')
    const client = await pool.connect()
    console.log('✅ Database connection successful!')
    const result = await client.query('SELECT NOW()')
    console.log('📅 Database time:', result.rows[0].now)
    client.release()
  } catch (err) {
    console.error('❌ Database connection test failed:')
    console.error('Message:', err.message)
    console.error('Code:', err.code)
    console.error('Detail:', err.detail)
    console.error('Hint:', err.hint)
    if (err.hostname) {
      console.error('Attempted hostname:', err.hostname)
    }
    console.error('Full error object:', JSON.stringify(err, null, 2))
  }
}

// Запускаем тест подключения
testConnection()

export default pool
