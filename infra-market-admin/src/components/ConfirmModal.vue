<template>
  <a-modal
    :open="confirmState.open"
    :footer="null"
    :width="560"
    centered
    :mask-closable="false"
    class="confirmation-modal"
    wrap-class-name="confirmation-modal-wrap"
    @cancel="closeConfirm(false)"
  >
    <div class="confirmation-modal__body">
      <span class="confirmation-modal__icon" :class="`confirmation-modal__icon--${confirmState.kind}`">
        <DeleteOutlined v-if="confirmState.kind === 'danger'" />
        <CopyOutlined v-else-if="confirmState.kind === 'copy'" />
        <ExclamationOutlined v-else-if="confirmState.kind === 'warning'" />
        <QuestionOutlined v-else />
      </span>
      <div class="confirmation-modal__content">
        <div class="confirmation-modal__eyebrow">{{ eyebrow }}</div>
        <div class="confirmation-modal__title">{{ confirmState.title }}</div>
      </div>
    </div>
    <p v-if="confirmState.description" class="confirmation-modal__description">
      {{ confirmState.description }}
    </p>
    <div
      v-if="confirmState.subject"
      class="confirmation-modal__subject"
      :class="`confirmation-modal__subject--${confirmState.kind}`"
    >
      {{ confirmState.subject }}
    </div>
    <div class="confirmation-modal__actions">
      <a-button @click="closeConfirm(false)">取消</a-button>
      <a-button
        type="primary"
        :danger="confirmState.kind === 'danger' || confirmState.kind === 'warning'"
        @click="closeConfirm(true)"
      >
        {{ confirmState.confirmText }}
      </a-button>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import {
  CopyOutlined,
  DeleteOutlined,
  ExclamationOutlined,
  QuestionOutlined
} from '@ant-design/icons-vue'
import { computed } from 'vue'
import { closeConfirm, confirmState } from '@/composables/useConfirm'

const eyebrow = computed(() => ({
  danger: '删除确认',
  copy: '复制确认',
  warning: '操作确认',
  default: '操作确认'
}[confirmState.kind]))
</script>

<style scoped>
.confirmation-modal :deep(.ant-modal-content) {
  overflow: hidden;
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-lg);
  background: var(--im-bg-surface);
  box-shadow: var(--im-shadow-md);
}

.confirmation-modal :deep(.ant-modal-body) {
  padding: 24px 26px 22px;
}

.confirmation-modal :deep(.ant-modal-close) {
  top: 12px;
  right: 12px;
  width: 30px;
  height: 30px;
  border-radius: var(--im-radius-xs);
  color: var(--im-text-muted);
}

.confirmation-modal :deep(.ant-modal-close:hover) {
  background: var(--im-bg-subtle);
  color: var(--im-text-primary);
}

.confirmation-modal__body {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding-right: 24px;
}

.confirmation-modal__icon {
  width: 46px;
  height: 46px;
  display: inline-grid;
  place-items: center;
  flex: 0 0 auto;
  border-radius: var(--im-radius-md);
  background: var(--im-accent-soft);
  color: var(--im-accent);
  font-size: 20px;
}

.confirmation-modal__icon--danger,
.confirmation-modal__icon--warning {
  background: var(--im-danger-soft);
  color: var(--im-danger);
}

.confirmation-modal__icon--copy {
  background: var(--im-info-soft);
  color: var(--im-info);
}

.confirmation-modal__content {
  min-width: 0;
  padding-top: 2px;
}

.confirmation-modal__eyebrow {
  color: var(--im-accent);
  font-family: var(--im-font-mono);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  line-height: 16px;
}

.confirmation-modal__title {
  margin-top: 4px;
  color: var(--im-text-primary);
  font-family: var(--im-font-display);
  font-size: 18px;
  font-weight: 700;
  line-height: 26px;
}

.confirmation-modal__description {
  margin: 14px 0 0;
  color: var(--im-text-secondary);
  font-size: 13.5px;
  font-weight: 500;
  line-height: 22px;
  white-space: pre-line;
  word-break: break-word;
}

.confirmation-modal__subject {
  margin-top: 14px;
  padding: 10px 14px;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--im-danger) 28%, transparent);
  border-radius: var(--im-radius-sm);
  background: var(--im-danger-soft);
  color: var(--im-danger);
  font-size: 13.5px;
  font-weight: 600;
  line-height: 20px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.confirmation-modal__subject--copy {
  border-color: color-mix(in srgb, var(--im-info) 28%, transparent);
  background: var(--im-info-soft);
  color: var(--im-info);
}

.confirmation-modal__subject--default {
  border-color: var(--im-border);
  background: var(--im-bg-subtle);
  color: var(--im-text-primary);
}

.confirmation-modal__actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 22px;
}

.confirmation-modal__actions :deep(.ant-btn) {
  min-width: 90px;
  height: 36px;
  border-radius: var(--im-radius-pill);
  font-size: 13px;
  font-weight: 600;
}

.confirmation-modal__actions :deep(.ant-btn-primary:not(.ant-btn-dangerous)) {
  border-color: var(--im-ink-solid);
  background: var(--im-ink-solid);
}

.confirmation-modal__actions :deep(.ant-btn-primary:not(.ant-btn-dangerous):hover) {
  border-color: var(--im-accent-hover);
  background: var(--im-accent-hover);
}

.confirmation-modal__actions :deep(.ant-btn-dangerous) {
  border-color: var(--im-danger);
  background: var(--im-danger);
}

.confirmation-modal__actions :deep(.ant-btn-dangerous:hover) {
  opacity: 0.9;
}
</style>
