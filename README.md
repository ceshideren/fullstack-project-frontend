# Vue 3 Admin System

现代化 Vue 3 管理后台系统，基于 Composition API 构建，提供完整的用户管理、角色管理、菜单管理、系统设置和个人中心功能。

## 1 简介

一个功能完备的中后台管理系统模板，采用主流技术栈开发，支持 Mock 数据模拟和真实后端切换，便于快速启动前后端分离项目。

**特性亮点：**

- 基于 Vue 3.4 + Composition API + `<script setup>` 语法
- Element Plus 组件库，按需引入
- Pinia 状态管理，支持 `storeToRefs`
- 路由懒加载与导航守卫
- Axios 统一封装，支持请求/响应拦截
- MockJS 模拟接口，开发阶段无需后端
- Vitest 单元测试支持
- SCSS 样式系统 + CSS 变量

## 2 技术栈与依赖

| 分类 | 依赖 | 版本 | 说明 |
|------|------|------|------|
| **核心框架** | vue | ^3.4.21 | Vue 3.4+ |
| | vue-router | ^4.3.0 | Vue Router 4 |
| | pinia | ^2.1.7 | Pinia 2.x |
| **UI 组件** | element-plus | ^2.13.5 | Element Plus |
| **HTTP 客户端** | axios | ^1.6.7 | HTTP 请求库 |
| **Mock 数据** | mockjs | ^1.1.0 | Mock 模拟 |
| **图表** | echarts | ^5.5.0 | ECharts 5.x |
| **大屏适配** | v-scale-screen | ^2.3.0 | 大屏自适应 |
| **图标** | @element-plus/icons-vue | ^2.3.2 | Element Plus 图标 |
| | @vicons/ionicons5 | ^0.12.0 | Ionicons 图标 |
| **样式预处理器** | sass-embedded | ^1.98.0 | SCSS 支持 |
| **构建工具** | vite | ^8.0.8 | Vite 5 |
| **测试** | vitest | ^4.1.4 | 单元测试框架 |
| | @vue/test-utils | ^2.4.6 | Vue 3 测试工具 |
| | happy-dom | ^20.8.9 | DOM 模拟环境 |
| **工具库** | uuid | ^13.0.0 | UUID 生成 |

## 3 本地开发环境搭建

### 3.1 前置条件

- **Node.js**: >= 18.x（推荐 20.x LTS）
- **包管理器**: pnpm 8.x+（推荐）或 npm 10.x+ / yarn 4.x+
- **浏览器**: Chrome/Firefox/Safari 最新版
- **后端服务**（可选）: 运行于 `http://localhost:3000`

### 3.2 依赖安装

```bash
# 使用 pnpm（推荐）
pnpm install

# 或使用 npm
npm install

# 或使用 yarn
yarn install
```

### 3.3 启动命令

```bash
# 开发模式（启动 Vite 开发服务器）
pnpm dev

# 生产构建
pnpm build

# 预览构建产物
pnpm preview

# 运行单元测试
pnpm test

# 运行测试（单次执行）
pnpm test:run

# 生成测试覆盖率报告
pnpm test:coverage
```

### 3.4 环境变量

项目根目录下创建 `.env` 文件：

```bash
# API 基础路径
VITE_API_BASE_URL=/api

# API 代理目标（开发环境转发到此地址）
VITE_API_PROXY_TARGET=http://localhost:3000

# 应用标题
VITE_APP_TITLE=Vue3 Admin System

# 预览端口
VITE_PREVIEW_PORT=4173
```

### 3.5 访问地址

| 环境 | 地址 |
|------|------|
| 开发服务器 | http://localhost:5173 |
| 预览模式 | http://localhost:4173 |
| API 代理 | http://localhost:5173/api/* |

### 3.6 登录凭证

| 账号 | 密码 | 说明 |
|------|------|------|
| admin | 任意 | Mock 接受任何密码 |

## 4 目录结构

```
frontend/
├── src/
│   ├── api/                    # API 接口定义
│   │   ├── auth.js            # 认证相关接口
│   │   └── user.js            # 用户相关接口
│   ├── components/            # 公共组件
│   │   ├── AnnouncementCard.vue
│   │   ├── CockpitCard.vue
│   │   ├── MetricsCard.vue
│   │   └── PhotoWall.vue
│   ├── layout/               # 布局组件
│   │   └── MainLayout.vue     # 主布局（含侧边栏、头部、内容区）
│   ├── mock/                 # Mock 数据
│   │   └── index.js          # Mock 接口定义（18 个接口）
│   ├── router/               # 路由配置
│   │   ├── index.js          # 主路由配置
│   │   └── cockpit.js        # 驾驶舱路由
│   ├── stores/               # Pinia 状态管理
│   │   ├── user.js           # 用户状态（token、用户信息）
│   │   ├── menu.js           # 菜单状态
│   │   ├── tabs.js           # 标签页状态
│   │   └── __tests__/        # 单元测试
│   ├── utils/                # 工具函数
│   │   ├── request.ts        # Axios 封装（拦截器、错误处理）
│   │   └── storage.js        # 本地存储封装
│   ├── views/                # 页面组件
│   │   ├── Dashboard.vue     # 首页/仪表板
│   │   ├── User.vue          # 用户管理
│   │   ├── Role.vue          # 角色管理
│   │   ├── Menu.vue          # 菜单管理
│   │   ├── Settings.vue      # 系统设置
│   │   ├── Profile.vue        # 个人中心
│   │   ├── Login.vue         # 登录页
│   │   ├── ForgotPassword.vue # 忘记密码
│   │   ├── Analysis.vue       # 数据分析
│   │   ├── Report.vue         # 报表中心
│   │   ├── Cockpit.vue        # 数据驾驶舱
│   │   └── NotFound.vue       # 404 页面
│   ├── App.vue               # 根组件
│   ├── main.js               # 应用入口
│   └── env.d.ts              # TypeScript 环境声明
├── tests/                    # 测试文件
│   ├── request.test.ts
│   ├── role-permission.test.ts
│   ├── tabs.test.js
│   └── user-password.test.ts
├── .trae/                    # Trae IDE 配置
│   ├── rules/                # 项目规则
│   │   └── vue3-admin-project.md
│   └── skills/               # 技能定义
│       ├── frontend-skills.md
│       └── vue3-admin.md
├── jsconfig.json            # JS 项目配置
├── vite.config.js            # Vite 配置
├── vitest.config.js          # Vitest 配置
├── index.html               # HTML 入口
├── package.json             # 项目依赖配置
├── MOCK_API.md              # Mock API 文档
├── PROJECT_OVERVIEW.md      # 项目概览
└── README.md                # 本文件
```

## 5 核心配置项解释

### 5.1 Vite 配置 (`vite.config.js`)

```javascript
// 开发服务器配置
server: {
  host: '0.0.0.0',        // 监听所有网络接口
  port: 5173,             // 开发服务器端口
  proxy: {
    '/api': {
      target: 'http://localhost:3000',  // API 代理目标
      changeOrigin: true                 // 修改 Origin 头
    }
  }
}

// 路径别名
resolve: {
  alias: {
    '@': pathResolve('./src'),           // src 目录别名
    '@components': pathResolve('./src/components'),
    '@views': pathResolve('./src/views'),
    '@stores': pathResolve('./src/stores'),
    '@utils': pathResolve('./src/utils')
  }
}

// 构建分包策略
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        vue: ['vue', 'vue-router', 'pinia'],
        elementPlus: ['element-plus'],
        echarts: ['echarts'],
        vendor: ['axios', '@element-plus/icons-vue']
      }
    }
  }
}
```

### 5.2 Mock 数据开关 (`src/main.js`)

```javascript
// 启用 Mock（取消注释）
import './mock'

// 使用真实后端（保持注释）
// import './mock'
```

### 5.3 路由守卫 (`src/router/index.js`)

- 未登录用户访问需认证页面时，重定向至 `/login`
- 已登录用户访问登录页时，重定向至 `/dashboard`
- 路由元信息 `meta` 定义页面标题、图标等

### 5.4 请求封装 (`src/utils/request.ts`)

- 自动添加 `Authorization` 头（携带 Token）
- 统一响应拦截，HTTP 200 时直接返回 `data` 字段
- 错误状态码 401 自动登出并跳转登录页
- 支持 `_showErrorMessage: false` 禁用错误提示

## 6 测试与构建命令

| 命令 | 说明 | 输出 |
|------|------|------|
| `pnpm test` | 启动测试监听模式 | 终端实时输出 |
| `pnpm test:run` | 单次执行测试 | 终端输出 |
| `pnpm test:coverage` | 生成覆盖率报告 | `coverage/` 目录 |

### 6.1 测试目录结构

```
tests/                          # 集成测试
├── request.test.ts             # HTTP 请求测试
├── role-permission.test.ts    # 角色权限测试
├── tabs.test.js               # 标签页测试
└── user-password.test.ts      # 用户密码测试

src/stores/__tests__/          # Store 单元测试
└── tabs.test.js

src/views/__tests__/           # 视图单元测试
└── Menu.spec.js
```

### 6.2 构建产物

```bash
pnpm build
# 输出目录: dist/
```

构建产物可部署至任意静态资源服务器或 CDN。

## 7 部署指南

### 7.1 静态部署

```bash
# 1. 构建生产版本
pnpm build

# 2. 部署 dist/ 目录至服务器
# 3. 配置反向代理（如 Nginx）
```

### 7.2 Nginx 配置示例

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://backend:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### 7.3 环境变量配置

| 环境 | 变量 | 值 |
|------|------|------|
| 开发 | `VITE_API_BASE_URL` | `/api` |
| 开发 | `VITE_API_PROXY_TARGET` | `http://localhost:3000` |
| 生产 | `VITE_API_BASE_URL` | `/api` |
| 生产 | `VITE_API_PROXY_TARGET` | `https://api.example.com` |

### 7.4 Docker 部署（可选）

```dockerfile
FROM nginx:alpine
COPY dist/ /usr/share/nginx/html/
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 8 常见问题 FAQ

### Q1: 安装依赖失败？

**A:** 清除缓存后重试：

```bash
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Q2: 端口 5173 被占用？

**A:** 修改 `vite.config.js` 中的端口：

```javascript
server: {
  port: 5174  // 改为其他端口
}
```

或通过命令行指定：

```bash
pnpm dev -- --port 5174
```

### Q3: Mock 数据不生效？

**A:** 检查 `src/main.js` 第 9-10 行，确保取消注释：

```javascript
import './mock'
```

### Q4: API 请求 401 未登录？

**A:** 检查：
1. 用户是否已登录（Token 是否存在）
2. 后端服务是否正常运行
3. 环境变量 `VITE_API_PROXY_TARGET` 是否正确

### Q5: 样式不生效？

**A:** 检查：
1. SCSS 文件是否添加 `<style scoped lang="scss">`
2. 样式穿透是否使用 `:deep()`

### Q6: 测试用例失败？

**A:** 检查：
1. 测试文件路径是否在 `vitest.config.js` 的 `include` 中
2. `happy-dom` 环境是否正确配置
3. 依赖是否完整安装

## 9 贡献规范

### 9.1 分支命名

| 类型 | 格式 | 示例 |
|------|------|------|
| 新功能 | `feature/<feature-name>` | `feature/user-avatar` |
| 错误修复 | `fix/<issue-name>` | `fix/login-redirect` |
| 文档更新 | `docs/<doc-name>` | `docs/readme` |
| 重构 | `refactor/<scope>` | `refactor/request-module` |

### 9.2 提交信息格式

采用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

**Type 类型：**

| 类型 | 说明 |
|------|------|
| `feat` | 新功能 |
| `fix` | 错误修复 |
| `docs` | 文档变更 |
| `style` | 代码格式（不影响功能） |
| `refactor` | 重构（不是功能也不是修复） |
| `test` | 添加测试 |
| `chore` | 构建/工具变更 |

**示例：**

```bash
feat(user): add avatar upload feature

fix(auth): resolve token expiration handling

docs(readme): update deployment guide
```

### 9.3 Pull Request 流程

1. **Fork** 仓库到个人账号
2. **创建分支**: `git checkout -b feature/your-feature`
3. **开发并提交**: 遵循上述提交格式
4. **推送分支**: `git push origin feature/your-feature`
5. **创建 PR**: 在 GitHub/Gitea 上创建 Pull Request
6. **等待评审**: 描述变更内容，关联相关 Issue
7. **合并**: 经评审通过后合并

### 9.4 代码规范

- ESLint + Prettier 统一代码风格
- 组件命名：PascalCase
- Props 定义：使用 `defineProps`
- 优先使用 `<script setup>` 语法
- 禁止遗留 `console.log`
- 统一使用 `request.ts` 进行 API 调用

## 10 许可证

本项目基于 [MIT License](https://opensource.org/licenses/MIT) 开源，您可以自由使用、修改和分发。

## 11 作者与维护者

| 角色 | 姓名 | 联系方式 |
|------|------|----------|
| 作者 | ceshideren | [GitHub](https://github.com) |
| 维护者 | 项目团队 | 项目 Issue 页面 |

## 12 相关文档

| 文档 | 说明 |
|------|------|
| [MOCK_API.md](MOCK_API.md) | Mock API 接口文档（18 个接口定义） |
| [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md) | 项目功能概览与模块详解 |
| [request.md](request.md) | HTTP 请求封装模块说明 |
| [START_HERE.md](START_HERE.md) | 快速开始指南 |

---

**构建日期**: 2026-04-13
**项目版本**: 1.0.0
