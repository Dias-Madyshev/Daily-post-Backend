import postService from '../service/PostsService/post-service.js'

class PostController {
  async createPost(req, res) {
    try {
      const { image_url, title, content, user_id } = req.body

      const post = await postService.createPost({
        image_url,
        title,
        content,
        user_id,
      })
      res.json(post)
    } catch (error) {
      console.error('Error creating post:', error)
      res.status(500).json({ error: 'Failed to create post' })
    }
  }
  async getPosts(req, res) {
    const posts = await postService.getPosts()
    res.json(posts)
  }

  async getPostById(req, res) {
    try {
      const { id } = req.params
      const post = await postService.getPostById(parseInt(id))
      if (!post) {
        return res.status(404).json({ error: 'Post not found' })
      }
      res.json(post)
    } catch (error) {
      console.error('Error getting post by id:', error)
      res.status(500).json({ error: 'Failed to get post' })
    }
  }

  async getUserPosts(req, res) {
    try {
      const { userId } = req.params
      const posts = await postService.getUserPosts(parseInt(userId))
      res.json(posts)
    } catch (error) {
      console.error('Error getting user posts:', error)
      res.status(500).json({ error: 'Failed to get user posts' })
    }
  }
}
export default new PostController()
