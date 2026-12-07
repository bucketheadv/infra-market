<template>
  <div class="change-password-form">
    <div class="form-header">
      <div class="header-content">
        <div class="header-icon">
          <KeyOutlined />
        </div>
        <div class="header-text">
          <div class="header-title">修改密码</div>
          <div class="header-subtitle">为了您的账户安全，请设置一个强密码</div>
        </div>
      </div>
    </div>

    <div class="form-content">
      <a-card class="form-card" :bordered="false">
        <a-form
          ref="formRef"
          :model="formData"
          :rules="rules"
          :label-col="{ span: 2 }"
          :wrapper-col="{ span: 22 }"
          class="password-form-content"
          size="small"
          layout="horizontal"
        >
          <!-- 密码信息区域 -->
          <div class="form-section">
            <div class="section-header">
              <div class="section-icon">
                <LockOutlined />
              </div>
              <div class="section-title">密码信息</div>
              <div class="section-subtitle">输入原密码并设置新的安全密码</div>
            </div>
            
            <a-form-item label="原密码" name="oldPassword">
              <a-input-password
                v-model:value="formData.oldPassword"
                placeholder="请输入原密码"
                size="middle"
                class="form-input"
              >
                <template #prefix>
                  <LockOutlined class="input-icon" />
                </template>
              </a-input-password>
            </a-form-item>
            
            <a-form-item label="新密码" name="newPassword">
              <a-input-password
                v-model:value="formData.newPassword"
                placeholder="请输入新密码"
                size="middle"
                class="form-input"
              >
                <template #prefix>
                  <KeyOutlined class="input-icon" />
                </template>
              </a-input-password>
              <div class="password-tips">
                <span class="tip-text">密码长度至少6位，建议包含字母、数字和特殊字符</span>
              </div>
            </a-form-item>
            
            <a-form-item label="确认密码" name="confirmPassword">
              <a-input-password
                v-model:value="formData.confirmPassword"
                placeholder="请再次输入新密码"
                size="middle"
                class="form-input"
              >
                <template #prefix>
                  <CheckCircleOutlined class="input-icon" />
                </template>
              </a-input-password>
            </a-form-item>
          </div>

          <!-- 操作按钮区域 -->
          <div class="form-actions">
            <a-space size="small">
              <ThemeButton 
                variant="primary" 
                size="small"
                :icon="SaveOutlined"
                :disabled="loading"
                @click="handleSubmit"
                class="submit-btn"
              >
                确认修改
              </ThemeButton>
              <ThemeButton 
                variant="secondary"
                size="small"
                :icon="ArrowLeftOutlined"
                @click="goBack"
                class="cancel-btn"
              >
                返回
              </ThemeButton>
            </a-space>
          </div>
        </a-form>
      </a-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { 
  KeyOutlined, 
  LockOutlined, 
  CheckCircleOutlined, 
  SaveOutlined,
  ArrowLeftOutlined,
  CloseOutlined
} from '@ant-design/icons-vue'
import { authApi } from '@/api/auth'
import ThemeButton from '@/components/ThemeButton.vue'
import type { FormInstance } from 'ant-design-vue'

const router = useRouter()
const formRef = ref<FormInstance>()
const loading = ref(false)

const formData = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const validateConfirmPassword = async (_rule: any, value: string) => {
  if (!value) {
    return Promise.resolve()
  }
  if (value !== formData.newPassword) {
    throw new Error('两次输入的密码不一致')
  }
  return Promise.resolve()
}

const rules = {
  oldPassword: [
    { required: true, message: '请输入原密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' },
    { max: 20, message: '密码长度不能超过20位', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' },
    { max: 20, message: '密码长度不能超过20位', trigger: 'blur' },
    { 
      validator: (rule: any, value: string) => {
        if (value && value === formData.oldPassword) {
          throw new Error('新密码不能与原密码相同')
        }
        return Promise.resolve()
      }, 
      trigger: 'blur' 
    },
    {
      validator: (rule: any, value: string) => {
        if (!value) return Promise.resolve()
        
        // 检查密码强度
        const hasLetter = /[a-zA-Z]/.test(value)
        const hasNumber = /\d/.test(value)
        const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value)
        
        if (!hasLetter && !hasNumber && !hasSpecial) {
          throw new Error('密码必须包含字母、数字或特殊字符')
        }
        
        return Promise.resolve()
      },
      trigger: 'blur'
    }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

const handleSubmit = async () => {
  try {
    // 表单验证
    await formRef.value?.validate()
    
    loading.value = true
    
    await authApi.changePassword({
      oldPassword: formData.oldPassword,
      newPassword: formData.newPassword
    })
    
    message.success('密码修改成功')
    
    // 清空表单
    formRef.value?.resetFields()
  } catch (error: any) {
    if (error?.errorFields) {
      // 表单验证失败
      message.error('请填写完整的表单信息')
    } else {
      message.error(error.message || '密码修改失败')
    }
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.back()
}
</script>

<style scoped>
.change-password-form {
  min-height: 100%;
  background: transparent;
  padding: 0;
}

.form-header {
  margin-bottom: 14px;
}

.header-content {
  display: flex;
  align-items: center;
  background: var(--im-bg-surface);
  border-radius: var(--im-radius-lg);
  padding: 16px 20px;
  box-shadow: var(--im-shadow-sm);
  border: 1px solid var(--im-border);
}

:global(:root[data-theme='google']) .header-content {
  background: var(--im-bg-subtle);
  border-color: transparent;
  box-shadow: none;
}

.header-icon {
  width: 38px;
  height: 38px;
  background: var(--im-ink-solid);
  border-radius: var(--im-radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 14px;
}

:global(:root[data-theme='google']) .header-icon {
  background: var(--im-accent-soft);
  border-radius: var(--im-radius-md);
}

.header-icon :deep(.anticon) {
  font-size: 17px;
  color: #ffffff;
}

:global(:root[data-theme='google']) .header-icon :deep(.anticon) {
  color: var(--im-accent);
}

.header-text {
  flex: 1;
}

.header-title {
  margin: 0 0 3px 0;
  font-family: var(--im-font-display);
  font-size: 16px;
  font-weight: 700;
  color: var(--im-text-primary);
  line-height: 1.25;
}

.header-subtitle {
  margin: 0;
  font-size: 12px;
  color: var(--im-text-secondary);
  line-height: 1.3;
}

.form-card {
  border-radius: var(--im-radius-lg);
  box-shadow: var(--im-shadow-sm);
  border: 1px solid var(--im-border);
  background: var(--im-bg-surface);
}

.password-form-content {
  padding: 8px 0;
}

.password-form-content :deep(.ant-form-item) {
  margin-bottom: 18px;
}

.password-form-content :deep(.ant-form-item-label) {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  height: 32px;
  padding-right: 10px;
}

.password-form-content :deep(.ant-form-item-label > label) {
  height: 32px;
  line-height: 32px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--im-text-secondary);
  white-space: nowrap;
}

.password-form-content :deep(.ant-col-2) {
  flex: 0 0 100px;
  max-width: 100px;
}

.password-form-content :deep(.ant-col-22) {
  flex: 1 1 0;
  max-width: none;
}

.password-form-content :deep(.ant-form-item-control),
.password-form-content :deep(.ant-form-item-control-input),
.password-form-content :deep(.ant-form-item-control-input-content) {
  width: 100%;
}

.form-section {
  margin-bottom: 22px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--im-border);
}

.section-icon {
  width: 22px;
  height: 22px;
  background: var(--im-accent-soft);
  border-radius: var(--im-radius-xs);
  display: flex;
  align-items: center;
  justify-content: center;
}

.section-icon :deep(.anticon) {
  font-size: 12px;
  color: var(--im-accent);
}

.section-title {
  font-family: var(--im-font-display);
  font-size: 13.5px;
  font-weight: 700;
  color: var(--im-text-primary);
}

.section-subtitle {
  font-size: 11.5px;
  color: var(--im-text-muted);
}

.form-input {
  border-radius: var(--im-radius-sm);
  font-size: 13px;
  width: 100%;
  min-width: 260px;
}

.input-icon {
  color: var(--im-text-muted);
  font-size: 12px;
}

.password-tips {
  margin-top: 6px;
}

.tip-text {
  font-size: 11.5px;
  color: var(--im-text-muted);
  line-height: 1.4;
}

.form-actions {
  padding: 16px 0 4px 0;
  margin-top: 16px;
  border-top: 1px solid var(--im-border);
  text-align: center;
}

.submit-btn,
.cancel-btn {
  border-radius: var(--im-radius-pill);
  font-size: 13px;
}

.submit-btn {
  min-width: 108px;
}

.cancel-btn {
  min-width: 84px;
}

@media (max-width: 768px) {
  .header-content {
    padding: 14px 16px;
  }

  .form-input {
    min-width: 0;
  }
}
</style>
