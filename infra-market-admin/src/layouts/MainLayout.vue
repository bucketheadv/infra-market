<template>
  <a-layout class="main-layout">
    <a-layout-header class="header">
      <div class="logo">
        <div class="logo-mark" aria-hidden="true">
          <span></span><span></span><span></span><span></span>
        </div>
        <div class="logo-text">
          <span class="logo-title">运营控制台</span>
          <span class="logo-subtitle">Infra Console</span>
        </div>
      </div>
      <div class="header-right">
        <ThemeSelector />
        <a-dropdown>
          <a class="user-dropdown">
            <div class="user-info">
              <a-avatar class="user-avatar">
                {{ user?.username?.charAt(0)?.toUpperCase() }}
              </a-avatar>
              <div class="user-details">
                <span class="username">{{ user?.username }}</span>
                <span class="user-role">管理员</span>
              </div>
            </div>
            <DownOutlined class="dropdown-icon" />
          </a>
          <template #overlay>
            <a-menu class="user-menu">
              <div class="menu-header">
                <div class="menu-avatar-wrapper">
                  <a-avatar class="menu-avatar">
                    {{ user?.username?.charAt(0)?.toUpperCase() }}
                  </a-avatar>
                  <div class="online-indicator"></div>
                </div>
                <div class="menu-user-info">
                  <div class="menu-username">{{ user?.username }}</div>
                  <div class="menu-role">管理员</div>
                  <div class="menu-status">在线</div>
                </div>
              </div>
              <div class="menu-divider"></div>
              <div @click="handleChangePassword" class="custom-menu-item">
                <div class="menu-action-icon">
                  <KeyOutlined />
                </div>
                <div class="menu-action-copy">
                  <div class="menu-action-title">修改密码</div>
                  <div class="menu-action-desc">更新您的账户密码</div>
                </div>
              </div>
              <div class="menu-divider"></div>
              <div @click="handleLogout" class="custom-menu-item custom-menu-item-danger">
                <div class="menu-action-icon">
                  <LogoutOutlined />
                </div>
                <div class="menu-action-copy">
                  <div class="menu-action-title">退出登录</div>
                  <div class="menu-action-desc">安全退出系统</div>
                </div>
              </div>
            </a-menu>
          </template>
        </a-dropdown>
      </div>
    </a-layout-header>
    
    <a-layout>
      <a-layout-sider width="200" class="sider">
        <a-menu
          class="navigation-menu"
          mode="inline"
          :selectedKeys="selectedKeys"
          :openKeys="openKeys"
          @click="handleMenuClick"
          @openChange="handleOpenChange"
        >

          <!-- 仪表盘 -->
          <a-menu-item key="dashboard">
            <DashboardOutlined />
            <span>仪表盘</span>
          </a-menu-item>
          
          
          
          <!-- 动态菜单 -->
          <template v-for="menu in validMenus" :key="menu.id">
            <a-sub-menu v-if="menu.children && menu.children.length > 0" :key="`submenu-${menu.id}`">
              <template #title>
                <component :is="getIconComponent(menu.icon)" v-if="menu.icon" />
                <span>{{ menu.name }}</span>
              </template>
              <template v-for="child in menu.children" :key="child.id">
                <a-menu-item 
                  v-if="child && child.path && child.name"
                  :key="child.id.toString()"
                >
                  <component :is="getIconComponent(child.icon)" v-if="child.icon" />
                  <span>{{ child.name }}</span>
                </a-menu-item>
              </template>
            </a-sub-menu>
            <a-menu-item v-else :key="`item-${menu.id}`">
              <component :is="getIconComponent(menu.icon)" v-if="menu.icon" />
              <span>{{ menu.name }}</span>
            </a-menu-item>
          </template>
        </a-menu>
      </a-layout-sider>
      
      <a-layout-content class="main-content">
        <Breadcrumb />
        <router-view v-slot="{ Component, route }">
          <!-- 列表页保留在内存中，返回时不重复挂载和请求数据。编辑页不缓存，避免保留过期表单。 -->
          <keep-alive>
            <component :is="Component" v-if="route.meta.keepAlive" :key="route.fullPath" />
          </keep-alive>
          <component :is="Component" v-if="!route.meta.keepAlive" />
        </router-view>
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { message } from 'ant-design-vue'
import ThemeSelector from '@/components/ThemeSelector.vue'
import Breadcrumb from '@/components/Breadcrumb.vue'
import {
  DashboardOutlined,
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
  LogoutOutlined,
  QuestionOutlined,
  KeyOutlined,
  DownOutlined,
  ToolOutlined,
  PictureOutlined,
} from '@ant-design/icons-vue'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const user = computed(() => authStore.user)
const userMenus = computed(() => authStore.menus)
const selectedKeys = ref<string[]>([])
const openKeys = ref<string[]>([])
const isUpdatingFromRoute = ref(false)

// 初始化默认展开的菜单
const initializeDefaultOpenKeys = () => {
  const defaultOpenKeys: string[] = []
  
  // 遍历菜单，找到有子菜单的顶级菜单，默认展开
  for (const menu of validMenus.value) {
    if (menu.children && menu.children.length > 0) {
      defaultOpenKeys.push(`submenu-${menu.id}`)
    }
  }
  
  openKeys.value = defaultOpenKeys
}

// 过滤有效的菜单项
const validMenus = computed(() => {
  return userMenus.value.filter(menu => menu && menu.name)
})

// 权限检查（暂时保留，可能后续会用到）
// const hasPermission = (permission: string) => {
//   return authStore.hasPermission(permission)
// }

// 获取图标组件
const getIconComponent = (iconName: string) => {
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
  }
  return iconMap[iconName] || QuestionOutlined
}

  // 更新菜单状态的函数
  const updateMenuState = (path: string) => {
    isUpdatingFromRoute.value = true
    
    // 特殊处理仪表盘
    if (path === '/') {
      selectedKeys.value = ['dashboard']
      // 保持现有的展开状态，不清空
      isUpdatingFromRoute.value = false
      return
    }
    
    // 根据路径找到对应的菜单ID和父菜单ID
    const findMenuInfoByPath = (menus: any[], targetPath: string): { menuId: string | null, parentId: string | null } => {
      for (const menu of menus) {
        if (menu.path === targetPath) {
          return { menuId: menu.id.toString(), parentId: null }
        }
        if (menu.children) {
          for (const child of menu.children) {
            if (child.path === targetPath) {
              return { menuId: child.id.toString(), parentId: menu.id.toString() }
            }
          }
        }
      }
      return { menuId: null, parentId: null }
    }
    
          // 特殊处理编辑页面：根据路径前缀找到对应的列表页面
      const findMenuInfoByPathPrefix = (menus: any[], targetPath: string): { menuId: string | null, parentId: string | null } => {
        // 处理编辑页面的路径模式
        const editPatterns = [
          { prefix: '/system/users/', listPath: '/system/users' },
          { prefix: '/system/roles/', listPath: '/system/roles' },
          { prefix: '/system/permissions/', listPath: '/system/permissions' },
          { prefix: '/tools/interface/', listPath: '/tools/interface' },
          { prefix: '/tools/interface/execution/record', listPath: '/tools/interface/execution/record' }
        ]
      
      for (const pattern of editPatterns) {
        if (targetPath.startsWith(pattern.prefix)) {
          // 找到对应的列表页面路径
          return findMenuInfoByPath(menus, pattern.listPath)
        }
      }
      
      return { menuId: null, parentId: null }
    }
    
    // 先尝试精确匹配，再尝试前缀匹配
    let { menuId, parentId } = findMenuInfoByPath(validMenus.value, path)
    
    // 如果精确匹配失败，尝试前缀匹配（用于编辑页面）
    if (!menuId) {
      const prefixResult = findMenuInfoByPathPrefix(validMenus.value, path)
      menuId = prefixResult.menuId
      parentId = prefixResult.parentId
    }
    
    selectedKeys.value = menuId ? [menuId.toString()] : []
    
    // 设置展开的菜单状态
    if (parentId) {
      // 如果是子菜单，确保父菜单展开
      const currentOpenKeys = new Set(openKeys.value)
      currentOpenKeys.add(parentId.toString())
      openKeys.value = Array.from(currentOpenKeys)
    }
    // 如果是顶级菜单，保持现有的展开状态
    
    isUpdatingFromRoute.value = false
  }

// 监听路由变化，更新选中的菜单项
watch(
  () => route.path,
  (path) => {
    updateMenuState(path)
  },
  { immediate: true }
)

// 监听菜单数据变化，确保数据加载后更新状态
watch(
  () => validMenus.value,
  (newMenus, oldMenus) => {
    // 只在菜单数据从空变为有数据时更新状态
    if (newMenus.length > 0 && (!oldMenus || oldMenus.length === 0)) {
      // 初始化默认展开的菜单
      initializeDefaultOpenKeys()
      // 更新当前路由对应的菜单状态
      updateMenuState(route.path)
    }
  },
  { immediate: true }
)

  // 菜单点击处理
  const handleMenuClick = ({ key }: { key: string }) => {
    // 特殊处理仪表盘
    if (key === 'dashboard') {
      router.push('/')
      return
    }
    
    // 根据菜单ID找到对应的路径
    const findPathById = (menus: any[], targetId: string): string | null => {
      for (const menu of menus) {
        if (menu.id == targetId) {
          return menu.path
        }
        if (menu.children) {
          for (const child of menu.children) {
            if (child.id == targetId) {
              return child.path
            }
          }
        }
      }
      return null
    }
    
    const path = findPathById(validMenus.value, key)
    if (path) {
      router.push(path)
    }
  }

// 菜单展开/收起处理
const handleOpenChange = (keys: string[]) => {
  // 只在用户手动操作时更新，忽略程序自动设置
  if (!isUpdatingFromRoute.value) {
    openKeys.value = keys
  }
}

// 修改密码
const handleChangePassword = () => {
  router.push('/change-password')
}

// 退出登录
const handleLogout = async () => {
  try {
    await authStore.logout()
    message.success('退出登录成功')
    router.push('/login')
  } catch (error) {
    message.error('退出登录失败')
  }
}
</script>

<style scoped>
.main-layout {
  height: 100vh;
  overflow: hidden;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  padding: 0 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  flex-shrink: 0;
  position: relative;
  z-index: 1000;
  font-family: 'Inter', 'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;
}

.header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(102, 126, 234, 0.2), transparent);
}

.logo {
  display: flex;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s ease;
  padding: 8px 0;
  background: transparent;
  border: none;
  box-shadow: none;
  position: relative;
}



.logo:hover {
  transform: translateY(-1px);
}

.logo-icon {
  width: 36px;
  height: 36px;
  margin-right: 12px;
  flex-shrink: 0;
  transition: all 0.3s ease;
}

.logo:hover .logo-icon {
  transform: scale(1.05);
}

.logo-icon svg {
  transition: all 0.3s ease;
  filter: drop-shadow(0 2px 4px var(--shadow-color, rgba(24, 144, 255, 0.2)));
}

.logo:hover .logo-icon svg {
  filter: brightness(1.1) drop-shadow(0 4px 8px var(--shadow-color, rgba(24, 144, 255, 0.3)));
  transform: scale(1.05);
}

.logo-text {
  display: flex;
  flex-direction: column;
}

.logo-title {
  font-size: 20px;
  font-weight: 300;
  font-family: 'Inter', 'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  color: var(--primary-color, #0f172a);
  line-height: 1.1;
  letter-spacing: -0.025em;
  margin-bottom: 3px;
  transition: color 0.3s ease;
}

.logo-subtitle {
  font-size: 11px;
  font-weight: 300;
  font-family: 'Inter', 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  color: var(--secondary-color, #475569);
  line-height: 1.2;
  letter-spacing: 0.02em;
  transition: color 0.3s ease;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-dropdown {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 8px;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  min-width: 140px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  position: relative;
  overflow: hidden;
}

.user-dropdown::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.user-dropdown:hover {
  background: rgba(255, 255, 255, 0.95);
  border-color: var(--primary-color, rgba(24, 144, 255, 0.3));
  box-shadow: 0 4px 12px var(--shadow-color, rgba(24, 144, 255, 0.15));
}

.user-dropdown:hover::before {
  opacity: 1;
}

.user-info {
  display: flex;
  align-items: center;
  flex: 1;
  position: relative;
  z-index: 1;
}

.user-avatar {
  background: linear-gradient(135deg, var(--primary-color, #1890ff) 0%, var(--secondary-color, #40a9ff) 100%);
  color: white;
  font-weight: bold;
  margin-right: 8px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px var(--shadow-color, rgba(24, 144, 255, 0.2));
  width: 32px;
  height: 32px;
  font-size: 14px;
}

.user-dropdown:hover .user-avatar {
  background: linear-gradient(135deg, #096dd9 0%, var(--primary-color, #1890ff) 100%);
  border-color: rgba(255, 255, 255, 0.5);
  box-shadow: 0 4px 12px var(--shadow-color, rgba(24, 144, 255, 0.3));
}

.user-details {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.username {
  color: #333333;
  font-weight: 600;
  font-size: 13px;
  line-height: 1.2;
  transition: all 0.3s ease;
  margin-bottom: 1px;
}

.user-role {
  color: #666666;
  font-size: 11px;
  line-height: 1.2;
  font-weight: 500;
  transition: all 0.3s ease;
}

.user-dropdown:hover .username {
  color: var(--primary-color, #1890ff);
}

.user-dropdown:hover .user-role {
  color: var(--secondary-color, #40a9ff);
}

.dropdown-icon {
  color: #666666;
  font-size: 10px;
  transition: all 0.3s ease;
  margin-left: 6px;
  position: relative;
  z-index: 1;
}

.user-dropdown:hover .dropdown-icon {
  transform: rotate(180deg);
  color: var(--primary-color, #1890ff);
}

/* 用户菜单美化 */
.user-menu {
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.06);
  border: none;
  padding: 3px;
  background: #ffffff;
  overflow: hidden;
  min-width: 220px;
  max-width: 240px;
  backdrop-filter: blur(20px);
}

.menu-header {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background: linear-gradient(135deg, var(--primary-color, #1890ff) 0%, var(--secondary-color, #40a9ff) 100%);
  border-radius: 8px;
  margin: 6px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 2px 8px var(--shadow-color, rgba(24, 144, 255, 0.25));
}

.menu-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="rgba(255,255,255,0.1)"/><circle cx="75" cy="75" r="1" fill="rgba(255,255,255,0.1)"/><circle cx="50" cy="10" r="0.5" fill="rgba(255,255,255,0.1)"/><circle cx="10" cy="60" r="0.5" fill="rgba(255,255,255,0.1)"/><circle cx="90" cy="40" r="0.5" fill="rgba(255,255,255,0.1)"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
  opacity: 0.2;
  border-radius: 8px 8px 0 0;
}

.menu-avatar-wrapper {
  position: relative;
  margin-right: 10px;
}

.menu-avatar {
  background: rgba(255, 255, 255, 0.25);
  color: white;
  font-weight: 700;
  border: 2px solid rgba(255, 255, 255, 0.4);
  backdrop-filter: blur(10px);
  position: relative;
  z-index: 1;
  width: 32px;
  height: 32px;
  font-size: 12px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15);
}

.online-indicator {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 6px;
  height: 6px;
  background: #52c41a;
  border: 1px solid white;
  border-radius: 50%;
  z-index: 2;
}

.menu-user-info {
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 1;
}

.menu-username {
  color: white;
  font-weight: 700;
  font-size: 13px;
  line-height: 1.2;
  margin-bottom: 2px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  letter-spacing: 0.2px;
}

.menu-role {
  color: rgba(255, 255, 255, 0.95);
  font-size: 11px;
  line-height: 1.2;
  font-weight: 500;
  margin-bottom: 1px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.menu-status {
  color: rgba(255, 255, 255, 0.85);
  font-size: 10px;
  line-height: 1.1;
  font-weight: 400;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

/* 强制覆盖 Ant Design 菜单项样式 */
.user-menu :deep(.ant-menu-item.menu-item-change-password),
.user-menu :deep(.ant-menu-item.menu-item-logout) {
  display: flex !important;
  align-items: center !important;
  padding: 12px 16px !important;
  margin: 0 !important;
  border-radius: 0 !important;
  transition: all 0.3s ease !important;
  color: #333 !important;
  border-bottom: 1px solid #f5f5f5 !important;
  height: auto !important;
  line-height: normal !important;
  width: 100% !important;
  justify-content: flex-start !important;
  box-sizing: border-box !important;
}

.user-menu :deep(.ant-menu-item) {
  display: flex !important;
  align-items: center !important;
  padding: 12px 16px !important;
  margin: 0 !important;
  border-radius: 0 !important;
  transition: all 0.3s ease !important;
  color: #333 !important;
  border-bottom: 1px solid #f5f5f5 !important;
  height: auto !important;
  line-height: normal !important;
  width: 100% !important;
  justify-content: flex-start !important;
}

.user-menu :deep(.ant-menu-item:last-child) {
  border-bottom: none;
}

.user-menu :deep(.ant-menu-item:hover) {
  background: #f8f9fa;
  color: #1890ff;
  transform: translateX(4px);
}

.user-menu :deep(.ant-menu-item .anticon) {
  font-size: 14px;
  color: inherit;
  margin-right: 0 !important;
  margin-left: 0 !important;
}

.user-menu :deep(.ant-menu-item) > * {
  margin-right: 0 !important;
  margin-left: 0 !important;
}

.user-menu :deep(.ant-menu-item) .menu-item-icon + .menu-item-content {
  flex: 1 !important;
  display: flex !important;
  flex-direction: column !important;
}

.user-menu :deep(.ant-menu-item-content) {
  width: 100% !important;
  flex: 1 !important;
}

.user-menu :deep(.ant-menu-divider) {
  margin: 0;
  border-color: #f0f0f0;
}

/* 自定义菜单项样式 */
.custom-menu-item:hover {
  background: rgba(0, 0, 0, 0.04) !important;
}

.custom-menu-item:active {
  background: rgba(0, 0, 0, 0.08) !important;
}

.menu-item-change-password, .menu-item-logout {
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 8px;
  transition: all 0.3s ease;
  background: linear-gradient(135deg, #f0f0f0, #ffffff);
}

.menu-item-change-password:hover, .menu-item-logout:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.user-menu .menu-item-icon {
  width: 36px !important;
  height: 36px !important;
  border-radius: 50% !important;
  background: rgba(24, 144, 255, 0.1) !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  margin-right: 16px !important;
  flex-shrink: 0 !important;
}

/* 强制菜单项内容布局 */
.user-menu :deep(.menu-item-change-password) .menu-item-content,
.user-menu :deep(.menu-item-logout) .menu-item-content,
.user-menu .menu-item-content {
  display: flex !important;
  flex-direction: column !important;
  justify-content: center !important;
  flex: 1 !important;
  width: calc(100% - 52px) !important;
  min-width: 0 !important;
  margin-left: 0 !important;
  padding-left: 0 !important;
}

.user-menu .menu-item-title {
  font-size: 15px !important;
  font-weight: 600 !important;
  color: #333 !important;
  margin: 0 !important;
  line-height: 1.4 !important;
}

.user-menu .menu-item-desc {
  font-size: 13px !important;
  color: #666 !important;
  margin: 2px 0 0 0 !important;
  line-height: 1.4 !important;
}

.user-menu .menu-item-change-password .menu-item-icon {
  background: rgba(24, 144, 255, 0.1) !important;
  color: #1890ff !important;
}

.user-menu .menu-item-logout .menu-item-icon {
  background: rgba(255, 77, 79, 0.1) !important;
  color: #ff4d4f !important;
}

.menu-item-change-password:hover .menu-item-desc {
  color: #1890ff;
}

.menu-item-logout:hover .menu-item-desc {
  color: #ff4d4f;
}

.sider {
  background: #fff;
  border-right: 1px solid #f0f0f0;
  height: calc(100vh - 64px);
  overflow-y: auto;
  flex-shrink: 0;
}

/* 菜单选中样式 */
.sider :deep(.ant-menu-item-selected) {
  background-color: #e6f7ff !important;
  border-right: 3px solid var(--primary-color, #1890ff) !important;
  color: var(--primary-color, #1890ff) !important;
}

.sider :deep(.ant-menu-item-selected .anticon) {
  color: var(--primary-color, #1890ff) !important;
}

.sider :deep(.ant-menu-item:hover) {
  background-color: #f5f5f5 !important;
}

.sider :deep(.ant-menu-submenu-selected > .ant-menu-submenu-title) {
  color: var(--primary-color, #1890ff) !important;
}

.sider :deep(.ant-menu-submenu-selected > .ant-menu-submenu-title .anticon) {
  color: var(--primary-color, #1890ff) !important;
}

.main-content {
  background: #f0f2f5;
  min-height: calc(100vh - 64px);
  overflow-y: auto;
  padding: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header {
    padding: 0 16px;
  }
  
  .logo {
    padding: 6px 0;
  }
  
  .logo-icon {
    width: 28px;
    height: 28px;
    margin-right: 8px;
  }
  
  .logo-title {
    font-size: 16px;
  }
  
  .logo-subtitle {
    font-size: 9px;
  }
  
  .user-dropdown {
    min-width: 120px;
    padding: 6px 10px;
  }
  
  .user-details {
    display: none;
  }
  
  .dropdown-icon {
    margin-left: 4px;
  }
  
  .user-menu {
    min-width: 240px;
  }
  
  .menu-header {
    padding: 12px 16px;
  }
  
  .user-menu :deep(.ant-menu-item) {
    padding: 12px 16px;
  }
}

@media (max-width: 480px) {
  .header {
    padding: 0 12px;
  }
  
  .logo {
    padding: 4px 0;
  }
  
  .logo-icon {
    width: 24px;
    height: 24px;
    margin-right: 6px;
  }
  
  .logo-title {
    font-size: 14px;
  }
  
  .logo-subtitle {
    font-size: 8px;
  }
  
  .user-dropdown {
    min-width: 100px;
    padding: 6px 8px;
  }
  
  .user-avatar {
    margin-right: 6px;
    width: 28px;
    height: 28px;
    font-size: 12px;
  }
  
  .user-menu {
    min-width: 200px;
  }
}

/* Blue-gray admin shell shared with the access page. */
.main-layout {
  background: #f5f7fb;
}

.header {
  height: 64px;
  padding: 0 24px;
  background: #ffffff;
  border-bottom: 1px solid #e5eaf1;
  box-shadow: none;
}

.header::before {
  display: none;
}

.logo {
  padding: 0;
}

.logo:hover {
  transform: none;
}

.logo-mark {
  width: 34px;
  height: 34px;
  margin-right: 11px;
  padding: 5px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 3px;
  border-radius: 9px;
  background: #182b49;
}

.logo-mark span {
  display: block;
  border-radius: 2px;
  background: #f5fbff;
}

.logo-mark span:nth-child(2) {
  background: #5bd6c2;
}

.logo-mark span:nth-child(3) {
  background: #65aaff;
}

.logo-title {
  margin: 0;
  color: #1c2b42;
  font-size: 16px;
  font-weight: 650;
  letter-spacing: 0;
}

.logo-subtitle {
  margin-top: 4px;
  color: #8491a2;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1.25px;
}

.header-right {
  gap: 10px;
}

.user-dropdown {
  min-width: auto;
  padding: 4px 8px 4px 5px;
  border: 1px solid #e2e8f0;
  border-radius: 7px;
  background: #ffffff;
  box-shadow: none;
}

.user-dropdown::before {
  display: none;
}

.user-dropdown:hover {
  border-color: #b7ceed;
  background: #f8fbff;
  box-shadow: none;
}

.user-avatar,
.user-dropdown:hover .user-avatar {
  width: 28px;
  height: 28px;
  margin-right: 8px;
  border: 0;
  background: #e7f0ff;
  color: #397ed7;
  box-shadow: none;
  font-size: 12px;
}

.username,
.user-dropdown:hover .username {
  color: #34445a;
  font-size: 12px;
}

.user-role,
.user-dropdown:hover .user-role {
  color: #8b98a8;
  font-size: 10px;
}

.dropdown-icon,
.user-dropdown:hover .dropdown-icon {
  color: #8794a4;
  transform: none;
}

.sider {
  width: 224px !important;
  min-width: 224px !important;
  background: #ffffff;
  border-right: 1px solid #e5eaf1;
  height: calc(100vh - 64px);
}

.sider :deep(.ant-menu) {
  padding: 14px 10px;
  background: #ffffff;
  color: #627085;
  font-size: 13px;
}

.sider :deep(.ant-menu-item),
.sider :deep(.ant-menu-submenu-title) {
  height: 38px;
  margin: 3px 0;
  width: 100%;
  line-height: 38px;
  border-radius: 6px;
}

.sider :deep(.ant-menu-sub) {
  background: transparent;
}

.sider :deep(.ant-menu-item-selected) {
  background: #eaf2ff !important;
  border-right: 0 !important;
  color: #276dc7 !important;
  font-weight: 600;
}

.sider :deep(.ant-menu-item-selected::after) {
  display: none;
}

.sider :deep(.ant-menu-item-selected .anticon),
.sider :deep(.ant-menu-submenu-selected > .ant-menu-submenu-title),
.sider :deep(.ant-menu-submenu-selected > .ant-menu-submenu-title .anticon) {
  color: #276dc7 !important;
}

.sider :deep(.ant-menu-item:hover),
.sider :deep(.ant-menu-submenu-title:hover) {
  background: #f5f8fc !important;
  color: #344d70;
}

.main-content {
  min-height: calc(100vh - 64px);
  padding: 0 24px 30px;
  background: #f5f7fb;
}

@media (max-width: 768px) {
  .header {
    padding: 0 16px;
  }

  .sider {
    width: 200px !important;
    min-width: 200px !important;
  }

  .main-content {
    padding: 0 14px 24px;
  }
}

/* Account menu aligned to the compact admin shell. */
.user-menu {
  min-width: 220px;
  padding: 6px;
  border: 1px solid #e1e8f2;
  border-radius: 9px;
  background: #ffffff;
  box-shadow: 0 12px 28px rgba(37, 62, 100, 0.13);
}

.menu-header {
  margin: 0;
  padding: 13px 12px;
  border-radius: 6px;
  background: #1e3e70;
  box-shadow: none;
}

.menu-header::before {
  display: none;
}

.menu-avatar-wrapper {
  margin-right: 10px;
}

.menu-avatar {
  width: 32px;
  height: 32px;
  border: 0;
  background: #e7f0ff;
  color: #397ed7;
  box-shadow: none;
}

.online-indicator {
  width: 7px;
  height: 7px;
  border: 1px solid #1e3e70;
  background: #54ae77;
}

.menu-username {
  color: #ffffff;
  font-size: 13px;
  font-weight: 650;
  text-shadow: none;
}

.menu-role,
.menu-status {
  color: rgba(255, 255, 255, 0.64);
  font-size: 10px;
  text-shadow: none;
}

.menu-divider {
  height: 1px;
  margin: 6px 4px;
  background: #edf1f6;
}

.custom-menu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  padding: 9px 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.18s ease;
}

.custom-menu-item:hover {
  background: #f4f8ff !important;
}

.menu-action-icon {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  border-radius: 6px;
  background: #eaf2ff;
  color: #397ed7;
  font-size: 14px;
}

.menu-action-copy {
  min-width: 0;
  display: flex;
  flex: 1;
  flex-direction: column;
}

.menu-action-title {
  color: #34445a;
  font-size: 12px;
  font-weight: 650;
  line-height: 1.3;
}

.menu-action-desc {
  margin-top: 2px;
  color: #8b98a8;
  font-size: 10px;
  line-height: 1.3;
}

.custom-menu-item-danger .menu-action-icon {
  background: #fff0f0;
  color: #d86464;
}

.custom-menu-item-danger:hover {
  background: #fff7f7 !important;
}

/* Theme variables deliberately drive the shell, not just individual buttons. */
.main-layout {
  --theme-tint: color-mix(in srgb, var(--primary-color) 10%, white);
  --theme-tint-strong: color-mix(in srgb, var(--primary-color) 16%, white);
}

.logo-mark {
  background: #182b49;
}

.user-dropdown:hover {
  border-color: var(--accent-color);
  background: color-mix(in srgb, var(--primary-color) 4%, white);
}

.user-avatar,
.user-dropdown:hover .user-avatar {
  background: var(--theme-tint);
  color: var(--primary-color);
}

.sider :deep(.ant-menu-item-selected) {
  background: var(--theme-tint) !important;
  color: var(--primary-color) !important;
}

.sider :deep(.ant-menu-item-selected .anticon),
.sider :deep(.ant-menu-submenu-selected > .ant-menu-submenu-title),
.sider :deep(.ant-menu-submenu-selected > .ant-menu-submenu-title .anticon) {
  color: var(--primary-color) !important;
}

.sider :deep(.ant-menu-item:hover),
.sider :deep(.ant-menu-submenu-title:hover) {
  background: color-mix(in srgb, var(--primary-color) 13%, white) !important;
  color: var(--primary-color);
  font-weight: 600;
}

.sider :deep(.ant-menu-item:hover .anticon),
.sider :deep(.ant-menu-submenu-title:hover .anticon) {
  color: var(--primary-color);
}

.menu-header {
  background: var(--primary-color);
}

.online-indicator {
  border-color: var(--primary-color);
}

.menu-action-icon {
  background: var(--theme-tint);
  color: var(--primary-color);
}

/* The schedule console palette, adapted to the persistent left navigation. */
.main-layout {
  background: #eef2f6;
  font-family: 'IBM Plex Sans', 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.header {
  height: 66px;
  padding: 0 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.04), transparent 40%),
    linear-gradient(90deg, #12363b 0%, #174247 48%, #1a4d53 100%);
  box-shadow: 0 8px 24px rgba(16, 42, 46, 0.18);
}

.header::before {
  display: none;
}

.logo-mark {
  background: linear-gradient(145deg, #c9f0e5, #a8ddd0);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55);
}

.logo-mark span {
  background: #174247;
}

.logo-mark span:nth-child(2),
.logo-mark span:nth-child(3) {
  background: #286269;
}

.logo-title {
  color: #ffffff;
  font-weight: 700;
}

.logo-subtitle {
  color: #b8d0d0;
}

.header :deep(.theme-trigger),
.user-dropdown {
  border-color: rgba(168, 221, 208, 0.22);
  background: rgba(40, 98, 105, 0.7);
  color: #d7e8e7;
}

.header :deep(.theme-trigger):hover,
.user-dropdown:hover {
  border-color: rgba(168, 221, 208, 0.42);
  background: rgba(40, 98, 105, 0.95);
}

.username,
.user-dropdown:hover .username {
  color: #ffffff;
}

.user-role,
.user-dropdown:hover .user-role,
.dropdown-icon,
.user-dropdown:hover .dropdown-icon {
  color: #b8d0d0;
}

.user-avatar,
.user-dropdown:hover .user-avatar {
  background: #a8ddd0;
  color: #174247;
}

.sider {
  width: 224px !important;
  min-width: 224px !important;
  height: calc(100vh - 66px);
  border-right: 0;
  background: #174247;
}

.sider :deep(.ant-menu),
.sider :deep(.ant-menu-sub) {
  background: #174247;
  color: #b8d0d0;
}

.sider :deep(.ant-menu) {
  padding: 16px 12px;
}

.sider :deep(.ant-menu-item),
.sider :deep(.ant-menu-submenu-title) {
  height: 40px;
  margin: 4px 0;
  line-height: 40px;
  border-radius: 8px;
}

.sider :deep(.ant-menu-item .anticon),
.sider :deep(.ant-menu-submenu-title .anticon) {
  color: #b8d0d0;
}

.sider :deep(.ant-menu-item:hover),
.sider :deep(.ant-menu-submenu-title:hover) {
  background: rgba(181, 224, 216, 0.14) !important;
  color: #ffffff;
}

.sider :deep(.ant-menu-item-selected) {
  border-right: 0 !important;
  background: rgba(40, 98, 105, 0.95) !important;
  box-shadow: inset 0 0 0 1px rgba(168, 221, 208, 0.22);
  color: #ffffff !important;
  font-weight: 700;
}

.sider :deep(.ant-menu-item-selected .anticon),
.sider :deep(.ant-menu-submenu-selected > .ant-menu-submenu-title),
.sider :deep(.ant-menu-submenu-selected > .ant-menu-submenu-title .anticon) {
  color: #a8ddd0 !important;
}

.main-content {
  min-height: calc(100vh - 66px);
  padding: 0 28px 52px;
  overflow-y: auto;
  background:
    radial-gradient(950px 340px at 12% -10%, rgba(168, 221, 208, 0.18), transparent 60%),
    radial-gradient(780px 320px at 96% 0%, rgba(31, 102, 211, 0.06), transparent 58%),
    #eef2f6;
}

@media (max-width: 768px) {
  .main-content { padding: 0 14px 32px; }
  .sider { width: 200px !important; min-width: 200px !important; }
}

/* Persistent navigation: stronger hierarchy without making the left rail busy. */
.sider :deep(.navigation-menu) {
  height: 100%;
  padding: 18px 12px 24px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: rgba(184, 208, 208, .3) transparent;
}

.sider :deep(.navigation-menu::-webkit-scrollbar) {
  width: 5px;
}

.sider :deep(.navigation-menu::-webkit-scrollbar-thumb) {
  border-radius: 99px;
  background: rgba(184, 208, 208, .28);
}

.sider :deep(.navigation-menu > .ant-menu-item),
.sider :deep(.navigation-menu > .ant-menu-submenu > .ant-menu-submenu-title) {
  display: flex;
  align-items: center;
  padding-inline: 12px !important;
  letter-spacing: .01em;
}

.sider :deep(.navigation-menu .ant-menu-item .anticon),
.sider :deep(.navigation-menu .ant-menu-submenu-title .anticon) {
  width: 18px;
  margin-right: 10px;
  font-size: 16px;
  text-align: center;
}

.sider :deep(.navigation-menu .ant-menu-submenu-arrow) {
  color: #8fb2b3;
}

.sider :deep(.navigation-menu .ant-menu-submenu-open > .ant-menu-submenu-title) {
  color: #ffffff;
}

.sider :deep(.navigation-menu .ant-menu-sub) {
  position: relative;
  margin: 2px 0 6px;
  padding: 0 0 0 8px;
}

.sider :deep(.navigation-menu .ant-menu-sub::before) {
  position: absolute;
  top: 7px;
  bottom: 7px;
  left: 27px;
  width: 1px;
  background: rgba(184, 208, 208, .18);
  content: '';
}

.sider :deep(.navigation-menu .ant-menu-sub .ant-menu-item) {
  position: relative;
  height: 36px;
  margin: 2px 0;
  padding-left: 38px !important;
  line-height: 36px;
  font-size: 12px;
}

.sider :deep(.navigation-menu .ant-menu-sub .ant-menu-item::before) {
  position: absolute;
  top: 17px;
  left: 19px;
  width: 7px;
  height: 1px;
  background: rgba(184, 208, 208, .32);
  content: '';
}

.sider :deep(.navigation-menu .ant-menu-item-selected) {
  position: relative;
  background: rgba(57, 119, 123, .92) !important;
  box-shadow: inset 0 0 0 1px rgba(168, 221, 208, .18);
}

.sider :deep(.navigation-menu .ant-menu-item-selected::after) {
  position: absolute;
  top: 10px;
  right: 0;
  width: 3px;
  height: 20px;
  border: 0;
  border-radius: 3px 0 0 3px;
  background: #a8ddd0;
  content: '';
  opacity: 1;
  transform: none;
}
</style>
