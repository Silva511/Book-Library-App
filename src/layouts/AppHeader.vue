<template>
  <q-header 
    elevated 
    class="bg-primary text-white"
    :class="{ 'header-hidden': !headerVisible }"
  >
    <q-toolbar>
      <!-- Logo e Nome -->
      <q-toolbar-title class="row items-center">
        <q-icon name="menu_book" size="28px" class="q-mr-sm" />
        <span class="text-weight-bold">Library App</span>
      </q-toolbar-title>

      <!-- Navigation Menu -->
      <q-tabs v-model="currentTab" shrink stretch inline-label>
        <q-route-tab 
          v-if="isAdmin"
          name="admin" 
          to="/admin" 
          icon="admin_panel_settings" 
          label="Admin" 
        />
      </q-tabs>

      <!-- User Menu -->
      <q-space />
      
      <div class="row items-center q-gutter-sm">
        <!-- User Info when logged in -->
        <template v-if="isLoggedIn">
          <q-avatar size="32px" color="white" text-color="primary" class="q-mr-sm">
            {{ userInitials }}
          </q-avatar>
          <span class="text-caption">{{ userName }}</span>
          <q-btn 
            flat 
            round 
            dense 
            icon="logout" 
            @click="logout"
            class="q-ml-sm"
          >
            <q-tooltip>Logout</q-tooltip>
          </q-btn>
        </template>

        <!-- Login Button when not logged in -->
        <template v-else>
          <q-btn 
            flat 
            label="Login" 
            icon="login" 
            to="/login"
            class="q-mr-sm"
          />
        </template>
      </div>
    </q-toolbar>
  </q-header>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useBooksStore } from 'stores/books'
import 'src/css/notify.css'

const router = useRouter()
const $q = useQuasar()
const booksStore = useBooksStore()

// Estado do usuário
const user = ref(null)
const currentTab = ref('home')

const headerVisible = ref(true)
const lastScrollPosition = ref(0)

// Computed properties
const isLoggedIn = computed(() => booksStore.isLoggedIn)
const isAdmin = computed(() => user.value?.role === 'admin')
const userName = computed(() => user.value?.name || 'User')
const userInitials = computed(() => {
  const name = user.value?.name || 'U'
  return name.split(' ').map(n => n[0]).join('').toUpperCase()
})


// Scroll handler para esconder/mostrar header
const handleScroll = () => {
  const currentScrollPosition = window.pageYOffset || document.documentElement.scrollTop
  
  if (currentScrollPosition < 0) {
    return
  }
  
  // Esconde header quando scroll para baixo, mostra quando scroll para cima
  if (Math.abs(currentScrollPosition - lastScrollPosition.value) < 60) {
    return
  }
  
  headerVisible.value = currentScrollPosition < lastScrollPosition.value
  lastScrollPosition.value = currentScrollPosition
}

// Métodos
const logout = () => {
  const userName = user.value?.name || 'User'
  user.value = null
  localStorage.removeItem('libraryUser')

   booksStore.setCurrentUser(null)
  
  $q.notify({
    message: `Goodbye, ${userName}!`,
    position: 'top',
    color: 'info',
    icon: 'logout',
    timeout: 2000,
    classes: 'glass-notify'
  })
  
  router.push('/')
}

// Verificar se há usuário logado ao carregar
const checkStoredUser = () => {
  const storedUser = localStorage.getItem('libraryUser')
  if (storedUser) {
     const userData = JSON.parse(storedUser)
    user.value = userData

    booksStore.setCurrentUser(userData)
  }
}

// Escutar eventos de login de outros componentes
const setupLoginListener = () => {
  window.addEventListener('user-login', (event) => {
        const userData = event.detail
    user.value = userData
    localStorage.setItem('libraryUser', JSON.stringify(userData))
    
    booksStore.setCurrentUser(userData)

  })
}

// Inicializar
onMounted(() => {
  checkStoredUser()
  setupLoginListener()
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.q-header {
  transition: transform 0.3s ease;
}

.header-hidden {
  transform: translateY(-100%);
}

.q-toolbar {
  min-height: 64px;
}

.q-tabs {
  flex: 0 1 auto;
}
</style>