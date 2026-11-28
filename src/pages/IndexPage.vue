<template>
  <q-page class="home-page">
    <!-- Search Section -->
    <section class="search-section q-pa-lg">
      <div class="container">
        <div class="row justify-center">
          <div class="col-12 col-md-8">
            <q-input
              v-model="searchQuery"
              placeholder="Search books by title, author, or ISBN..."
              filled
              clearable
              class="search-input"
              @keyup.enter="searchBooks"
              @clear="resetSearch"
            >
              <template v-slot:prepend>
                <q-icon name="search" />
              </template>
              <template v-slot:append>
                <q-btn 
                  color="primary" 
                  label="Search" 
                  @click="searchBooks"
                  :loading="searchLoading"
                />
              </template>
            </q-input>
            
            <!-- Search Filters -->
            <div class="row q-mt-md q-gutter-sm">
              <q-btn 
                :color="filter === 'all' ? 'primary' : 'grey'" 
                label="All Books" 
                @click="setFilter('all')"
                outline
              />
              <q-btn 
                :color="filter === 'api' ? 'primary' : 'grey'" 
                label="Google Books" 
                @click="setFilter('api')"
                outline
              />
              <q-btn 
                :color="filter === 'local' ? 'primary' : 'grey'" 
                label="Local Books" 
                @click="setFilter('local')"
                outline
              />
              <q-btn 
                :color="filter === 'favorites' ? 'primary' : 'grey'" 
                label="My Favorites" 
                @click="setFilter('favorites')"
                outline
                icon="favorite"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Books Grid Section -->
    <section class="books-section q-pa-lg">
      <div class="container">
        <!-- Section Title -->
        <div class="row items-center q-mb-lg">
          <div class="col">
            <h2 class="section-title text-h4 text-weight-bold text-grey-9">
              {{ getSectionTitle }}
            </h2>
            <p class="section-subtitle text-grey-7">
              {{ getSectionSubtitle }}
            </p>
          </div>
          <div class="col-auto">
            <q-btn 
              v-if="filter === 'favorites' && booksStore.favoriteBooks.length > 0"
              color="negative" 
              icon="delete_sweep" 
              label="Clear Favorites" 
              @click="confirmClearFavorites"
              flat
            />
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="text-center q-my-xl">
          <q-spinner-grid size="50px" color="primary" />
          <div class="q-mt-md text-h6">Loading books...</div>
        </div>

        <!-- No Results State -->
        <div v-else-if="displayedBooks.length === 0" class="text-center q-my-xl">
          <q-icon name="search_off" size="60px" color="grey-4" class="q-mb-md" />
          <div class="text-h6 text-grey-7 q-mb-sm">
            {{ getEmptyStateMessage }}
          </div>
          <q-btn 
            v-if="filter === 'favorites'"
            color="primary" 
            label="Browse All Books" 
            @click="setFilter('all')"
            unelevated
          />
          <q-btn 
            v-else
            color="primary" 
            label="Explore Popular Books" 
            @click="loadPopularBooks"
            unelevated
          />
        </div>

        <!-- Books Grid -->
        <div v-else class="row q-col-gutter-lg">
          <div 
            v-for="book in displayedBooks" 
            :key="book.id"
            class="col-12 col-sm-6 col-md-4 col-lg-3"
          >
            <book-card 
              :book="book"
              :is-favorite="isBookFavorite(book)"
              @toggle-favorite="toggleFavorite(book)"
              @view-details="viewBookDetails(book)"
            />
          </div>
        </div>

        <!-- Load More Button (for API search) -->
        <div v-if="hasMoreBooks && filter === 'api'" class="text-center q-mt-xl">
          <q-btn 
            color="primary" 
            label="Load More Books" 
            @click="loadMoreBooks"
            :loading="loadMoreLoading"
            unelevated
          />
        </div>
      </div>
    </section>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useBooksStore } from 'stores/books'
import { useQuasar } from 'quasar'
import { googleBooksAPI } from 'src/utils/googleBooks'
import BookCard from 'src/components/common/BookCard.vue'
import 'src/css/notify.css'

const router = useRouter()
const booksStore = useBooksStore()
const $q = useQuasar()

// Reactive data
const searchQuery = ref('')
const searchLoading = ref(false)
const loadMoreLoading = ref(false)
const loading = ref(false)
const filter = ref('all') // 'all', 'api', 'local', 'favorites'
const apiBooks = ref([])
const searchStartIndex = ref(0)
const hasMoreBooks = ref(false)

// Computed properties
const isLoggedIn = computed(() => booksStore.isLoggedIn)

const displayedBooks = computed(() => {
  let books = []

  // Combine books based on filter
  if (filter.value === 'all') {
    books = [...apiBooks.value, ...booksStore.localBooks]
  } else if (filter.value === 'api') {
    books = apiBooks.value
  } else if (filter.value === 'local') {
    books = booksStore.localBooks
  } else if (filter.value === 'favorites') {
    books = booksStore.favoriteBooks
  }

  // Filter by search query if exists
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    books = books.filter(book => {
      const title = book.volumeInfo?.title || book.title || ''
      const authors = book.volumeInfo?.authors?.join(' ') || book.author || ''
      const description = book.volumeInfo?.description || book.description || ''
      
      return title.toLowerCase().includes(query) ||
             authors.toLowerCase().includes(query) ||
             description.toLowerCase().includes(query)
    })
  }

  return books
})

const getSectionTitle = computed(() => {
  const titles = {
    'all': 'All Books',
    'api': 'Google Books',
    'local': 'Local Library',
    'favorites': 'My Favorite Books'
  }
  return titles[filter.value] || 'Books'
})

const getSectionSubtitle = computed(() => {
  const subtitles = {
    'all': `Showing just ${displayedBooks.value.length} books from all collections`,
    'api': `Showing just ${displayedBooks.value.length} books from Google Books API`,
    'local': `Showing ${displayedBooks.value.length} books from our local collection`,
    'favorites': `You have ${displayedBooks.value.length} favorite books`
  }
  return subtitles[filter.value] || ''
})

const getEmptyStateMessage = computed(() => {
  const messages = {
    'all': searchQuery.value ? 'No books found matching your search' : 'No books available',
    'api': searchQuery.value ? 'No Google Books found' : 'Search for books using Google Books API',
    'local': 'No local books available yet',
    'favorites': 'You haven\'t added any books to favorites yet'
  }
  return messages[filter.value] || 'No books found'
})

// Methods
const loadPopularBooks = async () => {
  loading.value = true
  try {
    console.log('🟢 Loading popular books...')
    
    // Load multiple popular categories to get more books
    const queries = [
      'javascript programming',
      'python programming', 
      'fiction bestsellers',
      'science technology',
      'biography',
      'history'
    ]
    
    // Get 4 books from each category
    const allBooks = []
    for (const query of queries) {
      try {
        console.log(`🔍 Searching for: ${query}`)
        const results = await googleBooksAPI.searchBooks(query, 4)
        console.log(`📚 Found ${results.length} books for "${query}"`)
        allBooks.push(...results)
      } catch (error) {
        console.error(`Error loading books for ${query}:`, error)
      }
    }
    
    // Remove duplicates and limit to 24 books
    const uniqueBooks = allBooks.filter((book, index, self) => 
      index === self.findIndex(b => b.id === book.id)
    ).slice(0, 24)
    
    console.log(`🎯 Total unique books loaded: ${uniqueBooks.length}`)
    apiBooks.value = uniqueBooks
    
    // Debug: check what's in the stores
    console.log('📊 Debug info:')
    console.log('API Books:', apiBooks.value.length)
    console.log('Local Books:', booksStore.localBooks.length)
    console.log('Favorite Books:', booksStore.favoriteBooks.length)
    console.log('Current Filter:', filter.value)
    
  } catch (error) {
    console.error('Error loading popular books:', error)
    $q.notify({
      message: 'Error loading books. Please check your connection.',
      color: 'negative',
      icon: 'error'
    })
  } finally {
    loading.value = false
  }
}

const isBookFavorite = (book) => {
  return booksStore.favoriteBooks.some(fav => fav.id === book.id)
}

const toggleFavorite = async (book) => {
  if (!isLoggedIn.value) {
    $q.notify({
      message: '<span style="color:#fff; font-weight:600; font-size:1.3rem;">Please login to add book to your favorites',
      html: true,
        //color: 'trasparent',
      icon: 'login',
      timeout: 4000,
      position: 'center',
      classes: 'big-notify-box',
      actions: [
        { 
          label: 'Login', 
          color: 'white', 
          handler: () => router.push('/login') 
        }
      ]
    })
    return
  }

  try {
    await booksStore.toggleFavorite(book)
    
    // Show feedback
    const isNowFavorite = booksStore.isBookFavorite(book)
    $q.notify({
      message: isNowFavorite ? 'Added to favorites!' : 'Removed from favorites',
      //color: 'transparent',
      icon: isNowFavorite ? 'favorite' : 'favorite_border',
      timeout: 1000,
      position: 'top',
      classes:'glass-notify'
    })
  } catch (error) {
    console.error('❌ Error toggling favorite:', error)
    $q.notify({
      message: 'Error updating favorites. Please try again.',
      color: 'negative',
      icon: 'error'
    })
  }
}

const viewBookDetails = (book) => {
  router.push(`/book/${book.id}`)
}

const setFilter = (newFilter) => {
  filter.value = newFilter
  searchQuery.value = '' // Clear search when changing filter
}

const searchBooks = async () => {
  if (!searchQuery.value.trim()) {
    loadPopularBooks()
    return
  }

  searchLoading.value = true
  searchStartIndex.value = 0
  filter.value = 'api' // Switch to API filter when searching

  try {
    const results = await googleBooksAPI.searchBooks(searchQuery.value, 20)
    apiBooks.value = results
    hasMoreBooks.value = results.length === 20
    
    if (results.length === 0) {
      $q.notify({
        message: 'No books found for your search',
        color: 'info',
        icon: 'info',
        timeout: 3000
      })
    }
  } catch (error) {
    console.error('Search error:', error)
    $q.notify({
      message: 'Error searching books. Please try again.',
      color: 'negative',
      icon: 'error'
    })
  } finally {
    searchLoading.value = false
  }
}

const loadMoreBooks = async () => {
  if (!searchQuery.value.trim()) return

  loadMoreLoading.value = true
  searchStartIndex.value += 20

  try {
    const results = await googleBooksAPI.searchBooks(
      searchQuery.value, 
      20, 
      searchStartIndex.value
    )
    apiBooks.value = [...apiBooks.value, ...results]
    hasMoreBooks.value = results.length === 20
  } catch (error) {
    console.error('Load more error:', error)
    $q.notify({
      message: 'Error loading more books.',
      color: 'negative',
      icon: 'error'
    })
  } finally {
    loadMoreLoading.value = false
  }
}

const resetSearch = () => {
  searchQuery.value = ''
  loadPopularBooks()
}

const confirmClearFavorites = () => {
  $q.dialog({
    title: 'Clear All Favorites',
    message: 'Are you sure you want to remove all books from your favorites?',
    persistent: true,
    ok: {
      label: 'Yes, Clear All',
      color: 'negative'
    },
    cancel: {
      label: 'Cancel',
      color: 'grey'
    }
  }).onOk(async () => {
    try {
      await booksStore.clearAllFavorites()
      $q.notify({
        message: 'All favorites cleared',
        color: 'positive',
        icon: 'check_circle',
        classes: 'glass-notify'
      })
    } catch (error) {
      console.error('❌ Error clearing favorites:', error)
      $q.notify({
        message: 'Error clearing favorites',
        color: 'negative',
        icon: 'error',
        classes: 'glass-notify'
      })
    }
  })
}

// Lifecycle
onMounted(async () => {
  console.log('🟢 Homepage mounted - loading data...')
  
  try {
    // Carregar livros populares e favoritos em paralelo
    await Promise.all([
      loadPopularBooks(),
      booksStore.loadFavorites()
    ])
    
    console.log('✅ All data loaded successfully')
  } catch (error) {
    console.error('❌ Error loading data:', error)
    $q.notify({
      message: 'Error loading data. Please check if JSON Server is running.',
      color: 'negative',
      icon: 'error'
    })
  }
})
</script>

<style scoped>
.home-page {
  background-color: #f8f9fa;
   padding-top: 0;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

.search-input {
  border-radius: 50px;
}

.section-title {
  position: relative;
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: -8px;
  left: 0;
  width: 60px;
  height: 3px;
  background: linear-gradient(135deg, #1976d2 0%, #1565c0 100%);
  border-radius: 2px;
}


</style>