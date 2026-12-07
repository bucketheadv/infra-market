<template>
  <div v-if="breadcrumbItems.length > 1" class="breadcrumb-container">
    <a-breadcrumb class="breadcrumb">
      <a-breadcrumb-item v-for="(item, index) in breadcrumbItems" :key="index">
        <template v-if="index === 0">
          <router-link
            v-if="item.path && item.path !== route.path"
            :to="item.path"
            class="breadcrumb-link breadcrumb-home"
          >
            <HomeOutlined class="breadcrumb-icon" />
            <span>{{ item.title }}</span>
          </router-link>
          <span v-else class="breadcrumb-text breadcrumb-home">
            <HomeOutlined class="breadcrumb-icon" />
            <span>{{ item.title }}</span>
          </span>
        </template>
        <template v-else-if="index === breadcrumbItems.length - 1">
          <span class="breadcrumb-current">{{ item.title }}</span>
        </template>
        <template v-else>
          <router-link
            v-if="item.path && item.path !== route.path"
            :to="item.path"
            class="breadcrumb-link"
          >
            {{ item.title }}
          </router-link>
          <span v-else class="breadcrumb-text">{{ item.title }}</span>
        </template>
      </a-breadcrumb-item>
    </a-breadcrumb>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { HomeOutlined } from '@ant-design/icons-vue'
import type { Permission } from '@/types'

interface BreadcrumbItem {
  title: string
  path?: string
  icon?: string
}

const route = useRoute()
const authStore = useAuthStore()

const buildBreadcrumbPath = (menus: Permission[], targetPath: string): BreadcrumbItem[] => {
  const path: BreadcrumbItem[] = []

  const findPath = (menuList: Permission[], currentPath: string): boolean => {
    for (const menu of menuList) {
      if (menu.path === currentPath) {
        path.unshift({
          title: menu.name,
          path: menu.path,
          icon: menu.icon,
        })
        return true
      }
      if (menu.children && menu.children.length > 0) {
        if (findPath(menu.children, currentPath)) {
          path.unshift({
            title: menu.name,
            path: undefined,
            icon: menu.icon,
          })
          return true
        }
      }
    }
    return false
  }

  findPath(menus, targetPath)
  return path
}

const breadcrumbItems = computed((): BreadcrumbItem[] => {
  const items: BreadcrumbItem[] = [
    {
      title: '首页',
      path: '/',
      icon: 'HomeOutlined',
    },
  ]

  const currentPath = route.path
  if (currentPath === '/') {
    return items
  }

  const menuPath = buildBreadcrumbPath(authStore.menus, currentPath)
  if (menuPath.length > 0) {
    items.push(...menuPath)
    return items
  }

  const pathSegments = currentPath.split('/').filter(Boolean)

  if (pathSegments[0] === 'change-password') {
    items.push({ title: '修改密码' })
  } else if (pathSegments[0] === 'tools') {
    items.push({ title: '工具' })
    if (pathSegments[1] === 'interface') {
      items.push({ title: '接口管理', path: '/tools/interface' })
      if (pathSegments[2] === 'create') {
        items.push({ title: '创建接口' })
      } else if (pathSegments[2] === 'execution' && pathSegments[3] === 'record') {
        items.push({ title: '执行日志' })
      } else if (pathSegments[3] === 'edit') {
        items.push({ title: '编辑接口' })
      } else if (pathSegments[3] === 'execute') {
        items.push({ title: '接口执行' })
      }
    } else if (pathSegments[1] === 'image') {
      items.push({ title: '图片处理', path: '/tools/image' })
    }
  } else if (pathSegments[0] === 'system') {
    items.push({ title: '系统管理' })
    if (pathSegments[1] === 'users') {
      items.push({ title: '用户管理', path: '/system/users' })
      if (pathSegments[2] === 'create') items.push({ title: '创建用户' })
      else if (pathSegments[3] === 'edit') items.push({ title: '编辑用户' })
    } else if (pathSegments[1] === 'roles') {
      items.push({ title: '角色管理', path: '/system/roles' })
      if (pathSegments[2] === 'create') items.push({ title: '创建角色' })
      else if (pathSegments[3] === 'edit') items.push({ title: '编辑角色' })
    } else if (pathSegments[1] === 'permissions') {
      items.push({ title: '权限管理', path: '/system/permissions' })
      if (pathSegments[2] === 'create') items.push({ title: '创建权限' })
      else if (pathSegments[3] === 'edit') items.push({ title: '编辑权限' })
    }
  }

  return items
})
</script>

<style scoped>
.breadcrumb-container {
  padding: 10px 24px;
  border-bottom: 1px solid var(--im-border);
  background: var(--im-bg-surface);
}

:root[data-theme='google'] .breadcrumb-container {
  padding: 0 0 14px;
  border-bottom: none;
  background: transparent;
}

.breadcrumb {
  font-size: 12.5px;
  line-height: 1.5;
  display: flex;
  align-items: center;
}

:root[data-theme='swiss'] .breadcrumb {
  font-family: var(--im-font-mono);
  font-size: 11.5px;
}

.breadcrumb-link,
.breadcrumb-text {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--im-text-secondary);
  text-decoration: none;
  transition: color 0.15s ease;
}

.breadcrumb-link:hover {
  color: var(--im-accent);
}

.breadcrumb-current {
  color: var(--im-text-primary);
  font-weight: 600;
}

.breadcrumb-icon {
  font-size: 12px;
}
</style>
