import 'dotenv/config'
import { Pool } from 'pg'

// Функция для обработки DATABASE_URL
function parseConnectionString(url) {
  if (!url) {
    console.error('DATABASE_URL not provided')
    return null
  }

  console.log('Raw DATABASE_URL:', url)

  // Если URL содержит 'psql ', извлекаем строку подключения
  if (url.includes('psql ')) {
    const match = url.match(/psql\s+'([^']+)'/)
    if (match) {
      console.log('Extracted PostgreSQL URL from psql command')
      return match[1]
    } else {
      console.error('Failed to extract URL from psql command')
      return null
    }
  }

  // Если URL уже в правильном формате
  if (url.startsWith('postgresql://') || url.startsWith('postgres://')) {
    console.log('URL is already in correct format')
    return url
  }

  console.warn('Unknown DATABASE_URL format:', url)
  return url
}

async function testConnection() {
  try {
    const connectionString = parseConnectionString(process.env.DATABASE_URL)

    if (!connectionString) {
      console.error('No valid connection string available')
      process.exit(1)
    }

    console.log('Testing connection with:', connectionString)

    const pool = new Pool({
      connectionString: connectionString,
      ssl: {
        rejectUnauthorized: false,
      },
    })

    console.log('Pool created, testing connection...')

    const client = await pool.connect()
    console.log('✅ Database connection successful!')

    const result = await client.query('SELECT NOW()')
    console.log('✅ Query test successful:', result.rows[0])

    client.release()
    await pool.end()

    console.log('✅ Connection test completed successfully')
  } catch (error) {
    console.error('❌ Database connection failed:')
    console.error('Error message:', error.message)
    console.error('Error code:', error.code)
    console.error('Full error:', error)
    process.exit(1)
  }
}

testConnection()
