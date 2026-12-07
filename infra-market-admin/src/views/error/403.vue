<template>
  <main class="error-page">
    <section class="error-card">
      <div class="error-code">403</div>
      <div class="error-icon">
        <ExclamationCircleOutlined />
      </div>
      <h1 class="error-title">访问受限</h1>
      <p class="error-message">抱歉，当前账户尚未分配此页面的访问权限，请联系管理员授权。</p>
      <div class="error-actions">
        <a-button type="primary" @click="goHome">返回工作台首页</a-button>
        <a-button @click="goBack">返回上一页</a-button>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { ExclamationCircleOutlined } from '@ant-design/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const goBack = () => {
  router.go(-1)
}

const goHome = () => {
  router.push('/')
}
</script>

<style scoped>
.error-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: var(--im-bg-outer);
}

.error-card {
  width: min(100%, 440px);
  padding: 40px 36px;
  text-align: center;
  background: var(--im-bg-surface);
  border: 1px solid var(--im-border-strong);
  border-radius: var(--im-radius-lg);
}

.error-code {
  font-family: var(--im-font-mono);
  font-size: 56px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.04em;
  color: var(--im-danger);
  margin-bottom: 12px;
}

.error-icon {
  font-size: 26px;
  color: var(--im-danger);
  margin-bottom: 12px;
}

.error-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--im-text-primary);
  margin-bottom: 8px;
}

.error-message {
  font-size: 13.5px;
  color: var(--im-text-secondary);
  line-height: 1.6;
  margin-bottom: 28px;
}

.error-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
}
</style>
