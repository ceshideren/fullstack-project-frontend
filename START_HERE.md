# 🚀 从这里开始

欢迎使用 Vue3 管理系统！本指南将帮助你快速上手。

## ⚡ 5 分钟快速开始

### 1️⃣ 安装依赖
```bash
pnpm install
```

### 2️⃣ 启动开发服务器
```bash
pnpm dev
```

### 3️⃣ 打开浏览器
访问 `http://localhost:5173`

### 4️⃣ 登录系统
- **用户名**: admin
- **密码**: 123456（需启动后端服务）

> ⚠️ **注意**: 项目当前已对接真实后端，请确保后端服务已启动：
> ```bash
> cd ../backend
> pnpm dev
> ```

### 5️⃣ 开始探索
- 点击左侧菜单浏览各个功能模块
- 尝试新增、编辑、删除操作
- 点击右上角用户头像进入个人中心

## 📚 文档导航

### 🎯 我想...

**快速了解项目**
→ 阅读 [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md)

**学习如何使用**
→ 阅读 [QUICK_START.md](./QUICK_START.md)

**查看 API 文档**
→ 阅读 [MOCK_API.md](./MOCK_API.md)

**了解开发细节**
→ 阅读 [DEVELOPMENT_SUMMARY.md](./DEVELOPMENT_SUMMARY.md)

**检查实现清单**
→ 阅读 [IMPLEMENTATION_CHECKLIST.md](./IMPLEMENTATION_CHECKLIST.md)

**查看项目报告**
→ 阅读 [PROJECT_REPORT.md](./PROJECT_REPORT.md)

**查看完成总结**
→ 阅读 [COMPLETION_SUMMARY.md](./COMPLETION_SUMMARY.md)

## 🎯 功能模块

### 👥 用户管理 (`/user`)
- 查看用户列表
- 新增、编辑、删除用户
- 搜索和筛选用户

### 🔐 角色管理 (`/role`)
- 查看角色列表
- 配置角色权限
- 新增、编辑、删除角色

### 📋 菜单管理 (`/menu`)
- 查看菜单列表
- 管理菜单项
- 新增、编辑、删除菜单

### ⚙️ 系统设置 (`/settings`)
- 基本设置
- 安全设置
- 邮件设置
- 存储设置

### 👤 个人中心 (`/profile`) ✨ NEW
- 查看个人信息
- 编辑个人信息
- 修改密码
- 上传头像

## 🔧 常见操作

### 修改 Mock 数据
编辑 `src/mock/index.js` 文件中的数据

### 添加新的菜单项
1. 在 `src/stores/menu.js` 中添加菜单配置
2. 在 `src/router/index.js` 中添加路由
3. 创建对应的 Vue 组件

### 连接真实 API（当前已配置）
1. 在 `src/main.js` 中保持 `import './mock'` 注释状态
2. 在 `vite.config.js` 中配置 API 代理到 `http://localhost:3000`
3. 启动后端服务：
```bash
cd ../backend
pnpm dev
```

### 启用 Mock 模式
1. 在 `src/main.js` 中取消注释 `import './mock'`
2. Mock 数据定义在 `src/mock/index.js`

## 📊 项目结构

```
src/
├── views/              # 页面组件
│   ├── Dashboard.vue   # 仪表板
│   ├── User.vue        # 用户管理
│   ├── Role.vue        # 角色管理
│   ├── Menu.vue        # 菜单管理
│   ├── Settings.vue    # 系统设置
│   ├── Profile.vue     # 个人中心 ✨ NEW
│   ├── Login.vue       # 登录页
│   └── ForgotPassword.vue
├── layout/
│   └── MainLayout.vue  # 主布局
├── router/
│   └── index.js        # 路由配置
├── stores/
│   ├── user.js         # 用户状态
│   └── menu.js         # 菜单状态
├── mock/
│   └── index.js        # Mock 数据 ✨ NEW
└── main.js             # 应用入口
```

## 🧪 测试功能

### 用户管理
```
1. 访问 /user
2. 查看用户列表
3. 点击"新增用户"添加新用户
4. 点击"编辑"修改用户信息
5. 点击"删除"删除用户
```

### 个人中心
```
1. 点击右上角用户头像
2. 选择"个人中心"
3. 查看个人信息
4. 编辑个人信息
5. 修改密码
6. 上传头像
```

## 💡 提示

- 当前使用真实后端，数据持久化到 PostgreSQL 数据库
- 可以在 `src/mock/index.js` 中查看/修改 Mock 数据（当前未启用）
- 表单验证会实时反馈错误信息
- 所有操作都有成功/失败提示
- Mock 开关位置：`src/main.js` 第 9-10 行

## ❓ 常见问题

**Q: 如何修改登录凭证？**  
A: 登录凭证存储在数据库中，使用 `cd ../backend && pnpm seed` 重置数据库

**Q: 如何添加新的功能模块？**  
A: 参考 [QUICK_START.md](./QUICK_START.md) 中的相关部分

**Q: 如何切换到 Mock 模式？**  
A: 在 `src/main.js` 第 10 行取消注释 `import './mock'`

**Q: 如何连接真实 API？**  
A: 当前已配置真实后端，确保后端服务已启动即可

**Q: 如何修改主题色？**  
A: 编辑 `src/layout/MainLayout.vue` 中的 SCSS 变量

## 🎓 学习资源

- [Vue 3 官方文档](https://vuejs.org/)
- [Element Plus 组件库](https://element-plus.org/)
- [Pinia 状态管理](https://pinia.vuejs.org/)
- [Mockjs 库](http://mockjs.com/)

## 🚀 下一步

1. **立即开始**
   ```bash
   pnpm install
   pnpm dev
   ```

2. **探索功能**
   - 浏览各个管理模块
   - 尝试新增、编辑、删除操作
   - 测试个人中心功能

3. **阅读文档**
   - [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) - 项目概览
   - [QUICK_START.md](./QUICK_START.md) - 快速开始
   - [MOCK_API.md](./MOCK_API.md) - API 文档

4. **自定义项目**
   - 修改 Mock 数据
   - 添加新的功能模块
   - 连接真实 API

## 📞 需要帮助？

- 查看 [QUICK_START.md](./QUICK_START.md) 中的常见问题
- 查看 [MOCK_API.md](./MOCK_API.md) 了解 API 详情
- 查看代码注释和文档

## ✨ 项目特点

✅ **完整的功能** - 用户、角色、菜单、设置、个人中心  
✅ **现代化设计** - Vue 3 + Element Plus  
✅ **前后端分离** - Express + Prisma + PostgreSQL  
✅ **Mock 模式支持** - 可快速切换 Mock/真实后端  
✅ **详细文档** - 7 份文档，内容全面  
✅ **高质量代码** - 清晰的结构，易于维护  

---

**准备好了吗？** 运行 `pnpm install && pnpm dev` 开始吧！ 🎉

**需要帮助？** 查看 [QUICK_START.md](./QUICK_START.md) 或其他文档。

**有建议？** 欢迎提出改进意见！
