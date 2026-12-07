<template>
  <div class="dashboard" :class="themeStore.isSwiss ? 'dashboard--swiss' : 'dashboard--google'">
    <!-- 顶部标题与动作区 -->
    <section class="dash-header">
      <div class="dash-header-left">
        <div v-if="themeStore.isSwiss" class="dash-eyebrow">01 / SYSTEM TELEMETRY &amp; ASSET INDEX</div>
        <h1 class="dash-title">
          {{ themeStore.isSwiss ? '基础设施运行总览' : '欢迎回到 INFRA MARKET' }}
        </h1>
        <p v-if="themeStore.isSwiss" class="dash-subtitle">
          实时汇聚接口资产、系统成员与 RBAC 权限治理运行状态
        </p>
        <div v-else class="google-chips">
          <button type="button" class="md-chip selected" @click="fetchDashboardData">✓ 全部资产</button>
          <button type="button" class="md-chip" @click="navigate('/tools/interface')">接口管理</button>
          <button type="button" class="md-chip" @click="navigate('/tools/image')">图片工坊</button>
          <button type="button" class="md-chip" @click="navigate('/system/permissions')">RBAC 权限</button>
        </div>
      </div>

      <div class="dash-header-actions">
        <a-button @click="fetchDashboardData" :loading="loading">
          <template #icon><ReloadOutlined /></template>
          刷新数据
        </a-button>
        <a-button @click="navigate('/tools/interface')">
          <template #icon><ApiOutlined /></template>
          接口市场
        </a-button>
        <a-button type="primary" @click="handleQuickAction('createInterface')">
          <template #icon><PlusOutlined /></template>
          新建接口
        </a-button>
      </div>
    </section>

    <!-- 四列核心 KPI 指标矩阵 -->
    <section class="kpi-strip">
      <article
        v-for="(item, index) in kpiItems"
        :key="item.key"
        class="kpi-card"
        :class="{ 'kpi-card--highlight': !themeStore.isSwiss && index === 0 }"
        @click="navigate(item.path)"
      >
        <div class="kpi-top">
          <span class="kpi-label">{{ item.label }}</span>
          <span v-if="themeStore.isSwiss" class="kpi-index">{{ item.code }}</span>
          <span v-else class="kpi-delta-pill" :class="getTrendClass(item.percent)">
            {{ formatChangePercent(item.percent) }}
          </span>
        </div>

        <div class="kpi-main">
          <span class="kpi-value">{{ item.value }}</span>
          <span v-if="themeStore.isSwiss" class="kpi-delta-pill" :class="getTrendClass(item.percent)">
            {{ formatChangePercent(item.percent) }}
          </span>
        </div>

        <div class="kpi-foot">
          <span class="kpi-hint">{{ item.hint }}</span>
          <svg
            v-if="themeStore.isSwiss"
            width="64"
            height="16"
            viewBox="0 0 64 16"
            aria-hidden="true"
          >
            <polyline
              fill="none"
              :stroke="item.stroke"
              stroke-width="1.6"
              :points="item.spark"
            />
          </svg>
        </div>
      </article>
    </section>

    <!-- 双栏主体工作区 -->
    <section class="workspace-grid">
      <!-- 左侧：近期活跃成员 + 快速工作流 -->
      <div class="workspace-left">
        <div class="panel-card">
          <div class="panel-bar">
            <div class="panel-title-wrap">
              <h2 class="panel-title">近期登录成员</h2>
              <span class="panel-tag">LAST LOGIN</span>
            </div>
            <button type="button" class="panel-link" @click="navigate('/system/users')">
              管理全部用户 →
            </button>
          </div>

          <a-spin :spinning="loading">
            <div v-if="dashboardData.recentUsers.length === 0" class="empty-state">
              暂无近期登录记录
            </div>
            <div v-else class="user-table-list">
              <div
                v-for="(item, idx) in dashboardData.recentUsers"
                :key="item.id"
                class="user-row"
              >
                <div class="user-row-left">
                  <span
                    class="user-badge"
                    :style="!themeStore.isSwiss ? { backgroundColor: googleAvatarColor(idx) } : undefined"
                  >
                    {{ (item.username?.charAt(0) || 'U').toUpperCase() }}
                  </span>
                  <div class="user-meta">
                    <div class="user-name">{{ item.username }}</div>
                    <div class="user-email">{{ item.email || '未绑定邮箱' }}</div>
                  </div>
                </div>
                <div class="user-row-right">
                  <span class="user-time">{{ item.lastLoginTime || '-' }}</span>
                  <span class="user-online">
                    <i class="online-dot"></i>
                    在线
                  </span>
                </div>
              </div>
            </div>
          </a-spin>
        </div>

        <div class="panel-card">
          <div class="panel-bar">
            <div class="panel-title-wrap">
              <h2 class="panel-title">常用操作与工具入口</h2>
              <span class="panel-tag">QUICK WORKFLOWS</span>
            </div>
          </div>
          <div class="quick-grid">
            <button type="button" class="quick-tile" @click="handleQuickAction('addUser')">
              <div class="quick-tile-top">
                <span class="quick-code">01 / USER</span>
                <UserAddOutlined class="quick-icon" />
              </div>
              <div class="quick-name">添加系统用户</div>
              <div class="quick-desc">创建账号并分配对应角色</div>
            </button>

            <button type="button" class="quick-tile" @click="handleQuickAction('createRole')">
              <div class="quick-tile-top">
                <span class="quick-code">02 / ROLE</span>
                <TeamOutlined class="quick-icon" />
              </div>
              <div class="quick-name">创建管理角色</div>
              <div class="quick-desc">定义角色与批量绑定权限节点</div>
            </button>

            <button type="button" class="quick-tile" @click="handleQuickAction('configPermission')">
              <div class="quick-tile-top">
                <span class="quick-code">03 / RBAC</span>
                <SafetyOutlined class="quick-icon" />
              </div>
              <div class="quick-name">权限树治理</div>
              <div class="quick-desc">按 模块:操作 维护菜单与按钮权限</div>
            </button>

            <button type="button" class="quick-tile" @click="navigate('/tools/image')">
              <div class="quick-tile-top">
                <span class="quick-code">04 / TOOL</span>
                <PictureOutlined class="quick-icon" />
              </div>
              <div class="quick-name">图片处理工坊</div>
              <div class="quick-desc">压缩裁剪与多格式高效转换</div>
            </button>
          </div>
        </div>
      </div>

      <!-- 右侧：系统运行内核规格与执行日志直达 -->
      <div class="workspace-right">
        <div class="panel-card">
          <div class="panel-bar">
            <div class="panel-title-wrap">
              <h2 class="panel-title">运行内核规格</h2>
              <span class="panel-tag">RUNTIME SPEC</span>
            </div>
          </div>

          <div class="spec-grid">
            <div class="spec-item">
              <span class="spec-k">系统版本</span>
              <strong class="spec-v">{{ dashboardData.systemInfo.systemVersion || '-' }}</strong>
            </div>
            <div class="spec-item">
              <span class="spec-k">Java 运行时</span>
              <strong class="spec-v">{{ dashboardData.systemInfo.javaVersion || '-' }}</strong>
            </div>
            <div class="spec-item">
              <span class="spec-k">Spring Boot</span>
              <strong class="spec-v">{{ dashboardData.systemInfo.springBootVersion || '-' }}</strong>
            </div>
            <div class="spec-item">
              <span class="spec-k">Kotlin 版本</span>
              <strong class="spec-v">{{ dashboardData.systemInfo.kotlinVersion || '-' }}</strong>
            </div>
            <div class="spec-item spec-item--full">
              <span class="spec-k">最后更新时间</span>
              <strong class="spec-v">{{ dashboardData.systemInfo.lastUpdate || '-' }}</strong>
            </div>
          </div>
        </div>

        <div class="panel-card">
          <div class="panel-bar">
            <div class="panel-title-wrap">
              <h2 class="panel-title">接口治理与审计</h2>
              <span class="panel-tag">API OPERATIONS</span>
            </div>
          </div>
          <div class="ops-list">
            <button type="button" class="ops-row" @click="navigate('/tools/interface')">
              <div>
                <div class="ops-title">接口目录与在线调试</div>
                <div class="ops-sub">共 {{ dashboardData.statistics.interfaceCount }} 个接口支持结构化参数执行</div>
              </div>
              <span class="ops-arrow">进入 →</span>
            </button>
            <button type="button" class="ops-row" @click="navigate('/tools/interface/execution/record')">
              <div>
                <div class="ops-title">接口执行记录审计</div>
                <div class="ops-sub">追溯历史请求入参、响应快照与执行耗时</div>
              </div>
              <span class="ops-arrow">查看 →</span>
            </button>
            <button type="button" class="ops-row" @click="handleQuickAction('systemSettings')">
              <div>
                <div class="ops-title">成员与权限目录</div>
                <div class="ops-sub">管理 {{ dashboardData.statistics.userCount }} 位用户与 {{ dashboardData.statistics.roleCount }} 个角色</div>
              </div>
              <span class="ops-arrow">配置 →</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  ApiOutlined,
  PictureOutlined,
  PlusOutlined,
  ReloadOutlined,
  SafetyOutlined,
  TeamOutlined,
  UserAddOutlined,
} from '@ant-design/icons-vue'
import { dashboardApi, type DashboardData } from '@/api/dashboard'
import { useThemeStore } from '@/stores/theme'

const router = useRouter()
const themeStore = useThemeStore()
const loading = ref(false)

const dashboardData = ref<DashboardData>({
  statistics: {
    userCount: 0,
    roleCount: 0,
    permissionCount: 0,
    interfaceCount: 0,
    userCountChangePercent: 0,
    roleCountChangePercent: 0,
    permissionCountChangePercent: 0,
    interfaceCountChangePercent: 0,
  },
  recentUsers: [],
  systemInfo: {
    systemVersion: '',
    javaVersion: '',
    springBootVersion: '',
    kotlinVersion: '',
    lastUpdate: '',
  },
})

const kpiItems = computed(() => [
  {
    key: 'interfaces',
    code: 'IDX-01',
    label: '接口总数',
    value: dashboardData.value.statistics.interfaceCount,
    percent: dashboardData.value.statistics.interfaceCountChangePercent,
    hint: '较昨日变化 · 点击进入接口管理',
    path: '/tools/interface',
    stroke: '#141413',
    spark: '0,14 12,11 24,12 36,6 48,8 64,3',
  },
  {
    key: 'users',
    code: 'IDX-02',
    label: '用户总数',
    value: dashboardData.value.statistics.userCount,
    percent: dashboardData.value.statistics.userCountChangePercent,
    hint: '较昨日变化 · 点击管理成员',
    path: '/system/users',
    stroke: '#0D8A5E',
    spark: '0,13 14,12 28,9 42,10 54,5 64,3',
  },
  {
    key: 'roles',
    code: 'IDX-03',
    label: '角色总数',
    value: dashboardData.value.statistics.roleCount,
    percent: dashboardData.value.statistics.roleCountChangePercent,
    hint: '较昨日变化 · 点击维护角色',
    path: '/system/roles',
    stroke: '#1D4ED8',
    spark: '0,11 16,11 32,8 48,8 64,5',
  },
  {
    key: 'permissions',
    code: 'IDX-04',
    label: '权限总数',
    value: dashboardData.value.statistics.permissionCount,
    percent: dashboardData.value.statistics.permissionCountChangePercent,
    hint: '较昨日变化 · 点击查看权限树',
    path: '/system/permissions',
    stroke: '#D9381E',
    spark: '0,12 14,10 28,11 42,6 54,7 64,4',
  },
])

const GOOGLE_AVATAR_PALETTE = ['#1A73E8', '#188038', '#EA4335', '#E37400', '#9334E6']

const googleAvatarColor = (index: number) => {
  return GOOGLE_AVATAR_PALETTE[index % GOOGLE_AVATAR_PALETTE.length]
}

const fetchDashboardData = async () => {
  try {
    loading.value = true
    const response = await dashboardApi.getDashboardData()
    dashboardData.value = response.data
  } catch (error: any) {
    message.error(error.message || '获取仪表盘数据失败')
  } finally {
    loading.value = false
  }
}

const navigate = (path: string) => {
  router.push(path)
}

const handleQuickAction = (action: string) => {
  switch (action) {
    case 'createInterface':
      router.push('/tools/interface/create')
      break
    case 'addUser':
      router.push('/system/users/create')
      break
    case 'createRole':
      router.push('/system/roles/create')
      break
    case 'configPermission':
      router.push('/system/permissions')
      break
    case 'systemSettings':
      router.push('/system/users')
      break
    default:
      message.info('功能开发中...')
  }
}

const formatChangePercent = (percent: number): string => {
  if (percent > 0) return `+${percent.toFixed(1)}%`
  if (percent < 0) return `${percent.toFixed(1)}%`
  return '0%'
}

const getTrendClass = (percent: number): string => {
  if (percent > 0) return 'positive'
  if (percent < 0) return 'negative'
  return 'neutral'
}

onMounted(() => {
  fetchDashboardData()
})
</script>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.dashboard--swiss {
  gap: 16px;
}

/* 顶部栏 */
.dash-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
}

.dashboard--swiss .dash-header {
  padding: 20px 24px;
  background: var(--im-bg-surface);
  border: 1px solid var(--im-border);
}

.dash-eyebrow {
  font-family: var(--im-font-mono);
  font-size: 10.5px;
  letter-spacing: 0.12em;
  color: var(--im-text-muted);
  margin-bottom: 4px;
}

.dash-title {
  font-size: 23px;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: var(--im-text-primary);
  margin: 0;
  line-height: 1.25;
}

.dashboard--google .dash-title {
  font-weight: 500;
  font-size: 24px;
}

.dash-subtitle {
  font-size: 12.5px;
  color: var(--im-text-secondary);
  margin-top: 4px;
}

.google-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.md-chip {
  height: 32px;
  padding: 0 14px;
  border-radius: 8px;
  border: 1px solid var(--im-border-strong);
  background: #FFFFFF;
  color: var(--im-text-secondary);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
}

.md-chip:hover {
  background: #F3F7FE;
}

.md-chip.selected {
  background: #D3E3FD;
  border-color: transparent;
  color: #041E49;
  font-weight: 600;
}

.dash-header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

/* 四列 KPI 矩阵 */
.kpi-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.dashboard--swiss .kpi-strip {
  gap: 0;
  background: var(--im-bg-surface);
  border: 1px solid var(--im-border);
}

.kpi-card {
  padding: 18px 20px;
  background: var(--im-bg-surface);
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-lg);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
  cursor: pointer;
  transition: border-color 0.16s ease, background-color 0.16s ease;
}

.dashboard--swiss .kpi-card {
  border: none;
  border-right: 1px solid var(--im-border);
  border-radius: 0;
}

.dashboard--swiss .kpi-card:last-child {
  border-right: none;
}

.dashboard--swiss .kpi-card:hover {
  background: var(--im-bg-hover);
}

.dashboard--google .kpi-card {
  background: #F8FAFD;
  border-color: #E6ECF2;
}

.dashboard--google .kpi-card--highlight {
  background: #EDF4FE;
  border-color: #D3E3FD;
}

.dashboard--google .kpi-card:hover {
  border-color: #A8C7FA;
}

.kpi-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.kpi-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--im-text-secondary);
}

.kpi-index {
  font-family: var(--im-font-mono);
  font-size: 10.5px;
  color: var(--im-text-muted);
}

.kpi-main {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}

.kpi-value {
  font-family: var(--im-font-mono);
  font-size: 30px;
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1;
  color: var(--im-text-primary);
}

.dashboard--google .kpi-value {
  font-family: inherit;
  font-weight: 500;
}

.kpi-delta-pill {
  font-family: var(--im-font-mono);
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: var(--im-radius-pill);
}

.kpi-delta-pill.positive {
  background: var(--im-ok-soft);
  color: var(--im-ok);
}

.kpi-delta-pill.negative {
  background: var(--im-danger-soft);
  color: var(--im-danger);
}

.kpi-delta-pill.neutral {
  background: var(--im-bg-subtle);
  color: var(--im-text-secondary);
}

.kpi-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.kpi-hint {
  font-size: 11.5px;
  color: var(--im-text-muted);
}

/* 主体双栏 */
.workspace-grid {
  display: grid;
  grid-template-columns: 1.45fr 1fr;
  gap: 16px;
}

.workspace-left,
.workspace-right {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.panel-card {
  background: var(--im-bg-surface);
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-lg);
  overflow: hidden;
}

.dashboard--google .panel-card {
  background: #F8FAFD;
  border-color: #E6ECF2;
}

.panel-bar {
  padding: 13px 20px;
  border-bottom: 1px solid var(--im-border);
  background: var(--im-bg-surface);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.panel-title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.panel-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--im-text-primary);
  margin: 0;
}

.panel-tag {
  font-family: var(--im-font-mono);
  font-size: 10px;
  color: var(--im-text-muted);
}

.panel-link {
  border: none;
  background: transparent;
  color: var(--im-accent);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.panel-link:hover {
  text-decoration: underline;
}

/* 近期登录成员 */
.empty-state {
  padding: 36px 20px;
  text-align: center;
  font-size: 13px;
  color: var(--im-text-muted);
  background: var(--im-bg-surface);
}

.user-table-list {
  padding: 6px 20px 10px;
  background: var(--im-bg-surface);
}

.user-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 11px 0;
  border-bottom: 1px solid var(--im-border);
}

.dashboard--swiss .user-row {
  border-bottom-style: dashed;
}

.user-row:last-child {
  border-bottom: none;
}

.user-row-left {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.user-badge {
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--im-font-mono);
  font-size: 12px;
  font-weight: 700;
  border: 1px solid var(--im-border-strong);
  background: var(--im-bg-canvas);
  color: var(--im-text-primary);
}

.dashboard--google .user-badge {
  border: none;
  border-radius: 50%;
  color: #FFFFFF;
}

.user-meta {
  min-width: 0;
}

.user-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--im-text-primary);
}

.user-email {
  font-family: var(--im-font-mono);
  font-size: 11px;
  color: var(--im-text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-row-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.user-time {
  font-family: var(--im-font-mono);
  font-size: 11px;
  color: var(--im-text-secondary);
}

.user-online {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 600;
  color: var(--im-ok);
}

.online-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--im-ok);
}

/* 常用工具四格 */
.quick-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  background: var(--im-bg-surface);
}

.dashboard--google .quick-grid {
  padding: 14px;
  gap: 12px;
  background: transparent;
}

.quick-tile {
  padding: 16px 18px;
  border: none;
  border-right: 1px solid var(--im-border);
  border-bottom: 1px solid var(--im-border);
  background: var(--im-bg-surface);
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.quick-tile:nth-child(2n) {
  border-right: none;
}

.quick-tile:nth-child(n + 3) {
  border-bottom: none;
}

.quick-tile:hover {
  background: var(--im-bg-hover);
}

.dashboard--google .quick-tile {
  border: 1px solid #E6ECF2;
  border-radius: 14px;
}

.dashboard--google .quick-tile:hover {
  border-color: #A8C7FA;
  background: #FFFFFF;
}

.quick-tile-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.quick-code {
  font-family: var(--im-font-mono);
  font-size: 10.5px;
  font-weight: 700;
  color: var(--im-accent);
}

.quick-icon {
  font-size: 15px;
  color: var(--im-text-secondary);
}

.quick-name {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--im-text-primary);
}

.quick-desc {
  font-size: 12px;
  color: var(--im-text-secondary);
}

/* 系统内核规格 */
.spec-grid {
  padding: 16px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.spec-item {
  padding: 11px 13px;
  background: var(--im-bg-surface);
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-sm);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.spec-item--full {
  grid-column: 1 / -1;
}

.spec-k {
  font-family: var(--im-font-mono);
  font-size: 10.5px;
  color: var(--im-text-muted);
}

.spec-v {
  font-family: var(--im-font-mono);
  font-size: 12.5px;
  font-weight: 700;
  color: var(--im-text-primary);
}

/* 右下接口与权限直达 */
.ops-list {
  display: flex;
  flex-direction: column;
  background: var(--im-bg-surface);
}

.ops-row {
  width: 100%;
  padding: 14px 18px;
  border: none;
  border-bottom: 1px solid var(--im-border);
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  text-align: left;
  cursor: pointer;
}

.ops-row:last-child {
  border-bottom: none;
}

.ops-row:hover {
  background: var(--im-bg-hover);
}

.ops-title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--im-text-primary);
}

.ops-sub {
  font-size: 12px;
  color: var(--im-text-muted);
  margin-top: 2px;
}

.ops-arrow {
  font-family: var(--im-font-mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--im-accent);
  white-space: nowrap;
}

@media (max-width: 1080px) {
  .kpi-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .workspace-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .kpi-strip,
  .quick-grid,
  .spec-grid {
    grid-template-columns: 1fr;
  }
}
</style>
