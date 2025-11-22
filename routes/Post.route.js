import { Router } from 'express'

const router = new Router()

router.post('createPost', PostController.CreatePost())

export default router
