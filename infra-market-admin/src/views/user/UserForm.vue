<template>
  <div class="user-form">
    <div class="form-header">
      <div class="header-content">
        <div class="header-icon">
          <UserOutlined />
        </div>
        <div class="header-text">
          <div class="header-title">{{ isEdit ? '编辑用户' : '创建用户' }}</div>
          <div class="header-subtitle">{{ isEdit ? '修改用户信息和权限设置' : '创建新的系统用户账户' }}</div>
        </div>
      </div>
    </div>

    <div class="form-content">
      <a-card class="form-card" :bordered="false">
        <a-form
          ref="formRef"
          :model="form"
          :rules="rules"
          :label-col="{ span: 2 }"
          :wrapper-col="{ span: 22 }"
          class="user-form-content"
          size="small"
          layout="horizontal"
        >
          <!-- 基本信息区域 -->
          <div class="form-section">
            <div class="section-header">
              <div class="section-icon">
                <IdcardOutlined />
              </div>
              <div class="section-title">基本信息</div>
            </div>
            
            <a-form-item label="用户名" name="username">
              <a-input
                v-model:value="form.username"
                placeholder="请输入用户名"
                :disabled="isEdit"
                size="middle"
                class="form-input"
              >
                <template #prefix>
                  <UserOutlined class="input-icon" />
                </template>
              </a-input>
            </a-form-item>
            
            <a-form-item
              v-if="!isEdit"
              label="密码"
              name="password"
            >
              <a-input-password
                v-model:value="form.password"
                placeholder="请输入密码"
                size="middle"
                class="form-input"
              >
                <template #prefix>
                  <LockOutlined class="input-icon" />
                </template>
              </a-input-password>
            </a-form-item>
          </div>

          <!-- 联系信息区域 -->
          <div class="form-section">
            <div class="section-header">
              <div class="section-icon">
                <ContactsOutlined />
              </div>
              <div class="section-title">联系信息</div>
            </div>
            
            <a-form-item label="邮箱" name="email">
              <a-input
                v-model:value="form.email"
                placeholder="请输入邮箱地址"
                size="middle"
                class="form-input"
              >
                <template #prefix>
                  <MailOutlined class="input-icon" />
                </template>
              </a-input>
            </a-form-item>
            
            <a-form-item label="手机号" name="phone">
              <a-input
                v-model:value="form.phone"
                placeholder="请输入手机号码"
                size="middle"
                class="form-input"
              >
                <template #prefix>
                  <PhoneOutlined class="input-icon" />
                </template>
              </a-input>
            </a-form-item>
          </div>

          <!-- 权限设置区域 -->
          <div class="form-section">
            <div class="section-header">
              <div class="section-icon">
                <SafetyCertificateOutlined />
              </div>
              <div class="section-title">权限设置</div>
              <div class="section-subtitle">选择用户角色，决定可访问的功能模块</div>
            </div>
            
            <a-form-item label="角色分配" name="roleIds">
              <a-select
                v-model:value="form.roleIds"
                mode="multiple"
                placeholder="请选择用户角色"
                :options="roleOptions"
                :loading="roleLoading"
                size="middle"
                class="form-select"
                :max-tag-count="3"
                :max-tag-placeholder="(omittedValues: any[]) => `+${omittedValues.length}个角色`"
              >
                <template #suffixIcon>
                  <TeamOutlined class="select-icon" />
                </template>
              </a-select>
            </a-form-item>
          </div>

          <!-- 操作按钮区域 -->
          <div class="form-actions">
            <a-space size="small">
              <ThemeButton 
                variant="primary" 
                size="small"
                :icon="CheckOutlined"
                :disabled="loading"
                @click="handleSubmit"
                class="submit-btn"
              >
                {{ isEdit ? '更新用户' : '创建用户' }}
              </ThemeButton>
              <ThemeButton 
                variant="secondary"
                size="small"
                :icon="CloseOutlined"
                @click="handleCancel"
                class="cancel-btn"
              >
                取消
              </ThemeButton>
            </a-space>
          </div>
        </a-form>
      </a-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import { 
  UserOutlined, 
  LockOutlined, 
  MailOutlined, 
  PhoneOutlined, 
  TeamOutlined,
  IdcardOutlined,
  ContactsOutlined,
  SafetyCertificateOutlined,
  InfoCircleOutlined,
  CheckOutlined,
  CloseOutlined
} from '@ant-design/icons-vue'
import { userApi } from '@/api/user'
import { roleApi } from '@/api/role'
import ThemeButton from '@/components/ThemeButton.vue'
import type { UserForm, Role } from '@/types'

const router = useRouter()
const route = useRoute()
const formRef = ref()

const loading = ref(false)
const roleLoading = ref(false)
const roleOptions = ref<{ label: string; value: number }[]>([])

const isEdit = computed(() => !!route.params.id)

const form = reactive<UserForm>({
  username: '',
  email: '',
  phone: '',
  password: '',
  roleIds: [],
})

const rules = computed(() => ({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' },
  ],
  password: [
    { required: !isEdit.value, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' },
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' },
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' },
  ],
  roleIds: [
    { required: true, message: '请选择角色', trigger: 'change' },
  ],
}))

// 获取角色列表
const fetchRoles = async () => {
  roleLoading.value = true
  try {
    const response = await roleApi.getAllRoles()
    roleOptions.value = response.data.map((role: Role) => ({
      label: role.name,
      value: role.id,
    }))
  } catch (error) {
    message.error('获取角色列表失败')
  } finally {
    roleLoading.value = false
  }
}

// 获取用户详情
const fetchUser = async (id: number) => {
  try {
    const response = await userApi.getUser(id)
    const user = response.data
    
    form.username = user.username
    form.email = user.email || ''
    form.phone = user.phone || ''
    // 设置用户已有的角色ID列表
    form.roleIds = user.roleIds || []
  } catch (error) {
    message.error('获取用户信息失败')
    router.push('/system/users')
  }
}

// 提交表单
const handleSubmit = async () => {
  try {
    // 表单验证
    await formRef.value?.validate()
    
    loading.value = true
    
    if (isEdit.value) {
      await userApi.updateUser(Number(route.params.id), form)
      message.success('用户更新成功')
    } else {
      await userApi.createUser(form)
      message.success('用户创建成功')
    }
    router.push('/system/users')
  } catch (error: any) {
    if (error?.errorFields) {
      // 表单验证失败
      message.error('请填写完整的表单信息')
    } else {
      message.error(isEdit.value ? '用户更新失败' : '用户创建失败')
    }
  } finally {
    loading.value = false
  }
}

// 取消
const handleCancel = () => {
  router.push('/system/users')
}

onMounted(async () => {
  await fetchRoles()
  
  if (isEdit.value) {
    await fetchUser(Number(route.params.id))
  }
})
</script>

<style scoped>
.user-form {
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

.user-form-content {
  padding: 8px 0;
}

.user-form-content :deep(.ant-form-item) {
  margin-bottom: 18px;
}

.user-form-content :deep(.ant-form-item-label) {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  height: 32px;
  padding-right: 10px;
}

.user-form-content :deep(.ant-form-item-label > label) {
  height: 32px;
  line-height: 32px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--im-text-secondary);
  white-space: nowrap;
}

.user-form-content :deep(.ant-col-2) {
  flex: 0 0 100px;
  max-width: 100px;
}

.user-form-content :deep(.ant-col-22) {
  flex: 1 1 0;
  max-width: none;
}

.user-form-content :deep(.ant-form-item-control),
.user-form-content :deep(.ant-form-item-control-input),
.user-form-content :deep(.ant-form-item-control-input-content) {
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

.form-input,
.form-select {
  border-radius: var(--im-radius-sm);
  font-size: 13px;
  width: 100%;
  min-width: 260px;
}

.input-icon,
.select-icon {
  color: var(--im-text-muted);
  font-size: 12px;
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

  .form-input,
  .form-select {
    min-width: 0;
  }
}
</style>
