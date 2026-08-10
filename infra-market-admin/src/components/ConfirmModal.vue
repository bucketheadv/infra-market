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
  border: 1px solid #cadbd8;
  border-radius: 14px;
  box-shadow: 0 22px 52px rgba(32, 58, 95, 0.2);
}

.confirmation-modal :deep(.ant-modal-body) {
  padding: 28px 30px 26px;
}

.confirmation-modal :deep(.ant-modal-close) {
  top: 12px;
  right: 12px;
  width: 30px;
  height: 30px;
  border-radius: 6px;
  color: #8b98a8;
}

.confirmation-modal :deep(.ant-modal-close:hover) {
  background: #f2f6fb;
  color: #53657d;
}

.confirmation-modal__body {
  display: flex;
  align-items: flex-start;
  gap: 15px;
  padding-right: 30px;
}

.confirmation-modal__icon {
  width: 54px;
  height: 54px;
  display: inline-grid;
  place-items: center;
  flex: 0 0 auto;
  border-radius: 50%;
  background: #edf5f6;
  color: var(--primary-color);
  font-size: 22px;
}

.confirmation-modal__icon--danger,
.confirmation-modal__icon--warning {
  background: #fff0f0;
  color: #b93b3b;
}

.confirmation-modal__icon--copy {
  background: #edf4ff;
  color: #397ed7;
}

.confirmation-modal__content {
  min-width: 0;
  padding-top: 3px;
}

.confirmation-modal__eyebrow {
  color: #377c54;
  font-size: 13px;
  font-weight: 700;
  line-height: 18px;
}

.confirmation-modal__title {
  margin-top: 4px;
  color: #263b3a;
  font-size: 20px;
  font-weight: 700;
  line-height: 30px;
}

.confirmation-modal__description {
  margin: 22px 0 0;
  color: #61727d;
  font-size: 14px;
  font-weight: 500;
  line-height: 24px;
  white-space: pre-line;
  word-break: break-word;
}

.confirmation-modal__subject {
  margin-top: 16px;
  padding: 12px 14px;
  overflow: hidden;
  border: 1px solid #f0bcbc;
  border-radius: 9px;
  background: #fff8f8;
  color: #a93838;
  font-size: 15px;
  font-weight: 650;
  line-height: 22px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.confirmation-modal__subject--copy {
  border-color: #c8dafa;
  background: #f6f9ff;
  color: #3970ba;
}

.confirmation-modal__subject--default {
  border-color: #cfdde9;
  background: #f7faff;
  color: #536f8f;
}

.confirmation-modal__actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 24px;
}

.confirmation-modal__actions :deep(.ant-btn) {
  min-width: 96px;
  height: 38px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
}

.confirmation-modal__actions :deep(.ant-btn-primary:not(.ant-btn-dangerous)) {
  border-color: var(--primary-color);
  background: var(--primary-color);
}

.confirmation-modal__actions :deep(.ant-btn-primary:not(.ant-btn-dangerous):hover) {
  border-color: var(--secondary-color);
  background: var(--secondary-color);
}

.confirmation-modal__actions :deep(.ant-btn-dangerous) {
  border-color: #bf3c3c;
  background: #bf3c3c;
}

.confirmation-modal__actions :deep(.ant-btn-dangerous:hover) {
  border-color: #a93232;
  background: #a93232;
}
</style>
