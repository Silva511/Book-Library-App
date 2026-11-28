<template>
  <q-page class="book-details-page q-pa-lg">
    <div class="container">
      <!-- Back Button -->
      <q-btn 
        flat 
        icon="arrow_back" 
        label="Back to Library" 
        @click="$router.back()" 
        class="q-mb-lg"
        color="primary"
      />

      <div v-if="loading" class="text-center q-my-xl">
        <q-spinner-grid size="50px" color="primary" />
        <div class="q-mt-md text-h6">Loading book details...</div>
      </div>

      <div v-else-if="book" class="book-details-container">
        <div class="row q-col-gutter-xl">
          <!-- Book Cover -->
          <div class="col-12 col-md-4">
            <div class="book-cover-section text-center">
              <q-img
                :src="bookCover"
                :alt="bookTitle"
                ratio="3/4"
                class="book-cover-large"
                style="max-width: 300px;"
              >
                <template v-slot:loading>
                  <div class="absolute-full flex flex-center bg-grey-3">
                    <q-spinner-oval color="primary" size="2em" />
                  </div>
                </template>
              </q-img>

              <!-- Favorite Button -->
              <div class="q-mt-md">
                <q-btn 
                  :icon="isFavorite ? 'favorite' : 'favorite_border'"
                  :label="isFavorite ? 'Remove from Favorites' : 'Add to Favorites'"
                  @click="toggleFavorite"
                  class="full-width"
                  unelevated
                   color="blue"
                   style="border: 2px solid transparent; border-radius: 16px;"
                />
              </div>

              <!-- Local Book Badge -->
              <div v-if="isLocalBook" class="q-mt-sm">
                <q-badge color="positive" class="local-badge-large">
                  <q-icon name="local_library" class="q-mr-xs" />
                  Local Book
                </q-badge>
              </div>
            </div>
          </div>

          <!-- Book Information -->
          <div class="col-12 col-md-8">
            <div class="book-info-section">
              <h1 class="book-title text-h4 text-weight-bold q-mb-sm">
                {{ bookTitle }}
              </h1>
              
              <p class="book-authors text-h6 text-grey-7 q-mb-lg">
                by {{ bookAuthors }}
              </p>

              <!-- Book Metadata -->
              <div class="book-metadata q-mb-lg">
                <div class="row q-col-gutter-md">
                  <div v-if="bookPublishedDate" class="col-12 col-sm-6">
                    <div class="metadata-item">
                      <q-icon name="calendar_today" class="q-mr-sm" color="primary" />
                      <strong>Published:</strong> {{ formatDate(bookPublishedDate) }}
                    </div>
                  </div>
                  
                  <div v-if="bookPageCount" class="col-12 col-sm-6">
                    <div class="metadata-item">
                      <q-icon name="menu_book" class="q-mr-sm" color="primary" />
                      <strong>Pages:</strong> {{ bookPageCount }}
                    </div>
                  </div>
                  
                  <div v-if="bookCategories" class="col-12 col-sm-6">
                    <div class="metadata-item">
                      <q-icon name="category" class="q-mr-sm" color="primary" />
                      <strong>Categories:</strong> {{ bookCategories }}
                    </div>
                  </div>
                  
                  <div v-if="bookPublisher" class="col-12 col-sm-6">
                    <div class="metadata-item">
                      <q-icon name="business" class="q-mr-sm" color="primary" />
                      <strong>Publisher:</strong> {{ bookPublisher }}
                    </div>
                  </div>
                  
                  <div v-if="bookIsbn" class="col-12 col-sm-6">
                    <div class="metadata-item">
                      <q-icon name="qr_code" class="q-mr-sm" color="primary" />
                      <strong>ISBN:</strong> {{ bookIsbn }}
                    </div>
                  </div>
                  
                  <div v-if="bookLanguage" class="col-12 col-sm-6">
                    <div class="metadata-item">
                      <q-icon name="language" class="q-mr-sm" color="primary" />
                      <strong>Language:</strong> {{ bookLanguage.toUpperCase() }}
                    </div>
                  </div>
                </div>
              </div>

              <!-- Description -->
              <div class="book-description-section q-mb-lg">
                <h3 class="text-h6 q-mb-md">Description</h3>
                <div class="description-content" v-html="formattedDescription"></div>
                <div v-if="!bookDescription" class="text-grey-6">
                  No description available for this book.
                </div>
              </div>

              <!-- Additional Info for Google Books 
              <div v-if="!isLocalBook && bookInfoLink" class="additional-info">
                <q-btn 
                  color="primary" 
                  icon="open_in_new" 
                  label="View on Google Books" 
                  :href="bookInfoLink" 
                  target="_blank"
                  unelevated
                />
              </div>-->
            </div>
          </div>
        </div>
      </div>

      <div v-else class="text-center q-my-xl">
        <q-icon name="error_outline" size="60px" color="grey-4" class="q-mb-md" />
        <div class="text-h6 text-grey-7">Book not found</div>
        <q-btn 
          label="Back to Library" 
          to="/" 
          color="primary" 
          class="q-mt-md"
          unelevated
        />
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useBooksStore } from 'stores/books'
import { useQuasar } from 'quasar'
import { googleBooksAPI } from 'src/utils/googleBooks'
import 'src/css/notify.css'

const route = useRoute()
const booksStore = useBooksStore()
const $q = useQuasar()

const book = ref(null)
const loading = ref(true)

const bookId = route.params.id

// Computed properties
const bookCover = computed(() => {
  return book.value?.volumeInfo?.imageLinks?.thumbnail || 
         book.value?.coverUrl ||
         'https://via.placeholder.com/300x400/1976d2/ffffff?text=No+Cover'
})

const bookTitle = computed(() => {
  return book.value?.volumeInfo?.title || book.value?.title || 'Untitled'
})

const bookAuthors = computed(() => {
  const authors = book.value?.volumeInfo?.authors || [book.value?.author]
  return authors?.filter(a => a).join(', ') || 'Unknown Author'
})

const bookDescription = computed(() => {
  return book.value?.volumeInfo?.description || book.value?.description
})

const formattedDescription = computed(() => {
  if (!bookDescription.value) return ''
  return bookDescription.value.replace(/\n/g, '<br>')
})

const bookPublishedDate = computed(() => {
  return book.value?.volumeInfo?.publishedDate || book.value?.publishedYear
})

const bookPageCount = computed(() => {
  return book.value?.volumeInfo?.pageCount
})

const bookCategories = computed(() => {
  return book.value?.volumeInfo?.categories?.join(', ')
})

const bookPublisher = computed(() => {
  return book.value?.volumeInfo?.publisher
})

const bookIsbn = computed(() => {
  const isbns = book.value?.volumeInfo?.industryIdentifiers
  return isbns?.[0]?.identifier || book.value?.isbn
})

const bookLanguage = computed(() => {
  return book.value?.volumeInfo?.language || 'en'
})

/*const bookInfoLink = computed(() => {
  return book.value?.volumeInfo?.infoLink
})*/

const isLocalBook = computed(() => {
  return book.value?.createdAt // Our local books have createdAt
})

const isFavorite = computed(() => {
  return booksStore.favoriteBooks.some(fav => fav.id === book.value?.id)
})

// Methods
const toggleFavorite = () => {
  if (book.value) {
    booksStore.toggleFavorite(book.value)
    $q.notify({
      message: isFavorite.value ? 'Removed from favorites!' : 'Added to favorites!',
      color: isFavorite.value ? 'info' : 'positive',
      icon: isFavorite.value ? 'favorite_border' : 'favorite',
      timeout: 2000,
      position: 'center',
      classes: 'global-notify'
    })
  }
}

const formatDate = (dateString) => {
  if (!dateString) return 'Unknown'
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  } catch {
    return dateString
  }
}

// Load book data
onMounted(async () => {
  try {
    loading.value = true
    
    // First check if it's a local book
    const localBook = booksStore.localBooks.find(b => b.id === bookId)
    if (localBook) {
      book.value = localBook
    } else {
      // If not local, try to fetch from Google Books API
      book.value = await googleBooksAPI.getBookDetails(bookId)
    }
  } catch (error) {
    console.error('Error loading book details:', error)
    $q.notify({
      message: 'Error loading book details',
      color: 'negative',
      icon: 'error'
    })
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.book-details-page {
  background-color: #f8f9fa;
  min-height: 100vh;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

.book-cover-large {
  border-radius: 12px;
  box-shadow: 0 8px 25px rgba(0,0,0,0.15);
}

.local-badge-large {
  font-size: 1em;
  padding: 8px 16px;
  border-radius: 20px;
}

.metadata-item {
  display: flex;
  align-items: center;
  padding: 8px 0;
}

.book-title {
  line-height: 1.2;
}

.description-content {
  line-height: 1.6;
  font-size: 1.1em;
}

.book-info-section {
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}

.glass-blue-btn {
  background: rgba(0, 153, 255, 0.2);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 16px;
  color: white;
  font-weight: 600;
}

/* Glass vermelho para “Remove from Favorites” */
.glass-red-btn {
  background: rgba(255, 0, 0, 0.2);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 16px;
  color: white;
  font-weight: 600;
}

/* Opcional: hover mais destacado */
.glass-blue-btn:hover {
  background: rgba(0, 153, 255, 0.35);
}

.glass-red-btn:hover {
  background: rgba(255, 0, 0, 0.35);
}
</style>