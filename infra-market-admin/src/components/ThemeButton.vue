<template>
  <button
    :type="htmlType"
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
interface Props {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'ghost'
  size?: 'small' | 'medium' | 'large'
  disabled?: boolean
  icon?: any
  htmlType?: 'button' | 'submit' | 'reset'
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'medium',
  disabled: false,
  htmlType: 'button',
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
  gap: 6px;
  border: 1px solid transparent;
  border-radius: var(--im-radius-pill);
  font-family: inherit;
  font-weight: 600;
  cursor: pointer;
  user-select: none;
  outline: none;
  white-space: nowrap;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.theme-button--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 尺寸规格 */
.theme-button--small {
  min-height: 28px;
  padding: 4px 12px;
  font-size: 12px;
}

.theme-button--medium {
  min-height: 34px;
  padding: 6px 16px;
  font-size: 13px;
}

.theme-button--large {
  min-height: 40px;
  padding: 8px 20px;
  font-size: 14px;
}

/* 主按钮 */
.theme-button--primary {
  background: var(--im-accent);
  border-color: var(--im-accent);
  color: #FFFFFF;
}

.theme-button--primary:hover:not(.theme-button--disabled) {
  background: var(--im-accent-hover);
  border-color: var(--im-accent-hover);
}

/* 次要按钮（Tonal / 描边） */
.theme-button--secondary {
  background: var(--im-bg-surface);
  border-color: var(--im-border-strong);
  color: var(--im-text-primary);
}

.theme-button--secondary:hover:not(.theme-button--disabled) {
  border-color: var(--im-accent);
  color: var(--im-accent);
  background: var(--im-accent-soft);
}

:root[data-theme='google'] .theme-button--secondary {
  background: var(--im-accent-soft);
  border-color: transparent;
  color: var(--im-accent-ink);
}

:root[data-theme='google'] .theme-button--secondary:hover:not(.theme-button--disabled) {
  background: #C2D9FB;
  color: #041E49;
}

/* 成功 */
.theme-button--success {
  background: var(--im-ok);
  border-color: var(--im-ok);
  color: #FFFFFF;
}

.theme-button--success:hover:not(.theme-button--disabled) {
  filter: brightness(0.92);
}

/* 警告 */
.theme-button--warning {
  background: var(--im-warn);
  border-color: var(--im-warn);
  color: #FFFFFF;
}

.theme-button--warning:hover:not(.theme-button--disabled) {
  filter: brightness(0.92);
}

/* 危险 */
.theme-button--danger {
  background: var(--im-danger-soft);
  border-color: var(--im-danger);
  color: var(--im-danger);
}

.theme-button--danger:hover:not(.theme-button--disabled) {
  background: var(--im-danger);
  color: #FFFFFF;
}

/* 幽灵按钮 */
.theme-button--ghost {
  background: transparent;
  border-color: var(--im-border-strong);
  color: var(--im-text-secondary);
}

.theme-button--ghost:hover:not(.theme-button--disabled) {
  background: var(--im-bg-subtle);
  color: var(--im-text-primary);
  border-color: var(--im-text-secondary);
}

.theme-button__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1em;
}

.theme-button__content {
  display: inline-flex;
  align-items: center;
  line-height: 1;
}
</style>
