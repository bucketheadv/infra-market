<template>
  <button
    :class="[
      'theme-button',
      `theme-button--${variant}`,
      `theme-button--${size}`,
      { 'theme-button--disabled': disabled }
    ]"
    :disabled="disabled"
    @click="handleClick"
  >
    <span v-if="icon" class="theme-button__icon">
      <component :is="icon" />
    </span>
    <span v-if="$slots.default" class="theme-button__content">
      <slot />
    </span>
  </button>
</template>

<script setup lang="ts">
// 主题按钮组件

interface Props {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'ghost'
  size?: 'small' | 'medium' | 'large'
  disabled?: boolean
  icon?: any
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'medium',
  disabled: false
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const handleClick = (event: MouseEvent) => {
  if (!props.disabled) {
    emit('click', event)
  }
}
</script>

<style scoped>
.theme-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: none;
  border-radius: 6px;
  font-family: inherit;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
  user-select: none;
  outline: none;
}

.theme-button:focus {
  outline: none;
}

.theme-button--disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 尺寸变体 */
.theme-button--small {
  padding: 4px 10px;
  font-size: 12px;
  min-height: 24px;
}

.theme-button--medium {
  padding: 6px 14px;
  font-size: 13px;
  min-height: 30px;
}

.theme-button--large {
  padding: 8px 18px;
  font-size: 14px;
  min-height: 36px;
}

/* 主要变体 - 使用主题色彩 */
.theme-button--primary {
  background: var(--primary-color, #1890ff);
  color: white;
  box-shadow: 0 2px 4px var(--shadow-color, rgba(24, 144, 255, 0.2));
}

.theme-button--primary:hover:not(.theme-button--disabled) {
  background: var(--secondary-color, #40a9ff);
  transform: translateY(-1px);
  box-shadow: 0 4px 8px var(--shadow-color, rgba(24, 144, 255, 0.3));
}

.theme-button--primary:active:not(.theme-button--disabled) {
  transform: translateY(0);
  box-shadow: 0 2px 4px var(--shadow-color, rgba(24, 144, 255, 0.2));
}

/* 次要变体 */
.theme-button--secondary {
  background: rgba(255, 255, 255, 0.9);
  color: var(--primary-color, #1890ff);
  backdrop-filter: blur(10px);
}

.theme-button--secondary:hover:not(.theme-button--disabled) {
  background: var(--primary-color, #1890ff);
  color: white;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px var(--shadow-color, rgba(24, 144, 255, 0.3));
}

/* 成功变体 */
.theme-button--success {
  background: #52c41a;
  color: white;
  box-shadow: 0 2px 4px rgba(82, 196, 26, 0.2);
}

.theme-button--success:hover:not(.theme-button--disabled) {
  background: #73d13d;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(82, 196, 26, 0.3);
}

/* 警告变体 */
.theme-button--warning {
  background: #fa8c16;
  color: white;
  box-shadow: 0 2px 4px rgba(250, 140, 22, 0.2);
}

.theme-button--warning:hover:not(.theme-button--disabled) {
  background: #ffa940;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(250, 140, 22, 0.3);
}

/* 危险变体 */
.theme-button--danger {
  background: #f5222d;
  color: white;
  box-shadow: 0 2px 4px rgba(245, 34, 45, 0.2);
}

.theme-button--danger:hover:not(.theme-button--disabled) {
  background: #ff4d4f;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(245, 34, 45, 0.3);
}

/* 幽灵变体 */
.theme-button--ghost {
  background: transparent;
  color: var(--primary-color, #1890ff);
}

.theme-button--ghost:hover:not(.theme-button--disabled) {
  background: var(--primary-color, #1890ff);
  color: white;
  transform: translateY(-1px);
}

/* 图标样式 */
.theme-button__icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.theme-button--small .theme-button__icon {
  font-size: 12px;
}

.theme-button--medium .theme-button__icon {
  font-size: 14px;
}

.theme-button--large .theme-button__icon {
  font-size: 16px;
}

/* 内容样式 */
.theme-button__content {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 主题特定样式 */
:root.theme-default .theme-button--primary {
  background: #1890ff;
  box-shadow: 0 2px 4px rgba(24, 144, 255, 0.2);
}

:root.theme-default .theme-button--primary:hover:not(.theme-button--disabled) {
  background: #40a9ff;
  box-shadow: 0 4px 8px rgba(24, 144, 255, 0.3);
}

:root.theme-purple .theme-button--primary {
  background: #722ed1;
  box-shadow: 0 2px 4px rgba(114, 46, 209, 0.2);
}

:root.theme-purple .theme-button--primary:hover:not(.theme-button--disabled) {
  background: #9254de;
  box-shadow: 0 4px 8px rgba(114, 46, 209, 0.3);
}

:root.theme-green .theme-button--primary {
  background: #52c41a;
  box-shadow: 0 2px 4px rgba(82, 196, 26, 0.2);
}

:root.theme-green .theme-button--primary:hover:not(.theme-button--disabled) {
  background: #73d13d;
  box-shadow: 0 4px 8px rgba(82, 196, 26, 0.3);
}

:root.theme-orange .theme-button--primary {
  background: #fa8c16;
  box-shadow: 0 2px 4px rgba(250, 140, 22, 0.2);
}

:root.theme-orange .theme-button--primary:hover:not(.theme-button--disabled) {
  background: #ffa940;
  box-shadow: 0 4px 8px rgba(250, 140, 22, 0.3);
}

:root.theme-red .theme-button--primary {
  background: #f5222d;
  box-shadow: 0 2px 4px rgba(245, 34, 45, 0.2);
}

:root.theme-red .theme-button--primary:hover:not(.theme-button--disabled) {
  background: #ff4d4f;
  box-shadow: 0 4px 8px rgba(245, 34, 45, 0.3);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .theme-button--medium {
    padding: 5px 12px;
    font-size: 12px;
    min-height: 28px;
  }
  
  .theme-button--large {
    padding: 7px 16px;
    font-size: 13px;
    min-height: 32px;
  }
}

/* Compact controls shared by list and form pages. */
.theme-button {
  border: 1px solid transparent;
  border-radius: 6px;
  box-shadow: none;
  font-weight: 600;
}

.theme-button--small {
  min-height: 26px;
  padding: 3px 9px;
}

.theme-button--medium {
  min-height: 32px;
  padding: 5px 12px;
}

.theme-button--large {
  min-height: 38px;
  padding: 7px 16px;
}

.theme-button--primary {
  background: var(--primary-color);
  box-shadow: none;
}

.theme-button--primary:hover:not(.theme-button--disabled) {
  background: var(--secondary-color);
  transform: none;
  box-shadow: none;
}

.theme-button--secondary {
  border-color: #d8e2f0;
  background: #ffffff;
  color: #4a6284;
}

.theme-button--secondary:hover:not(.theme-button--disabled) {
  border-color: var(--accent-color);
  background: color-mix(in srgb, var(--primary-color) 5%, white);
  color: var(--primary-color);
  transform: none;
  box-shadow: none;
}

.theme-button--ghost {
  color: var(--primary-color);
}

.theme-button--ghost:hover:not(.theme-button--disabled) {
  background: color-mix(in srgb, var(--primary-color) 10%, white);
  color: var(--secondary-color);
  transform: none;
}
</style>

<style scoped>
/* Button foundation for the rebuilt admin workspace.  Keep labels horizontal
 * even when a legacy page is constrained by a table or grid column. */
.theme-button {
  min-width: max-content;
  border: 1px solid transparent;
  border-radius: 7px;
  box-shadow: none;
  font-weight: 650;
  line-height: 1.25;
  white-space: nowrap;
}

.theme-button__content {
  white-space: nowrap;
}

.theme-button--primary {
  background: #1f66d3;
  box-shadow: 0 5px 12px rgba(31, 102, 211, .16);
}

.theme-button--primary:hover:not(.theme-button--disabled) {
  background: #164fa8;
  box-shadow: 0 7px 15px rgba(31, 102, 211, .2);
  transform: translateY(-1px);
}

.theme-button--ghost {
  color: #2b67b7;
  background: #f5f9ff;
}

.theme-button--ghost:hover:not(.theme-button--disabled) {
  color: #164fa8;
  background: #eaf3ff;
  transform: none;
}

.theme-button--secondary {
  border-color: #d7e1ec;
  color: #52667e;
  background: #fff;
}

.theme-button--secondary:hover:not(.theme-button--disabled) {
  border-color: #afc7e5;
  color: #1f66d3;
  background: #f6f9fd;
  transform: none;
}

/* Single button language used by list, form and execution screens. */
.theme-button {
  gap: 6px;
  border-radius: 7px;
  box-shadow: 0 1px 1px rgba(24, 45, 70, .04);
  font-weight: 650;
  letter-spacing: 0;
  transition: background-color .16s ease, border-color .16s ease, color .16s ease, box-shadow .16s ease, transform .16s ease;
}

.theme-button--small {
  min-height: 28px;
  padding: 3px 10px;
  font-size: 12px;
}

.theme-button--medium {
  min-height: 32px;
  padding: 4px 12px;
  font-size: 12px;
}

.theme-button--large {
  min-height: 36px;
  padding: 5px 14px;
  font-size: 13px;
}

.theme-button--primary {
  border-color: #1f66d3;
  background: #1f66d3;
  box-shadow: 0 3px 8px rgba(31, 102, 211, .18);
}

.theme-button--primary:hover:not(.theme-button--disabled) {
  border-color: #164fa8;
  background: #164fa8;
  box-shadow: 0 5px 12px rgba(31, 102, 211, .23);
  transform: translateY(-1px);
}

.theme-button--secondary {
  border-color: #cfdbea;
  color: #3f546d;
  background: #fff;
}

.theme-button--secondary:hover:not(.theme-button--disabled) {
  border-color: #9ab8dd;
  color: #1f66d3;
  background: #f5f9ff;
}

.theme-button--ghost {
  border-color: transparent;
  color: #3d638d;
  background: #f2f6fb;
}

.theme-button--ghost:hover:not(.theme-button--disabled) {
  color: #1f66d3;
  background: #e8f1ff;
}

.theme-button:focus-visible {
  outline: 0;
  box-shadow: 0 0 0 3px rgba(31, 102, 211, .16);
}

.theme-button--success:hover:not(.theme-button--disabled),
.theme-button--warning:hover:not(.theme-button--disabled),
.theme-button--danger:hover:not(.theme-button--disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(24, 45, 70, .14);
}

.theme-button--success {
  border-color: #178a58;
  background: #178a58;
  box-shadow: none;
}

.theme-button--warning {
  border-color: #b7791f;
  background: #b7791f;
  box-shadow: none;
}

.theme-button--danger {
  border-color: #c9372c;
  background: #c9372c;
  box-shadow: none;
}

.theme-button--disabled {
  opacity: .5;
}
</style>
