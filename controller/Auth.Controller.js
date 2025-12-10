import AppiError from '../exeptions/api-error.js'
import userService from '../service/AuthService/user-service.js'
import { validationResult } from 'express-validator'

class UserController {
  async Regestration(req, res, next) {
    try {
      const { username, password, nickname } = req.body
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return next(
          AppiError.BadRequest('Ошибка при валидации', errors.array()),
        )
      }

      const userData = await userService.regestration(
        username,
        password,
        nickname || null,
      )
      res.cookie('RefreshToken', userData.Tokens.jwtRefreshToken, {
        maxAge: 30 * 24 * 60 * 60 * 1000,
        httpOnly: true,
      })
      return res.json(userData)
    } catch (error) {
      next(error)
    }
  }

  async Login(req, res, next) {
    try {
      const { username, password } = req.body
      const UserLogin = await userService.userLogin(username, password)
      res.cookie('RefreshToken', UserLogin.Tokens.jwtRefreshToken, {
        maxAge: 30 * 24 * 60 * 60 * 1000,
        httpOnly: true,
      })
      return res.json(UserLogin)
    } catch (error) {
      next(error)
    }
  }

  async Logout(req, res, next) {
    try {
      const refreshToken = req.cookies.RefreshToken
      console.log('Token from cookie:', refreshToken)

      if (!refreshToken) {
        return res.status(400).json({ message: 'No refresh token provided' })
      }

      const result = await userService.Logout(refreshToken)
      console.log('Result from service:', result)

      res.clearCookie('RefreshToken')

      return res.json(result)
    } catch (error) {
      console.error('Logout error:', error)
      next(error)
    }
  }

  async Activate(req, res, next) {
    try {
      const ActivationLink = req.params.link
      await userService.activate(ActivationLink)
      return res.redirect(process.env.CLIENT_URL)
    } catch (err) {
      console.error('Activation error:', err)
      const status = err.status || 400
      return res
        .status(status)
        .json({ error: err.message || 'Activation failed' })
    }
  }

  async Refresh(req, res, next) {
    try {
      // support both cookie name casings (RefreshToken or refreshToken)
      const refreshToken =
        req.cookies?.RefreshToken || req.cookies?.refreshToken
      if (!refreshToken) {
        return next(AppiError.UnauthorizedError())
      }

      const UserData = await userService.refresh(refreshToken)

      // set cookie with same name (capitalized) and proper options for local dev
      res.cookie('RefreshToken', UserData.Tokens.jwtRefreshToken, {
        maxAge: 30 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        secure: process.env.NODE_ENV === 'production',
      })

      return res.json(UserData)
    } catch (error) {
      next(error)
    }
  }

  async GetUsers(req, res, next) {
    try {
      const Users = await userService.GetUsers()
      res.json(Users)
    } catch (error) {
      next(error)
    }
  }

  async getProfile(req, res, next) {
    try {
      const userId = req.user.id // Получаем ID из middleware авторизации
      const userProfile = await userService.getUserProfile(userId)
      return res.json(userProfile)
    } catch (e) {
      next(e)
    }
  }

  async updateProfile(req, res, next) {
    try {
      const userId = req.user.id
      const { username } = req.body

      if (!username || username.trim().length < 2) {
        throw AppiError.BadRequest(
          'Имя пользователя должно содержать минимум 2 символа',
        )
      }

      const updatedUser = await userService.updateProfile(
        userId,
        username.trim(),
      )
      return res.json(updatedUser)
    } catch (e) {
      next(e)
    }
  }
}

export default new UserController()
