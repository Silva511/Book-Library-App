import axios from 'axios'

const API_BASE_URL = 'http://localhost:3001'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

export const favoritesAPI = {
  // Get all favorites for a user
  async getFavorites(userId = 1) {
    try {
      const response = await api.get('/favorites', {
        params: { userId }
      })
      return response.data
    } catch (error) {
      console.error('Error fetching favorites:', error)
      throw error
    }
  },

  // Add book to favorites
  async addToFavorites(book, userId = 1) {
    try {
      const favorite = {
        id: Date.now().toString(),
        userId,
        bookId: book.id,
        book: {
          id: book.id,
          title: book.volumeInfo?.title || book.title,
          author: book.volumeInfo?.authors?.[0] || book.author,
          cover: book.volumeInfo?.imageLinks?.thumbnail || book.coverUrl,
          description: book.volumeInfo?.description || book.description
        },
        addedAt: new Date().toISOString()
      }

      const response = await api.post('/favorites', favorite)
      return response.data
    } catch (error) {
      console.error('Error adding to favorites:', error)
      throw error
    }
  },

  // Remove book from favorites
  async removeFromFavorites(favoriteId) {
    try {
      await api.delete(`/favorites/${favoriteId}`)
      return true
    } catch (error) {
      console.error('Error removing from favorites:', error)
      throw error
    }
  },

  // Check if book is favorite
  async isBookFavorite(bookId, userId = 1) {
    try {
      const response = await api.get('/favorites', {
        params: { userId, bookId }
      })
      return response.data.length > 0
    } catch (error) {
      console.error('Error checking favorite:', error)
      throw error
    }
  }
}

export default api