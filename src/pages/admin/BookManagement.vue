<template>
  <q-page class="q-pa-lg">
    <!-- Header -->
    <div class="row items-center q-mb-lg">
      <div class="col">
        <div class="text-h4 text-weight-bold text-grey-9">Book Management</div>
        <div class="text-subtitle1 text-grey-7">Manage your local book collection</div>
      </div>
      <div class="col-auto">
        <q-btn 
          color="primary" 
          icon="add" 
          label="Add New Book" 
          @click="openAddDialog"
          unelevated
          :disable="isProcessing"
        />
      </div>
    </div>

    <!-- Books Table -->
    <q-card class="management-card">
      <q-card-section class="q-pa-none">
        <q-table
          :rows="booksStore.localBooks"
          :columns="columns"
          row-key="id"
          :pagination="pagination"
          flat
          bordered
          :loading="loading"
        >
          <template v-slot:top>
            <div class="text-h6 q-pa-md">Local Books ({{ booksStore.localBooks.length }})</div>
            <q-space />
            <q-input
              v-model="filter"
              placeholder="Search books..."
              dense
              outlined
              class="q-mr-md"
              style="min-width: 300px;"
            >
              <template v-slot:append>
                <q-icon name="search" />
              </template>
            </q-input>
          </template>

          <template v-slot:body-cell-cover="props">
            <q-td :props="props">
              <q-img
                :src="getBookCover(props.row)"
                :alt="props.row.volumeInfo?.title"
                width="50px"
                height="70px"
                class="book-cover-thumbnail"
              />
            </q-td>
          </template>

          <template v-slot:body-cell-title="props">
            <q-td :props="props">
              <div class="text-weight-bold">{{ props.row.volumeInfo?.title }}</div>
              <div class="text-caption text-grey-7">
                {{ props.row.volumeInfo?.authors?.[0] }}
              </div>
            </q-td>
          </template>

          <template v-slot:body-cell-actions="props">
            <q-td :props="props" class="q-gutter-xs">
              <q-btn 
                flat 
                color="blue" 
                icon="edit" 
                size="sm"
                @click="openEditDialog(props.row)"
                :disable="isProcessing"
              >
                <q-tooltip>Edit Book</q-tooltip>
              </q-btn>
              <q-btn 
                flat 
                color="red" 
                icon="delete" 
                size="sm"
                @click="openDeleteConfirmation(props.row)"
                :disable="isProcessing"
              >
                <q-tooltip>Delete Book</q-tooltip>
              </q-btn>
            </q-td>
          </template>

          <template v-slot:no-data>
            <div class="full-width row flex-center text-grey q-pa-xl">
              <div class="text-center">
                <q-icon name="menu_book" size="3em" class="q-mb-sm" />
                <div>No books found</div>
                <q-btn 
                  label="Add Your First Book" 
                  color="primary"
                  @click="openAddDialog"
                  flat
                  class="q-mt-sm"
                  :disable="isProcessing"
                />
              </div>
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <!-- Add/Edit Book Dialog -->
    <q-dialog v-model="showAddDialog" persistent @hide="resetForm">
      <q-card class="add-book-dialog" style="width: 700px; max-width: 90vw;">
        <q-card-section class="row items-center q-pb-none">
          <div class="text-h6">{{ editingBook ? 'Edit Book' : 'Add New Book' }}</div>
          <q-space />
          <q-btn 
            icon="close" 
            flat 
            round 
            dense 
            v-close-popup 
            :disable="isProcessing"
          />
        </q-card-section>

        <q-card-section class="q-pt-none scroll" style="max-height: 70vh;">
          <q-form @submit="handleSaveBook" class="q-gutter-md">
            <div class="row q-col-gutter-lg">
              <!-- Book Cover Preview -->
              <div class="col-12 col-md-4">
                <div class="text-center q-mb-md">
                  <q-img
                    :src="getFormCoverPreview()"
                    :alt="bookForm.title"
                    ratio="3/4"
                    class="book-cover-preview"
                    style="max-width: 200px;"
                  />
                  <div class="text-caption text-grey-7 q-mt-sm">Cover Preview</div>
                </div>
              </div>

              <!-- Book Details -->
              <div class="col-12 col-md-8">
                <q-input
                  v-model="bookForm.title"
                  label="Book Title *"
                  outlined
                  required
                  :rules="[val => !!val || 'Title is required']"
                  :disable="isProcessing"
                />
                
                <q-input
                  v-model="bookForm.author"
                  label="Author *"
                  outlined
                  required
                  :rules="[val => !!val || 'Author is required']"
                  class="q-mt-md"
                  :disable="isProcessing"
                />

                <q-input
                  v-model="bookForm.publishedYear"
                  label="Publication Year"
                  type="number"
                  outlined
                  :rules="[val => !val || (val >= 1000 && val <= new Date().getFullYear()) || 'Enter a valid year']"
                  class="q-mt-md"
                  :disable="isProcessing"
                />
                
                <q-input
                  v-model="bookForm.coverUrl"
                  label="Cover Image URL"
                  outlined
                  placeholder="https://example.com/book-cover.jpg"
                  class="q-mt-md"
                  :disable="isProcessing"
                >
                  <template v-slot:append>
                    <q-btn 
                      icon="link" 
                      flat 
                      dense 
                      @click="openImageHostingSites"
                      :disable="isProcessing"
                    >
                      <q-tooltip>Get image URL from hosting sites</q-tooltip>
                    </q-btn>
                  </template>
                </q-input>
                
                <q-input
                  v-model="bookForm.description"
                  label="Description *"
                  type="textarea"
                  outlined
                  required
                  :rules="[val => !!val || 'Description is required']"
                  rows="4"
                  class="q-mt-md"
                  :disable="isProcessing"
                />
              </div>
            </div>

            <div class="row justify-end q-mt-lg q-gutter-sm">
              <q-btn 
                label="Cancel" 
                color="grey" 
                v-close-popup 
                :disable="isProcessing"
              />
              <q-btn 
                :label="editingBook ? 'Update Book' : 'Add Book'" 
                type="submit" 
                color="primary" 
                unelevated
                :loading="isProcessing"
                :disable="isProcessing"
              />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>

    <!-- Delete Confirmation Dialog -->
    <q-dialog v-model="showDeleteDialog" persistent>
      <q-card>
        <q-card-section class="row items-center">
          <q-avatar icon="warning" color="negative" text-color="white" />
          <span class="q-ml-sm">
            Are you sure you want to delete "<strong>{{ bookToDelete?.volumeInfo?.title }}</strong>"?
            This action cannot be undone.
          </span>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn 
            flat 
            label="Cancel" 
            color="grey" 
            v-close-popup 
            :disable="isProcessing"
          />
          <q-btn 
            flat 
            label="Delete Book" 
            color="negative" 
            @click="handleDeleteBook" 
            :loading="isProcessing"
            :disable="isProcessing"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useBooksStore } from 'stores/books'
import { useQuasar } from 'quasar'

const booksStore = useBooksStore()
const $q = useQuasar()

// Reactive data
const showAddDialog = ref(false)
const showDeleteDialog = ref(false)
const loading = ref(false)
const filter = ref('')
const editingBook = ref(false)
const isProcessing = ref(false)
const bookToDelete = ref(null)

const bookForm = ref({
  id: null,
  title: '',
  author: '',
  description: '',
  publishedYear: '',
  coverUrl: ''
})

// Table configuration
const columns = [
  {
    name: 'cover',
    label: 'Cover',
    field: 'coverUrl',
    align: 'center',
    sortable: false
  },
  {
    name: 'title',
    label: 'Book Details',
    field: 'title',
    align: 'left',
    sortable: true
  },
  {
    name: 'publishedYear',
    label: 'Year',
    field: 'publishedYear',
    align: 'center',
    sortable: true
  },
  {
    name: 'actions',
    label: 'Actions',
    align: 'center'
  }
]

const pagination = ref({
  sortBy: 'title',
  descending: false,
  page: 1,
  rowsPerPage: 10
})

// Computed methods
const getBookCover = (book) => {
  return book.volumeInfo?.imageLinks?.thumbnail || 
         '/images/default-book-cover.jpg'
}

const getFormCoverPreview = () => {
  return bookForm.value.coverUrl || '/images/default-book-cover.jpg'
}

// Methods
const openAddDialog = () => {
  resetForm()
  showAddDialog.value = true
}

const openEditDialog = (book) => {
  bookForm.value = {
    id: book.id,
    title: book.volumeInfo?.title,
    author: book.volumeInfo?.authors?.[0],
    description: book.volumeInfo?.description,
    publishedYear: book.volumeInfo?.publishedDate,
    coverUrl: book.volumeInfo?.imageLinks?.thumbnail
  }
  editingBook.value = true
  showAddDialog.value = true
}

const openDeleteConfirmation = (book) => {
  bookToDelete.value = book
  showDeleteDialog.value = true
}

const handleSaveBook = async () => {
  if (isProcessing.value) return
  
  isProcessing.value = true

  try {
    let success = false
    
    if (editingBook.value) {
      success = await updateBook()
    } else {
      success = await addBook()
    }
    
    if (success) {
      // FECHAR O DIÁLOGO IMEDIATAMENTE APÓS SUCESSO
      showAddDialog.value = false
      resetForm()
      
      // Mostrar mensagem de sucesso
      $q.notify({
        message: editingBook.value ? 'Book updated successfully!' : 'Book added successfully!',
        color: 'positive',
        icon: 'check_circle',
        timeout: 2000,
        position: 'top'
      })
    } else {
      $q.notify({
        message: 'Error saving book. Please try again.',
        color: 'negative',
        icon: 'error',
        timeout: 3000
      })
    }
    
  } catch (error) {
    console.error('Error saving book:', error)
    $q.notify({
      message: 'Error saving book. Please try again.',
      color: 'negative',
      icon: 'error',
      timeout: 3000
    })
  } finally {
    isProcessing.value = false
  }
}

const addBook = () => {
  return new Promise((resolve) => {
    const book = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      ...bookForm.value,
      volumeInfo: {
        title: bookForm.value.title,
        authors: [bookForm.value.author],
        description: bookForm.value.description,
        publishedDate: bookForm.value.publishedYear?.toString(),
        imageLinks: bookForm.value.coverUrl ? {
          thumbnail: bookForm.value.coverUrl,
          smallThumbnail: bookForm.value.coverUrl
        } : undefined
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    const success = booksStore.addLocalBook(book)
    
    if (success) {
      console.log('Book added:', book)
      console.log('Total books now:', booksStore.localBooks.length)
    }
    
    resolve(success)
  })
}

const updateBook = () => {
  return new Promise((resolve) => {
    const updatedBook = {
      ...bookForm.value,
      volumeInfo: {
        title: bookForm.value.title,
        authors: [bookForm.value.author],
        description: bookForm.value.description,
        publishedDate: bookForm.value.publishedYear?.toString(),
        imageLinks: bookForm.value.coverUrl ? {
          thumbnail: bookForm.value.coverUrl,
          smallThumbnail: bookForm.value.coverUrl
        } : undefined
      },
      updatedAt: new Date().toISOString()
    }
    
    const success = booksStore.updateLocalBook(updatedBook)
    resolve(success)
  })
}

const handleDeleteBook = async () => {
  if (isProcessing.value) return
  
  isProcessing.value = true

  try {
    const success = booksStore.removeLocalBook(bookToDelete.value.id)
    
    if (success) {
      $q.notify({
        message: 'Book deleted successfully!',
        color: 'positive',
        icon: 'check_circle',
        timeout: 2000,
        position: 'top'
      })
    } else {
      $q.notify({
        message: 'Error deleting book!',
        color: 'negative',
        icon: 'error',
        timeout: 3000
      })
    }
  } catch (error) {
    console.error('Error deleting book:', error)
    $q.notify({
      message: 'Error deleting book. Please try again.',
      color: 'negative',
      icon: 'error',
      timeout: 3000
    })
  } finally {
    isProcessing.value = false
    showDeleteDialog.value = false
    bookToDelete.value = null
  }
}

const resetForm = () => {
  bookForm.value = {
    id: null,
    title: '',
    author: '',
    description: '',
    publishedYear: '',
    coverUrl: ''
  }
  editingBook.value = false
}

const openImageHostingSites = () => {
  const sites = [
    'https://imgbb.com',
    'https://postimages.org',
    'https://imgur.com',
    'https://cloudinary.com'
  ]
  
  $q.dialog({
    title: 'Image Hosting Services',
    message: 'Choose an image hosting service to upload your book cover:',
    options: {
      type: 'radio',
      model: '',
      items: [
        { label: 'ImgBB (Free)', value: sites[0] },
        { label: 'PostImages (Free)', value: sites[1] },
        { label: 'Imgur (Free)', value: sites[2] },
        { label: 'Cloudinary (Free tier)', value: sites[3] }
      ]
    },
    cancel: true,
    persistent: true
  }).onOk(selectedSite => {
    window.open(selectedSite, '_blank')
  })
}

onMounted(() => {
  console.log('Book Management loaded - Initial books:', booksStore.localBooks.length)
})
</script>

<style scoped>
.management-card {
  border-radius: 12px;
}

.book-cover-thumbnail {
  border-radius: 4px;
  object-fit: cover;
}

.book-cover-preview {
  border-radius: 8px;
  border: 2px solid #e0e0e0;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>