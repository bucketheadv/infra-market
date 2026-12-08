<template>
  <div class="interface-list">
    <!-- 您可能想要找 -->
    <a-card v-if="mostUsedInterfaces.length > 0" class="recommend-card">
      <template #title>
        <span class="recommend-title">
          <FireOutlined class="recommend-title-icon" />
          您可能想要找
        </span>
      </template>
      <div class="recommend-content">
        <div 
          v-for="item in mostUsedInterfaces" 
          :key="item.id" 
          class="recommend-item"
          @click="handleExecute(item)"
        >
          <div class="recommend-item-header">
            <a-tag :color="getMethodColor(item.method)" class="recommend-method-tag">
              {{ item.method }}
            </a-tag>
            <span class="recommend-item-name">{{ item.name }}</span>
            <a-tag
              v-if="item.environment"
              :color="item.environment === 'PRODUCTION' ? 'red' : 'blue'"
              class="recommend-env-tag"
              :class="item.environment === 'PRODUCTION' ? 'is-prod' : 'is-test'"
            >
              {{ getTagLabel(item.environment) }}
            </a-tag>
          </div>
          <div class="recommend-item-url">{{ item.url }}</div>
          <div v-if="item.description" class="recommend-item-desc">{{ item.description }}</div>
        </div>
      </div>
    </a-card>

    <a-card>
      <template #title>接口管理</template>
      <template #extra>
        <ThemeButton variant="primary" size="medium" :icon="PlusOutlined" @click="handleCreate">
          创建接口
        </ThemeButton>
      </template>
      
      <!-- 搜索表单 -->
      <a-form :model="searchForm" layout="vertical" class="search-form">
        <a-row :gutter="16">
          <a-col :xs="24" :sm="12" :md="10" :lg="10">
            <a-form-item label="接口名称">
              <a-auto-complete
                v-model:value="searchForm.name"
                :options="interfaceNameOptions"
                placeholder="请输入接口名称"
                allow-clear
                :filter-option="false"
                class="interface-name-autocomplete"
                popup-class-name="interface-name-dropdown"
                @search="handleSearchInterfaceName"
                @select="handleSelectInterfaceName"
                @change="handleNameChange"
              >
                <template #option="{ label, environment }">
                  <div class="interface-option">
                    <span class="interface-option-name">{{ label }}</span>
                    <a-tag
                      v-if="environment"
                      :color="environment === 'PRODUCTION' ? 'red' : 'blue'"
                      size="small"
                      class="interface-option-env-tag"
                    >
                      {{ environment === 'PRODUCTION' ? '正式' : '测试' }}
                    </a-tag>
                  </div>
                </template>
              </a-auto-complete>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="5" :lg="5">
            <a-form-item label="请求方法">
              <a-select
                v-model:value="searchForm.method"
                placeholder="请选择"
                allow-clear
                @change="handleConditionChange"
              >
                <a-select-option
                  v-for="method in HTTP_METHODS"
                  :key="method.value"
                  :value="method.value"
                >
                  {{ method.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="4" :lg="4">
            <a-form-item label="状态">
              <a-select
                v-model:value="searchForm.status"
                placeholder="请选择"
                allow-clear
                @change="handleConditionChange"
              >
                <a-select-option :value="1">启用</a-select-option>
                <a-select-option :value="0">禁用</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="5" :lg="5">
            <a-form-item label="环境">
              <a-select
                v-model:value="searchForm.environment"
                placeholder="请选择"
                allow-clear
                @change="handleConditionChange"
              >
                <template #suffixIcon>
                  <EnvironmentOutlined />
                </template>
                <a-select-option
                  v-for="tag in TAGS"
                  :key="tag.value"
                  :value="tag.value"
                >
                  {{ tag.label }}
                </a-select-option>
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

      <!-- 接口表格 -->
      <a-table
        :columns="columns"
        :data-source="dataSource"
        :loading="loading"
        :pagination="pagination"
        row-key="id"
        class="interface-table"
        :row-class-name="getRowClassName"
        :scroll="{ x: 1000 }"
        @change="handleTableChange"
        :locale="{
          emptyText: '暂无数据',
          filterConfirm: '确定',
          filterReset: '重置',
          filterEmptyText: '无筛选项',
          selectAll: '全选',
          selectInvert: '反选',
          sortTitle: '排序',
          expand: '展开行',
          collapse: '收起行'
        }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'method'">
            <a-tag :color="getMethodColor(record.method)">
              {{ record.method }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'environment'">
            <a-tag
              :color="record.environment === 'PRODUCTION' ? 'red' : 'blue'"
              class="env-status-tag"
            >
              {{ getTagLabel(record.environment) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="record.status === 1 ? 'green' : 'red'">
              {{ record.status === 1 ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'createTime'">
            {{ formatDateTime(record.createTime) }}
          </template>
          <template v-else-if="column.key === 'updateTime'">
            {{ formatDateTime(record.updateTime) }}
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
                class="action-btn copy-btn"
                :icon="CopyOutlined"
                @click="confirmCopy(record)"
              >
                复制
              </ThemeButton>
              <ThemeButton
                variant="ghost"
                size="small"
                class="action-btn status-btn"
                :class="{ 'disable-btn': record.status === 1 }"
                :icon="record.status === 1 ? CheckCircleOutlined : StopOutlined"
                @click="handleToggleStatus(record)"
              >
                {{ record.status === 1 ? '禁用' : '启用' }}
              </ThemeButton>
              <ThemeButton 
                variant="ghost" 
                size="small" 
                class="action-btn execute-btn"
                :icon="PlayCircleOutlined"
                @click="handleExecute(record)"
              >
                执行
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
import { ref, reactive, onMounted, nextTick, h } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { PlusOutlined, SearchOutlined, ReloadOutlined, EditOutlined, PlayCircleOutlined, DeleteOutlined, CheckCircleOutlined, StopOutlined, CopyOutlined, EnvironmentOutlined, FireOutlined } from '@ant-design/icons-vue'
import { interfaceApi, HTTP_METHODS, TAGS, type ApiInterface } from '@/api/interface'
import ThemeButton from '@/components/ThemeButton.vue'
import { showConfirm } from '@/composables/useConfirm'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const dataSource = ref<ApiInterface[]>([])
const mostUsedInterfaces = ref<ApiInterface[]>([])
const interfaceNameOptions = ref<Array<{ value: string, label: string, method: string, environment?: string, interfaceId: number }>>([])

// 搜索表单
const searchForm = reactive({
  name: '',
  method: undefined,
  status: undefined,
  environment: undefined,
  selectedId: undefined as number | undefined
})

// 分页配置
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number, range: [number, number]) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条`,
  pageSizeOptions: ['10', '20', '50', '100'],
  showSizeChange: true,
  size: 'small',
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
  }
})

// 表格列配置
const columns = [
  {
    title: 'ID',
    dataIndex: 'id',
    key: 'id',
    width: 60,
    align: 'center'
  },
  {
    title: '接口名称',
    dataIndex: 'name',
    key: 'name',
    width: 200,
    ellipsis: true
  },
  {
    title: '请求方法',
    dataIndex: 'method',
    key: 'method',
    width: 80
  },
  {
    title: '接口URL',
    dataIndex: 'url',
    key: 'url',
    width: 200,
    ellipsis: true
  },
  {
    title: '描述',
    dataIndex: 'description',
    key: 'description',
    width: 120,
    ellipsis: true
  },
  {
    title: '环境',
    dataIndex: 'environment',
    key: 'environment',
    width: 100,
    customRender: ({ record }: { record: ApiInterface }) => {
      if (!record.environment) return h('span', { style: 'color: #999;' }, '未设置')
      const tagInfo = TAGS.find(t => t.value === record.environment)
      const isProduction = record.environment === 'PRODUCTION'
      return h('a-tag', {
        color: isProduction ? 'red' : 'blue',
        class: 'env-status-tag'
      }, tagInfo?.label || record.environment)
    }
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 80,
    customRender: ({ record }: { record: ApiInterface }) => {
      return h('a-tag', {
        color: record.status === 1 ? 'green' : 'red'
      }, record.status === 1 ? '启用' : '禁用')
    }
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    key: 'createTime',
    width: 180
  },
  {
    title: '更新时间',
    dataIndex: 'updateTime',
    key: 'updateTime',
    width: 180
  },
  {
    title: '操作',
    key: 'action',
    width: 200,
    fixed: 'right'
  }
]

// 方法
const loadData = async () => {
  loading.value = true
  try {
    // 如果选择了下拉框中的接口，则根据ID精确查询
    if (searchForm.selectedId) {
      const response = await interfaceApi.getById(searchForm.selectedId)
      dataSource.value = response.data ? [response.data] : []
      pagination.total = response.data ? 1 : 0
    } else {
      // 否则按条件模糊查询
      const response = await interfaceApi.getList({
        name: searchForm.name || undefined,
        method: searchForm.method || undefined,
        status: searchForm.status,
        environment: searchForm.environment || undefined,
        page: pagination.current,
        size: pagination.pageSize
      })
      dataSource.value = response.data?.records || []
      pagination.total = response.data?.total || 0
    }
  } catch (error) {
    message.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const loadMostUsedInterfaces = async () => {
  try {
    const response = await interfaceApi.getMostUsed({
      days: 30,
      limit: 6
    })
    mostUsedInterfaces.value = response.data || []
  } catch (error) {
    // 静默失败，不影响主页面
    console.error('加载热门接口失败', error)
  }
}

const handleSearch = () => {
  // 如果有其他搜索条件，清空selectedId使用条件搜索（双重保险）
  if (searchForm.method || searchForm.status !== undefined || searchForm.environment) {
    searchForm.selectedId = undefined
  }
  pagination.current = 1
  loadData()
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.method = undefined
  searchForm.status = undefined
  searchForm.environment = undefined
  searchForm.selectedId = undefined
  handleSearch()
}

const handleTableChange = (pag: any) => {
  pagination.current = pag.current
  pagination.pageSize = pag.pageSize
  loadData()
}

const handleCreate = () => {
  router.push('/tools/interface/create')
}


const handleEdit = (record: ApiInterface) => {
  router.push(`/tools/interface/${record.id}/edit`)
}

const handleCopy = async (record: ApiInterface) => {
  try {
    await interfaceApi.copy(record.id!)
    message.success('接口复制成功')
    loadData()
  } catch (error) {
    message.error('接口复制失败')
  }
}

const handleDelete = async (record: ApiInterface) => {
  try {
    await interfaceApi.delete(record.id!)
    message.success('删除成功')
    loadData()
  } catch (error) {
    message.error('删除失败')
  }
}

const confirmCopy = async (record: ApiInterface) => {
  if (await showConfirm({ title: '确认复制接口', description: '将创建一份相同配置的接口副本。', subject: record.name, confirmText: '确认复制', kind: 'copy' })) {
    await handleCopy(record)
  }
}

const confirmDelete = async (record: ApiInterface) => {
  if (await showConfirm({ title: '确认删除接口', description: '删除后将无法恢复该接口及其配置。', subject: record.name, confirmText: '确认删除', kind: 'danger' })) {
    await handleDelete(record)
  }
}

const handleExecute = (record: ApiInterface) => {
  router.push(`/tools/interface/${record.id}/execute`)
}

const handleToggleStatus = async (record: ApiInterface) => {
  try {
    const newStatus = record.status === 1 ? 0 : 1
    await interfaceApi.updateStatus(record.id!, newStatus)
    message.success(newStatus === 1 ? '启用成功' : '禁用成功')
    loadData()
  } catch (error) {
    message.error('状态更新失败')
  }
}

const handleSearchInterfaceName = async (searchText: string) => {
  if (!searchText || searchText.trim() === '') {
    interfaceNameOptions.value = []
    // 清空选中的ID，恢复模糊搜索
    searchForm.selectedId = undefined
    return
  }
  
  try {
    const response = await interfaceApi.getList({
      name: searchText,
      page: 1,
      size: 10
    })
    interfaceNameOptions.value = response.data?.records?.map((item: ApiInterface) => {
      const envTag = item.environment === 'PRODUCTION' ? '正式' : '测试'
      // value 使用格式: "接口名称 [环境 #ID]" 确保唯一且用户友好
      const displayValue = `${item.name} [${envTag} #${item.id}]`
      return {
        value: displayValue,
        label: item.name,
        method: item.method,
        environment: item.environment,
        interfaceId: item.id!
      }
    }) || []
  } catch (error) {
    console.error('搜索接口名称失败', error)
  }
}

const handleSelectInterfaceName = async (_value: string, option: any) => {
  // 从 option 中直接获取 interfaceId
  searchForm.selectedId = option.interfaceId
  // 使用 nextTick 确保在 DOM 更新后设置显示的名称
  await nextTick()
  // 设置显示的名称（仅显示接口名称，不带环境和ID）
  searchForm.name = option.label
  // 立即触发查询
  handleSearch()
}

const handleNameChange = (value: string) => {
  // 当用户手动修改输入内容时，清空选中的ID
  if (!value) {
    searchForm.selectedId = undefined
  } else {
    // 如果值不包含方括号，说明是手动输入
    // 清空选中的ID，使用名称模糊搜索
    if (!value.includes('[')) {
      searchForm.selectedId = undefined
    }
  }
}

const handleConditionChange = () => {
  // 当用户修改其他搜索条件时，清空选中的接口ID
  // 这样就会使用条件搜索而不是ID精确查询
  if (searchForm.selectedId) {
    searchForm.selectedId = undefined
  }
}


const getMethodColor = (method: string) => {
  const colors: Record<string, string> = {
    GET: 'blue',
    POST: 'green',
    PUT: 'orange',
    DELETE: 'red',
    PATCH: 'purple',
    HEAD: 'cyan',
    OPTIONS: 'magenta'
  }
  return colors[method] || 'blue'
}

// 获取表格行样式类名
const getRowClassName = (record: ApiInterface, index: number) => {
  let className = index % 2 === 0 ? 'table-row-even' : 'table-row-odd'
  if (record.environment === 'PRODUCTION') {
    className += ' production-row'
  }
  return className
}

const formatDateTime = (dateTime: string) => {
  if (!dateTime) return ''
  // 后端返回的是 "yyyy-MM-dd HH:mm:ss" 格式的字符串，直接返回即可
  return dateTime
}

// 获取标签显示名称
const getTagLabel = (tag: string) => {
  if (!tag) return '未设置'
  const tagInfo = TAGS.find(t => t.value === tag)
  return tagInfo?.label || tag
}

// 生命周期
onMounted(() => {
  loadData()
  loadMostUsedInterfaces()
})
</script>

<style scoped>
.interface-list {
  min-height: 100%;
  background: transparent;
  padding: 0;
}

/* ===== 您可能想要找（双主题适配） ===== */
.recommend-card {
  margin-bottom: 16px;
  border-radius: var(--im-radius-lg);
  box-shadow: var(--im-shadow-sm);
  background: var(--im-bg-surface);
  border: 1px solid var(--im-border);
}

:root[data-theme='google'] .recommend-card {
  background: #F8FAFD;
  border-color: transparent;
  border-radius: 16px;
  box-shadow: none;
}

.recommend-card :deep(.ant-card-head) {
  min-height: 44px;
  padding: 0 18px;
  border-bottom: 1px solid var(--im-border);
  background: transparent;
}

:root[data-theme='google'] .recommend-card :deep(.ant-card-head) {
  min-height: 42px;
  padding: 4px 20px 0;
  border-bottom: none;
}

.recommend-card :deep(.ant-card-head-title) {
  padding: 11px 0;
}

.recommend-card :deep(.ant-card-body) {
  padding: 14px 18px 16px;
}

:root[data-theme='google'] .recommend-card :deep(.ant-card-body) {
  padding: 6px 20px 18px;
}

.recommend-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--im-font-display);
  font-weight: 700;
  font-size: 13.5px;
  letter-spacing: -0.01em;
  color: var(--im-text-primary);
}

:root[data-theme='google'] .recommend-title {
  gap: 8px;
  font-size: 15px;
  font-weight: 500;
  letter-spacing: 0;
  color: #1F1F1F;
}

.recommend-title-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: var(--im-radius-xs);
  background: var(--im-accent-soft);
  color: var(--im-accent);
  font-size: 12px;
}

:root[data-theme='google'] .recommend-title-icon {
  width: auto;
  height: auto;
  border-radius: 0;
  background: transparent;
  color: #0B57D0;
  font-size: 16px;
}

.recommend-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 12px;
}

.recommend-item {
  position: relative;
  padding: 14px 16px;
  border-radius: var(--im-radius-md);
  background: var(--im-bg-surface);
  border: 1px solid var(--im-border);
  cursor: pointer;
  transition: border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;
}

.recommend-item:hover {
  border-color: var(--im-text-primary);
  background: var(--im-bg-hover);
  box-shadow: var(--im-shadow-sm);
}

:root[data-theme='google'] .recommend-item {
  border-color: var(--im-border);
  background: var(--im-bg-surface);
}

:root[data-theme='google'] .recommend-item:hover {
  border-color: var(--im-accent);
  background: var(--im-bg-surface);
  box-shadow: 0 2px 10px rgba(11, 87, 208, 0.08);
}

.recommend-item-header {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  gap: 8px;
  min-width: 0;
}

.recommend-method-tag {
  margin-inline-end: 0 !important;
  font-family: var(--im-font-sans);
  font-size: 11px !important;
  font-weight: 600;
  letter-spacing: 0.02em;
  border-radius: var(--im-radius-xs) !important;
  padding: 1px 7px !important;
  line-height: 18px !important;
  flex-shrink: 0;
}

.recommend-item-name {
  font-family: var(--im-font-display);
  font-weight: 600;
  color: var(--im-text-primary);
  font-size: 13.5px;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recommend-env-tag {
  margin-inline-end: 0 !important;
  font-size: 11px !important;
  font-weight: 600;
  border-radius: var(--im-radius-pill) !important;
  padding: 1px 8px !important;
  line-height: 18px !important;
  flex-shrink: 0;
  border-width: 1px !important;
}

.recommend-env-tag.is-prod {
  background: var(--im-danger-soft) !important;
  border-color: transparent !important;
  color: var(--im-danger) !important;
}

.recommend-env-tag.is-test {
  background: var(--im-info-soft) !important;
  border-color: transparent !important;
  color: var(--im-info) !important;
}

:root[data-theme='swiss'] .recommend-env-tag.is-prod {
  border-color: color-mix(in srgb, var(--im-danger) 28%, transparent) !important;
}

:root[data-theme='swiss'] .recommend-env-tag.is-test {
  border-color: color-mix(in srgb, var(--im-info) 25%, transparent) !important;
}

.recommend-item-url {
  font-family: var(--im-font-sans);
  font-size: 12.5px;
  color: var(--im-text-secondary);
  margin-bottom: 4px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recommend-item-desc {
  font-size: 12px;
  color: var(--im-text-muted);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 768px) {
  .recommend-content {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* ===== 搜索表单 ===== */
.search-form {
  margin-bottom: 16px;
  padding: 16px 18px 2px;
  background: var(--im-bg-subtle);
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-md);
}

:root[data-theme='google'] .search-form {
  border-color: transparent;
}

.search-form .ant-form-item {
  margin-bottom: 14px;
}

/* ===== 表格样式（双主题对齐） ===== */
.interface-table {
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-md);
  overflow: hidden;
  box-shadow: none;
}

.interface-table :deep(.ant-table-container) {
  border-radius: var(--im-radius-md);
  overflow: hidden;
}

.interface-table :deep(.ant-table) {
  border-radius: var(--im-radius-md);
  table-layout: fixed;
  background: var(--im-bg-surface);
}

.interface-table :deep(.ant-table-thead > tr > th) {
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
}

.interface-table :deep(.ant-table-tbody > tr > td) {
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

.interface-table :deep(.ant-table-tbody > tr > td .action-buttons) {
  text-align: center;
}

/* 生产环境行标记 */
.interface-table :deep(.ant-table-tbody > tr.production-row) {
  background: var(--im-bg-surface);
}

.interface-table :deep(.ant-table-tbody > tr.production-row > td:first-child) {
  box-shadow: inset 3px 0 0 var(--im-danger);
}

.interface-table :deep(.ant-table-tbody > tr.production-row:hover > td) {
  background: color-mix(in srgb, var(--im-danger-soft) 50%, var(--im-bg-surface)) !important;
}

/* 表格内标签统一 */
.interface-table :deep(.ant-table-tbody > tr .ant-tag) {
  border-radius: var(--im-radius-xs);
  font-weight: 600;
  font-size: 11.5px;
  padding: 1px 8px;
  line-height: 19px;
}

.interface-table :deep(.ant-table-tbody > tr .ant-tag[color='blue']) {
  background: var(--im-info-soft);
  border-color: transparent;
  color: var(--im-info);
}

.interface-table :deep(.ant-table-tbody > tr .ant-tag[color='red']) {
  background: var(--im-danger-soft);
  border-color: transparent;
  color: var(--im-danger);
  box-shadow: none;
}

.interface-table :deep(.ant-table-tbody > tr:hover > td) {
  background-color: var(--im-bg-hover) !important;
}

.table-row-even {
  background-color: var(--im-bg-surface);
}

.table-row-odd {
  background-color: var(--im-bg-surface);
}

/* ===== 操作列按钮 ===== */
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

.copy-btn {
  color: var(--im-ok);
}

.copy-btn:hover {
  background-color: var(--im-ok-soft);
  color: var(--im-ok);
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

.execute-btn {
  color: var(--im-accent);
  font-weight: 600;
}

.execute-btn:hover {
  background-color: var(--im-accent-soft);
  color: var(--im-accent);
}

.delete-btn {
  color: var(--im-danger);
}

.delete-btn:hover {
  background-color: var(--im-danger-soft);
  color: var(--im-danger);
}

/* ===== 分页样式 ===== */
.interface-table :deep(.ant-pagination) {
  margin: 14px 16px;
  text-align: right;
}

.interface-table :deep(.ant-pagination-item),
.interface-table :deep(.ant-pagination-prev),
.interface-table :deep(.ant-pagination-next) {
  border-radius: var(--im-radius-xs);
  border: 1px solid var(--im-border);
  background: var(--im-bg-surface);
  transition: border-color 0.15s ease, background-color 0.15s ease;
  margin: 0 2px;
}

.interface-table :deep(.ant-pagination-item:hover),
.interface-table :deep(.ant-pagination-prev:hover),
.interface-table :deep(.ant-pagination-next:hover) {
  border-color: var(--im-accent);
}

.interface-table :deep(.ant-pagination-item-active) {
  background: var(--im-ink-solid);
  border-color: var(--im-ink-solid);
}

.interface-table :deep(.ant-pagination-item-active a) {
  color: #ffffff;
}

.interface-table :deep(.ant-pagination-options) {
  margin-left: 14px;
}

.interface-table :deep(.ant-pagination-options-quick-jumper) {
  margin-left: 8px;
}

.interface-table :deep(.ant-pagination-options-quick-jumper input),
.interface-table :deep(.ant-select-selector) {
  border-radius: var(--im-radius-xs);
  border-color: var(--im-border);
}

.interface-table :deep(.ant-pagination-options-quick-jumper input:hover),
.interface-table :deep(.ant-select:hover .ant-select-selector),
.interface-table :deep(.ant-pagination-options-quick-jumper input:focus),
.interface-table :deep(.ant-select-focused .ant-select-selector) {
  border-color: var(--im-accent);
}

/* ===== 接口名称下拉选项 ===== */
.interface-option {
  display: flex;
  align-items: center;
  padding: 4px 0;
}

.interface-option-name {
  flex: 1;
  font-size: 13px;
  color: var(--im-text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 280px;
  min-width: 0;
}

.interface-option-env-tag {
  flex-shrink: 0;
  font-size: 11px !important;
  margin-left: 8px;
}

@media (max-width: 768px) {
  .search-form {
    padding: 12px;
  }

  .search-form .ant-form-item {
    margin-bottom: 12px;
  }

  .interface-table :deep(.ant-table) {
    font-size: 12px;
  }

  .interface-table :deep(.ant-table-thead > tr > th),
  .interface-table :deep(.ant-table-tbody > tr > td) {
    font-size: 12px;
    padding: 8px 4px;
  }

  .action-btn {
    font-size: 10px;
    padding: 2px 4px;
    height: 20px;
    min-width: 40px;
  }

  .action-buttons {
    gap: 1px;
    min-width: 100px;
  }
}
</style>

<style>
/* 接口名称下拉框全局样式 */
.interface-name-dropdown {
  min-width: 400px !important;
}

.interface-name-dropdown .ant-select-item {
  padding: 8px 12px;
}

.interface-name-dropdown .interface-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
</style>
