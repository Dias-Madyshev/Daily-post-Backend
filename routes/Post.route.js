import { json, Router } from 'express'
import PostController from '../controller/Posts.Controller.js'
import upload from '../middlawares/middleware/upload.js'

const router = new Router()

router.post('/upload', upload.single('image'), (req, res) => {
  res.json({
    url: `uploads/${req.file.filename}`,
  })
})
router.post('/createPost', PostController.createPost)
router.get('/posts', PostController.getPosts)
router.get('/posts/:id', PostController.getPostById)
router.get('/users/:userId/posts', PostController.getUserPosts)

export default router
