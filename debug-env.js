import dotenv from 'dotenv'

// Загружаем переменные из .env файла для локального тестирования
dotenv.config()

console.log('=== ENVIRONMENT VARIABLES DEBUG ===')
console.log('NODE_ENV:', process.env.NODE_ENV)
console.log('DATABASE_URL present:', !!process.env.DATABASE_URL)
console.log('PORT:', process.env.PORT)
console.log('API_URL:', process.env.API_URL)
console.log('CLIENT_URL:', process.env.CLIENT_URL)

// Проверяем DATABASE_URL
if (process.env.DATABASE_URL) {
  try {
    const url = new URL(process.env.DATABASE_URL)
    console.log('Database URL parsed successfully:')
    console.log('- Protocol:', url.protocol)
    console.log('- Host:', url.hostname)
    console.log('- Port:', url.port)
    console.log('- Database:', url.pathname.substring(1))
    console.log('- Username:', url.username)
    console.log('- Search params:', url.searchParams.toString())
  } catch (error) {
    console.error('❌ Error parsing DATABASE_URL:', error.message)
  }
} else {
  console.error('❌ DATABASE_URL is not set!')
}

// Проверяем все переменные окружения
console.log('\n=== ALL ENVIRONMENT VARIABLES ===')
Object.keys(process.env)
  .sort()
  .forEach(key => {
    if (
      key.includes('DATABASE') ||
      key.includes('API') ||
      key.includes('CLIENT') ||
      key.includes('PORT')
    ) {
      console.log(`${key}:`, process.env[key] ? 'SET' : 'NOT SET')
    }
  })
