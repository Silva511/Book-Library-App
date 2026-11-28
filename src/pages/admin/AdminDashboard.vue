<template>
  <q-page class="q-pa-lg">
    <!-- Header -->
    <div class="row items-center q-mb-xl">
      <div class="col">
        <div class="text-h4 text-weight-bold text-grey-9">Welcome Admin</div>
        <div class="text-subtitle1 text-grey-7">All systems are running smoothly!</div>
      </div>
      <div class="col-auto">
        <q-btn 
          color="primary" 
          icon="add" 
          label="Add New Book" 
          to="/admin/books"
          unelevated
        />
      </div>
    </div>

    <!-- Statistics Cards -->
    <div class="row q-col-gutter-lg q-mb-xl">
      <div class="col-12 col-sm-6 col-md-3">
        <q-card class="stat-card bg-blue-1">
          <q-card-section class="q-pa-lg">
            <div class="row items-center no-wrap">
              <div class="col">
                <div class="text-h5 text-weight-bold text-grey-9">{{ totalBooks }}</div>
                <div class="text-subtitle2 text-grey-7">Total Books</div>
              </div>
              <div class="col-auto">
                <q-icon name="menu_book" size="2em" color="blue-6" />
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card class="stat-card bg-green-1">
          <q-card-section class="q-pa-lg">
            <div class="row items-center no-wrap">
              <div class="col">
                <div class="text-h5 text-weight-bold text-grey-9">{{ localBooksCount }}</div>
                <div class="text-subtitle2 text-grey-7">Local Books</div>
              </div>
              <div class="col-auto">
                <q-icon name="library_books" size="2em" color="green-6" />
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card class="stat-card bg-orange-1">
          <q-card-section class="q-pa-lg">
            <div class="row items-center no-wrap">
              <div class="col">
                <div class="text-h5 text-weight-bold text-grey-9">248</div>
                <div class="text-subtitle2 text-grey-7">Total Users</div>
              </div>
              <div class="col-auto">
                <q-icon name="people" size="2em" color="orange-6" />
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card class="stat-card bg-purple-1">
          <q-card-section class="q-pa-lg">
            <div class="row items-center no-wrap">
              <div class="col">
                <div class="text-h5 text-weight-bold text-grey-9">42</div>
                <div class="text-subtitle2 text-grey-7">Active Today</div>
              </div>
              <div class="col-auto">
                <q-icon name="trending_up" size="2em" color="purple-6" />
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Quick Actions & Recent Books -->
    <div class="row q-col-gutter-lg">
      <!-- Quick Actions -->
      <div class="col-12 col-md-6">
        <q-card class="action-card">
          <q-card-section class="q-pa-lg">
            <div class="text-h6 text-weight-bold q-mb-md">Quick Actions</div>
            <div class="row q-col-gutter-md">
              <div class="col-6">
                <q-btn 
                  color="primary" 
                  icon="menu_book" 
                  label="Manage Books" 
                  to="/admin/books"
                  class="full-width"
                  unelevated
                />
              </div>
              <div class="col-6">
                <q-btn 
                  color="green" 
                  icon="add_circle" 
                  label="Add Book" 
                  to="/admin/books?action=add"
                  class="full-width"
                  unelevated
                />
              </div>
              <div class="col-6">
                <q-btn 
                  color="orange" 
                  icon="analytics" 
                  label="View Reports" 
                  class="full-width"
                  unelevated
                  @click="showReports"
                />
              </div>
              <div class="col-6">
                <q-btn 
                  color="purple" 
                  icon="settings" 
                  label="Settings" 
                  class="full-width"
                  unelevated
                  @click="showSettings"
                />
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Recent Books -->
      <div class="col-12 col-md-6">
        <q-card class="recent-books-card">
          <q-card-section class="q-pa-lg">
            <div class="text-h6 text-weight-bold q-mb-md">Recent Local Books</div>
            <div v-if="recentBooks.length === 0" class="text-center q-pa-lg">
              <q-icon name="menu_book" size="3em" color="grey-4" class="q-mb-sm" />
              <div class="text-grey-6">No books added yet</div>
              <q-btn 
                color="primary" 
                label="Add First Book" 
                to="/admin/books"
                flat
                class="q-mt-sm"
              />
            </div>
            <div v-else>
              <q-list separator>
                <q-item 
                  v-for="book in recentBooks" 
                  :key="book.id"
                  class="q-pa-none q-mb-sm"
                >
                  <q-item-section>
                    <q-item-label class="text-weight-medium">{{ book.title }}</q-item-label>
                    <q-item-label caption>{{ book.author }}</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <div class="text-caption text-grey-6">
                      {{ formatDate(book.createdAt) }}
                    </div>
                  </q-item-section>
                </q-item>
              </q-list>
              <div class="text-center q-mt-md">
                <q-btn 
                  label="View All Books" 
                  to="/admin/books"
                  color="primary"
                  flat
                />
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- System Status -->
    <div class="row q-mt-lg">
      <div class="col-12">
        <q-card>
          <q-card-section class="q-pa-lg">
            <div class="text-h6 text-weight-bold q-mb-md">System Status</div>
            <div class="row items-center">
              <q-icon name="check_circle" color="green" size="1.5em" class="q-mr-sm" />
              <span class="text-positive">All systems operational</span>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import { useBooksStore } from 'stores/books'
import { useQuasar } from 'quasar'

const booksStore = useBooksStore()
const $q = useQuasar()

const totalBooks = computed(() => {
  return booksStore.localBooks.length + 1248 // Mock API books
})

const localBooksCount = computed(() => booksStore.localBooks.length)

const recentBooks = computed(() => {
  // Criar uma cópia do array usando spread operator
  return [...booksStore.localBooks]
    .sort((a, b) => new Date(b.createdAt || b.updatedAt) - new Date(a.createdAt || a.updatedAt))
    .slice(0, 5)
})

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  })
}

const showReports = () => {
  $q.notify({
    message: 'Reports feature coming soon!',
    color: 'orange',
    icon: 'info'
  })
}

const showSettings = () => {
  $q.notify({
    message: 'Settings feature coming soon!',
    color: 'purple',
    icon: 'info'
  })
}
</script>

<style scoped>
.stat-card {
  border-radius: 12px;
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-4px);
}

.action-card, .recent-books-card {
  border-radius: 12px;
}
</style>