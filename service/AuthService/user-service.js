import db from '../../db.js'
import bcrypt from 'bcrypt'
import MailService from './mail-service.js'
import { v4 as uuidv4 } from 'uuid'
import UserDto from '../../dto/dto.js'
import tokenService from './token-service.js'
import AppiError from '../../exeptions/api-error.js'

class UserService {
  //СОЗДАНИЕ ПОЛЬЗЫВАТЕЛЯ И ПРОВЕРКА В БАЗЕ ДАННЫХ ЧТО ТАКОГО ЖЕ ЕМЕЙЛА НЕТУ ШИФРОВАНИЕ БКРИПТ
  async regestration(username, password, nickname = null) {
    const candidateRegestration = await db.query(
      `SELECT * FROM auth WHERE username=$1`,
      [username],
    )

    if (candidateRegestration.rows.length > 0) {
      throw AppiError.BadRequest(
        `Пользыватель с почтовым адресом ${username} уже существует`,
      )
    }
    const hashPasswaord = await bcrypt.hash(password, 3)
    const ActivationLink = uuidv4()

    const newUser = await db.query(
      'INSERT INTO auth (username,nickname,password,activationlink) VALUES ($1,$2,$3,$4) RETURNING *',
      [username, nickname, hashPasswaord, ActivationLink],
    )

    //отправка сообщения на почту — ссылка на серверный endpoint
    // Отправляем письмо асинхронно, не блокируя регистрацию
    MailService.sendMailMessage(
      username,
      `${process.env.API_URL}/api/activate/${ActivationLink}`,
    ).catch(err => console.error('Mail sending failed:', err))

    const userDto = new UserDto(newUser.rows[0]) //id,email,activ я отправляю сюда данные при создание пользывателя
    const Tokens = tokenService.createToken({ ...userDto }) //отправляем все это в пэйлоуд для создание токенов

    await tokenService.saveRefreshToken(userDto.id, Tokens.jwtRefreshToken) //отправляем нужные данные чтобы там сохранить рефреш токен

    return {
      Tokens, //возвращает 2 токена рефреш и аксесс
      userDto,
    } //возвращает данные о пользывателе
  }

  async userLogin(username, password) {
    const user = await db.query(`SELECT * FROM auth where username=$1`, [
      username,
    ])
    if (user.rows.length === 0) {
      throw AppiError.BadRequest('Пользватель не найден')
    }
    const Chcekpassword = await bcrypt.compare(password, user.rows[0].password)
    if (!Chcekpassword) {
      throw AppiError.BadRequest('Неверный пароль')
    }
    const userDto = new UserDto(user.rows[0])

    const Tokens = tokenService.createToken({ ...userDto }) //отправляем все это в пэйлоуд для создание токенов

    await tokenService.saveRefreshToken(userDto.id, Tokens.jwtRefreshToken) //отправляем нужные данные чтобы там сохранить рефреш токен

    return {
      Tokens, //возвращает 2 токена рефреш и аксесс
      userDto,
    } //возвращает данные о пользывателе
  }

  async activate(activationlink) {
    console.log('Activation link:', activationlink)

    const user = await db.query(
      `SELECT * FROM auth WHERE activationlink = $1`,
      [activationlink],
    )

    if (!user.rows.length) {
      throw AppiError.UnauthorizedError('Не коректная ссылка активации')
    }
    const UpdateActivationLink = await db.query(
      `UPDATE auth SET isactivated=true WHERE activationlink=$1 RETURNING *`,
      [activationlink],
    )
    console.log('Updated rows:', UpdateActivationLink.rows)

    return UpdateActivationLink.rows[0]
  }

  async Logout(refreshToken) {
    const token = await tokenService.removeToken(refreshToken)
    return token
  }
  async refresh(refreshToken) {
    if (!refreshToken) {
      throw AppiError.UnauthorizedError()
    }
    const userData = tokenService.validateRefreshToken(refreshToken)
    // wait for DB lookup
    const tokenFromDB = await tokenService.findToken(refreshToken)

    if (!userData || !tokenFromDB) {
      throw AppiError.UnauthorizedError()
    }

    // Prefer user id from token DB record, fallback to payload id
    const userId = tokenFromDB.user_id || userData.id
    const userFromDB = await db.query(`SELECT * FROM auth WHERE id = $1`, [
      userId,
    ])
    if (!userFromDB.rows.length) {
      throw AppiError.BadRequest('Пользователь не найден')
    }

    const userDto = new UserDto(userFromDB.rows[0])

    const Tokens = tokenService.createToken({ ...userDto }) //отправляем все это в пэйлоуд для создание токенов

    await tokenService.saveRefreshToken(userDto.id, Tokens.jwtRefreshToken) //отправляем нужные данные чтобы там сохранить рефреш токен

    return {
      Tokens, //возвращает 2 токена рефреш и аксесс
      userDto,
    } //возвращает данные о пользывателе
  }
  async GetUsers() {
    const getUsers = await db.query(`
      SELECT 
        auth.id,
        auth.username,
        auth.nickname,
        auth.isactivated,
        COUNT(posts.id) as posts_count
      FROM auth
      LEFT JOIN posts ON auth.id = posts.user_id
      GROUP BY auth.id, auth.username, auth.nickname, auth.isactivated
      ORDER BY posts_count DESC
    `)
    return getUsers.rows
  }

  // Новый метод для получения профиля пользователя
  async getUserProfile(userId) {
    const userProfile = await db.query(
      `
      SELECT 
        auth.id,
        auth.username,
        auth.nickname,
        auth.isactivated,
        auth.created_at,
        COUNT(posts.id) as posts_count
      FROM auth
      LEFT JOIN posts ON auth.id = posts.user_id
      WHERE auth.id = $1
      GROUP BY auth.id, auth.username, auth.nickname, auth.isactivated, auth.created_at
    `,
      [userId],
    )

    if (userProfile.rows.length === 0) {
      throw AppiError.BadRequest('Пользователь не найден')
    }

    return userProfile.rows[0]
  }

  // Метод для обновления профиля
  async updateProfile(userId, username) {
    const updatedUser = await db.query(
      `
      UPDATE auth 
      SET username = $1 
      WHERE id = $2 
      RETURNING id, username, nickname, isactivated, created_at
    `,
      [username, userId],
    )

    if (updatedUser.rows.length === 0) {
      throw AppiError.BadRequest('Пользователь не найден')
    }

    // Получим количество постов для полного профиля
    const postsCount = await db.query(
      `
      SELECT COUNT(*) as posts_count
      FROM posts
      WHERE user_id = $1
    `,
      [userId],
    )

    const result = {
      ...updatedUser.rows[0],
      posts_count: parseInt(postsCount.rows[0].posts_count) || 0,
    }

    return result
  }
}
export default new UserService()
