<template>
  <main class="auth-page" :class="themeStore.isSwiss ? 'auth-page--swiss' : 'auth-page--google'">
    <div class="auth-top-bar">
      <div class="auth-top-brand">
        <template v-if="themeStore.isSwiss">
          <span class="swiss-mini-mark">IM</span>
          <span class="swiss-mini-title">INFRA MARKET · ACCESS GATE</span>
        </template>
        <template v-else>
          <svg width="24" height="24" viewBox="0 0 28 28" aria-hidden="true">
            <rect x="2" y="2" width="11" height="11" rx="3.5" fill="#4285F4" />
            <rect x="15" y="2" width="11" height="11" rx="3.5" fill="#EA4335" />
            <rect x="2" y="15" width="11" height="11" rx="3.5" fill="#FBBC04" />
            <rect x="15" y="15" width="11" height="11" rx="5.5" fill="#34A853" />
          </svg>
          <span class="google-mini-title"><strong>INFRA</strong> MARKET</span>
        </template>
      </div>
      <ThemeSelector />
    </div>

    <section class="auth-card">
      <!-- 左侧品牌与说明面板 -->
      <aside class="auth-aside">
        <template v-if="themeStore.isSwiss">
          <div class="aside-head">
            <span class="aside-index">00 / AUTHENTICATION</span>
            <span class="aside-status"><i class="live-dot"></i>ONLINE</span>
          </div>
          <div class="aside-body">
            <h1>基础设施<br />管理控制台</h1>
            <p>统一治理接口资产、在线调试执行、图片处理工坊与 RBAC 细粒度权限矩阵。</p>
          </div>
          <div class="aside-specs">
            <div class="spec-row"><span>DESIGN</span><strong>SWISS GRID</strong></div>
            <div class="spec-row"><span>ACCESS</span><strong>RBAC / TOKEN</strong></div>
            <div class="spec-row"><span>CONSOLE</span><strong>INFRA MARKET</strong></div>
          </div>
        </template>

        <template v-else>
          <div class="google-aside-mark">
            <svg width="42" height="42" viewBox="0 0 28 28" aria-hidden="true">
              <rect x="2" y="2" width="11" height="11" rx="3.5" fill="#4285F4" />
              <rect x="15" y="2" width="11" height="11" rx="3.5" fill="#EA4335" />
              <rect x="2" y="15" width="11" height="11" rx="3.5" fill="#FBBC04" />
              <rect x="15" y="15" width="11" height="11" rx="5.5" fill="#34A853" />
            </svg>
          </div>
          <h1 class="google-aside-title">登录</h1>
          <p class="google-aside-sub">使用您的 INFRA MARKET 管理员账号继续访问工作区</p>
          <div class="google-aside-chips">
            <span class="g-pill">接口管理与执行</span>
            <span class="g-pill">图片工坊</span>
            <span class="g-pill">RBAC 权限树</span>
          </div>
        </template>
      </aside>

      <!-- 右侧登录表单 -->
      <section class="auth-form-pane">
        <header class="form-header">
          <span class="form-eyebrow">{{ themeStore.isSwiss ? 'CREDENTIALS' : '账户验证' }}</span>
          <h2>登录您的账户</h2>
          <p>请输入用户名与密码以进入管理工作台</p>
        </header>

        <a-form
          :model="form"
          :rules="rules"
          layout="vertical"
          class="auth-form"
          @finish="handleLogin"
        >
          <a-form-item name="username" label="用户名">
            <a-input
              v-model:value="form.username"
              autocomplete="username"
              placeholder="请输入用户名"
              size="large"
            >
              <template #prefix>
                <UserOutlined class="input-icon" />
              </template>
            </a-input>
          </a-form-item>

          <a-form-item name="password" label="密码">
            <a-input-password
              v-model:value="form.password"
              autocomplete="current-password"
              placeholder="请输入密码"
              size="large"
            >
              <template #prefix>
                <LockOutlined class="input-icon" />
              </template>
            </a-input-password>
          </a-form-item>

          <a-form-item class="submit-row">
            <a-button
              type="primary"
              html-type="submit"
              size="large"
              :loading="loading"
              class="submit-btn"
            >
              <span>登录工作台</span>
              <ArrowRightOutlined v-if="!loading" />
            </a-button>
          </a-form-item>
        </a-form>

        <footer class="form-footer">
          <span>© {{ new Date().getFullYear() }} INFRA MARKET</span>
          <span>{{ themeStore.currentThemeConfig.label }}</span>
        </footer>
      </section>
    </section>
  </main>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { ArrowRightOutlined, LockOutlined, UserOutlined } from '@ant-design/icons-vue'
import { useAuthStore } from '@/stores/auth'
import { useThemeStore } from '@/stores/theme'
import ThemeSelector from '@/components/ThemeSelector.vue'
import type { LoginForm } from '@/types'

const router = useRouter()
const authStore = useAuthStore()
const themeStore = useThemeStore()

const loading = ref(false)
const form = reactive<LoginForm>({
  username: '',
  password: '',
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' },
  ],
}

const handleLogin = async () => {
  loading.value = true
  try {
    await authStore.login(form)
    message.success('登录成功')
    router.push('/')
  } catch (error: any) {
    message.error(error.message || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 72px 24px 32px;
  position: relative;
  background: var(--im-bg-outer);
}

/* 方案一：瑞士微网格底纹 */
.auth-page--swiss {
  background-color: #F5F5F2;
  background-image:
    linear-gradient(to right, rgba(20, 20, 19, 0.045) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(20, 20, 19, 0.045) 1px, transparent 1px);
  background-size: 40px 40px;
}

/* 方案四：谷歌纯正雾蓝基底 */
.auth-page--google {
  background: #F0F4F9;
}

.auth-top-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 56px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: 10;
}

.auth-page--swiss .auth-top-bar {
  background: #FFFFFF;
  border-bottom: 1px solid var(--im-border);
}

.auth-top-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.swiss-mini-mark {
  width: 28px;
  height: 28px;
  background: #141413;
  color: #FFFFFF;
  font-size: 11px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.swiss-mini-title {
  font-family: var(--im-font-mono);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--im-text-primary);
}

.google-mini-title {
  font-size: 18px;
  color: #444746;
}

.google-mini-title strong {
  color: #1F1F1F;
}

/* 核心登录卡片容器 */
.auth-card {
  width: min(100%, 920px);
  display: grid;
  grid-template-columns: 0.95fr 1.05fr;
  background: #FFFFFF;
  border: 1px solid var(--im-border);
  overflow: hidden;
}

.auth-page--swiss .auth-card {
  border-radius: 2px;
  border-color: var(--im-border-strong);
}

.auth-page--google .auth-card {
  border-radius: 28px;
  border-color: #E1E3E1;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
}

/* 左侧面板：瑞士黑 vs 谷歌留白 Tonal */
.auth-aside {
  padding: 44px 40px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.auth-page--swiss .auth-aside {
  background: #141413;
  color: #FFFFFF;
  border-right: 1px solid var(--im-border-strong);
}

.auth-page--google .auth-aside {
  background: #F8FAFD;
  color: #1F1F1F;
  border-right: 1px solid #EAEFF5;
  justify-content: flex-start;
  gap: 18px;
}

.aside-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--im-font-mono);
  font-size: 11px;
  color: rgba(255, 255, 255, 0.6);
}

.aside-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #34D399;
}

.live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #34D399;
}

.aside-body h1 {
  font-size: 30px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.03em;
  margin-bottom: 14px;
  color: #FFFFFF;
}

.aside-body p {
  font-size: 13.5px;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.68);
}

.aside-specs {
  border-top: 1px solid rgba(255, 255, 255, 0.14);
  padding-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.spec-row {
  display: flex;
  justify-content: space-between;
  font-family: var(--im-font-mono);
  font-size: 11px;
  color: rgba(255, 255, 255, 0.55);
}

.spec-row strong {
  color: #FFFFFF;
  font-weight: 600;
}

.google-aside-title {
  font-size: 32px;
  font-weight: 500;
  color: #1F1F1F;
  margin: 0;
  line-height: 1.2;
}

.google-aside-sub {
  font-size: 14.5px;
  line-height: 1.6;
  color: #444746;
}

.google-aside-chips {
  margin-top: auto;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.g-pill {
  padding: 6px 12px;
  border-radius: 999px;
  background: #E8F0FE;
  color: #0B57D0;
  font-size: 12px;
  font-weight: 600;
}

/* 右侧表单面板 */
.auth-form-pane {
  padding: 44px 42px 32px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.form-eyebrow {
  display: inline-block;
  font-family: var(--im-font-mono);
  font-size: 11px;
  font-weight: 700;
  color: var(--im-accent);
  margin-bottom: 6px;
}

.form-header h2 {
  font-size: 22px;
  font-weight: 700;
  color: var(--im-text-primary);
  margin-bottom: 6px;
}

.form-header p {
  font-size: 13px;
  color: var(--im-text-secondary);
  margin-bottom: 24px;
}

.input-icon {
  color: var(--im-text-muted);
}

.submit-row {
  margin-top: 24px;
  margin-bottom: 0;
}

.submit-btn {
  width: 100%;
  height: 44px;
  font-size: 14px;
  font-weight: 600;
  border-radius: var(--im-radius-pill) !important;
}

.form-footer {
  margin-top: 28px;
  padding-top: 14px;
  border-top: 1px solid var(--im-border);
  display: flex;
  justify-content: space-between;
  font-size: 11.5px;
  color: var(--im-text-muted);
  font-family: var(--im-font-mono);
}

@media (max-width: 780px) {
  .auth-card {
    grid-template-columns: 1fr;
  }

  .auth-aside {
    padding: 28px 24px;
  }

  .auth-form-pane {
    padding: 28px 24px;
  }
}
</style>
