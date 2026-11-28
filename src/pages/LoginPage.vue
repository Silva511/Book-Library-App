<template>
  <q-page class="flex flex-center bg-grey-1">
    <q-card class="login-card q-pa-xl" style="width: 400px">
      <q-card-section class="text-center">
        <q-icon name="menu_book" size="60px" color="primary" class="q-mb-md" />
        <div class="text-h4 text-weight-bold text-primary q-mb-xs">Library App</div>
        <div class="text-h6 text-grey-7 q-mb-lg">Choose your login type</div>
        
        <!-- User Login -->
        <q-btn 
          label="Enter as User" 
          color="primary" 
          class="full-width q-mb-md"
          size="lg"
          @click="loginAsUser1"
          icon="person"
        />
        
        <!-- Admin Login -->
        <q-btn
          label="Enter as Admin" 
          color="negative" 
          class="full-width"
          size="lg"
          @click="loginAsAdmin"
          icon="admin_panel_settings"
        />
        
          <!-- Skip Login (Continue as Guest) -->
        <div class="q-mt-lg">
          <q-separator class="q-mb-md" />
          <q-btn 
            label="Continue as Guest" 
            color="grey-7" 
            flat
            class="full-width"
            @click="continueAsGuest"
            icon="visibility"
          />
          </div>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import 'src/css/notify.css'

const router = useRouter()
const $q = useQuasar()

const loginAsUser1 = () => {
  const userData = {
    id: 1,
    name: 'User 1',
    role: 'user'
  }
  
  window.dispatchEvent(new CustomEvent('user-login', { detail: userData }))
  router.push('/')
}

/*const loginAsUser2 = () => {
  const userData = {
    id: 2, 
    name: 'User 2', 
    role: 'user'
  }
  
  window.dispatchEvent(new CustomEvent('user-login', { detail: userData }))
  router.push('/')
}*/

const loginAsAdmin = () => {
  const userData = {
    id: 3,
    name: 'Admin',
    role: 'admin'
  }
  
  window.dispatchEvent(new CustomEvent('user-login', { detail: userData }))
  router.push('/admin')
}

const continueAsGuest = () => {
  $q.notify({
    message: 'Continuing as guest. Some features may be limited.',
    position: 'center',
    color: 'info',
    icon: 'info',
    classes: 'glass-notify'
  })
  
  router.push('/')
}
</script>

<style scoped>
.login-card {
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.1);
}

.q-btn {
  border-radius: 8px;
}
</style>