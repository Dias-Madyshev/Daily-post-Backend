import { Router } from 'express'
import UserController from '../controller/Auth.Controller.js'
import { body } from 'express-validator'
import authMiddlware from '../middlawares/auth-middlware.js'

const router = new Router()

router.post(
  '/regestration',
  body('username').isEmail(),
  body('password').isLength({ min: 3, max: 32 }),
  body('nickname').isLength({ min: 3, max: 32 }),
  UserController.Regestration,
)
router.post('/login', UserController.Login)
router.post('/logout', UserController.Logout)
router.get('/activate/:link', UserController.Activate)
router.get('/refresh', UserController.Refresh)
router.get('/users', UserController.GetUsers)
router.get('/profile', authMiddlware, UserController.getProfile)
router.put('/profile', authMiddlware, UserController.updateProfile)

export default router
