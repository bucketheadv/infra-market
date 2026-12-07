<template>
  <div class="theme-switcher" role="group" aria-label="界面设计风格切换">
    <button
      v-for="theme in themeStore.themes"
      :key="theme.name"
      type="button"
      class="theme-switch-btn"
      :class="{ active: themeStore.currentTheme === theme.name }"
      :title="theme.description"
      @click="handleThemeChange(theme.name)"
    >
      <span class="theme-dot" :style="{ backgroundColor: theme.swatchColor }"></span>
      <span class="theme-label">{{ theme.shortLabel }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { message } from 'ant-design-vue'
import { useThemeStore, type ThemeName } from '@/stores/theme'

const themeStore = useThemeStore()

const handleThemeChange = (themeName: ThemeName) => {
  if (themeStore.currentTheme === themeName) return
  themeStore.setTheme(themeName)
  const target = themeStore.themes.find(item => item.name === themeName)
  if (target) {
    message.success(`已切换为「${target.label}」设计风格`)
  }
}
</script>

<style scoped>
.theme-switcher {
  display: inline-flex;
  align-items: center;
  padding: 2px;
  background: var(--im-bg-subtle);
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-pill);
  gap: 2px;
}

.theme-switch-btn {
  height: 28px;
  padding: 0 11px;
  border: 1px solid transparent;
  border-radius: var(--im-radius-pill);
  background: transparent;
  color: var(--im-text-secondary);
  font-size: 12px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease;
}

.theme-switch-btn:hover {
  color: var(--im-text-primary);
}

.theme-switch-btn.active {
  background: var(--im-bg-surface);
  color: var(--im-text-primary);
  font-weight: 600;
  border-color: var(--im-border-strong);
}

:root[data-theme='google'] .theme-switcher {
  background: #E9EEF6;
  border-color: transparent;
  padding: 3px;
}

:root[data-theme='google'] .theme-switch-btn.active {
  background: #FFFFFF;
  color: #0B57D0;
  border-color: transparent;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.theme-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.theme-label {
  line-height: 1;
}
</style>
