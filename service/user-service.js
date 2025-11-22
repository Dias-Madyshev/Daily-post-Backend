import db from '../db.js'
import bcrypt from 'bcrypt'
import MailService from './mail-service.js'
import { v4 as uuidv4 } from 'uuid'
import UserDto from '../dto/dto.js'
import tokenService from './token-service.js'
import AppiError from '../exeptions/api-error.js'

class UserService {
  //СОЗДАНИЕ ПОЛЬЗЫВАТЕЛЯ И ПРОВЕРКА В БАЗЕ ДАННЫХ ЧТО ТАКОГО ЖЕ ЕМЕЙЛА НЕТУ ШИФРОВАНИЕ БКРИПТ
  async regestration(username, password) {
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
      'INSERT INTO auth (username,password,activationlink) VALUES ($1,$2,$3) RETURNING *',
      [username, hashPasswaord, ActivationLink],
    )

    //отправка сообщения на почту — ссылка на серверный endpoint
    await MailService.sendMailMessage(
      username,
      `${process.env.API_URL}/api/activate/${ActivationLink}`,
    )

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
    const getUsers = await db.query('SELECT * FROM auth')
    return getUsers.rows
  }
}
export default new UserService()
