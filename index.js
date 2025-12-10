import dotenv from 'dotenv'
dotenv.config()
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import PostsRoutes from './routes/Post.route.js'

import AuthRoutes from './routes/Auth.route.js'
import errorMiddleware from './middlawares/error-middleware.js'

const app = express()
app.use('/uploads', express.static('uploads'))
app.use(express.json())
const FRONTEND_URL = process.env.FRONTEND_URL;
app.use(
  cors({
    origin: FRONTEND_URL, // фронт
    credentials: true, // если используешь cookies или Authorization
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

app.listen(PORT, () => {
  console.log('Server is running!!', PORT)
})

console.log('GMAIL_USERNAME:', process.env.GMAIL_USERNAME)
console.log(
  'GMAIL_PASSWORD:',
  process.env.GMAIL_PASSWORD ? 'process.env.GMAIL_PASSWORD' : 'нет пароля',
)
