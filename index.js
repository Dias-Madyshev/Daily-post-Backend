import dotenv from 'dotenv'
dotenv.config()
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import PostsRoutes from './routes/Post.route.js'
import AuthRoutes from './routes/Auth.route.js'
import errorMiddleware from './middlawares/error-middleware.js'
import pool from './db.js'

// Тест подключения к БД при старте
async function testDatabaseConnection() {
  try {
    const client = await pool.connect()
    console.log('✅ Database connection successful')
    client.release()
  } catch (err) {
    console.error('❌ Database connection failed:', err.message)
    process.exit(1)
  }
}

const app = express()
app.use('/uploads', express.static('uploads'))
app.use(express.json())
const FRONTEND_URL = process.env.CLIENT_URL || 'http://localhost:5002'
console.log('CORS Origin:', FRONTEND_URL)
app.use(
  cors({
    origin: [
      FRONTEND_URL,
      'https://daily-post-frontend.vercel.app',
      'https://vercel.app',
      /\.vercel\.app$/,
      'http://localhost:5002', // для локальной разработки
    ],
    credentials: true,
  }),
)
app.use(cookieParser())

const PORT = process.env.PORT

app.use('/api', AuthRoutes)
app.use('/api', PostsRoutes)

app.use(errorMiddleware)

app.get('/', (req, res) => {
  res.send('Сервер работает ✅')
})

app.listen(PORT, async () => {
  console.log('Server is running!!', PORT)
  await testDatabaseConnection()
})

console.log('GMAIL_USERNAME:', process.env.GMAIL_USERNAME)
console.log(
  'GMAIL_PASSWORD:',
  process.env.GMAIL_PASSWORD ? 'process.env.GMAIL_PASSWORD' : 'нет пароля',
)
