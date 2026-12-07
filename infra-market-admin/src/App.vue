<template>
  <a-config-provider :theme="themeStore.antdTheme" :locale="zhCN">
    <div id="app" :data-theme="themeStore.currentTheme">
      <router-view />
      <ConfirmModal />
    </div>
  </a-config-provider>
</template>

<script setup lang="ts">
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import ConfirmModal from '@/components/ConfirmModal.vue'
import { useThemeStore } from '@/stores/theme'

const themeStore = useThemeStore()
</script>

<style>
#app {
  min-height: 100vh;
}
</style>
