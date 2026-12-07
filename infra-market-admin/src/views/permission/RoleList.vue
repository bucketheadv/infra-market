<template>
  <div class="role-list">
    <a-card>
      <template #title>角色管理</template>
      <template #extra>
        <ThemeButton variant="primary" size="medium" :icon="PlusOutlined" @click="handleCreate">
          创建角色
        </ThemeButton>
      </template>
      
      <!-- 搜索表单 -->
      <a-form :model="searchForm" layout="vertical" class="search-form">
        <a-row :gutter="16">
          <a-col :xs="24" :sm="12" :md="8" :lg="6">
            <a-form-item label="角色名称">
              <a-input
                v-model:value="searchForm.name"
                placeholder="请输入角色名称"
                allow-clear
              />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="8" :lg="6">
            <a-form-item label="角色编码">
              <a-input
                v-model:value="searchForm.code"
                placeholder="请输入角色编码"
                allow-clear
              />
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
      
      <!-- 角色表格 -->
      <a-table
        :columns="columns"
        :data-source="roles"
        :loading="loading"
        :pagination="pagination"
        row-key="id"
        class="role-table"
        :row-class-name="getRowClassName"
        :scroll="{ x: 1000 }"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'active' ? 'green' : 'red'">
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
  EditOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  StopOutlined,
} from '@ant-design/icons-vue'
import { roleApi } from '@/api/role'
import ThemeButton from '@/components/ThemeButton.vue'
import { showConfirm } from '@/composables/useConfirm'
import type { Role, PageParams } from '@/types'

const router = useRouter()

const loading = ref(false)
const roles = ref<Role[]>([])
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
    title: '角色名称',
    dataIndex: 'name',
    key: 'name',
    width: 140,
    ellipsis: true,
    align: 'center',
  },
  {
    title: '角色编码',
    dataIndex: 'code',
    key: 'code',
    width: 140,
    ellipsis: true,
    align: 'center',
  },
  {
    title: '描述',
    dataIndex: 'description',
    key: 'description',
    width: 200,
    ellipsis: true,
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

// 获取角色列表
const fetchRoles = async () => {
  loading.value = true
  try {
    const params: PageParams = {
      page: pagination.current,
      size: pagination.pageSize,
      ...searchForm,
    }
    
    const response = await roleApi.getRoles(params)
    roles.value = response.data.records
    pagination.total = response.data.total
  } catch (error: any) {
    message.error(error.message || '获取角色列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.current = 1
  fetchRoles()
}

// 重置搜索
const handleReset = () => {
  searchForm.name = ''
  searchForm.code = ''
  searchForm.status = undefined
  pagination.current = 1
  fetchRoles()
}

// 表格变化
const handleTableChange = (pag: any) => {
  pagination.current = pag.current
  pagination.pageSize = pag.pageSize
  fetchRoles()
}

// 创建角色
const handleCreate = () => {
  router.push('/system/roles/create')
}

// 编辑角色
const handleEdit = (record: Role) => {
  router.push(`/system/roles/${record.id}/edit`)
}

// 切换状态
const handleToggleStatus = async (record: Role) => {
  try {
    console.log('切换状态 - 角色ID:', record.id, '角色信息:', record)
    const newStatus = record.status === 'active' ? 'inactive' : 'active'
    await roleApi.updateRoleStatus(record.id, newStatus)
    message.success('状态更新成功')
    fetchRoles()
  } catch (error: any) {
    console.error('状态更新失败:', error)
    message.error(error.message || '状态更新失败')
  }
}

// 删除角色
const handleDelete = async (record: Role) => {
  try {
    await roleApi.deleteRole(record.id)
    message.success('删除成功')
    fetchRoles()
  } catch (error: any) {
    message.error(error.message || '删除失败')
  }
}

const confirmDelete = async (record: Role) => {
  if (await showConfirm({ title: '确认删除角色', description: '删除后将无法恢复该角色及其权限配置。', subject: record.name, confirmText: '确认删除', kind: 'danger' })) {
    await handleDelete(record)
  }
}

// 获取行样式类名
const getRowClassName = (record: Role, index: number) => {
  return index % 2 === 0 ? 'table-row-even' : 'table-row-odd'
}

onMounted(() => {
  fetchRoles()
})
</script>

<style scoped>
.role-list {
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

.role-table {
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-md);
  overflow: hidden;
  box-shadow: none;
}

.role-table :deep(.ant-table-container),
.role-table :deep(.ant-table) {
  border-radius: var(--im-radius-md);
  overflow: hidden;
  table-layout: fixed;
  background: var(--im-bg-surface);
}

.role-table :deep(.ant-table-thead > tr > th) {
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

.role-table :deep(.ant-table-tbody > tr > td) {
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

.role-table :deep(.ant-table-tbody > tr:hover > td) {
  background-color: var(--im-bg-hover) !important;
}

.table-row-even,
.table-row-odd {
  background-color: var(--im-bg-surface);
}

.status-tag {
  border-radius: var(--im-radius-pill);
  font-weight: 600;
  padding: 1px 8px;
  font-size: 11.5px;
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

.role-table :deep(.ant-pagination) {
  margin: 14px 16px;
  text-align: right;
}

.role-table :deep(.ant-pagination-item),
.role-table :deep(.ant-pagination-prev),
.role-table :deep(.ant-pagination-next) {
  border-radius: var(--im-radius-xs);
  border: 1px solid var(--im-border);
  margin: 0 2px;
}

.role-table :deep(.ant-pagination-item:hover),
.role-table :deep(.ant-pagination-prev:hover),
.role-table :deep(.ant-pagination-next:hover) {
  border-color: var(--im-accent);
}

.role-table :deep(.ant-pagination-item-active) {
  background: var(--im-ink-solid);
  border-color: var(--im-ink-solid);
}

.role-table :deep(.ant-pagination-item-active a) {
  color: #ffffff;
}

.role-table :deep(.ant-pagination-options) {
  margin-left: 14px;
}

.role-table :deep(.ant-pagination-options-quick-jumper input),
.role-table :deep(.ant-select-selector) {
  border-radius: var(--im-radius-xs);
  border-color: var(--im-border);
}

@media (max-width: 768px) {
  .search-form {
    padding: 12px;
  }

  .role-table :deep(.ant-table-thead > tr > th),
  .role-table :deep(.ant-table-tbody > tr > td) {
    font-size: 12px;
    padding: 8px 4px;
  }
}
</style>
