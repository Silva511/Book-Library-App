import axios from 'axios'

const BASE_URL = 'https://www.googleapis.com/books/v1'

export const googleBooksAPI = {
  async searchBooks(query, maxResults = 20, startIndex = 0) {
    try {
      const response = await axios.get(
        `${BASE_URL}/volumes?q=${encodeURIComponent(query)}&maxResults=${maxResults}&startIndex=${startIndex}`
      )
      return response.data.items || []
    } catch (error) {
      console.error('Error fetching books from Google Books API:', error)
      throw error
    }
  },

  async getBookDetails(bookId) {
    try {
      const response = await axios.get(`${BASE_URL}/volumes/${bookId}`)
      return response.data
    } catch (error) {
      console.error('Error fetching book details:', error)
      throw error
    }
  }

  
}