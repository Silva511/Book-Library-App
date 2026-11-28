import { defineStore } from 'pinia'
import { favoritesAPI } from 'src/services/api'

export const useBooksStore = defineStore('books', {
  state: () => ({
    localBooks: JSON.parse(localStorage.getItem('localBooks')) || [],
    favoriteBooks: [], // Agora vazio - será carregado da API
    currentUser: null,
    favoritesLoading: false
  }),
  
  actions: {
    setCurrentUser(user) {
      this.currentUser = user
      // Quando muda usuário, recarrega os favoritos
      if (user) {
        this.loadFavorites()
      } else {
        this.favoriteBooks = []
      }
    },

    //  Verificar se há usuário logado
    checkStoredUser() {
      const storedUser = localStorage.getItem('libraryUser')
      if (storedUser) {
        this.currentUser = JSON.parse(storedUser)
        this.loadFavorites()
      }
    },
    
    // Local books actions
    addLocalBook(book) {
      const bookWithUniqueId = {
        ...book,
        id: book.id || Date.now().toString() + Math.random().toString(36).substr(2, 9)
      }
      
      this.localBooks.push(bookWithUniqueId)
      this.saveToLocalStorage()
      return true
    },
    
    removeLocalBook(bookId) {
      const initialLength = this.localBooks.length
      this.localBooks = this.localBooks.filter(book => book.id !== bookId)
      if (this.localBooks.length !== initialLength) {
        this.saveToLocalStorage()
        return true
      }
      return false
    },

    updateLocalBook(updatedBook) {
      const index = this.localBooks.findIndex(book => book.id === updatedBook.id)
      if (index !== -1) {
        this.localBooks[index] = updatedBook
        this.saveToLocalStorage()
        return true
      }
      return false
    },
    
    // Favorites actions - Agora verifica Usario
    async loadFavorites() {
      if (!this.currentUser) {
        this.favoriteBooks = []
        return
      }
      
      this.favoritesLoading = true
      try {
        const favorites = await favoritesAPI.getFavorites(this.currentUser.id)
        this.favoriteBooks = favorites.map(fav => fav.book)
        console.log('✅ Favorites loaded for user:', this.currentUser.id, this.favoriteBooks.length)
      } catch (error) {
        console.error('❌ Error loading favorites:', error)
        throw error
      } finally {
        this.favoritesLoading = false
      }
    },

    async toggleFavorite(book) {
      if (!this.currentUser) {
        throw new Error('User must be logged in to manage favorites')
      }
      
      try {
        const existingFavorite = this.favoriteBooks.find(fav => fav.id === book.id)
        
        if (existingFavorite) {
          await this.removeFavorite(book.id)
        } else {
          await this.addFavorite(book)
        }
      } catch (error) {
        console.error('❌ Error toggling favorite:', error)
        throw error
      }
    },

    async addFavorite(book) {
      if (!this.currentUser) {
        throw new Error('User must be logged in to add favorites')
      }
      
      try {
        const newFavorite = await favoritesAPI.addToFavorites(book, this.currentUser.id)
        this.favoriteBooks.push(newFavorite.book)
        console.log('✅ Book added to favorites for user:', this.currentUser.id)
      } catch (error) {
        console.error('❌ Error adding favorite:', error)
        throw error
      }
    },

    async removeFavorite(bookId) {
       if (!this.currentUser) return

      try {
        const favorites = await favoritesAPI.getFavorites(this.currentUser.id)
        const favoriteEntry = favorites.find(fav => fav.bookId === bookId)
        
        if (favoriteEntry) {
          await favoritesAPI.removeFromFavorites(favoriteEntry.id)
          this.favoriteBooks = this.favoriteBooks.filter(fav => fav.id !== bookId)
          console.log('✅ Book removed from favorites for user:', this.currentUser.id)
        }
      } catch (error) {
        console.error('❌ Error removing favorite:', error)
        throw error
      }
    },

    async clearAllFavorites() {
      if (!this.currentUser) return

      try {
        const favorites = await favoritesAPI.getFavorites(this.currentUser.id)
        
        for (const favorite of favorites) {
          await favoritesAPI.removeFromFavorites(favorite.id)
        }
        
        this.favoriteBooks = []
        console.log('✅ All favorites cleared for user:', this.currentUser.id)
      } catch (error) {
        console.error('❌ Error clearing favorites:', error)
        throw error
      }
    },

    saveToLocalStorage() {
      localStorage.setItem('localBooks', JSON.stringify(this.localBooks))
    }
  },

  getters: {
    getLocalBookById: (state) => (id) => {
      return state.localBooks.find(book => book.id === id)
    },
    
    isBookFavorite: (state) => (book) => {
      if (!state.currentUser) return false
      return state.favoriteBooks.some(fav => fav.id === book.id)
    },

    isLoggedIn: (state) => {
      return !!state.currentUser
    }
  }
})