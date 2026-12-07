<template>
  <div class="permission-list">
    <a-card>
      <template #title>权限管理</template>
      <template #extra>
        <ThemeButton variant="primary" size="medium" :icon="PlusOutlined" @click="handleCreate">
          创建权限
        </ThemeButton>
      </template>
      
      <!-- 搜索表单 -->
      <a-form :model="searchForm" layout="vertical" class="search-form">
        <a-row :gutter="16">
          <a-col :xs="24" :sm="12" :md="8" :lg="6">
            <a-form-item label="权限名称">
              <a-input
                v-model:value="searchForm.name"
                placeholder="请输入权限名称"
                allow-clear
              />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8" :lg="6">
            <a-form-item label="权限编码">
              <a-input
                v-model:value="searchForm.code"
                placeholder="请输入权限编码"
                allow-clear
              />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8" :lg="6">
            <a-form-item label="权限类型">
              <a-select
                v-model:value="searchForm.type"
                placeholder="请选择权限类型"
                allow-clear
              >
                <a-select-option value="menu">菜单</a-select-option>
                <a-select-option value="button">按钮</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8" :lg="6">
            <a-form-item label="状态">
              <a-select
                v-model:value="searchForm.status"
                placeholder="请选择状态"
                allow-clear
              >
                <a-select-option value="active">启用</a-select-option>
                <a-select-option value="inactive">禁用</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="24" :md="24" :lg="24">
            <a-form-item label="操作" class="search-action-item">
              <a-space>
                <ThemeButton variant="primary" size="medium" :icon="SearchOutlined" @click="handleSearch">
                  搜索
                </ThemeButton>
                <ThemeButton variant="secondary" size="medium" :icon="ReloadOutlined" @click="handleReset">
                  重置
                </ThemeButton>
              </a-space>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
      
      <!-- 权限表格 -->
      <a-table
        :columns="columns"
        :data-source="permissions"
        :loading="loading"
        :pagination="pagination"
        class="permission-table"
        :row-class-name="getRowClassName"
        :scroll="{ x: 1120 }"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'type'">
            <a-tag :color="record.type === 'menu' ? 'blue' : 'green'" class="type-tag">
              {{ record.type === 'menu' ? '菜单' : '按钮' }}
            </a-tag>
          </template>
          
          <template v-else-if="column.key === 'icon'">
            <component v-if="record.icon && iconMap[record.icon]" :is="iconMap[record.icon]" class="table-icon" />
            <span v-else class="no-icon">-</span>
          </template>
          
          <template v-else-if="column.key === 'status'">
            <a-tag :color="record.status === 'active' ? 'green' : 'red'" class="status-tag">
              {{ record.status === 'active' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          
          <template v-else-if="column.key === 'action'">
            <div class="action-buttons">
              <ThemeButton 
                variant="ghost" 
                size="small" 
                class="action-btn edit-btn"
                :icon="EditOutlined"
                @click="handleEdit(record)"
              >
                编辑
              </ThemeButton>
              <ThemeButton
                variant="ghost"
                size="small"
                class="action-btn status-btn"
                :class="{ 'disable-btn': record.status === 'active' }"
                :icon="record.status === 'active' ? CheckCircleOutlined : StopOutlined"
                @click="handleToggleStatus(record)"
              >
                {{ record.status === 'active' ? '禁用' : '启用' }}
              </ThemeButton>
              <ThemeButton
                variant="ghost"
                size="small"
                class="action-btn delete-btn"
                :icon="DeleteOutlined"
                @click="confirmDelete(record)"
              >
                删除
              </ThemeButton>
            </div>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  PlusOutlined,
  SearchOutlined,
  ReloadOutlined,
  SettingOutlined,
  UserOutlined,
  TeamOutlined,
  SafetyCertificateOutlined,
  EditOutlined,
  CheckCircleOutlined,
  StopOutlined,
  DeleteOutlined,
} from '@ant-design/icons-vue'
import { permissionApi } from '@/api/permission'
import ThemeButton from '@/components/ThemeButton.vue'
import { showConfirm } from '@/composables/useConfirm'
import type { Permission, PageParams } from '@/types'

const router = useRouter()

// 图标映射
const iconMap: Record<string, any> = {
  'SettingOutlined': SettingOutlined,
  'UserOutlined': UserOutlined,
  'TeamOutlined': TeamOutlined,
  'SafetyCertificateOutlined': SafetyCertificateOutlined,
}

const loading = ref(false)
const permissions = ref<Permission[]>([])
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条记录`,
  pageSizeOptions: ['10', '20', '50', '100'],
  size: 'default',
  locale: {
    items_per_page: '条/页',
    jump_to: '跳至',
    jump_to_confirm: '确定',
    page: '页',
    prev_page: '上一页',
    next_page: '下一页',
    prev_5: '向前 5 页',
    next_5: '向后 5 页',
    prev_3: '向前 3 页',
    next_3: '向后 3 页',
  },
})

const searchForm = reactive({
  name: '',
  code: '',
  type: undefined as string | undefined,
  status: undefined as string | undefined,
})

const columns = [
  {
    title: 'ID',
    dataIndex: 'id',
    key: 'id',
    width: 60,
    align: 'center',
  },
  {
    title: '权限名称',
    dataIndex: 'name',
    key: 'name',
    width: 140,
    ellipsis: true,
    align: 'center',
  },
  {
    title: '权限编码',
    dataIndex: 'code',
    key: 'code',
    width: 160,
    ellipsis: true,
    align: 'center',
  },
  {
    title: '权限类型',
    dataIndex: 'type',
    key: 'type',
    width: 80,
    align: 'center',
  },
  {
    title: '路径',
    dataIndex: 'path',
    key: 'path',
    width: 180,
    ellipsis: true,
    align: 'center',
  },
  {
    title: '图标',
    dataIndex: 'icon',
    key: 'icon',
    width: 60,
    align: 'center',
  },
  {
    title: '排序',
    dataIndex: 'sort',
    key: 'sort',
    width: 60,
    align: 'center',
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 80,
    align: 'center',
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    key: 'createTime',
    width: 160,
    align: 'center',
  },
  {
    title: '更新时间',
    dataIndex: 'updateTime',
    key: 'updateTime',
    width: 160,
    align: 'center',
  },
  {
    title: '操作',
    key: 'action',
    width: 140,
    fixed: 'right',
    align: 'center',
  },
]

// 获取权限列表
const fetchPermissions = async () => {
  loading.value = true
  try {
    const params: PageParams = {
      page: pagination.current,
      size: pagination.pageSize,
      ...searchForm,
    }
    
    const response = await permissionApi.getPermissions(params)
    permissions.value = response.data.records
    pagination.total = response.data.total
  } catch (error: any) {
    message.error(error.message || '获取权限列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.current = 1
  fetchPermissions()
}

// 重置搜索
const handleReset = () => {
  searchForm.name = ''
  searchForm.code = ''
  searchForm.type = undefined
  searchForm.status = undefined
  pagination.current = 1
  fetchPermissions()
}

// 表格变化
const handleTableChange = (pag: any) => {
  pagination.current = pag.current
  pagination.pageSize = pag.pageSize
  fetchPermissions()
}

// 创建权限
const handleCreate = () => {
  router.push('/system/permissions/create')
}

// 编辑权限
const handleEdit = (record: Permission) => {
  router.push(`/system/permissions/${record.id}/edit`)
}

// 切换状态
const handleToggleStatus = async (record: Permission) => {
  try {
    console.log('切换状态 - 权限ID:', record.id, '权限信息:', record)
    const newStatus = record.status === 'active' ? 'inactive' : 'active'
    await permissionApi.updatePermissionStatus(record.id, newStatus)
    message.success('状态更新成功')
    fetchPermissions()
  } catch (error: any) {
    console.error('状态更新失败:', error)
    message.error(error.message || '状态更新失败')
  }
}

// 删除权限
const handleDelete = async (record: Permission) => {
  try {
    await permissionApi.deletePermission(record.id)
    message.success('删除成功')
    fetchPermissions()
  } catch (error: any) {
    message.error(error.message || '删除失败')
  }
}

const confirmDelete = async (record: Permission) => {
  if (await showConfirm({ title: '确认删除权限', description: '删除后将无法恢复该权限配置。', subject: record.name, confirmText: '确认删除', kind: 'danger' })) {
    await handleDelete(record)
  }
}

// 获取行样式类名
const getRowClassName = (_record: Permission, index: number) => {
  return index % 2 === 0 ? 'table-row-even' : 'table-row-odd'
}

onMounted(() => {
  fetchPermissions()
})
</script>

<style scoped>
.permission-list {
  min-height: 100%;
  background: transparent;
  padding: 0;
}

.search-form {
  margin-bottom: 16px;
  padding: 16px 18px 2px;
  background: var(--im-bg-subtle);
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-md);
}

:global(:root[data-theme='google']) .search-form {
  border-color: transparent;
}

.search-form .ant-form-item {
  margin-bottom: 14px;
}

.permission-table {
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-md);
  overflow: hidden;
  box-shadow: none;
}

.permission-table :deep(.ant-table-container),
.permission-table :deep(.ant-table) {
  border-radius: var(--im-radius-md);
  overflow: hidden;
  table-layout: fixed;
  background: var(--im-bg-surface);
}

.permission-table :deep(.ant-table-thead > tr > th) {
  background: var(--im-bg-subtle);
  border-bottom: 1px solid var(--im-border);
  font-weight: 600;
  color: var(--im-text-secondary);
  padding: 11px 8px;
  font-size: 12px;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.permission-table :deep(.ant-table-tbody > tr > td) {
  padding: 11px 8px;
  border-bottom: 1px solid var(--im-border);
  transition: background-color 0.15s ease;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: middle;
  min-width: 0;
  color: var(--im-text-primary);
}

.permission-table :deep(.ant-table-tbody > tr:hover > td) {
  background-color: var(--im-bg-hover) !important;
}

.table-row-even,
.table-row-odd {
  background-color: var(--im-bg-surface);
}

.type-tag,
.status-tag {
  border-radius: var(--im-radius-pill);
  font-weight: 600;
  padding: 1px 8px;
  font-size: 11.5px;
}

.table-icon {
  font-size: 16px;
  color: var(--im-accent);
}

.no-icon {
  color: var(--im-text-muted);
  font-size: 13px;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 3px;
  align-items: center;
  min-width: 120px;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 7px;
  border-radius: var(--im-radius-xs);
  transition: background-color 0.15s ease, color 0.15s ease;
  font-size: 11.5px;
  height: 24px;
  font-weight: 500;
  white-space: nowrap;
  min-width: 50px;
  justify-content: center;
}

.edit-btn {
  color: var(--im-info);
}

.edit-btn:hover {
  background-color: var(--im-info-soft);
  color: var(--im-info);
}

.status-btn {
  color: var(--im-ok);
}

.status-btn:hover {
  background-color: var(--im-ok-soft);
  color: var(--im-ok);
}

.disable-btn {
  color: var(--im-warn);
}

.disable-btn:hover {
  background-color: var(--im-warn-soft);
  color: var(--im-warn);
}

.delete-btn {
  color: var(--im-danger);
}

.delete-btn:hover {
  background-color: var(--im-danger-soft);
  color: var(--im-danger);
}

.permission-table :deep(.ant-pagination) {
  margin: 14px 16px;
  text-align: right;
}

.permission-table :deep(.ant-pagination-item),
.permission-table :deep(.ant-pagination-prev),
.permission-table :deep(.ant-pagination-next) {
  border-radius: var(--im-radius-xs);
  border: 1px solid var(--im-border);
  margin: 0 2px;
}

.permission-table :deep(.ant-pagination-item:hover),
.permission-table :deep(.ant-pagination-prev:hover),
.permission-table :deep(.ant-pagination-next:hover) {
  border-color: var(--im-accent);
}

.permission-table :deep(.ant-pagination-item-active) {
  background: var(--im-ink-solid);
  border-color: var(--im-ink-solid);
}

.permission-table :deep(.ant-pagination-item-active a) {
  color: #ffffff;
}

.permission-table :deep(.ant-pagination-options) {
  margin-left: 14px;
}

.permission-table :deep(.ant-pagination-options-quick-jumper input),
.permission-table :deep(.ant-select-selector) {
  border-radius: var(--im-radius-xs);
  border-color: var(--im-border);
}

@media (max-width: 768px) {
  .search-form {
    padding: 12px;
  }

  .permission-table :deep(.ant-table-thead > tr > th),
  .permission-table :deep(.ant-table-tbody > tr > td) {
    font-size: 12px;
    padding: 8px 4px;
  }
}
</style>
