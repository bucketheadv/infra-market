<template>
  <main class="sign-in-page">
    <div class="page-orb page-orb-one" aria-hidden="true"></div>
    <div class="page-orb page-orb-two" aria-hidden="true"></div>

    <section class="sign-in-shell">
      <aside class="brand-panel" aria-label="运营控制台">
        <div class="brand-lockup">
          <div class="brand-logo" aria-hidden="true">
            <span></span><span></span><span></span><span></span>
          </div>
          <div>
            <p>运营控制台</p>
            <small>INFRA CONSOLE</small>
          </div>
        </div>

        <div class="brand-panel-copy">
          <span class="copy-label">ADMIN PORTAL</span>
          <h1>运营控制台</h1>
          <p>账户登录</p>
        </div>

        <div class="system-diagram" aria-hidden="true">
          <i class="diagram-line line-a"></i>
          <i class="diagram-line line-b"></i>
          <i class="diagram-line line-c"></i>
          <i class="diagram-node node-a"></i>
          <i class="diagram-node node-b"></i>
          <i class="diagram-node node-c"></i>
          <i class="diagram-node node-d"></i>
        </div>

        <p class="brand-panel-footer">SECURE ACCESS</p>
      </aside>

      <section class="form-panel">
        <div class="form-panel-content">
          <div class="mobile-brand brand-lockup">
            <div class="brand-logo" aria-hidden="true">
              <span></span><span></span><span></span><span></span>
            </div>
            <div>
              <p>运营控制台</p>
              <small>INFRA CONSOLE</small>
            </div>
          </div>

          <header class="form-heading">
            <span>欢迎回来</span>
            <h2>登录您的账户</h2>
            <p>请输入您的用户名和密码</p>
          </header>

          <a-form
            :model="form"
            :rules="rules"
            class="sign-in-form"
            layout="vertical"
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
                  <UserOutlined />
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
                  <LockOutlined />
                </template>
              </a-input-password>
            </a-form-item>

            <a-form-item class="submit-item">
              <a-button
                type="primary"
                html-type="submit"
                class="sign-in-button"
                size="large"
                :loading="loading"
              >
                登录
                <ArrowRightOutlined v-if="!loading" />
              </a-button>
            </a-form-item>
          </a-form>
        </div>

        <p class="form-panel-footer">© {{ new Date().getFullYear() }} INFRA CONSOLE</p>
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
import type { LoginForm } from '@/types'

const router = useRouter()
const authStore = useAuthStore()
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
.sign-in-page {
  min-height: 100vh;
  position: relative;
  display: grid;
  place-items: center;
  overflow: hidden;
  padding: 32px;
  background: #f5f7fb;
}

.page-orb {
  position: absolute;
  width: 520px;
  height: 520px;
  border-radius: 50%;
  pointer-events: none;
}

.page-orb-one {
  top: -310px;
  right: -150px;
  border: 84px solid #e6f0ff;
}

.page-orb-two {
  bottom: -390px;
  left: -215px;
  border: 96px solid #eef3fa;
}

.sign-in-shell {
  width: min(100%, 1050px);
  min-height: min(680px, calc(100vh - 64px));
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 0.93fr 1.07fr;
  overflow: hidden;
  border: 1px solid #e0e6ef;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 24px 70px rgba(34, 64, 108, 0.12);
}

.brand-panel {
  position: relative;
  overflow: hidden;
  padding: 46px 50px;
  display: flex;
  flex-direction: column;
  color: #fff;
  background: #1e3e70;
}

.brand-panel::before,
.brand-panel::after {
  content: '';
  position: absolute;
  border: 1px solid rgba(255, 255, 255, 0.13);
  border-radius: 50%;
  pointer-events: none;
}

.brand-panel::before {
  width: 410px;
  height: 410px;
  right: -230px;
  bottom: -136px;
}

.brand-panel::after {
  width: 274px;
  height: 274px;
  right: -126px;
  bottom: -67px;
}

.brand-lockup {
  display: inline-flex;
  align-items: center;
  gap: 11px;
}

.brand-logo {
  width: 34px;
  height: 34px;
  padding: 5px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 3px;
  border-radius: 9px;
  background: #4d8fe8;
}

.brand-logo span {
  display: block;
  border-radius: 2px;
  background: #fff;
}

.brand-logo span:nth-child(2),
.brand-logo span:nth-child(3) {
  opacity: 0.38;
}

.brand-lockup p,
.brand-lockup small {
  margin: 0;
  display: block;
}

.brand-lockup p {
  font-size: 15px;
  line-height: 1.1;
  font-weight: 650;
}

.brand-lockup small {
  margin-top: 4px;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1.35px;
}

.brand-panel .brand-lockup small {
  color: rgba(255, 255, 255, 0.52);
}

.brand-panel-copy {
  position: relative;
  z-index: 1;
  margin-top: auto;
  padding-bottom: 112px;
}

.copy-label {
  color: #93d4ff;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.55px;
}

.brand-panel-copy h1 {
  margin: 17px 0 10px;
  color: #fff;
  font-size: 38px;
  font-weight: 600;
  line-height: 1.18;
  letter-spacing: -0.03em;
}

.brand-panel-copy p {
  margin: 0;
  color: rgba(232, 242, 255, 0.63);
  font-size: 14px;
  letter-spacing: 2px;
}

.system-diagram {
  position: absolute;
  z-index: 1;
  width: 298px;
  height: 180px;
  right: -36px;
  bottom: 55px;
  opacity: 0.88;
}

.diagram-line {
  position: absolute;
  height: 1px;
  display: block;
  transform-origin: left center;
  background: rgba(147, 212, 255, 0.68);
}

.line-a { top: 118px; left: 0; width: 170px; transform: rotate(-33deg); }
.line-b { top: 44px; left: 133px; width: 124px; transform: rotate(37deg); }
.line-c { top: 123px; left: 152px; width: 121px; transform: rotate(-52deg); }

.diagram-node {
  position: absolute;
  width: 9px;
  height: 9px;
  display: block;
  border: 2px solid #a1ddff;
  border-radius: 50%;
  background: #1e3e70;
  box-shadow: 0 0 0 4px rgba(147, 212, 255, 0.11);
}

.node-a { top: 113px; left: 0; }
.node-b { top: 18px; left: 155px; }
.node-c { top: 114px; left: 261px; }
.node-d { top: 165px; left: 218px; }

.brand-panel-footer {
  position: relative;
  z-index: 2;
  margin: 0;
  color: rgba(255, 255, 255, 0.43);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.35px;
}

.form-panel {
  min-height: 100%;
  padding: 46px clamp(46px, 7vw, 82px) 34px;
  display: flex;
  flex-direction: column;
  background: #fff;
}

.form-panel-content {
  width: min(100%, 360px);
  margin: auto;
}

.mobile-brand {
  display: none;
}

.form-heading {
  margin-bottom: 35px;
}

.form-heading > span {
  color: #397ed7;
  font-size: 12px;
  font-weight: 600;
}

.form-heading h2 {
  margin: 11px 0 9px;
  color: #1c2b42;
  font-size: 30px;
  font-weight: 650;
  line-height: 1.25;
  letter-spacing: -0.025em;
}

.form-heading p {
  margin: 0;
  color: #8190a5;
  font-size: 14px;
}

.sign-in-form {
  width: 100%;
  max-width: none;
  padding: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}

.sign-in-form :deep(.ant-form-item) {
  margin-bottom: 23px;
}

.sign-in-form :deep(.ant-form-item-label) {
  padding-bottom: 8px;
}

.sign-in-form :deep(.ant-form-item-label > label) {
  color: #46566d;
  font-size: 13px;
  font-weight: 600;
}

.sign-in-form :deep(.ant-form-item-explain) {
  min-height: 15px;
  margin-top: 4px;
  text-align: left;
}

.sign-in-form :deep(.ant-form-item-explain-error) {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #d86464;
  font-size: 11px;
  font-weight: 500;
  line-height: 15px;
}

.sign-in-form :deep(.ant-form-item-explain-error::before) {
  content: '!';
  width: 13px;
  height: 13px;
  display: inline-grid;
  place-items: center;
  flex: 0 0 auto;
  border-radius: 50%;
  background: #fff0f0;
  color: #d86464;
  font-size: 9px;
  font-weight: 700;
}

.sign-in-form :deep(.ant-form-item-has-error .ant-input-affix-wrapper),
.sign-in-form :deep(.ant-form-item-has-error .ant-input) {
  border-color: #e7a3a3 !important;
  box-shadow: 0 0 0 2px rgba(216, 100, 100, 0.08) !important;
}

.sign-in-form :deep(.ant-input) {
  height: 36px;
  min-height: 36px;
  border-color: #dce4ef;
  border-radius: 6px;
  background: #fff;
  box-shadow: none;
  font-size: 13px;
}

.sign-in-form :deep(.ant-input-affix-wrapper) {
  height: 36px;
  min-height: 36px;
  padding: 0 9px;
  display: flex;
  align-items: center;
  border-color: #dce4ef;
  border-radius: 6px;
  background: #fff;
  box-shadow: none;
}

.sign-in-form :deep(.ant-input-affix-wrapper .ant-input) {
  height: auto;
  min-height: 0;
  padding: 0 8px;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}

.sign-in-form :deep(.ant-input-prefix),
.sign-in-form :deep(.ant-input-password-icon) {
  color: #8898ac;
}

.sign-in-form :deep(.ant-input-affix-wrapper:hover),
.sign-in-form :deep(.ant-input:hover) {
  border-color: #8ab7f1;
}

.sign-in-form :deep(.ant-input-affix-wrapper-focused),
.sign-in-form :deep(.ant-input:focus) {
  border-color: #397ed7;
  box-shadow: 0 0 0 3px rgba(57, 126, 215, 0.1);
}

.submit-item {
  margin-top: 11px;
  margin-bottom: 0 !important;
}

.sign-in-button {
  width: 100%;
  height: 42px;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 18px 0 20px;
  border: 0;
  border-radius: 8px;
  background: #397ed7;
  box-shadow: 0 9px 18px rgba(57, 126, 215, 0.22);
  font-size: 14px;
  font-weight: 600;
}

.sign-in-button:hover,
.sign-in-button:focus {
  background: #246bc7 !important;
  box-shadow: 0 11px 22px rgba(57, 126, 215, 0.26);
}

.sign-in-button :deep(.anticon) {
  font-size: 16px;
}

.form-panel-footer {
  width: min(100%, 360px);
  margin: 0 auto;
  color: #a1aab5;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.1px;
}

@media (max-width: 760px) {
  .sign-in-page {
    display: block;
    padding: 0;
  }

  .page-orb {
    display: none;
  }

  .sign-in-shell {
    width: 100%;
    min-height: 100vh;
    display: block;
    overflow: visible;
    border: 0;
    border-radius: 0;
    box-shadow: none;
  }

  .brand-panel {
    display: none;
  }

  .form-panel {
    min-height: 100vh;
    padding: 40px 30px 28px;
  }

  .mobile-brand {
    display: inline-flex;
    margin-bottom: 63px;
    color: #1c2b42;
  }

  .mobile-brand small {
    color: #8b98a8;
  }
}

@media (max-width: 420px) {
  .form-panel {
    padding: 30px 22px 24px;
  }

  .mobile-brand {
    margin-bottom: 50px;
  }

  .form-heading h2 {
    font-size: 28px;
  }
}

/* Login shares the same schedule-console surface language as the workspace. */
.sign-in-page {
  background:
    radial-gradient(1100px 420px at 8% -10%, rgba(168, 221, 208, 0.28), transparent 58%),
    radial-gradient(900px 380px at 92% 0%, rgba(31, 102, 211, 0.08), transparent 55%),
    linear-gradient(180deg, #f5f7fa 0%, #eef2f6 100%);
}

.page-orb { border-color: rgba(31, 102, 211, 0.1); }

.sign-in-shell {
  border: 1px solid #dce3ee;
  border-radius: 14px;
  box-shadow: 0 24px 70px rgba(20, 32, 48, 0.12);
}

.brand-panel {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.04), transparent 40%),
    linear-gradient(135deg, #12363b, #174247 58%, #1a4d53);
}

.brand-logo {
  background: linear-gradient(145deg, #c9f0e5, #a8ddd0);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55);
}

.brand-logo span,
.brand-logo span:nth-child(2),
.brand-logo span:nth-child(3) { background: #174247; }

.brand-panel-copy .copy-label { color: #a8ddd0; }
.brand-panel-copy h1 { color: #ffffff; }
.brand-panel-copy p,
.brand-panel-footer { color: #b8d0d0; }

.form-panel { background: #ffffff; }
.form-heading > span { color: #1f6f78; font-weight: 700; letter-spacing: 0.08em; }
.form-heading h2 { color: #142033; font-weight: 700; }
.form-heading p { color: #667789; }

.sign-in-form :deep(.ant-form-item-label > label) { color: #4e6178; }
.sign-in-form :deep(.ant-input),
.sign-in-form :deep(.ant-input-affix-wrapper) {
  border-color: #dbe1ea;
  border-radius: 9px;
  box-shadow: 0 1px 2px rgba(20, 32, 48, 0.04);
}

.sign-in-form :deep(.ant-input-affix-wrapper-focused),
.sign-in-form :deep(.ant-input:focus) {
  border-color: #1f66d3;
  box-shadow: 0 0 0 3px rgba(31, 102, 211, 0.12);
}

.sign-in-button {
  background: linear-gradient(180deg, #2a74df, #1f66d3);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 8px 18px rgba(31, 102, 211, 0.22);
}

.sign-in-button:hover,
.sign-in-button:focus {
  background: linear-gradient(180deg, #2468cb, #164fa8) !important;
}
</style>
