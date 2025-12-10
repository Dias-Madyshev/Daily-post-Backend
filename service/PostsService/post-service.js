import { prisma } from '../../prisma/prisma.client.js'

class PostService {
  async createPost(post) {
    try {
      return await prisma.posts.create({
        data: {
          user_id: post.user_id,
          title: post.title,
          content: post.content,
          image_url: post.image_url,
        },
      })
    } catch (error) {
      console.error(error)
      throw error
    }
  }

  async getPosts() {
    try {
      return await prisma.posts.findMany({
        include: {
          auth: {
            select: {
              id: true,
              username: true,
            },
          },
        },
        orderBy: {
          created_at: 'desc',
        },
      })
    } catch (error) {
      console.log(error)
    }
  }

  async getPostById(id) {
    try {
      return await prisma.posts.findUnique({
        where: {
          id: id,
        },
        include: {
          auth: {
            select: {
              id: true,
              username: true,
            },
          },
        },
      })
    } catch (error) {
      console.log(error)
    }
  }

  async getUserPosts(userId) {
    try {
      return await prisma.posts.findMany({
        where: {
          user_id: userId,
        },
        include: {
          auth: {
            select: {
              id: true,
              username: true,
            },
          },
        },
        orderBy: {
          created_at: 'desc',
        },
      })
    } catch (error) {
      console.log(error)
    }
  }
}

export default new PostService()
