<template>
  <div class="theme-selector">
    <a-dropdown placement="bottomRight" trigger="click">
      <button class="theme-trigger" type="button" aria-label="切换主题">
        <span class="theme-trigger-icon">{{ currentThemeIcon }}</span>
      </button>

      <template #overlay>
        <div class="theme-dropdown">
          <p class="theme-dropdown-title">界面主题</p>
          <div class="theme-options">
            <button
              v-for="theme in themes"
              :key="theme.name"
              class="theme-option"
              :class="{ active: currentTheme === theme.name }"
              type="button"
              @click="handleThemeChange(theme.name)"
            >
              <span class="theme-option-icon">{{ theme.icon }}</span>
              <span class="theme-option-name">{{ theme.label }}</span>
              <CheckOutlined v-if="currentTheme === theme.name" class="theme-option-check" />
            </button>
          </div>
          <div class="theme-dropdown-footer">
            <button type="button" class="reset-button" @click="resetToDefault">恢复默认</button>
          </div>
        </div>
      </template>
    </a-dropdown>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { message } from 'ant-design-vue'
import { CheckOutlined } from '@ant-design/icons-vue'
import { useThemeStore } from '@/stores/theme'

const themeStore = useThemeStore()
const currentTheme = computed(() => themeStore.currentTheme)
const themes = computed(() => themeStore.themes)
const currentThemeIcon = computed(() => themeStore.getCurrentThemeConfig().icon)

const handleThemeChange = (themeName: string) => {
  themeStore.setTheme(themeName)
  message.success(`已切换到${themes.value.find(theme => theme.name === themeName)?.label}`)
}

const resetToDefault = () => {
  themeStore.setTheme('default')
  message.success('已恢复默认主题')
}
</script>

<style scoped>
.theme-selector {
  display: flex;
  align-items: center;
}

.theme-trigger {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  padding: 0;
  border: 1px solid #e2e8f0;
  border-radius: 7px;
  background: #ffffff;
  color: #60738e;
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease;
}

.theme-trigger:hover {
  border-color: var(--accent-color);
  background: color-mix(in srgb, var(--primary-color) 5%, white);
}

.theme-trigger-icon {
  font-size: 14px;
  line-height: 1;
}

.theme-dropdown {
  width: 192px;
  overflow: hidden;
  border: 1px solid #e1e8f2;
  border-radius: 9px;
  background: #ffffff;
  box-shadow: 0 12px 28px rgba(37, 62, 100, 0.13);
}

.theme-dropdown-title {
  margin: 0;
  padding: 12px 12px 8px;
  color: #8b98a8;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
}

.theme-options {
  padding: 0 6px 6px;
}

.theme-option {
  width: 100%;
  min-height: 34px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #53657d;
  cursor: pointer;
  text-align: left;
}

.theme-option:hover {
  background: #f4f8ff;
}

.theme-option.active {
  background: color-mix(in srgb, var(--primary-color) 10%, white);
  color: var(--primary-color);
  font-weight: 600;
}

.theme-option-icon {
  width: 24px;
  height: 22px;
  display: grid;
  place-items: center;
  border-radius: 5px;
  background: #f4f6f9;
  font-size: 13px;
}

.theme-option.active .theme-option-icon {
  background: color-mix(in srgb, var(--primary-color) 16%, white);
}

.theme-option-name {
  flex: 1;
  font-size: 12px;
}

.theme-option-check {
  color: var(--primary-color);
  font-size: 13px;
}

.theme-dropdown-footer {
  padding: 7px 12px;
  border-top: 1px solid #edf1f6;
}

.reset-button {
  padding: 0;
  border: 0;
  background: transparent;
  color: #718198;
  font-size: 11px;
  cursor: pointer;
}

.reset-button:hover {
  color: var(--primary-color);
}
</style>
