<template>
  <q-layout view="hHh LpR fFf">
    <!-- CABEÇALHO -->
    <q-header elevated class="bg-dark text-white">
      <q-toolbar>
        <!-- Botão para abrir/fechar o menu lateral no mobile -->
        <q-btn
          flat
          dense
          round
          icon="menu"
          class="q-mr-sm"
          @click="leftDrawerOpen = !leftDrawerOpen"
        />

        <q-toolbar-title>
          <q-icon name="admin_panel_settings" class="q-mr-sm" />
          Library Admin
        </q-toolbar-title>

        <q-space />

        <!-- Tabs de navegação -->
        <q-tabs v-model="tab" inline-label>
          <q-route-tab
            name="dashboard"
            icon="dashboard"
            label="Dashboard"
            to="/admin"
            exact
          />
          <q-route-tab
            name="books"
            icon="menu_book"
            label="Books"
            to="/admin/books"
            exact
          />
        </q-tabs>

        <q-space />

        <!-- Botões -->
        
        <q-btn flat label="Logout" @click="confirmLogout" />
      </q-toolbar>
    </q-header>

    <!-- MENU LATERAL -->
    <q-drawer
      show-if-above
      v-model="leftDrawerOpen"
      side="left"
      bordered
      class="bg-grey-2"
    >
      <q-list padding>
        <q-item clickable v-ripple to="/admin" exact>
          <q-item-section avatar>
            <q-icon name="dashboard" />
          </q-item-section>
          <q-item-section>Dashboard</q-item-section>
        </q-item>

        <q-item clickable v-ripple to="/admin/books" exact>
          <q-item-section avatar>
            <q-icon name="menu_book" />
          </q-item-section>
          <q-item-section>Books</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <!-- CONTEÚDO -->
    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useQuasar } from 'quasar'

const router = useRouter()
const route = useRoute()
const $q = useQuasar()

// Guarda o tab ativo baseado na rota atual
const tab = ref(route.name)

// Controla o drawer lateral
const leftDrawerOpen = ref(false)

// Confirmação de logout
const confirmLogout = () => {
  $q.dialog({
    title: 'Confirmar Logout',
    message: 'Deseja realmente sair do sistema?',
    cancel: true,
    persistent: true
  }).onOk(() => {
    // Aqui você pode limpar o token / store de autenticação
    router.push('/login')
  })
}
</script>

<style scoped>
.q-toolbar-title {
  font-weight: bold;
  font-size: 1.2rem;
}
</style>
