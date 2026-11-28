<template>
  <q-card class="book-card">
    <div class="book-card-inner">
      <!-- Book Cover - CORRIGIDO -->
      <div class="book-cover-container">
        <div class="cover-wrapper">
          <q-img
            :src="currentImageUrl"
            :alt="bookTitle"
            class="book-cover"
            @click="$emit('viewDetails')"
            @load="handleImageLoad"
            @error="handleImageError"
          >
            <template v-slot:loading>
              <div class="absolute-full flex flex-center bg-grey-3">
                <q-spinner-oval color="primary" size="2em" />
                <div class="q-ml-sm text-caption">Loading cover...</div>
              </div>
            </template>
            
            <!-- Favorite Button Overlay -->
            <div class="absolute-top-right q-pa-xs">
              <q-btn 
                round 
                dense 
                :color="isFavorite ? 'red' : 'white'" 
                :icon="isFavorite ? 'favorite' : 'favorite_border'"
                @click.stop="$emit('toggleFavorite')"
                class="favorite-btn"
                size="sm"
              >
                <q-tooltip>
                  {{ isFavorite ? 'Remove from favorites' : 'Add to favorites' }}
                </q-tooltip>
              </q-btn>
            </div>

            <!-- Local Book Badge -->
            <div v-if="isLocalBook" class="absolute-top-left q-pa-xs">
              <q-badge color="positive" class="local-badge">
                <q-icon name="local_library" size="xs" class="q-mr-xs" />
                Local
              </q-badge>
            </div>

            <!-- Status Badge -->
            <div class="absolute-bottom-left q-pa-xs">
              <q-badge :color="statusColor" class="status-badge">
                {{ statusText }}
              </q-badge>
            </div>
          </q-img>
        </div>
      </div>

      <!-- Resto do template mantém igual -->
      <q-card-section class="book-info">
        <div class="text-h6 book-title text-weight-bold cursor-pointer" @click="$emit('viewDetails')">
          {{ bookTitle }}
        </div>
        
        <div class="text-caption text-grey-7 q-mt-xs book-author">
          by {{ bookAuthor || 'Unknown Author' }}
        </div>

        <div class="text-caption text-grey-6 q-mt-sm book-description">
          {{ truncatedDescription }}
        </div>

        <div class="book-meta q-mt-sm">
          <div v-if="bookPublishedDate" class="text-caption text-grey-6">
            {{ formattedPublishedDate }}
          </div>
          <div v-if="bookPageCount" class="text-caption text-grey-6">
            {{ bookPageCount }} pages
          </div>
        </div>
      </q-card-section>

      <q-card-actions class="book-actions">
        <div class="row full-width q-gutter-sm">
          <q-btn 
            flat 
            color="primary" 
            icon="favorite" 
            :label="isFavorite ? 'In Favorites' : 'Add to Favorites'"
            @click.stop="$emit('toggleFavorite')"
            class="col"
            :class="{ 'text-red': isFavorite }"
          />
          <q-btn 
            flat 
            color="grey-7" 
            icon="visibility" 
            label="View Details" 
            @click.stop="$emit('viewDetails')"
            class="col"
          />
        </div>
      </q-card-actions>
    </div>
  </q-card>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'

const props = defineProps({
  book: {
    type: Object,
    required: true
  },
  isFavorite: {
    type: Boolean,
    default: false
  }
})

defineEmits(['toggleFavorite', 'viewDetails'])

const currentImageUrl = ref('')
const imageStatus = ref('loading')
const retryCount = ref(0)
const maxRetries = 3

// Status visual
const statusColor = computed(() => {
  switch (imageStatus.value) {
    case 'loaded': return 'positive'
    case 'error': return 'negative'
    default: return 'warning'
  }
})

const statusText = computed(() => {
  switch (imageStatus.value) {
    case 'loaded': return '✅'
    case 'error': return `❌ (${retryCount.value})`
    default: return '⏳'
  }
})

// SOLUÇÃO ALTERNATIVA: Usar diferentes estratégias para Google Books
const getGoogleBooksImageUrl = (bookId, strategy = 'static') => {
  const strategies = {
    // Estratégia 1: URL estática do Google Books (mais confiável)
    static: `https://books.google.com/books/publisher/content/images/frontcover/${bookId}?fife=w400-h600&source=gbs_api`,
    
    // Estratégia 2: Google Books com parâmetros otimizados
    optimized: `https://books.google.com/books/content?id=${bookId}&printsec=frontcover&img=1&zoom=2&source=gbs_api`,
    
    // Estratégia 3: Imagens de preview
    preview: `https://books.google.com/books/content?id=${bookId}&pg=PP1&img=1&zoom=2`,
    
    // Estratégia 4: CORS proxy alternativo
    proxy: `https://api.allorigins.win/raw?url=${encodeURIComponent(`https://books.google.com/books/content?id=${bookId}&printsec=frontcover&img=1&zoom=2`)}`
  }
  
  return strategies[strategy] || strategies.static
}

// Extrair bookId da URL do Google Books
const extractBookId = (url) => {
  const match = url.match(/[?&]id=([^&]+)/)
  return match ? match[1] : null
}

// Inicializar a imagem quando o componente montar
onMounted(() => {
  initializeImage()
})

const initializeImage = () => {
  imageStatus.value = 'loading'
  retryCount.value = 0
  
  // Para livros locais (postimg.cc) - URL direta
  if (props.book.coverUrl) {
    console.log('📸 Local book image (direct):', props.book.coverUrl)
    currentImageUrl.value = props.book.coverUrl
    return
  }

  // Para livros da API Google Books
  const googleThumbnail = props.book.volumeInfo?.imageLinks?.thumbnail
  
  if (googleThumbnail) {
    const bookId = extractBookId(googleThumbnail)
    console.log('📚 Google Books detected - ID:', bookId, 'Original URL:', googleThumbnail)
    
    if (bookId) {
      // Tentar estratégia estática primeiro (mais confiável)
      currentImageUrl.value = getGoogleBooksImageUrl(bookId, 'static')
      console.log('🚀 Using static Google Books URL:', currentImageUrl.value)
    } else {
      // Fallback para processamento normal
      currentImageUrl.value = processGoogleBooksUrl(googleThumbnail)
      console.log('🔧 Using processed URL:', currentImageUrl.value)
    }
    return
  }

  // Fallback - placeholder
  console.log('❌ No image found, using placeholder')
  currentImageUrl.value = 'https://via.placeholder.com/300x400/1976d2/ffffff?text=No+Cover'
  imageStatus.value = 'loaded'
}

const processGoogleBooksUrl = (url) => {
  let processedUrl = url
  
  // Converter para HTTPS
  if (processedUrl.startsWith('http:')) {
    processedUrl = processedUrl.replace('http:', 'https:')
  }
  
  // Remover parâmetros problemáticos e melhorar qualidade
  processedUrl = processedUrl
    .replace('&edge=curl', '')
    .replace('&source=gbs_api', '')
    .replace('zoom=1', 'zoom=2')
  
  // Garantir parâmetro de zoom
  if (!processedUrl.includes('zoom=')) {
    const separator = processedUrl.includes('?') ? '&' : '?'
    processedUrl += `${separator}zoom=2`
  }
  
  return processedUrl
}

const handleImageLoad = () => {
  console.log('✅ IMAGE LOADED SUCCESSFULLY:', currentImageUrl.value)
  imageStatus.value = 'loaded'
}

const handleImageError = (event) => {
  console.error('❌ Image load failed, retry count:', retryCount.value + 1, 'URL:', event.target.src)
  imageStatus.value = 'error'
  retryCount.value++

  const googleThumbnail = props.book.volumeInfo?.imageLinks?.thumbnail
  const bookId = googleThumbnail ? extractBookId(googleThumbnail) : null

  if (bookId && retryCount.value <= maxRetries) {
    // Tentar diferentes estratégias em ordem
    const strategies = ['optimized', 'preview', 'proxy']
    const nextStrategy = strategies[retryCount.value - 1] || 'static'
    
    currentImageUrl.value = getGoogleBooksImageUrl(bookId, nextStrategy)
    console.log(`🔄 Retry ${retryCount.value} with ${nextStrategy}:`, currentImageUrl.value)
  } else {
    // Esgotou tentativas, usar placeholder
    console.log('🎨 Using placeholder after all retries failed')
    currentImageUrl.value = 'https://via.placeholder.com/300x400/1976d2/ffffff?text=No+Cover'
    imageStatus.value = 'loaded'
  }
}

// Computed properties para dados do livro
const bookTitle = computed(() => {
  return props.book.volumeInfo?.title || props.book.title || 'Untitled'
})

const bookAuthor = computed(() => {
  const authors = props.book.volumeInfo?.authors || props.book.authors
  if (Array.isArray(authors)) {
    return authors.join(', ')
  }
  return props.book.volumeInfo?.authors?.[0] || props.book.author || 'Unknown Author'
})

const bookPublishedDate = computed(() => {
  return props.book.volumeInfo?.publishedDate || props.book.publishedYear
})

const formattedPublishedDate = computed(() => {
  const date = bookPublishedDate.value
  if (!date) return ''
  try {
    const year = date.substring(0, 4)
    return year && !isNaN(year) ? year : date
  } catch {
    return date
  }
})

const bookPageCount = computed(() => {
  return props.book.volumeInfo?.pageCount || props.book.pages
})

const truncatedDescription = computed(() => {
  const description = props.book.volumeInfo?.description || props.book.description || ''
  if (!description) return 'No description available'
  return description.length > 100 
    ? description.substring(0, 100) + '...' 
    : description
})

const isLocalBook = computed(() => {
  return props.book.createdAt || props.book.id?.startsWith('local_')
})
</script>

<style scoped>
.book-card {
  transition: all 0.3s ease;
  height: 100%;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
}

.book-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.book-card-inner {
  height: 100%;
  display: flex;
  flex-direction: column;
}

/* CORREÇÃO CRÍTICA: Container da imagem */
.book-cover-container {
  position: relative;
  flex-shrink: 0;
  width: 100%;
  min-height: 250px; /* Altura mínima garantida */
  background-color: #f5f5f5;
}

.cover-wrapper {
  width: 100%;
  height: 100%;
  position: relative;
}

/* CORREÇÃO: Q-IMG com altura fixa */
.book-cover {
  width: 100%;
  height: 250px !important; /* Altura fixa */
  min-height: 250px;
  border-radius: 8px 8px 0 0;
  cursor: pointer;
  transition: transform 0.3s ease;
  object-fit: cover; /* Garante que a imagem cubra o espaço */
  display: block;
}

.book-cover:hover {
  transform: scale(1.02);
}

/* Garantir que a imagem dentro do q-img ocupe todo o espaço */
.book-cover ::v-deep(.q-img__image) {
  background-size: cover !important;
  background-position: center !important;
}

.book-cover ::v-deep(.q-img__container) {
  height: 100% !important;
  min-height: 250px !important;
}

.favorite-btn {
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(0, 0, 0, 0.1);
}

.favorite-btn:hover {
  background: rgba(255, 255, 255, 1);
  transform: scale(1.1);
}

.local-badge {
  font-size: 0.7em;
  padding: 4px 8px;
  backdrop-filter: blur(5px);
  background: rgba(255, 255, 255, 0.9);
}

.status-badge {
  font-size: 0.6em;
  padding: 2px 6px;
  opacity: 0.8;
}

.book-info {
  flex-grow: 1;
  padding: 16px;
  display: flex;
  flex-direction: column;
}

.book-title {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.3;
  min-height: 2.6em;
  transition: color 0.3s ease;
  font-size: 1.1rem;
}

.book-title:hover {
  color: var(--q-primary);
}

.book-author {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 0.85rem;
}

.book-description {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 4.5em;
  line-height: 1.4;
  margin-top: 8px;
}

.book-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
}

.book-actions {
  padding: 8px 16px 16px;
  border-top: 1px solid rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
}

.text-red {
  color: #f44336 !important;
}

/* Responsividade */
@media (max-width: 600px) {
  .book-title {
    font-size: 1rem;
    min-height: 2.4em;
  }
  
  .book-actions .q-btn {
    font-size: 0.8rem;
  }
  
  .book-info {
    padding: 12px;
  }
  
  .book-cover-container {
    min-height: 200px;
  }
  
  .book-cover {
    height: 200px !important;
    min-height: 200px;
  }
  
  .book-cover ::v-deep(.q-img__container) {
    min-height: 200px !important;
  }
}
</style>