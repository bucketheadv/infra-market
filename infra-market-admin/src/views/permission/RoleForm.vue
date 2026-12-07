<template>
  <div class="role-form">
    <div class="form-header">
      <div class="header-content">
        <div class="header-icon">
          <TeamOutlined />
        </div>
        <div class="header-text">
          <div class="header-title">{{ isEdit ? '编辑角色' : '创建角色' }}</div>
          <div class="header-subtitle">{{ isEdit ? '修改角色信息和权限配置' : '创建新的角色并配置权限' }}</div>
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
          class="role-form-content"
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
            
            <a-form-item label="角色名称" name="name">
              <a-input
                v-model:value="form.name"
                placeholder="请输入角色名称"
                size="middle"
                class="form-input"
              >
                <template #prefix>
                  <UserOutlined class="input-icon" />
                </template>
              </a-input>
            </a-form-item>
            
            <a-form-item label="角色编码" name="code">
              <a-input
                v-model:value="form.code"
                placeholder="请输入角色编码"
                :disabled="isEdit"
                size="middle"
                class="form-input"
              >
                <template #prefix>
                  <KeyOutlined class="input-icon" />
                </template>
              </a-input>
            </a-form-item>
            
            <a-form-item label="角色描述" name="description">
              <a-textarea
                v-model:value="form.description"
                placeholder="请输入角色描述信息，帮助理解角色的用途和职责"
                :rows="4"
                class="form-textarea"
                show-count
                :maxlength="200"
              />
            </a-form-item>
          </div>

          <!-- 权限配置区域 -->
          <div class="form-section">
            <div class="section-header">
              <div class="section-icon">
                <SafetyCertificateOutlined />
              </div>
              <div class="section-title">权限配置</div>
              <div class="section-subtitle">选择该角色可以访问的功能模块和操作权限</div>
            </div>
            
            <a-form-item name="permissionIds" class="permission-tree-item">
              <a-tree
                :key="treeKey"
                :checkedKeys="form.permissionIds"
                :tree-data="permissionTree"
                :loading="permissionLoading"
                checkable
                :defaultExpandAll="true"
                :field-names="{
                  children: 'children',
                  title: 'name',
                  key: 'id',
                }"
                :checkStrictly="false"
                @check="handlePermissionCheck"
                class="permission-tree"
                size="middle"
              />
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
              {{ isEdit ? '更新角色' : '创建角色' }}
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
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import { 
  TeamOutlined,
  IdcardOutlined,
  UserOutlined,
  KeyOutlined,
  SafetyCertificateOutlined,
  CheckOutlined,
  CloseOutlined
} from '@ant-design/icons-vue'
import { roleApi } from '@/api/role'
import { permissionApi } from '@/api/permission'
import ThemeButton from '@/components/ThemeButton.vue'
import type { RoleForm, Permission } from '@/types'

const router = useRouter()
const route = useRoute()
const formRef = ref()

const loading = ref(false)
const permissionLoading = ref(false)
const permissionTree = ref<Permission[]>([])
const treeKey = ref(0) // 用于强制重新渲染树组件

const isEdit = computed(() => !!route.params.id)

const form = reactive<RoleForm>({
  name: '',
  code: '',
  description: '',
  permissionIds: [],
})

const rules = {
  name: [
    { required: true, message: '请输入角色名称', trigger: 'blur' },
    { min: 2, max: 50, message: '角色名称长度在 2 到 50 个字符', trigger: 'blur' },
  ],
  code: [
    { required: true, message: '请输入角色编码', trigger: 'blur' },
    { pattern: /^[A-Z_]+$/, message: '角色编码只能包含大写字母和下划线', trigger: 'blur' },
  ],
  description: [
    { max: 200, message: '描述长度不能超过200个字符', trigger: 'blur' },
  ],
  permissionIds: [
    { required: true, message: '请选择权限', trigger: 'change' },
  ],
}

// 获取权限树
const fetchPermissionTree = async () => {
  permissionLoading.value = true
  try {
    const response = await permissionApi.getPermissionTree()
    permissionTree.value = response.data
  } catch (error: any) {
    message.error(error.message || '获取权限树失败')
  } finally {
    permissionLoading.value = false
  }
}

// 获取角色详情
const fetchRole = async (id: number) => {
  try {
    const response = await roleApi.getRole(id)
    const role = response.data
    
    form.name = role.name
    form.code = role.code
    form.description = role.description || ''
    // 设置角色已有的权限ID列表，确保类型为数字
    const permissionIds = (role.permissionIds || []).map(id => Number(id))
    form.permissionIds = permissionIds
    
    // 使用nextTick确保DOM更新后再设置权限ID
    await nextTick()
    form.permissionIds = permissionIds
    
    // 强制重新渲染树组件
    treeKey.value++
  } catch (error: any) {
    message.error(error.message || '获取角色信息失败')
    router.push('/system/roles')
  }
}

// 权限选择处理
const handlePermissionCheck = (checkedKeys: any) => {
  form.permissionIds = checkedKeys
}

// 提交表单
const handleSubmit = async () => {
  try {
    // 表单验证
    await formRef.value?.validate()
    
    loading.value = true
    
    if (isEdit.value) {
      await roleApi.updateRole(Number(route.params.id), form)
      message.success('角色更新成功')
    } else {
      await roleApi.createRole(form)
      message.success('角色创建成功')
    }
    router.push('/system/roles')
  } catch (error: any) {
    if (error?.errorFields) {
      // 表单验证失败
      message.error('请填写完整的表单信息')
    } else {
      message.error(error.message || (isEdit.value ? '角色更新失败' : '角色创建失败'))
    }
  } finally {
    loading.value = false
  }
}

// 取消
const handleCancel = () => {
  router.push('/system/roles')
}

onMounted(async () => {
  await fetchPermissionTree()
  
  if (isEdit.value) {
    await fetchRole(Number(route.params.id))
  }
})
</script>

<style scoped>
.role-form {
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

.role-form-content {
  padding: 8px 0;
}

.role-form-content :deep(.ant-form-item) {
  margin-bottom: 18px;
}

.role-form-content :deep(.ant-form-item-label) {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  height: 32px;
  padding-right: 10px;
}

.role-form-content :deep(.ant-form-item-label > label) {
  height: 32px;
  line-height: 32px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--im-text-secondary);
  white-space: nowrap;
}

.role-form-content :deep(.ant-col-2) {
  flex: 0 0 100px;
  max-width: 100px;
}

.role-form-content :deep(.ant-col-22) {
  flex: 1 1 0;
  max-width: none;
}

.role-form-content :deep(.ant-form-item-control),
.role-form-content :deep(.ant-form-item-control-input),
.role-form-content :deep(.ant-form-item-control-input-content) {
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
.form-textarea {
  border-radius: var(--im-radius-sm);
  font-size: 13px;
  width: 100%;
}

.input-icon {
  color: var(--im-text-muted);
  font-size: 12px;
}

.permission-tree-item {
  margin-bottom: 0;
}

.permission-tree {
  background: var(--im-bg-subtle);
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-sm);
  padding: 10px 12px;
  max-height: 280px;
  overflow-y: auto;
}

.permission-tree :deep(.ant-tree) {
  background: transparent;
}

.permission-tree :deep(.ant-tree-node-content-wrapper) {
  border-radius: var(--im-radius-xs);
  font-size: 12.5px;
  padding: 2px 6px;
}

.permission-tree :deep(.ant-tree-node-content-wrapper:hover) {
  background-color: var(--im-accent-soft);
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
}
</style>
