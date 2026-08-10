<template>
  <div id="app">
    <router-view />
    <ConfirmModal />
  </div>
</template>

<script setup lang="ts">
import ConfirmModal from '@/components/ConfirmModal.vue'
</script>

<style>
#app {
  height: 100vh;
}
</style>
