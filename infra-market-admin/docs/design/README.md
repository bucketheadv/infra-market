# INFRA MARKET UI 设计规范与全站设计图索引

本项目前端（`infra-market-admin`）已彻底清零旧版界面样式，全站统一落地两套全新设计语言，并支持在顶栏与登录页实时切换、持久化保存：

## 1. 双主题设计语言与核心规范

### 通用品牌与排版规范
- **品牌标识**：全站 Logo 文案统一采用全大写 **`INFRA MARKET`**。
- **双主题字体栈**：
  - 瑞士网格风（`swiss`）：`Inter` + `Plus Jakarta Sans` + `Noto Sans SC` + `JetBrains Mono`
  - 谷歌 Material 3（`google`）：`Plus Jakarta Sans` + `Inter` + `Noto Sans SC` + `JetBrains Mono`
- **零旧样式原则**：全面接入 `--im-*` CSS Design Tokens，禁用硬编码旧蓝色渐变、老土模板 Emoji 与冗余阴影。

### 方案一：瑞士精密网格风（`swiss`）
- **视觉定位**：工程精度、秩序感、高信息密度。
- **核心特征**：顶栏主导航 + 56px 极窄左图标轨、1px 发丝线网格分隔、暖纸白 `#F5F5F2` 画布、纯白 `#FFFFFF` 表面、炭墨黑 `#141413` 主按钮与文本、国际朱红 `#D9381E` 强调点缀、全站 `2px` 锐角与零阴影。

### 方案四：谷歌 Material Design 3 风格（`google`）
- **视觉定位**：现代协作、柔和层次、Tonal 色阶引导。
- **核心特征**：Google Workspace 标志性 `#F0F4F9` 雾蓝外框 + `24px` 圆角纯白主工作区、顶部居中搜索药丸、Google 四色几何徽标与彩环头像、左侧 Extended FAB + 药丸选中态抽屉导航、`#F8FAFD` Tonal 卡片与 Google Blue `#0B57D0` 主色。

---

## 2. 全站核心页面高清设计图清单（16 张 · 2880×1800 @2x）

| 页面模块 | 对应前端路由 / 组件 | 方案一：瑞士精密网格风 (`swiss`) | 方案四：谷歌 Material Design 3 (`google`) |
| :--- | :--- | :--- | :--- |
| **总览仪表盘** | `/` · `Dashboard.vue` | [design-01-swiss-grid.png](./design-01-swiss-grid.png) | [design-04-google-material3.png](./design-04-google-material3.png) |
| **登录认证页** | `/login` · `Login.vue` | [design-login-swiss.png](./design-login-swiss.png) | [design-login-google.png](./design-login-google.png) |
| **接口管理列表**（含新版「您可能想要找」） | `/tools/interface` · `InterfaceList.vue` | [design-interface-list-swiss.png](./design-interface-list-swiss.png) | [design-interface-list-google.png](./design-interface-list-google.png) |
| **接口编辑与参数配置**（无 Emoji / 幽灵删除） | `/tools/interface/:id/edit` · `InterfaceEdit.vue` + `ParamForm.vue` | [design-interface-edit-swiss.png](./design-interface-edit-swiss.png) | [design-interface-edit-google.png](./design-interface-edit-google.png) |
| **接口在线执行台** | `/tools/interface/:id/execute` · `InterfaceExecutePage.vue` | [design-interface-execute-swiss.png](./design-interface-execute-swiss.png) | [design-interface-execute-google.png](./design-interface-execute-google.png) |
| **接口执行日志** | `/tools/interface/execution/record` · `ExecutionRecordList.vue` | [design-execution-record-swiss.png](./design-execution-record-swiss.png) | [design-execution-record-google.png](./design-execution-record-google.png) |
| **图片工坊** | `/tools/image` · `ImageProcessor.vue` | [design-image-processor-swiss.png](./design-image-processor-swiss.png) | [design-image-processor-google.png](./design-image-processor-google.png) |
| **系统管理（RBAC 用户/角色/权限）** | `/system/users` · `UserList.vue` / `RoleList.vue` / `PermissionList.vue` | [design-system-rbac-swiss.png](./design-system-rbac-swiss.png) | [design-system-rbac-google.png](./design-system-rbac-google.png) |
