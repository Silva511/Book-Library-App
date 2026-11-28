<template>
  <q-layout view="hHh lpR fFf">
    <AppHeader />
    
    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import AppHeader from 'src/layouts/AppHeader.vue'
</script>