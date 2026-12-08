<template>
  <div class="im-shell" :class="[themeStore.isSwiss ? 'im-shell--swiss' : 'im-shell--google', { 'drawer-collapsed': drawerCollapsed }]">
    <!-- ================= 方案一：瑞士精密网格顶栏 ================= -->
    <header v-if="themeStore.isSwiss" class="swiss-topbar">
      <div class="swiss-topbar-left">
        <button type="button" class="swiss-brand-square" title="返回仪表盘" @click="navigateTo('/')">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <rect x="3" y="3" width="7" height="7" />
            <rect x="14" y="3" width="7" height="7" />
            <rect x="3" y="14" width="7" height="7" />
            <path d="M14 17.5h7M17.5 14v7" stroke="#D9381E" />
          </svg>
        </button>

        <div class="swiss-brand-meta" @click="navigateTo('/')">
          <span class="swiss-brand-name">INFRA MARKET</span>
          <span class="swiss-brand-tag">SWISS GRID</span>
        </div>

        <nav class="swiss-top-nav" aria-label="主导航">
          <button
            type="button"
            class="swiss-nav-btn"
            :class="{ active: isDashboardActive }"
            @click="navigateTo('/')"
          >
            总览仪表盘
          </button>

          <template v-for="menu in validMenus" :key="menu.id">
            <a-dropdown v-if="menu.children && menu.children.length > 0" :trigger="['hover', 'click']" placement="bottomLeft">
              <button
                type="button"
                class="swiss-nav-btn"
                :class="{ active: isGroupActive(menu) }"
              >
                <span>{{ menu.name }}</span>
                <DownOutlined class="swiss-nav-caret" />
              </button>
              <template #overlay>
                <div class="swiss-dropdown-panel">
                  <button
                    v-for="child in getValidChildren(menu)"
                    :key="child.id"
                    type="button"
                    class="swiss-dropdown-item"
                    :class="{ active: isPathActive(child.path) }"
                    @click="navigateTo(child.path)"
                  >
                    <component :is="getIconComponent(child.icon)" class="dropdown-item-icon" />
                    <span>{{ child.name }}</span>
                  </button>
                </div>
              </template>
            </a-dropdown>

            <button
              v-else-if="menu.path"
              type="button"
              class="swiss-nav-btn"
              :class="{ active: isPathActive(menu.path) }"
              @click="navigateTo(menu.path)"
            >
              {{ menu.name }}
            </button>
          </template>
        </nav>
      </div>

      <div class="swiss-topbar-right">
        <button type="button" class="swiss-cmd-trigger" @click="openCommandPalette">
          <SearchOutlined />
          <span class="swiss-cmd-placeholder">搜索菜单或工具...</span>
          <kbd class="swiss-kbd">⌘ K</kbd>
        </button>

        <ThemeSelector />

        <a-dropdown placement="bottomRight" :trigger="['click']">
          <button type="button" class="swiss-user-btn">
            <span class="swiss-avatar">{{ userInitial }}</span>
            <span class="swiss-user-meta">
              <span class="swiss-user-name">{{ user?.username || 'Admin' }}</span>
              <span class="swiss-user-role">CONSOLE</span>
            </span>
          </button>
          <template #overlay>
            <div class="user-popover">
              <div class="user-popover-head">
                <div class="user-popover-name">{{ user?.username || 'Admin' }}</div>
                <div class="user-popover-sub">已认证管理员</div>
              </div>
              <button type="button" class="user-popover-item" @click="handleChangePassword">
                <KeyOutlined />
                <span>修改密码</span>
              </button>
              <button type="button" class="user-popover-item user-popover-danger" @click="handleLogout">
                <LogoutOutlined />
                <span>退出登录</span>
              </button>
            </div>
          </template>
        </a-dropdown>
      </div>
    </header>

    <!-- ================= 方案四：谷歌 Material Design 3 顶栏 ================= -->
    <header v-else class="google-topbar">
      <div class="google-topbar-left">
        <button
          type="button"
          class="google-icon-btn"
          aria-label="展开或收起导航栏"
          @click="drawerCollapsed = !drawerCollapsed"
        >
          <MenuOutlined />
        </button>

        <div class="google-brand" @click="navigateTo('/')">
          <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true">
            <rect x="2" y="2" width="11" height="11" rx="3.5" fill="#4285F4" />
            <rect x="15" y="2" width="11" height="11" rx="3.5" fill="#EA4335" />
            <rect x="2" y="15" width="11" height="11" rx="3.5" fill="#FBBC04" />
            <rect x="15" y="15" width="11" height="11" rx="5.5" fill="#34A853" />
          </svg>
          <span class="google-brand-text"><strong>INFRA</strong> MARKET</span>
        </div>
      </div>

      <button type="button" class="google-search-pill" @click="openCommandPalette">
        <span class="google-search-left">
          <SearchOutlined class="google-search-icon" />
          <span>在 INFRA MARKET 中搜索页面、接口管理或权限配置...</span>
        </span>
        <span class="google-search-kbd">⌘K</span>
      </button>

      <div class="google-topbar-right">
        <ThemeSelector />

        <a-dropdown placement="bottomRight" :trigger="['click']">
          <button type="button" class="google-icon-btn" title="快捷应用">
            <AppstoreOutlined />
          </button>
          <template #overlay>
            <div class="google-apps-panel">
              <div class="google-apps-title">快捷工作区</div>
              <div class="google-apps-grid">
                <button
                  v-for="leaf in flatLeafMenus.slice(0, 6)"
                  :key="leaf.path"
                  type="button"
                  class="google-app-tile"
                  @click="navigateTo(leaf.path)"
                >
                  <component :is="getIconComponent(leaf.icon)" class="google-app-icon" />
                  <span>{{ leaf.name }}</span>
                </button>
              </div>
            </div>
          </template>
        </a-dropdown>

        <a-dropdown placement="bottomRight" :trigger="['click']">
          <button type="button" class="google-avatar-ring" aria-label="账户菜单">
            <span class="google-avatar-inner">{{ userInitial }}</span>
          </button>
          <template #overlay>
            <div class="user-popover">
              <div class="user-popover-head">
                <div class="user-popover-name">{{ user?.username || 'Admin' }}</div>
                <div class="user-popover-sub">Google Material 3 工作区</div>
              </div>
              <button type="button" class="user-popover-item" @click="handleChangePassword">
                <KeyOutlined />
                <span>修改密码</span>
              </button>
              <button type="button" class="user-popover-item user-popover-danger" @click="handleLogout">
                <LogoutOutlined />
                <span>退出登录</span>
              </button>
            </div>
          </template>
        </a-dropdown>
      </div>
    </header>

    <!-- ================= 方案一左侧：56px 极窄图标轨 ================= -->
    <aside v-if="themeStore.isSwiss" class="swiss-rail" aria-label="快捷工具轨">
      <div class="swiss-rail-group">
        <a-tooltip placement="right" title="总览仪表盘">
          <button
            type="button"
            class="swiss-rail-btn"
            :class="{ active: isDashboardActive }"
            @click="navigateTo('/')"
          >
            <DashboardOutlined />
          </button>
        </a-tooltip>

        <a-tooltip
          v-for="leaf in flatLeafMenus"
          :key="leaf.path"
          placement="right"
          :title="leaf.name"
        >
          <button
            type="button"
            class="swiss-rail-btn"
            :class="{ active: isPathActive(leaf.path) }"
            @click="navigateTo(leaf.path)"
          >
            <component :is="getIconComponent(leaf.icon)" />
          </button>
        </a-tooltip>
      </div>

      <div class="swiss-rail-group">
        <a-tooltip placement="right" title="修改密码">
          <button
            type="button"
            class="swiss-rail-btn"
            :class="{ active: route.path === '/change-password' }"
            @click="handleChangePassword"
          >
            <KeyOutlined />
          </button>
        </a-tooltip>
      </div>
    </aside>

    <!-- ================= 方案四左侧：Google Material 3 抽屉导航 ================= -->
    <aside v-else class="google-drawer" aria-label="侧边导航">
      <div class="google-drawer-top">
        <a-dropdown
          v-if="quickCreateItems.length > 0"
          v-model:open="quickCreateOpen"
          :trigger="['click']"
          placement="bottomLeft"
        >
          <button
            type="button"
            class="google-fab"
            :title="drawerCollapsed ? '快捷新建' : undefined"
            aria-label="快捷新建"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 4h2v16h-2z" fill="#34A853" />
              <path d="M4 11h16v2H4z" fill="#EA4335" />
              <path d="M11 11h2v9h-2z" fill="#4285F4" />
              <path d="M4 11h9v2H4z" fill="#FBBC04" />
            </svg>
            <span v-if="!drawerCollapsed" class="google-fab-label">快捷新建</span>
            <DownOutlined v-if="!drawerCollapsed" class="google-fab-caret" />
          </button>
          <template #overlay>
            <div class="google-create-menu">
              <div class="google-create-menu-title">快捷新建</div>
              <button
                v-for="item in quickCreateItems"
                :key="item.path"
                type="button"
                class="google-create-item"
                @click="handleQuickCreate(item.path)"
              >
                <span class="google-create-item-icon">
                  <component :is="item.icon" />
                </span>
                <span class="google-create-item-body">
                  <span class="google-create-item-name">{{ item.name }}</span>
                  <span class="google-create-item-desc">{{ item.desc }}</span>
                </span>
              </button>
            </div>
          </template>
        </a-dropdown>

        <nav class="google-nav">
          <button
            type="button"
            class="google-nav-pill"
            :class="{ active: isDashboardActive }"
            :title="drawerCollapsed ? '工作台概览' : undefined"
            @click="navigateTo('/')"
          >
            <DashboardOutlined class="google-nav-icon" />
            <span v-if="!drawerCollapsed" class="google-nav-label">工作台概览</span>
          </button>

          <template v-for="menu in validMenus" :key="menu.id">
            <template v-if="menu.children && menu.children.length > 0">
              <div v-if="!drawerCollapsed" class="google-nav-group-title">
                {{ menu.name }}
              </div>
              <div v-else class="google-nav-divider"></div>

              <button
                v-for="child in getValidChildren(menu)"
                :key="child.id"
                type="button"
                class="google-nav-pill"
                :class="{ active: isPathActive(child.path) }"
                :title="drawerCollapsed ? child.name : undefined"
                @click="navigateTo(child.path)"
              >
                <component :is="getIconComponent(child.icon)" class="google-nav-icon" />
                <span v-if="!drawerCollapsed" class="google-nav-label">{{ child.name }}</span>
              </button>
            </template>

            <button
              v-else-if="menu.path"
              type="button"
              class="google-nav-pill"
              :class="{ active: isPathActive(menu.path) }"
              :title="drawerCollapsed ? menu.name : undefined"
              @click="navigateTo(menu.path)"
            >
              <component :is="getIconComponent(menu.icon)" class="google-nav-icon" />
              <span v-if="!drawerCollapsed" class="google-nav-label">{{ menu.name }}</span>
            </button>
          </template>
        </nav>
      </div>

      <div v-if="!drawerCollapsed" class="google-drawer-foot">
        <div class="google-foot-head">
          <CloudServerOutlined />
          <span>工作区状态</span>
        </div>
        <div class="google-foot-bar">
          <div class="google-foot-bar-fill"></div>
        </div>
        <div class="google-foot-desc">已授权 {{ flatLeafMenus.length + 1 }} 个功能模块 · Material 3</div>
      </div>
    </aside>

    <!-- ================= 主内容区域（完整保留 keep-alive 缓存机制） ================= -->
    <main class="im-main-content" :class="themeStore.isSwiss ? 'im-main--swiss' : 'im-main--google'">
      <Breadcrumb />
      <div class="im-route-viewport">
        <router-view v-slot="{ Component, route: currentRoute }">
          <keep-alive>
            <component :is="Component" v-if="currentRoute.meta.keepAlive" :key="currentRoute.fullPath" />
          </keep-alive>
          <component :is="Component" v-if="!currentRoute.meta.keepAlive" />
        </router-view>
      </div>
    </main>

    <!-- ================= 全局 ⌘K 快捷命令搜索弹窗 ================= -->
    <a-modal
      v-model:open="cmdVisible"
      :footer="null"
      :closable="false"
      width="520px"
      class="cmd-modal"
      @cancel="cmdVisible = false"
    >
      <div class="cmd-panel">
        <div class="cmd-input-row">
          <SearchOutlined class="cmd-search-icon" />
          <input
            ref="cmdInputRef"
            v-model="cmdQuery"
            type="text"
            class="cmd-input"
            placeholder="输入菜单名、路径或切换主题..."
            @keydown.enter.prevent="handleCmdEnter"
          />
          <button type="button" class="cmd-esc" @click="cmdVisible = false">ESC</button>
        </div>

        <div class="cmd-list">
          <div v-if="filteredCmdItems.length === 0" class="cmd-empty">
            未找到匹配的菜单或命令
          </div>
          <button
            v-for="item in filteredCmdItems"
            :key="item.key"
            type="button"
            class="cmd-item"
            @click="executeCmdItem(item)"
          >
            <div class="cmd-item-left">
              <component :is="item.icon" class="cmd-item-icon" />
              <div>
                <div class="cmd-item-title">{{ item.title }}</div>
                <div class="cmd-item-sub">{{ item.subtitle }}</div>
              </div>
            </div>
            <span class="cmd-item-tag">{{ item.tag }}</span>
          </button>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { useAuthStore } from '@/stores/auth'
import { useThemeStore } from '@/stores/theme'
import type { Permission } from '@/types'
import ThemeSelector from '@/components/ThemeSelector.vue'
import Breadcrumb from '@/components/Breadcrumb.vue'
import {
  ApiOutlined,
  AppstoreOutlined,
  CloudServerOutlined,
  DashboardOutlined,
  DesktopOutlined,
  DownOutlined,
  FileTextOutlined,
  FolderOutlined,
  KeyOutlined,
  LogoutOutlined,
  MenuOutlined,
  PictureOutlined,
  QuestionOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
  SettingOutlined,
  ShoppingOutlined,
  SwapOutlined,
  TeamOutlined,
  ToolOutlined,
  UserOutlined,
} from '@ant-design/icons-vue'

interface LeafMenuItem {
  id: number | string
  name: string
  path: string
  icon?: string
  groupName?: string
}

interface CommandItem {
  key: string
  title: string
  subtitle: string
  tag: string
  icon: any
  run: () => void
}

interface QuickCreateItem {
  name: string
  desc: string
  path: string
  permission: string
  icon: any
}

const QUICK_CREATE_ITEMS: QuickCreateItem[] = [
  {
    name: '新建接口',
    desc: '配置并调试 HTTP 接口',
    path: '/tools/interface/create',
    permission: 'interface:create',
    icon: ApiOutlined,
  },
  {
    name: '新建用户',
    desc: '添加平台账号并分配角色',
    path: '/system/users/create',
    permission: 'user:create',
    icon: UserOutlined,
  },
  {
    name: '新建角色',
    desc: '配置角色菜单与操作权限',
    path: '/system/roles/create',
    permission: 'role:create',
    icon: TeamOutlined,
  },
  {
    name: '新建权限',
    desc: '维护菜单路由与按钮权限点',
    path: '/system/permissions/create',
    permission: 'permission:create',
    icon: SafetyCertificateOutlined,
  },
]

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const themeStore = useThemeStore()

const drawerCollapsed = ref(false)
const quickCreateOpen = ref(false)
const cmdVisible = ref(false)
const cmdQuery = ref('')
const cmdInputRef = ref<HTMLInputElement | null>(null)

const user = computed(() => authStore.user)
const userInitial = computed(() => (user.value?.username?.charAt(0) || 'A').toUpperCase())
const validMenus = computed(() => (authStore.menus || []).filter(menu => menu && menu.name))
const isDashboardActive = computed(() => route.path === '/')
const quickCreateItems = computed(() =>
  QUICK_CREATE_ITEMS.filter(item => authStore.hasPermission(item.permission))
)

const handleQuickCreate = (path: string) => {
  quickCreateOpen.value = false
  navigateTo(path)
}

const getValidChildren = (menu: Permission): Permission[] => {
  return (menu.children || []).filter(child => Boolean(child && child.name && child.path))
}

const flatLeafMenus = computed<LeafMenuItem[]>(() => {
  const result: LeafMenuItem[] = []
  for (const menu of validMenus.value) {
    const children = getValidChildren(menu)
    if (children.length > 0) {
      for (const child of children) {
        if (child.path) {
          result.push({
            id: child.id,
            name: child.name,
            path: child.path,
            icon: child.icon || menu.icon,
            groupName: menu.name,
          })
        }
      }
    } else if (menu.path) {
      result.push({
        id: menu.id,
        name: menu.name,
        path: menu.path,
        icon: menu.icon,
      })
    }
  }
  return result
})

const iconMap: Record<string, any> = {
  SettingOutlined,
  UserOutlined,
  TeamOutlined,
  SafetyCertificateOutlined,
  CloudServerOutlined,
  DesktopOutlined,
  ApiOutlined,
  ShoppingOutlined,
  AppstoreOutlined,
  FileTextOutlined,
  FolderOutlined,
  ToolOutlined,
  PictureOutlined,
  DashboardOutlined,
}

const getIconComponent = (iconName?: string) => {
  if (!iconName) return AppstoreOutlined
  return iconMap[iconName] || QuestionOutlined
}

const isPathActive = (targetPath?: string): boolean => {
  if (!targetPath) return false
  if (route.path === targetPath) return true
  if (targetPath === '/tools/interface') {
    return route.path.startsWith('/tools/interface/') && !route.path.startsWith('/tools/interface/execution/record')
  }
  return route.path.startsWith(`${targetPath}/`)
}

const isGroupActive = (menu: Permission): boolean => {
  return getValidChildren(menu).some(child => isPathActive(child.path))
}

const navigateTo = (path?: string) => {
  if (!path || route.path === path) return
  router.push(path)
}

const handleChangePassword = () => {
  router.push('/change-password')
}

const handleLogout = async () => {
  try {
    await authStore.logout()
    message.success('退出登录成功')
    router.push('/login')
  } catch {
    message.error('退出登录失败')
  }
}

/* ⌘K 命令面板逻辑 */
const commandItems = computed<CommandItem[]>(() => {
  const items: CommandItem[] = [
    {
      key: 'nav-dashboard',
      title: '工作台仪表盘',
      subtitle: '/',
      tag: '页面',
      icon: DashboardOutlined,
      run: () => navigateTo('/'),
    },
  ]

  for (const leaf of flatLeafMenus.value) {
    items.push({
      key: `nav-${leaf.path}`,
      title: leaf.name,
      subtitle: leaf.groupName ? `${leaf.groupName} · ${leaf.path}` : leaf.path,
      tag: '菜单',
      icon: getIconComponent(leaf.icon),
      run: () => navigateTo(leaf.path),
    })
  }

  items.push(
    {
      key: 'action-toggle-theme',
      title: `切换为「${themeStore.isSwiss ? '谷歌 Material 3' : '瑞士精密网格'}」风格`,
      subtitle: '实时切换整站设计语言与导航布局',
      tag: '主题',
      icon: SwapOutlined,
      run: () => {
        themeStore.toggleTheme()
        message.success(`已切换为「${themeStore.currentThemeConfig.label}」设计风格`)
      },
    },
    {
      key: 'action-password',
      title: '修改账户密码',
      subtitle: '/change-password',
      tag: '账户',
      icon: KeyOutlined,
      run: handleChangePassword,
    }
  )

  return items
})

const filteredCmdItems = computed(() => {
  const q = cmdQuery.value.trim().toLowerCase()
  if (!q) return commandItems.value
  return commandItems.value.filter(
    item => item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q)
  )
})

const openCommandPalette = () => {
  cmdQuery.value = ''
  cmdVisible.value = true
  nextTick(() => {
    cmdInputRef.value?.focus()
  })
}

const executeCmdItem = (item: CommandItem) => {
  cmdVisible.value = false
  item.run()
}

const handleCmdEnter = () => {
  const first = filteredCmdItems.value[0]
  if (first) {
    executeCmdItem(first)
  }
}

const handleGlobalKeydown = (event: KeyboardEvent) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    openCommandPalette()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeydown)
})
</script>

<style scoped>
/* ==========================================================================
   双形态应用外壳骨架
   ========================================================================== */
.im-shell {
  min-height: 100vh;
  height: 100vh;
  overflow: hidden;
  display: grid;
  background: var(--im-bg-outer);
  color: var(--im-text-primary);
}

/* 方案一：顶栏 52px + 极窄 56px 左侧图标轨 */
.im-shell--swiss {
  grid-template-rows: 52px 1fr;
  grid-template-columns: 56px 1fr;
}

/* 方案四：谷歌 64px 应用顶栏 + 252px 左侧抽屉 + 右下纯白圆角容器 */
.im-shell--google {
  grid-template-rows: 64px 1fr;
  grid-template-columns: 252px 1fr;
  transition: grid-template-columns 0.18s ease;
}

.im-shell--google.drawer-collapsed {
  grid-template-columns: 76px 1fr;
}

/* ==========================================================================
   方案一：瑞士精密网格顶栏与左轨
   ========================================================================== */
.swiss-topbar {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-right: 18px;
  background: var(--im-bg-surface);
  border-bottom: 1px solid var(--im-border);
  z-index: 20;
}

.swiss-topbar-left {
  display: flex;
  align-items: center;
  height: 100%;
  min-width: 0;
}

.swiss-brand-square {
  width: 56px;
  height: 52px;
  border: none;
  border-right: 1px solid var(--im-border);
  background: #141413;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.swiss-brand-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 18px;
  height: 100%;
  border-right: 1px solid var(--im-border);
  cursor: pointer;
  flex-shrink: 0;
}

.swiss-brand-name {
  font-size: 13.5px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.swiss-brand-tag {
  font-family: var(--im-font-mono);
  font-size: 10px;
  padding: 2px 6px;
  border: 1px solid var(--im-border-strong);
  color: var(--im-text-secondary);
}

.swiss-top-nav {
  display: flex;
  align-items: center;
  height: 100%;
  padding-left: 6px;
  overflow-x: auto;
}

.swiss-nav-btn {
  position: relative;
  height: 100%;
  padding: 0 15px;
  border: none;
  background: transparent;
  color: var(--im-text-secondary);
  font-size: 13px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  white-space: nowrap;
}

.swiss-nav-btn:hover {
  color: var(--im-text-primary);
}

.swiss-nav-btn.active {
  color: var(--im-text-primary);
  font-weight: 700;
}

.swiss-nav-btn.active::after {
  content: '';
  position: absolute;
  left: 15px;
  right: 15px;
  bottom: 0;
  height: 2px;
  background: var(--im-accent);
}

.swiss-nav-caret {
  font-size: 10px;
  opacity: 0.7;
}

.swiss-dropdown-panel {
  min-width: 176px;
  background: #FFFFFF;
  border: 1px solid var(--im-border-strong);
  border-radius: 2px;
  padding: 4px;
  box-shadow: 0 8px 24px rgba(20, 20, 19, 0.1);
}

.swiss-dropdown-item {
  width: 100%;
  padding: 8px 10px;
  border: none;
  background: transparent;
  color: var(--im-text-secondary);
  font-size: 12.5px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  text-align: left;
}

.swiss-dropdown-item:hover {
  background: var(--im-bg-canvas);
  color: var(--im-text-primary);
}

.swiss-dropdown-item.active {
  background: var(--im-accent-soft);
  color: var(--im-accent);
  font-weight: 700;
}

.swiss-topbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.swiss-cmd-trigger {
  height: 32px;
  padding: 0 10px;
  min-width: 210px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border: 1px solid var(--im-border);
  background: var(--im-bg-canvas);
  color: var(--im-text-muted);
  font-size: 12px;
  cursor: pointer;
}

.swiss-cmd-trigger:hover {
  border-color: var(--im-border-strong);
  color: var(--im-text-primary);
}

.swiss-cmd-placeholder {
  flex: 1;
  text-align: left;
}

.swiss-kbd {
  font-family: var(--im-font-mono);
  font-size: 10px;
  padding: 1px 5px;
  background: #FFFFFF;
  border: 1px solid var(--im-border);
  color: var(--im-text-secondary);
}

.swiss-user-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 0 0 12px;
  border: none;
  border-left: 1px solid var(--im-border);
  background: transparent;
  cursor: pointer;
  text-align: left;
}

.swiss-avatar {
  width: 28px;
  height: 28px;
  background: #141413;
  color: #FFFFFF;
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.swiss-user-meta {
  display: flex;
  flex-direction: column;
}

.swiss-user-name {
  font-size: 12px;
  font-weight: 600;
  color: var(--im-text-primary);
  line-height: 1.15;
}

.swiss-user-role {
  font-family: var(--im-font-mono);
  font-size: 9.5px;
  color: var(--im-text-muted);
}

/* 左侧极窄工具轨 */
.swiss-rail {
  background: var(--im-bg-surface);
  border-right: 1px solid var(--im-border);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  overflow-y: auto;
}

.swiss-rail-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.swiss-rail-btn {
  width: 36px;
  height: 36px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--im-text-secondary);
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
}

.swiss-rail-btn:hover {
  background: var(--im-bg-subtle);
  color: var(--im-text-primary);
}

.swiss-rail-btn.active {
  background: var(--im-bg-subtle);
  border-color: var(--im-border);
  color: var(--im-text-primary);
}

.swiss-rail-btn.active::before {
  content: '';
  position: absolute;
  left: -10px;
  top: 7px;
  bottom: 7px;
  width: 2px;
  background: var(--im-accent);
}

/* ==========================================================================
   方案四：谷歌 Material Design 3 顶栏与抽屉
   ========================================================================== */
.google-topbar {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px 0 14px;
  gap: 16px;
  background: var(--im-bg-outer);
}

.google-topbar-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 220px;
}

.google-icon-btn {
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--im-text-secondary);
  font-size: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.google-icon-btn:hover {
  background: rgba(68, 71, 70, 0.08);
}

.google-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.google-brand-text {
  font-size: 20px;
  font-weight: 500;
  color: var(--im-text-secondary);
  letter-spacing: -0.02em;
}

.google-brand-text strong {
  color: var(--im-text-primary);
  font-weight: 600;
}

.google-search-pill {
  flex: 1;
  max-width: 600px;
  height: 44px;
  padding: 0 18px;
  border: none;
  border-radius: 999px;
  background: #E9EEF6;
  color: var(--im-text-secondary);
  font-size: 13.5px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  transition: background-color 0.15s ease, box-shadow 0.15s ease;
}

.google-search-pill:hover {
  background: #E2E9F4;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.google-search-left {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.google-search-icon {
  font-size: 16px;
}

.google-search-kbd {
  font-family: var(--im-font-mono);
  font-size: 11px;
  color: var(--im-text-muted);
}

.google-topbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.google-avatar-ring {
  width: 36px;
  height: 36px;
  padding: 2px;
  border: none;
  border-radius: 50%;
  background: conic-gradient(#EA4335 0deg 90deg, #4285F4 90deg 180deg, #34A853 180deg 270deg, #FBBC04 270deg 360deg);
  cursor: pointer;
}

.google-avatar-inner {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: #0B57D0;
  color: #FFFFFF;
  border: 2px solid #FFFFFF;
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

.google-drawer {
  padding: 4px 14px 16px 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow-y: auto;
  background: var(--im-bg-outer);
}

.google-fab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 48px;
  padding: 0 16px 0 14px;
  margin: 2px 0 14px 2px;
  border: 1px solid #E3E7EE;
  border-radius: 16px;
  background: #FFFFFF;
  color: #1F1F1F;
  font-size: 14px;
  font-weight: 500;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08), 0 3px 8px rgba(15, 23, 42, 0.06);
  cursor: pointer;
  transition: box-shadow 0.16s ease, background-color 0.16s ease, border-color 0.16s ease;
}

.google-fab-label {
  white-space: nowrap;
}

.google-fab-caret {
  font-size: 11px;
  color: var(--im-text-muted);
  margin-left: 2px;
}

.drawer-collapsed .google-fab {
  width: 48px;
  padding: 0;
}

.google-fab:hover {
  background: #EDF4FE;
  border-color: #C2D7FA;
  box-shadow: 0 3px 10px rgba(11, 87, 208, 0.14);
}

.google-create-menu {
  width: 244px;
  padding: 8px;
  background: #FFFFFF;
  border: 1px solid #E1E3E1;
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.google-create-menu-title {
  padding: 4px 10px 6px;
  font-size: 11px;
  font-weight: 600;
  color: var(--im-text-muted);
  letter-spacing: 0.02em;
}

.google-create-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border: none;
  border-radius: 12px;
  background: transparent;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.14s ease;
}

.google-create-item:hover {
  background: #F0F4F9;
}

.google-create-item-icon {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: 10px;
  background: #F4F7FC;
  color: #444746;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.google-create-item:hover .google-create-item-icon {
  background: #E8F0FE;
  color: #0B57D0;
}

.google-create-item-body {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.google-create-item-name {
  font-size: 13.5px;
  font-weight: 500;
  color: #1F1F1F;
  line-height: 1.3;
}

.google-create-item-desc {
  font-size: 11.5px;
  color: var(--im-text-muted);
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.google-nav {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.google-nav-group-title {
  padding: 12px 16px 4px;
  font-size: 11px;
  font-weight: 600;
  color: var(--im-text-muted);
  letter-spacing: 0.03em;
}

.google-nav-divider {
  height: 1px;
  background: var(--im-border);
  margin: 8px 10px;
}

.google-nav-pill {
  height: 40px;
  padding: 0 16px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--im-text-secondary);
  font-size: 13.5px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 13px;
  cursor: pointer;
  text-align: left;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.drawer-collapsed .google-nav-pill {
  justify-content: center;
  padding: 0;
}

.google-nav-pill:hover {
  background: rgba(68, 71, 70, 0.08);
}

.google-nav-pill.active {
  background: #C2E7FF;
  color: #001D35;
  font-weight: 600;
}

.google-nav-icon {
  font-size: 16px;
  flex-shrink: 0;
}

.google-nav-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.google-drawer-foot {
  padding: 14px 12px 4px;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.google-foot-head {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  font-weight: 500;
  color: var(--im-text-secondary);
}

.google-foot-bar {
  height: 5px;
  border-radius: 999px;
  background: #DDE3EA;
  overflow: hidden;
}

.google-foot-bar-fill {
  width: 48%;
  height: 100%;
  border-radius: 999px;
  background: #0B57D0;
}

.google-foot-desc {
  font-size: 11px;
  color: var(--im-text-muted);
}

.google-apps-panel {
  width: 260px;
  background: #FFFFFF;
  border: 1px solid #E1E3E1;
  border-radius: 20px;
  padding: 14px;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.14);
}

.google-apps-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--im-text-muted);
  margin-bottom: 10px;
  padding: 0 4px;
}

.google-apps-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.google-app-tile {
  padding: 10px 6px;
  border: none;
  border-radius: 14px;
  background: #F8FAFD;
  color: var(--im-text-primary);
  font-size: 11.5px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

.google-app-tile:hover {
  background: #E8F0FE;
  color: #0B57D0;
}

.google-app-icon {
  font-size: 18px;
}

/* ==========================================================================
   主内容视口（两套主题截然不同的容器语言）
   ========================================================================== */
.im-main-content {
  min-width: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.im-main--swiss {
  background: var(--im-bg-canvas);
}

.im-main--swiss .im-route-viewport {
  flex: 1;
  padding: 20px 24px 28px;
}

.im-main--google {
  background: #FFFFFF;
  border-radius: 24px;
  margin: 0 16px 16px 0;
  padding: 20px 26px 26px;
}

.im-main--google .im-route-viewport {
  flex: 1;
}

/* ==========================================================================
   用户弹出菜单 & ⌘K 命令面板
   ========================================================================== */
.user-popover {
  width: 210px;
  background: var(--im-bg-surface);
  border: 1px solid var(--im-border-strong);
  border-radius: var(--im-radius-md);
  box-shadow: var(--im-shadow-md);
  overflow: hidden;
}

.user-popover-head {
  padding: 12px 14px;
  border-bottom: 1px solid var(--im-border);
  background: var(--im-bg-subtle);
}

.user-popover-name {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--im-text-primary);
}

.user-popover-sub {
  font-size: 11.5px;
  color: var(--im-text-muted);
  margin-top: 2px;
}

.user-popover-item {
  width: 100%;
  padding: 10px 14px;
  border: none;
  background: transparent;
  color: var(--im-text-primary);
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 9px;
  cursor: pointer;
  text-align: left;
}

.user-popover-item:hover {
  background: var(--im-bg-hover);
}

.user-popover-danger {
  color: var(--im-danger);
  border-top: 1px solid var(--im-border);
}

.cmd-panel {
  display: flex;
  flex-direction: column;
}

.cmd-input-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--im-border);
}

.cmd-search-icon {
  color: var(--im-text-muted);
  font-size: 16px;
}

.cmd-input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  color: var(--im-text-primary);
  font-size: 14px;
}

.cmd-esc {
  padding: 2px 7px;
  border: 1px solid var(--im-border-strong);
  border-radius: var(--im-radius-xs);
  background: var(--im-bg-subtle);
  color: var(--im-text-secondary);
  font-family: var(--im-font-mono);
  font-size: 11px;
  cursor: pointer;
}

.cmd-list {
  margin-top: 10px;
  max-height: 320px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.cmd-empty {
  padding: 24px 0;
  text-align: center;
  color: var(--im-text-muted);
  font-size: 13px;
}

.cmd-item {
  width: 100%;
  padding: 9px 12px;
  border: 1px solid transparent;
  border-radius: var(--im-radius-sm);
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  text-align: left;
}

.cmd-item:hover {
  background: var(--im-bg-subtle);
  border-color: var(--im-border);
}

.cmd-item-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.cmd-item-icon {
  font-size: 15px;
  color: var(--im-accent);
}

.cmd-item-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--im-text-primary);
}

.cmd-item-sub {
  font-family: var(--im-font-mono);
  font-size: 11px;
  color: var(--im-text-muted);
}

.cmd-item-tag {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: var(--im-radius-pill);
  background: var(--im-bg-subtle);
  color: var(--im-text-secondary);
}

@media (max-width: 960px) {
  .swiss-cmd-trigger,
  .swiss-brand-tag,
  .google-search-pill {
    display: none;
  }

  .im-shell--google {
    grid-template-columns: 76px 1fr;
  }

  .im-main--google {
    margin: 0 8px 8px 0;
    border-radius: 16px;
    padding: 14px;
  }
}
</style>
